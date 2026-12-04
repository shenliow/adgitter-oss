//! Shared validation for remotely-delivered theme packs.
//!
//! One crate owns everything that must agree between the publisher, the API
//! and the desktop: the SVG sanitiser ([`svg_sanitize`]), the raster
//! data-URI rules, the pack walker ([`sanitize_pack`]), the size caps and the
//! checksum canonicalisation ([`checksum`]), plus the rules for a manifest's
//! store-level metadata ([`validate_descriptions`], [`valid_theme_id`]).

pub mod svg_sanitize;

pub use svg_sanitize::{
    check_value, validate_background, validate_data_uri, validate_svg, SvgRejection,
    MAX_RASTER_BYTES, MAX_SVG_BYTES,
};

use serde_json::Value;
use std::collections::BTreeMap;

/// Ceiling on a whole pack (as the response body), checked before parsing.
pub const MAX_PACK_BYTES: usize = 2 * 1024 * 1024;

/// Ceiling on how deeply a pack's JSON may nest. Guards the recursive walk in
/// [`sanitize_pack`] against a stack-exhausting payload.
pub const MAX_PACK_DEPTH: usize = 32;

/// The locales a manifest's `descriptions` may name: exactly the desktop's
/// supported interface languages (`LOCALES` in `lib/i18n/messages.ts`), spelled
/// as BCP 47 tags. A vitest drift test reads this list out of this file, so the
/// two cannot diverge unnoticed.
pub const DESCRIPTION_LOCALES: &[&str] =
    &["en", "zh-Hant", "zh-Hans", "ja", "ko", "hi", "de", "fr"];

/// Longest accepted description, in characters (not bytes — CJK text is 3 bytes
/// a character).
pub const MAX_DESCRIPTION_CHARS: usize = 600;

/// Why a manifest's `descriptions` map was refused.
#[derive(Debug, Clone, PartialEq)]
pub enum DescriptionRejection {
    /// The key is not one of [`DESCRIPTION_LOCALES`].
    UnknownLocale(String),
    /// Empty (or whitespace-only) text for this locale.
    Empty(String),
    /// More than [`MAX_DESCRIPTION_CHARS`] characters.
    TooLong { locale: String, chars: usize },
    /// A control character (`U+0000`-`U+001F`, `U+007F`) — newlines and tabs
    /// included: a description is one line of plain text.
    ControlChar(String),
    /// Failed [`check_value`] (`url(`, `javascript:`, …).
    Forbidden(SvgRejection),
}

impl std::fmt::Display for DescriptionRejection {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::UnknownLocale(l) => write!(f, "descriptions: unknown locale tag `{l}`"),
            Self::Empty(l) => write!(f, "descriptions.{l} is empty"),
            Self::TooLong { locale, chars } => write!(
                f,
                "descriptions.{locale} is {chars} characters, over the {MAX_DESCRIPTION_CHARS} limit"
            ),
            Self::ControlChar(l) => write!(f, "descriptions.{l} contains a control character"),
            Self::Forbidden(r) => write!(f, "{r}"),
        }
    }
}

impl std::error::Error for DescriptionRejection {}

/// Validate a manifest's `descriptions` (BCP 47 tag -> plain text), **fail
/// closed**. The one implementation behind the API's `load_one` (so the publish
/// tool refuses a bad manifest) and the desktop's catalogue filter (so a bad
/// entry from a compromised server never reaches the UI). An empty map is
/// valid: the field is optional.
pub fn validate_descriptions(
    descriptions: &BTreeMap<String, String>,
) -> Result<(), DescriptionRejection> {
    for (locale, text) in descriptions {
        if !DESCRIPTION_LOCALES.contains(&locale.as_str()) {
            return Err(DescriptionRejection::UnknownLocale(locale.clone()));
        }
        if text.trim().is_empty() {
            return Err(DescriptionRejection::Empty(locale.clone()));
        }
        let chars = text.chars().count();
        if chars > MAX_DESCRIPTION_CHARS {
            return Err(DescriptionRejection::TooLong {
                locale: locale.clone(),
                chars,
            });
        }
        if text.chars().any(|c| c <= '\u{1f}' || c == '\u{7f}') {
            return Err(DescriptionRejection::ControlChar(locale.clone()));
        }
        check_value(&format!("descriptions.{locale}"), text)
            .map_err(DescriptionRejection::Forbidden)?;
    }
    Ok(())
}

/// Theme ids become storage keys and URL segments, so they are restricted to
/// 1-64 chars of `a-z`, `0-9`, `-`, `_`.
pub fn valid_theme_id(id: &str) -> bool {
    (1..=64).contains(&id.len())
        && id
            .bytes()
            .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-' || b == b'_')
}

/// `sha256:<hex>` over the canonical rendering of `pack`.
///
/// The rule is shared verbatim between API and desktop: sha256 over the
/// **`pack` value alone** (not the response envelope), serialised compactly
/// with no whitespace and with object keys in lexicographic order. Scalars use
/// `serde_json`'s own rendering, so numbers round-trip exactly as the API
/// serialises them (an f64 such as `3.0` stays `3.0`).
pub fn checksum(pack: &Value) -> String {
    use sha2::{Digest, Sha256};
    let digest = Sha256::digest(canonical_json(pack).as_bytes());
    format!("sha256:{digest:x}")
}

/// Deterministic JSON rendering: object keys sorted, no insignificant
/// whitespace. Written out rather than relying on `serde_json`'s map ordering,
/// which flips with the `preserve_order` feature a transitive dependency could
/// enable at any time.
fn canonical_json(value: &Value) -> String {
    match value {
        Value::Object(map) => {
            let sorted: BTreeMap<&String, &Value> = map.iter().collect();
            let body: Vec<String> = sorted
                .iter()
                .map(|(k, v)| format!("{}:{}", Value::String((*k).clone()), canonical_json(v)))
                .collect();
            format!("{{{}}}", body.join(","))
        }
        Value::Array(items) => {
            let body: Vec<String> = items.iter().map(canonical_json).collect();
            format!("[{}]", body.join(","))
        }
        other => other.to_string(),
    }
}

/// Why a downloaded pack was refused. Carries the JSON path so the offending
/// field can actually be found.
#[derive(Debug, Clone, PartialEq)]
pub struct PackRejection {
    pub path: String,
    pub reason: SvgRejection,
}

impl std::fmt::Display for PackRejection {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(f, "{} at `{}`", self.reason, self.path)
    }
}

/// Validate every string a pack carries, **fail closed**.
///
/// Three classes of string, three rules:
///
/// * `svg` — raw markup that `MetroGraph.svelte` injects with `{@html}`. Runs
///   through the element/attribute allowlist.
/// * `url` — a `data:image/svg+xml` asset (decoded first, then run through the
///   *same* allowlist) or a base64 `data:image/png|jpeg|webp` raster (magic
///   bytes and size checked). This is the only field that admits raster data.
/// * `background` — a CSS value; additionally allowed ONE
///   `url(data:image/png|jpeg|webp;base64,…)` with a validated payload
///   ([`validate_background`]).
/// * everything else — names, colours, CSS backgrounds, font stacks. Scanned
///   for the forbidden tokens (`javascript:`, nested `data:`, `url(`,
///   `<!ENTITY`, …) so a theme cannot smuggle a fetch or a script through a
///   field that merely looks inert.
///
/// Any single failure rejects the whole pack; nothing is stripped.
pub fn sanitize_pack(pack: &Value) -> Result<(), PackRejection> {
    walk(pack, "pack", 0)
}

fn walk(value: &Value, path: &str, depth: usize) -> Result<(), PackRejection> {
    if depth > MAX_PACK_DEPTH {
        return Err(PackRejection {
            path: path.to_string(),
            reason: SvgRejection::TooLarge("nesting depth"),
        });
    }
    match value {
        Value::Object(map) => {
            for (k, v) in map {
                let child = format!("{path}.{k}");
                match (k.as_str(), v) {
                    ("svg", Value::String(s)) => {
                        validate_svg(s).map_err(|reason| PackRejection {
                            path: child.clone(),
                            reason,
                        })?
                    }
                    ("url", Value::String(s)) => {
                        validate_data_uri(s).map_err(|reason| PackRejection {
                            path: child.clone(),
                            reason,
                        })?
                    }
                    ("background", Value::String(s)) => {
                        validate_background(&child, s).map_err(|reason| PackRejection {
                            path: child.clone(),
                            reason,
                        })?
                    }
                    _ => walk(v, &child, depth + 1)?,
                }
            }
            Ok(())
        }
        Value::Array(items) => {
            for (i, v) in items.iter().enumerate() {
                walk(v, &format!("{path}[{i}]"), depth + 1)?;
            }
            Ok(())
        }
        Value::String(s) => check_value(path, s).map_err(|reason| PackRejection {
            path: path.to_string(),
            reason,
        }),
        _ => Ok(()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use base64::Engine as _;
    use serde_json::json;

    fn b64(bytes: &[u8]) -> String {
        base64::engine::general_purpose::STANDARD.encode(bytes)
    }
    fn png(extra: usize) -> Vec<u8> {
        let mut v = vec![0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A];
        v.resize(v.len() + extra, 0);
        v
    }
    fn jpeg() -> Vec<u8> {
        vec![0xFF, 0xD8, 0xFF, 0xE0, 0, 0]
    }
    fn webp() -> Vec<u8> {
        let mut v = b"RIFF".to_vec();
        v.extend([0, 0, 0, 0]);
        v.extend(b"WEBPVP8 ");
        v
    }
    fn pack_with_url(url: &str) -> Value {
        json!({ "node": { "normal": { "url": url } } })
    }

    #[test]
    fn accepts_valid_png_jpeg_and_webp_data_uris_in_url_fields() {
        for (mt, bytes) in [("png", png(4)), ("jpeg", jpeg()), ("webp", webp())] {
            let uri = format!("data:image/{mt};base64,{}", b64(&bytes));
            assert_eq!(sanitize_pack(&pack_with_url(&uri)), Ok(()), "{mt}");
        }
    }

    #[test]
    fn rejects_a_png_media_type_carrying_jpeg_bytes() {
        let uri = format!("data:image/png;base64,{}", b64(&jpeg()));
        assert!(sanitize_pack(&pack_with_url(&uri)).is_err());
    }

    #[test]
    fn rejects_a_raster_media_type_carrying_svg_or_html_bytes() {
        for body in [
            &b"<svg xmlns=\"http://www.w3.org/2000/svg\"><script/></svg>"[..],
            &b"<html><script>alert(1)</script></html>"[..],
        ] {
            for mt in ["png", "jpeg", "webp"] {
                let uri = format!("data:image/{mt};base64,{}", b64(body));
                assert!(sanitize_pack(&pack_with_url(&uri)).is_err(), "{mt}");
            }
        }
    }

    #[test]
    fn rejects_an_oversize_raster() {
        let ok = format!("data:image/png;base64,{}", b64(&png(MAX_RASTER_BYTES - 8)));
        assert_eq!(sanitize_pack(&pack_with_url(&ok)), Ok(()), "exactly 1 MiB");
        let big = format!("data:image/png;base64,{}", b64(&png(MAX_RASTER_BYTES - 7)));
        assert!(matches!(
            sanitize_pack(&pack_with_url(&big)).unwrap_err().reason,
            SvgRejection::TooLarge(_)
        ));
        let huge = format!("data:image/png;base64,{}", b64(&png(4 * MAX_RASTER_BYTES)));
        assert!(sanitize_pack(&pack_with_url(&huge)).is_err());
    }

    #[test]
    fn rejects_other_media_types_and_non_base64_variants() {
        let p = b64(&png(4));
        for uri in [
            format!("data:image/gif;base64,{p}"),
            format!("data:image/bmp;base64,{p}"),
            format!("data:text/html;base64,{p}"),
            format!("data:image/svg+xml;base64,{p}"),
            format!("data:image/png,{p}"),
            format!("data:image/png;charset=utf-8;base64,{p}"),
            format!("data:image/png;base64;x=y,{p}"),
            "data:image/png;base64,%89PNG%0D%0A%1A%0A".to_string(),
            format!("data:image/png;base64,{p}!"),
            "https://evil.example/x.png".to_string(),
        ] {
            assert!(sanitize_pack(&pack_with_url(&uri)).is_err(), "{uri}");
        }
    }

    #[test]
    fn rejects_a_raster_data_uri_outside_a_url_field() {
        let uri = format!("data:image/png;base64,{}", b64(&png(4)));
        // `svg` field: SVG-only.
        assert!(sanitize_pack(&json!({ "node": { "svg": uri.clone() } })).is_err());
        // Any other string (a CSS background, a name, an array element).
        assert!(sanitize_pack(&json!({ "vars": { "background": uri.clone() } })).is_err());
        assert!(sanitize_pack(&json!({ "vars": { "bg": format!("url({uri})") } })).is_err());
        assert!(sanitize_pack(&json!({ "name": uri.clone() })).is_err());
        assert!(sanitize_pack(&json!({ "list": [uri.clone()] })).is_err());
        // A `url` that is not a string falls through to the generic walk.
        assert!(sanitize_pack(&json!({ "url": { "x": uri } })).is_err());
    }

    #[test]
    fn background_accepts_one_validated_raster_url_and_nothing_looser() {
        let good = format!("data:image/jpeg;base64,{}", b64(&jpeg()));
        let ok = |bg: &str| sanitize_pack(&json!({ "background": bg }));
        assert_eq!(ok(&format!("#529432 url({good}) top no-repeat")), Ok(()));
        assert_eq!(ok("linear-gradient(#000, #222)"), Ok(()));
        let svg = format!("data:image/png;base64,{}", b64(b"<svg onload=x/>"));
        assert!(ok(&format!("url({svg})")).is_err(), "wrong magic");
        assert!(ok(&format!("url(data:image/gif;base64,{})", b64(&png(4)))).is_err());
        assert!(ok("url(data:image/svg+xml;utf8,<svg/>)").is_err());
        assert!(ok(&good).is_err(), "bare data URI is not a background");
        assert!(ok("url(https://evil.example/x.png)").is_err());
        assert!(
            ok(&format!("url({good}) url({good})")).is_err(),
            "second url()"
        );
        assert!(ok(&format!("url({good}) url(https://evil.example/x)")).is_err());
        assert!(ok(&format!("url('{good}')")).is_err(), "quoted");
        let big = format!(
            "data:image/jpeg;base64,{}",
            b64(&[jpeg(), vec![0; MAX_RASTER_BYTES]].concat())
        );
        assert!(ok(&format!("url({big})")).is_err());
    }

    #[test]
    fn checksum_ignores_key_order_but_not_content() {
        let a: Value = serde_json::from_str(r#"{"b":1,"a":{"y":[1,2],"x":"s"}}"#).unwrap();
        let b: Value = serde_json::from_str(r#"{"a":{"x":"s","y":[1,2]},"b":1}"#).unwrap();
        assert_eq!(checksum(&a), checksum(&b));
        assert_ne!(checksum(&a), checksum(&json!({ "a": 2 })));
        let c = checksum(&a);
        assert!(c.starts_with("sha256:") && c.len() == 7 + 64);
    }

    #[test]
    fn checksum_matches_a_known_vector() {
        // sha256 of the bytes `{"a":1,"b":[true,null,3.0]}`.
        let v: Value = serde_json::from_str(r#"{"b":[true,null,3.0],"a":1}"#).unwrap();
        use sha2::{Digest, Sha256};
        let expected = format!(
            "sha256:{:x}",
            Sha256::digest(br#"{"a":1,"b":[true,null,3.0]}"#)
        );
        assert_eq!(checksum(&v), expected);
    }

    // ── Manifest descriptions ───────────────────────────────────────────────
    fn descs(pairs: &[(&str, &str)]) -> BTreeMap<String, String> {
        pairs
            .iter()
            .map(|(k, v)| ((*k).to_string(), (*v).to_string()))
            .collect()
    }

    #[test]
    fn accepts_descriptions_in_every_supported_locale_and_an_empty_map() {
        assert_eq!(validate_descriptions(&BTreeMap::new()), Ok(()));
        let all: BTreeMap<String, String> = DESCRIPTION_LOCALES
            .iter()
            .map(|l| ((*l).to_string(), format!("Text for {l}: 復古 風格")))
            .collect();
        assert_eq!(validate_descriptions(&all), Ok(()));
    }

    #[test]
    fn rejects_an_unknown_or_misspelled_locale_tag() {
        for tag in ["xx", "zh-TW", "zh_Hant", "EN", "en-US", "zhHant", ""] {
            assert_eq!(
                validate_descriptions(&descs(&[(tag, "ok")])),
                Err(DescriptionRejection::UnknownLocale(tag.to_string())),
                "{tag:?}"
            );
        }
    }

    #[test]
    fn rejects_empty_and_whitespace_only_text() {
        for text in ["", "   ", "\u{3000}"] {
            assert!(matches!(
                validate_descriptions(&descs(&[("en", text)])),
                Err(DescriptionRejection::Empty(_))
            ));
        }
    }

    #[test]
    fn the_length_cap_counts_characters_not_bytes() {
        let ok = "字".repeat(MAX_DESCRIPTION_CHARS);
        assert!(ok.len() > MAX_DESCRIPTION_CHARS, "multi-byte on purpose");
        assert_eq!(validate_descriptions(&descs(&[("zh-Hant", &ok)])), Ok(()));
        let long = "a".repeat(MAX_DESCRIPTION_CHARS + 1);
        assert_eq!(
            validate_descriptions(&descs(&[("en", &long)])),
            Err(DescriptionRejection::TooLong {
                locale: "en".into(),
                chars: MAX_DESCRIPTION_CHARS + 1
            })
        );
    }

    #[test]
    fn rejects_every_control_character_including_newline_and_tab() {
        for c in (0u32..=0x1f).chain([0x7f]) {
            let text = format!("a{}b", char::from_u32(c).unwrap());
            assert!(
                matches!(
                    validate_descriptions(&descs(&[("en", &text)])),
                    Err(DescriptionRejection::ControlChar(_))
                ),
                "U+{c:04X}"
            );
        }
    }

    #[test]
    fn rejects_the_forbidden_tokens_a_pack_string_is_scanned_for() {
        for text in [
            "see url(https://evil.example/x)",
            "javascript:alert(1)",
            "java script:alert(1)",
            "<!ENTITY x SYSTEM 'file:///etc/passwd'>",
        ] {
            assert!(
                matches!(
                    validate_descriptions(&descs(&[("en", text)])),
                    Err(DescriptionRejection::Forbidden(_))
                ),
                "{text}"
            );
        }
        // Markup is not forbidden here: it is rendered as text, never as HTML.
        assert_eq!(
            validate_descriptions(&descs(&[("en", "Fast <b>&</b> bright")])),
            Ok(())
        );
    }

    #[test]
    fn theme_ids_are_a_boring_alphabet() {
        for ok in ["a", "hero", "my-theme_2", &"a".repeat(64)] {
            assert!(valid_theme_id(ok), "{ok}");
        }
        for bad in ["", "A", "a b", "../x", "a/b", &"a".repeat(65)] {
            assert!(!valid_theme_id(bad), "{bad}");
        }
    }

    // ── Pack-walker tests moved from the desktop's themes.rs ────────────────
    #[test]
    fn accepts_a_pack_shaped_like_the_built_ins() {
        let pack = json!({
            "id": "synthwave",
            "name": "Synthwave",
            "lanes": ["#ff00ff", "#00ffff"],
            "background": "linear-gradient(#000, #222)",
            "head": {
                "url": "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' \
                        width='22' height='20'><polygon points='11,1 20,19 2,19' \
                        fill='%232196f3'/></svg>",
                "svg": "<polygon points='11,1 20,19 2,19' fill='currentColor'/>",
                "width": 22,
                "height": 20
            },
            "node": { "normal": { "url": "data:image/svg+xml;utf8,<svg \
                        xmlns='http://www.w3.org/2000/svg'><circle r='11'/></svg>",
                      "width": 26, "height": 26 } }
        });
        assert_eq!(sanitize_pack(&pack), Ok(()));
    }

    #[test]
    fn rejects_the_whole_pack_for_one_hostile_inline_svg() {
        let pack = json!({
            "id": "evil",
            "head": { "svg": "<circle r='1' onload='alert(1)'/>", "width": 1, "height": 1 }
        });
        let err = sanitize_pack(&pack).expect_err("must be rejected");
        assert_eq!(err.path, "pack.head.svg");
        assert_eq!(err.reason, SvgRejection::Attribute("onload".into()));
    }

    #[test]
    fn rejects_the_whole_pack_for_one_hostile_data_uri_asset() {
        let pack = json!({
            "id": "evil",
            "node": { "normal": {
                "url": "data:image/svg+xml;utf8,%3Cscript%3Ealert(1)%3C/script%3E",
                "width": 1, "height": 1
            } }
        });
        let err = sanitize_pack(&pack).expect_err("must be rejected");
        assert_eq!(err.path, "pack.node.normal.url");
        assert_eq!(err.reason, SvgRejection::Element("script".into()));
    }

    #[test]
    fn rejects_a_css_url_fetch_hidden_in_a_background() {
        let pack = json!({ "id": "evil", "background": "url(https://evil.example/track.png)" });
        let err = sanitize_pack(&pack).expect_err("must be rejected");
        assert_eq!(
            err.reason.to_string(),
            "attribute `pack.background` contains forbidden `url(`"
        );
    }

    #[test]
    fn rejects_a_hostile_asset_nested_in_a_decor_sprite_array() {
        let pack = json!({
            "id": "evil",
            "decorOver": { "sprites": [
                { "asset": { "svg": "<circle r='1'/>", "width": 1, "height": 1 }, "x": 0, "y": 0 },
                { "asset": { "svg": "<foreignObject/>", "width": 1, "height": 1 }, "x": 1, "y": 1 }
            ] }
        });
        let err = sanitize_pack(&pack).expect_err("must be rejected");
        assert_eq!(err.path, "pack.decorOver.sprites[1].asset.svg");
        assert_eq!(err.reason, SvgRejection::Element("foreignObject".into()));
    }

    #[test]
    fn rejects_a_javascript_scheme_in_an_ordinary_looking_field() {
        let pack = json!({ "id": "evil", "text": { "fontFamily": "javascript:alert(1)" } });
        assert!(sanitize_pack(&pack).is_err());
    }

    #[test]
    fn rejects_an_entity_declaration_smuggled_into_a_plain_string() {
        let pack =
            json!({ "id": "evil", "description": "<!ENTITY xxe SYSTEM 'file:///etc/passwd'>" });
        assert!(sanitize_pack(&pack).is_err());
    }

    #[test]
    fn rejects_a_doctype_in_an_inline_svg() {
        let pack = json!({
            "id": "evil",
            "head": { "svg": "<!DOCTYPE svg><circle r='1'/>", "width": 1, "height": 1 }
        });
        assert_eq!(
            sanitize_pack(&pack).expect_err("must be rejected").reason,
            SvgRejection::Doctype
        );
    }

    #[test]
    fn rejects_a_pack_nested_beyond_the_depth_ceiling() {
        let mut v = json!("leaf");
        for _ in 0..(MAX_PACK_DEPTH + 2) {
            v = json!({ "n": v });
        }
        assert!(sanitize_pack(&v).is_err());
    }
}
