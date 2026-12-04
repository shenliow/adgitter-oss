//! DEBUG-ONLY local theme directory, so a developer can apply paid themes
//! without buying them or holding a licence that owns them.
//!
//! # Why this exists
//!
//! Paid themes are not bundled with the app: the pack is downloaded from the
//! API, which hands it only to a licence token that owns the theme. `pnpm dev`
//! has no such token (the dev plan unlock deliberately grants capabilities, not
//! an identity — see `dev_unlock.rs`), so the mock store could "buy" a theme but
//! never apply it. `VITE_DEV_THEMES_DIR` (same variable style, files and
//! precedence as `VITE_DEV_PLAN`; see `build.rs`) points the debug build at a
//! directory of theme manifests instead.
//!
//! # What it does
//!
//! With the variable set, in a debug build only:
//!
//! * `theme_catalog` returns a catalogue built from that directory (same row
//!   shape, `purchasable: false`, checksums from `theme_pack::checksum`,
//!   descriptions included) and flags it `dev_owned`, which makes the frontend
//!   treat every theme in it as owned;
//! * `theme_pack` / `theme_pack_update` for an id in that directory return the
//!   pack read from it, through the SAME [`verify_pack_body`] gate a download
//!   passes (size, id, checksum, sanitise) — a hostile manifest in the
//!   directory is refused exactly like a hostile server response.
//!
//! It touches no network, no licence token and no cache. It does not read,
//! fabricate or alter any licence or account identity (`dev_unlock.rs` explains
//! why an identity must never be faked: it would be stamped into git commits).
//! With the variable unset, nothing here runs and behaviour is unchanged.
//!
//! The variable NAME is public; pointing it at the private `themes/` directory
//! is a developer-local choice, and the directory is read at run time (editing
//! a manifest needs no rebuild; changing the variable does).
//!
//! # Never in a release build
//!
//! `mod dev_themes` is `#[cfg(debug_assertions)]`, so none of this is compiled
//! into a release binary, and the three call sites in `themes.rs` are guarded the
//! same way. The `compile_error!` below turns a deleted module guard into a
//! failed build, `build.rs` bakes nothing under `PROFILE=release`, and a test in
//! `themes.rs` asserts each guard is physically present.

#[cfg(not(debug_assertions))]
compile_error!(
    "dev_themes serves paid themes without a licence and must never be compiled \
     without debug_assertions — restore the #[cfg(debug_assertions)] on `mod dev_themes`"
);

use crate::themes::{
    filter_catalog, verify_pack_body, CatalogTheme, ThemeCatalog, ThemeError, ThemePackPayload,
    ThemePreview,
};
use serde::Deserialize;
use serde_json::Value;
use std::collections::BTreeMap;
use std::path::{Path, PathBuf};
use theme_pack::{checksum as pack_checksum, valid_theme_id};

/// Where the theme catalogue comes from this run.
#[derive(Debug, PartialEq, Eq)]
enum Source {
    /// The normal path: network, cache, licence-gated downloads.
    Normal,
    /// The developer's directory.
    Dir(PathBuf),
}

/// The decision rule, with the baked value passed in (`option_env!` resolves at
/// compile time and cannot be varied per test — see `dev_unlock::parse_plan`).
/// Unset and empty both mean the normal path.
fn source(baked: Option<&str>) -> Source {
    match baked.map(str::trim) {
        Some(dir) if !dir.is_empty() => Source::Dir(PathBuf::from(dir)),
        _ => Source::Normal,
    }
}

/// The dev directory, or `None` for the normal path.
pub(crate) fn dir() -> Option<PathBuf> {
    match source(option_env!("ADGITTER_DEV_THEMES_DIR")) {
        Source::Dir(d) => Some(d),
        Source::Normal => None,
    }
}

/// Say so, loudly, at startup — a silent override is how a developer ends up
/// believing the store works for everyone because it worked for them. `warn!`
/// because the default filter is `adgitter=info,warn`.
pub(crate) fn log_status() {
    let Some(raw) = option_env!("ADGITTER_DEV_THEMES_DIR") else {
        return; // not set: a normal dev build. Stay quiet.
    };
    match source(Some(raw)) {
        Source::Dir(d) => tracing::warn!(
            dir = %d.display(),
            "DEV THEMES ACTIVE — the theme catalogue and packs come from this local \
             directory and every theme in it is treated as owned, WITHOUT a purchase \
             or licence (VITE_DEV_THEMES_DIR in the repo-root .env.development). \
             Debug build only. Unset it and rebuild to test the real store."
        ),
        Source::Normal => tracing::warn!(
            "VITE_DEV_THEMES_DIR is set but EMPTY — the dev theme directory is OFF. An \
             empty value in .env.development shadows a real one in .env."
        ),
    }
}

/// The store-facing shape of a manifest file. Deliberately lenient about fields
/// this module does not use (the API's own `ThemeManifest` is stricter and lives
/// in the private service): the point is to feed the same checks a download gets,
/// not to re-implement the authoring rules.
#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct DevManifest {
    id: String,
    kind: String,
    name: String,
    price_usd: f64,
    preview: ThemePreview,
    #[serde(default)]
    descriptions: BTreeMap<String, String>,
    pack: Value,
}

impl DevManifest {
    /// The envelope a server would send for this theme's pack.
    fn payload_body(&self) -> Result<String, String> {
        if !valid_theme_id(&self.id) {
            return Err(format!("id `{}` is not a valid theme id", self.id));
        }
        if self.kind != "app" && self.kind != "graph" {
            return Err(format!("kind `{}` is neither `app` nor `graph`", self.kind));
        }
        if !(3..=5).contains(&self.preview.swatches.len()) {
            return Err("preview.swatches must hold 3-5 colours".into());
        }
        if self.pack.get("id").and_then(Value::as_str) != Some(self.id.as_str()) {
            return Err("pack id does not match the manifest id".into());
        }
        serde_json::to_string(&ThemePackPayload {
            id: self.id.clone(),
            kind: self.kind.clone(),
            name: self.name.clone(),
            checksum: pack_checksum(&self.pack),
            pack: self.pack.clone(),
        })
        .map_err(|e| e.to_string())
    }

    /// Run the manifest through the download gate and return the vetted pack.
    fn vetted(&self) -> Result<ThemePackPayload, ThemeError> {
        let body = self
            .payload_body()
            .map_err(|why| ThemeError::rejected(&self.id, why))?;
        verify_pack_body(&self.id, &body)
    }
}

/// Every `*.json` directly inside `dir`, in file-name order, parsed. A file that
/// does not parse is reported and skipped (subdirectories such as `assets/` are
/// ignored, like the API's directory source).
fn read_manifests(dir: &Path) -> Result<Vec<DevManifest>, String> {
    let mut files: Vec<PathBuf> = std::fs::read_dir(dir)
        .map_err(|e| format!("{}: {e}", dir.display()))?
        .filter_map(Result::ok)
        .filter(|e| e.file_type().is_ok_and(|t| t.is_file()))
        .map(|e| e.path())
        .filter(|p| p.extension().is_some_and(|x| x == "json"))
        .collect();
    files.sort();

    let mut out = Vec::new();
    for path in files {
        let parsed = std::fs::read_to_string(&path)
            .map_err(|e| e.to_string())
            .and_then(|s| serde_json::from_str::<DevManifest>(&s).map_err(|e| e.to_string()));
        match parsed {
            Ok(m) => out.push(m),
            Err(reason) => tracing::warn!(
                file = %path.display(), %reason, "dev themes: skipping a file that is not a theme manifest"
            ),
        }
    }
    Ok(out)
}

/// The catalogue for `dir`: one row per manifest that passes the download gate
/// and the catalogue's own preview/description rules. `Err` only when the
/// directory cannot be read.
pub(crate) fn catalog_from(dir: &Path) -> Result<ThemeCatalog, String> {
    let mut themes: Vec<CatalogTheme> = Vec::new();
    for m in read_manifests(dir)? {
        if themes.iter().any(|t| t.id == m.id) {
            tracing::warn!(theme = %m.id, "dev themes: duplicate id, keeping the first");
            continue;
        }
        match m.vetted() {
            Ok(payload) => themes.push(CatalogTheme {
                id: m.id.clone(),
                kind: m.kind.clone(),
                name: m.name.clone(),
                price_usd: m.price_usd,
                preview: m.preview,
                checksum: payload.checksum,
                purchasable: false,
                descriptions: m.descriptions,
                update_available: false,
            }),
            Err(err) => {
                tracing::warn!(theme = %m.id, code = err.code, message = %err.message, "dev themes: manifest refused")
            }
        }
    }
    Ok(filter_catalog(ThemeCatalog {
        version: version_of(&themes),
        themes,
        dev_owned: true,
    }))
}

/// The pack for `id` from `dir`, or `None` when the directory has no such theme
/// (the caller then takes the normal path). `Some(Err(..))` when it has one that
/// fails the download gate.
pub(crate) fn pack_from(dir: &Path, id: &str) -> Option<Result<ThemePackPayload, ThemeError>> {
    let manifests = read_manifests(dir).ok()?;
    let m = manifests.iter().find(|m| m.id == id)?;
    Some(m.vetted())
}

/// A stable stamp of the directory's current content.
fn version_of(themes: &[CatalogTheme]) -> String {
    use sha2::{Digest, Sha256};
    let mut h = Sha256::new();
    for t in themes {
        h.update(t.id.as_bytes());
        h.update(b"\n");
        h.update(t.checksum.as_bytes());
        h.update(b"\n");
    }
    format!("dev-{:x}", h.finalize())[..16].to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn manifest(id: &str, vars: Value, descriptions: Value) -> String {
        json!({
            "id": id, "kind": "app", "name": id, "priceUsd": 1.5,
            "preview": { "swatches": ["#000000", "#111111", "#222222"] },
            "descriptions": descriptions,
            "pack": { "id": id, "name": id, "vars": vars }
        })
        .to_string()
    }

    fn dir_with(files: &[(&str, String)]) -> tempfile::TempDir {
        let d = tempfile::tempdir().unwrap();
        for (name, body) in files {
            std::fs::write(d.path().join(name), body).unwrap();
        }
        d
    }

    #[test]
    fn unset_or_empty_means_the_normal_path() {
        assert_eq!(source(None), Source::Normal);
        assert_eq!(source(Some("")), Source::Normal);
        assert_eq!(source(Some("  ")), Source::Normal);
        assert_eq!(
            source(Some("/x/themes")),
            Source::Dir(PathBuf::from("/x/themes"))
        );
    }

    #[test]
    fn lists_every_manifest_with_the_checksum_of_its_pack() {
        let vars_a = json!({ "select-ring": "#2dd4bf" });
        let vars_b = json!({ "select-ring": "#ff00ff" });
        let d = dir_with(&[
            (
                "a.json",
                manifest(
                    "a",
                    vars_a.clone(),
                    json!({ "en": "Calm.", "zh-Hant": "沉靜。" }),
                ),
            ),
            ("b.json", manifest("b", vars_b.clone(), json!({}))),
            ("notes.txt", "ignored".into()),
            ("broken.json", "{ not json".into()),
        ]);
        std::fs::create_dir(d.path().join("assets")).unwrap();
        std::fs::write(d.path().join("assets").join("c.json"), "{}").unwrap();

        let cat = catalog_from(d.path()).unwrap();
        assert!(
            cat.dev_owned,
            "the frontend is told this is the dev catalogue"
        );
        assert!(cat.version.starts_with("dev-"));
        let ids: Vec<&str> = cat.themes.iter().map(|t| t.id.as_str()).collect();
        assert_eq!(ids, ["a", "b"]);

        let a = &cat.themes[0];
        let expected = pack_checksum(&json!({ "id": "a", "name": "a", "vars": vars_a }));
        assert_eq!(a.checksum, expected);
        assert!(!a.purchasable);
        assert!(!a.update_available);
        assert_eq!(a.price_usd, 1.5);
        assert_eq!(a.descriptions["zh-Hant"], "沉靜。");
        assert_eq!(
            cat.themes[1].checksum,
            pack_checksum(&json!({ "id": "b", "name": "b", "vars": vars_b }))
        );
    }

    #[test]
    fn a_pack_comes_from_the_directory_with_the_catalogue_checksum() {
        let d = dir_with(&[(
            "a.json",
            manifest("a", json!({ "k": "#123456" }), json!({})),
        )]);
        let cat = catalog_from(d.path()).unwrap();
        let payload = pack_from(d.path(), "a")
            .expect("listed")
            .expect("passes the gate");
        assert_eq!(payload.id, "a");
        assert_eq!(payload.kind, "app");
        assert_eq!(payload.checksum, cat.themes[0].checksum);
        assert_eq!(payload.pack["vars"]["k"], json!("#123456"));
        // Unknown id: not ours — the caller falls through to the normal path.
        assert!(pack_from(d.path(), "other").is_none());
    }

    #[test]
    fn a_hostile_manifest_is_refused_by_the_same_sanitiser_as_a_download() {
        let hostile = manifest(
            "evil",
            json!({ "bg": "url(https://evil.example/track.png)" }),
            json!({}),
        );
        let d = dir_with(&[
            ("evil.json", hostile),
            (
                "good.json",
                manifest("good", json!({ "k": "#123456" }), json!({})),
            ),
        ]);
        let ids: Vec<String> = catalog_from(d.path())
            .unwrap()
            .themes
            .into_iter()
            .map(|t| t.id)
            .collect();
        assert_eq!(
            ids,
            ["good"],
            "the bad row is dropped, the rest still served"
        );
        let err = pack_from(d.path(), "evil")
            .expect("listed in the dir")
            .expect_err("refused");
        assert_eq!(err.code, "THEME_REJECTED");
    }

    #[test]
    fn manifests_that_break_the_authoring_rules_are_refused() {
        let mut wrong_pack_id: Value =
            serde_json::from_str(&manifest("a", json!({}), json!({}))).unwrap();
        wrong_pack_id["pack"]["id"] = json!("b");
        let mut bad_kind: Value =
            serde_json::from_str(&manifest("c", json!({}), json!({}))).unwrap();
        bad_kind["kind"] = json!("font");
        let mut few_swatches: Value =
            serde_json::from_str(&manifest("d", json!({}), json!({}))).unwrap();
        few_swatches["preview"]["swatches"] = json!(["#000"]);
        let d = dir_with(&[
            ("a.json", wrong_pack_id.to_string()),
            ("c.json", bad_kind.to_string()),
            ("d.json", few_swatches.to_string()),
            ("Bad Id.json", manifest("Bad Id", json!({}), json!({}))),
        ]);
        assert!(catalog_from(d.path()).unwrap().themes.is_empty());
    }

    #[test]
    fn a_manifest_with_bad_descriptions_is_dropped_from_the_catalogue() {
        let d = dir_with(&[
            (
                "a.json",
                manifest("a", json!({}), json!({ "xx": "unknown locale" })),
            ),
            (
                "b.json",
                manifest("b", json!({}), json!({ "en": "javascript:alert(1)" })),
            ),
            ("c.json", manifest("c", json!({}), json!({ "en": "fine" }))),
        ]);
        let ids: Vec<String> = catalog_from(d.path())
            .unwrap()
            .themes
            .into_iter()
            .map(|t| t.id)
            .collect();
        assert_eq!(ids, ["c"]);
    }

    #[test]
    fn an_unreadable_directory_is_an_error_not_an_empty_store() {
        let d = tempfile::tempdir().unwrap();
        assert!(catalog_from(&d.path().join("missing")).is_err());
        assert!(pack_from(&d.path().join("missing"), "a").is_none());
    }

    #[test]
    fn the_first_of_two_manifests_with_one_id_wins() {
        let d = dir_with(&[
            (
                "1.json",
                manifest("same", json!({ "k": "#111111" }), json!({})),
            ),
            (
                "2.json",
                manifest("same", json!({ "k": "#222222" }), json!({})),
            ),
        ]);
        let cat = catalog_from(d.path()).unwrap();
        assert_eq!(cat.themes.len(), 1);
        let p = pack_from(d.path(), "same").unwrap().unwrap();
        assert_eq!(p.pack["vars"]["k"], json!("#111111"));
    }
}
