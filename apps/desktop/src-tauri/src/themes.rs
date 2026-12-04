//! Remote theme catalog + gated pack delivery.
//!
//! Themes used to be hardcoded in TypeScript and shipped inside the executable,
//! so adding one meant shipping an app release. Here the catalog and the packs
//! both come from the license server, and the desktop keeps a local cache so an
//! owned theme keeps working offline.
//!
//! Two IPC commands:
//!
//! * [`theme_catalog`] — public, no auth. Served from cache inside a 24 h TTL,
//!   otherwise fetched. A network failure falls back to the last cached
//!   catalog; with no cache at all it returns an empty list, which the UI reads
//!   as "show the built-ins only".
//! * [`theme_pack`] — **cache first**. On a miss it reads the persisted license
//!   token (the same `stored_token` path `create_checkout` uses), returns
//!   `NOT_SIGNED_IN` when there is none, and otherwise downloads, verifies,
//!   sanitises, caches and returns.
//!
//! Both run over IPC with `reqwest` rather than `fetch` from the WebView. That
//! is deliberate: the bytes arrive through IPC and are handed to the page as
//! data URIs, so **no CSP change is needed** — no new `connect-src` or
//! `img-src` origin has to be opened up.
//!
//! ## Cache shape (`themes.json`, tauri-plugin-store)
//!
//! ```json
//! {
//!   "catalog": { "fetchedAt": 1760000000, "payload": { … } },
//!   "packs": { "aurora": { "fetchedAt": …, "checksum": "sha256:…",
//!                          "kind": "app", "name": "Aurora", "pack": { … } } }
//! }
//! ```
//!
//! A cached **pack never expires** — a theme you paid for must keep working
//! offline forever. Only the catalog carries a TTL.

use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::collections::BTreeMap;
use std::time::{SystemTime, UNIX_EPOCH};
use tauri::AppHandle;
use theme_pack::{
    check_value, checksum as pack_checksum, sanitize_pack, validate_data_uri,
    validate_descriptions, SvgRejection, MAX_PACK_BYTES,
};

/// plugin-store file holding the theme cache. Separate from `license.json` /
/// `device.json` because it is pure derived data: deleting it costs a re-fetch
/// and nothing else.
const THEMES_FILE: &str = "themes.json";
const CATALOG_KEY: &str = "catalog";
const PACKS_KEY: &str = "packs";

/// How long a cached catalog is served without re-fetching.
const CATALOG_TTL_SECS: u64 = 24 * 60 * 60;

// ── Wire types (verbatim from the approved contract) ────────────────────────

/// `GET /themes/catalog` — public.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ThemeCatalog {
    pub version: String,
    pub themes: Vec<CatalogTheme>,
    /// DEBUG BUILDS ONLY: true when this catalogue was built from the local
    /// `VITE_DEV_THEMES_DIR` directory (`dev_themes.rs`), telling the frontend
    /// to treat every theme in it as owned. Always `false` from the network and
    /// from the cache: `skip_deserializing` means no server (or tampered cache)
    /// can ever set it, and only the debug-only dev module constructs `true`.
    #[serde(default, skip_deserializing)]
    pub dev_owned: bool,
}

impl ThemeCatalog {
    /// The "no catalog anywhere" answer: an empty list, which the UI treats as
    /// "built-ins only" rather than as an error.
    fn empty() -> Self {
        Self {
            version: String::new(),
            themes: Vec::new(),
            dev_owned: false,
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CatalogTheme {
    pub id: String,
    /// `"app"` or `"graph"`.
    pub kind: String,
    pub name: String,
    pub price_usd: f64,
    pub preview: ThemePreview,
    pub checksum: String,
    /// Whether the server deployment has a Polar product mapped for this theme
    /// and can therefore actually sell it.
    ///
    /// Defaults to `true` when absent: an older server — or a catalog cached
    /// before this field existed — says nothing about purchasability, and
    /// silently greying out every Buy button on that evidence would be a worse
    /// lie than the one this field exists to fix. A wrong `true` still fails
    /// safely at `/checkout`, which is exactly today's behaviour.
    #[serde(default = "purchasable_default")]
    pub purchasable: bool,
    /// Localised store description (BCP 47 tag -> plain text), a manifest-level
    /// field the server forwards verbatim. Absent from an older server or a
    /// catalogue cached before the field existed, hence `default`. Validated by
    /// the shared `theme_pack::validate_descriptions` ([`filter_catalog`]).
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    pub descriptions: BTreeMap<String, String>,
    /// True iff a pack for this id is in the local cache and its stored
    /// checksum differs from `checksum` above.
    ///
    /// **Derived, never stored**: it is computed from the current pack cache on
    /// every [`theme_catalog`] call (see [`annotate_updates`]). `skip_deserializing`
    /// guarantees that neither the wire nor the cached catalogue can smuggle a
    /// stale value in — a catalogue served from the 24 h cache is annotated
    /// against today's packs, and the flag flips the moment an update lands.
    #[serde(default, skip_deserializing)]
    pub update_available: bool,
}

fn purchasable_default() -> bool {
    true
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ThemePreview {
    /// 3–5 hex colours.
    #[serde(default)]
    pub swatches: Vec<String>,
    /// One representative asset, `kind: "graph"` only.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub node_url: Option<String>,
}

/// `GET /themes/{id}/pack` — requires `Authorization: Bearer <license token>`.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ThemePackPayload {
    pub id: String,
    pub kind: String,
    pub name: String,
    pub checksum: String,
    /// Byte-for-byte the shape the frontend already consumes (`ThemePack` /
    /// `GraphThemePack`). Kept as opaque JSON here: this change introduces a
    /// new delivery path, not a new theme *format*, so Rust has no reason to
    /// model every field — only to prove the asset strings inside are safe.
    pub pack: Value,
}

// ── Cache records ───────────────────────────────────────────────────────────

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CachedCatalog {
    fetched_at: u64,
    payload: ThemeCatalog,
}

/// A cached pack.
///
/// `checksum` is the server's own value, and it is also what the on-read
/// verification recomputes and compares against — the two sides agree because
/// the hash rule is pinned on both: sha256 over the `pack` value serialised
/// compactly with object keys in lexicographic order (see [`pack_checksum`]).
///
/// `kind` and `name` are stored alongside because a cache hit has to answer
/// with a complete [`ThemePackPayload`] while offline, and neither can be
/// recovered from the pack body or from a catalog that may not be cached.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CachedPack {
    fetched_at: u64,
    checksum: String,
    kind: String,
    name: String,
    pack: Value,
}

impl CachedPack {
    fn from_payload(payload: &ThemePackPayload, now: u64) -> Self {
        Self {
            fetched_at: now,
            checksum: payload.checksum.clone(),
            kind: payload.kind.clone(),
            name: payload.name.clone(),
            pack: payload.pack.clone(),
        }
    }

    fn into_payload(self, id: &str) -> ThemePackPayload {
        ThemePackPayload {
            id: id.to_string(),
            kind: self.kind,
            name: self.name,
            checksum: self.checksum,
            pack: self.pack,
        }
    }
}

// ── Pure decision logic (unit-testable without a running Tauri app) ─────────

/// Whether a catalog cached at `fetched_at` may still be served at `now`.
/// A clock that has gone backwards makes the entry look "from the future";
/// treat that as stale rather than as valid forever.
fn catalog_is_fresh(fetched_at: u64, now: u64) -> bool {
    now >= fetched_at && now - fetched_at < CATALOG_TTL_SECS
}

/// What [`theme_catalog`] should do before touching the network.
#[derive(Debug, Clone, PartialEq)]
enum CatalogAction {
    /// Serve this cached payload as-is.
    Serve(ThemeCatalog),
    /// Go to the network.
    Fetch,
}

fn catalog_action(cached: Option<&CachedCatalog>, force_refresh: bool, now: u64) -> CatalogAction {
    match cached {
        Some(c) if !force_refresh && catalog_is_fresh(c.fetched_at, now) => {
            CatalogAction::Serve(c.payload.clone())
        }
        _ => CatalogAction::Fetch,
    }
}

/// What [`theme_pack`] should do. **Cache first** — a cached pack is served
/// without a network round trip and without a license check, because a theme
/// already downloaded is a theme already paid for, and it has to keep working
/// offline forever.
#[derive(Debug, Clone, PartialEq)]
enum PackSource {
    Cache(Box<ThemePackPayload>),
    Download,
}

fn pack_source(cached: Option<CachedPack>, id: &str) -> PackSource {
    match cached {
        // Verify the checksum before trusting the bytes: this catches a
        // truncated or corrupted cache file. A user who deliberately edits
        // their own app-data is outside the threat model (the project is
        // Apache-2.0 — they can patch the binary). A mismatch is not an error,
        // just a miss: fall through and re-download.
        Some(c) if pack_checksum(&c.pack) == c.checksum => {
            PackSource::Cache(Box::new(c.into_payload(id)))
        }
        _ => PackSource::Download,
    }
}

/// Set `update_available` on every entry from the checksums of the packs
/// currently cached (`id -> stored checksum`). Pure; called on every
/// [`theme_catalog`] answer, including ones served from the catalogue cache.
fn annotate_updates(
    mut catalog: ThemeCatalog,
    cached_checksums: &std::collections::HashMap<String, String>,
) -> ThemeCatalog {
    for t in &mut catalog.themes {
        t.update_available = cached_checksums
            .get(&t.id)
            .is_some_and(|stored| *stored != t.checksum);
    }
    catalog
}

/// Drop catalog entries whose preview asset or descriptions would be unsafe to
/// show.
///
/// Unlike a pack — where one bad field rejects the lot, because a partly
/// stripped theme misrepresents its author — a catalog is a *list*, and taking
/// the whole store offline over one malformed row would be a worse outcome than
/// hiding that row. So a bad entry is dropped and logged, and the rest of the
/// store still works.
pub(crate) fn filter_catalog(mut catalog: ThemeCatalog) -> ThemeCatalog {
    catalog.themes.retain(|t| match preview_is_safe(t) {
        Ok(()) => true,
        Err(reason) => {
            tracing::warn!(theme = %t.id, %reason, "dropping catalog entry that failed validation");
            false
        }
    });
    catalog
}

/// Everything about a catalogue row the UI will render: preview assets, then
/// the descriptions (same validator the API runs at load — fail closed here as
/// well, so a compromised server cannot push text the publisher would refuse).
fn preview_is_safe(theme: &CatalogTheme) -> Result<(), String> {
    for (i, swatch) in theme.preview.swatches.iter().enumerate() {
        check_value(&format!("preview.swatches[{i}]"), swatch).map_err(|e| e.to_string())?;
    }
    if let Some(url) = &theme.preview.node_url {
        validate_data_uri(url).map_err(|e: SvgRejection| e.to_string())?;
    }
    validate_descriptions(&theme.descriptions).map_err(|e| e.to_string())
}

// ── Store access ────────────────────────────────────────────────────────────

fn now_secs() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn read_cached_catalog(app: &AppHandle) -> Option<CachedCatalog> {
    use tauri_plugin_store::StoreExt;
    let store = app.store(THEMES_FILE).ok()?;
    let raw = store.get(CATALOG_KEY)?;
    serde_json::from_value(raw).ok()
}

fn write_cached_catalog(app: &AppHandle, entry: &CachedCatalog) {
    use tauri_plugin_store::StoreExt;
    // A cache-write miss only costs a re-fetch next launch, so failures are
    // swallowed rather than surfaced.
    if let Ok(store) = app.store(THEMES_FILE) {
        if let Ok(v) = serde_json::to_value(entry) {
            store.set(CATALOG_KEY, v);
            let _ = store.save();
        }
    }
}

fn read_cached_pack(app: &AppHandle, id: &str) -> Option<CachedPack> {
    use tauri_plugin_store::StoreExt;
    let store = app.store(THEMES_FILE).ok()?;
    let packs = store.get(PACKS_KEY)?;
    let entry = packs.get(id)?.clone();
    serde_json::from_value(entry).ok()
}

fn write_cached_pack(app: &AppHandle, id: &str, entry: &CachedPack) {
    use tauri_plugin_store::StoreExt;
    let Ok(store) = app.store(THEMES_FILE) else {
        return;
    };
    let mut packs = match store.get(PACKS_KEY) {
        Some(Value::Object(m)) => m,
        _ => serde_json::Map::new(),
    };
    let Ok(v) = serde_json::to_value(entry) else {
        return;
    };
    packs.insert(id.to_string(), v);
    store.set(PACKS_KEY, Value::Object(packs));
    let _ = store.save();
}

/// `id -> stored checksum` for every cached pack.
fn cached_pack_checksums(app: &AppHandle) -> std::collections::HashMap<String, String> {
    use tauri_plugin_store::StoreExt;
    let mut out = std::collections::HashMap::new();
    let Ok(store) = app.store(THEMES_FILE) else {
        return out;
    };
    if let Some(Value::Object(packs)) = store.get(PACKS_KEY) {
        for (id, entry) in packs {
            if let Some(c) = entry.get("checksum").and_then(Value::as_str) {
                out.insert(id, c.to_string());
            }
        }
    }
    out
}

/// Where a verified pack is written. A trait so the update path's
/// "failure leaves the cache untouched" guarantee is testable without a Tauri
/// app; the real implementation is the plugin store.
trait PackStore {
    fn put(&self, id: &str, entry: &CachedPack);
}

impl PackStore for AppHandle {
    fn put(&self, id: &str, entry: &CachedPack) {
        write_cached_pack(self, id, entry);
    }
}

// ── Errors ──────────────────────────────────────────────────────────────────

/// Why [`theme_pack`] could not produce a pack.
///
/// Serialises as `{ code, message }` — the same shape `AdgitterError` uses, so
/// the frontend's existing `isAdgitterError` guard recognises it and switches on
/// `code` rather than parsing prose. A dedicated type (rather than folding
/// everything into `AdgitterError::Internal`) is what lets the UI tell "you
/// don't own this yet" apart from "you're offline" apart from "sign in" —
/// three different things to say to the user, and only one of them is a fault.
///
/// The codes mirror what the license server returns so the desktop does not invent
/// a second vocabulary for the same conditions.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct ThemeError {
    pub code: &'static str,
    pub message: String,
}

impl ThemeError {
    /// No license on disk. Reuses the existing `NOT_SIGNED_IN` code verbatim so
    /// the established sign-in-and-retry handling applies unchanged.
    fn not_signed_in() -> Self {
        Self {
            code: "NOT_SIGNED_IN",
            message: "not signed in — sign in to continue".into(),
        }
    }
    /// 403: a valid license whose `ownedThemes` does not include this theme.
    fn not_owned(id: &str) -> Self {
        Self {
            code: "THEME_NOT_OWNED",
            message: format!("theme `{id}` is not owned by this license"),
        }
    }
    /// 404: no such theme in the catalog.
    fn not_found(id: &str) -> Self {
        Self {
            code: "THEME_NOT_FOUND",
            message: format!("theme `{id}` does not exist"),
        }
    }
    /// The pack failed sanitisation, its checksum did not match, or it was
    /// otherwise malformed. Never cached.
    pub(crate) fn rejected(id: &str, why: impl std::fmt::Display) -> Self {
        Self {
            code: "THEME_REJECTED",
            message: format!("theme `{id}` was rejected: {why}"),
        }
    }
    /// Network/transport failure — the recoverable "you're offline" case.
    pub(crate) fn unavailable(id: &str, why: impl std::fmt::Display) -> Self {
        Self {
            code: "THEME_UNAVAILABLE",
            message: format!("theme `{id}` could not be downloaded: {why}"),
        }
    }
}

// ── IPC commands ────────────────────────────────────────────────────────────

/// The purchasable theme catalog. Public — browsing the store has to work
/// signed out, since that is how someone decides to buy.
///
/// Served from the cache inside its 24 h TTL (`force_refresh` skips the TTL).
/// On a network failure the last cached catalog is returned, and with no cache
/// at all an empty list — never an error, because a store that cannot reach the
/// server should degrade to "built-in themes only", not to a broken dialog.
#[tauri::command]
pub async fn theme_catalog(
    app: AppHandle,
    force_refresh: bool,
) -> Result<ThemeCatalog, ThemeError> {
    // DEBUG BUILDS ONLY, and only with `VITE_DEV_THEMES_DIR` set: the catalogue
    // is the local directory's. No network, no cache (`dev_themes.rs`).
    #[cfg(debug_assertions)]
    if let Some(dir) = crate::dev_themes::dir() {
        match crate::dev_themes::catalog_from(&dir) {
            Ok(catalog) => return Ok(catalog),
            Err(err) => {
                tracing::warn!(%err, "dev theme directory unreadable; using the normal catalogue")
            }
        }
    }

    let cached = read_cached_catalog(&app);
    if let CatalogAction::Serve(payload) =
        catalog_action(cached.as_ref(), force_refresh, now_secs())
    {
        return Ok(annotate_updates(payload, &cached_pack_checksums(&app)));
    }

    match fetch_catalog().await {
        Ok(fresh) => {
            let fresh = filter_catalog(fresh);
            write_cached_catalog(
                &app,
                &CachedCatalog {
                    fetched_at: now_secs(),
                    payload: fresh.clone(),
                },
            );
            Ok(annotate_updates(fresh, &cached_pack_checksums(&app)))
        }
        Err(err) => {
            tracing::warn!(%err, "theme catalog fetch failed; falling back to cache");
            Ok(annotate_updates(
                cached
                    .map(|c| c.payload)
                    .unwrap_or_else(ThemeCatalog::empty),
                &cached_pack_checksums(&app),
            ))
        }
    }
}

async fn fetch_catalog() -> Result<ThemeCatalog, String> {
    let url = format!(
        "{}/themes/catalog",
        crate::commands::api_base().trim_end_matches('/')
    );
    let resp = reqwest::Client::new()
        .get(&url)
        .send()
        .await
        .map_err(|e| format!("catalog request failed: {e}"))?;
    if !resp.status().is_success() {
        return Err(format!("catalog rejected ({})", resp.status()));
    }
    resp.json::<ThemeCatalog>()
        .await
        .map_err(|e| format!("catalog parse failed: {e}"))
}

/// A full theme pack, ready for the frontend's existing theme engine.
///
/// **Cache first**: an already-downloaded pack is returned straight from
/// `themes.json` with no network call and no license check — you own it, and it
/// must keep working offline forever.
///
/// On a miss this needs an identity, so it reads the persisted license token
/// (the same `stored_token` path `create_checkout` uses) and returns
/// `NOT_SIGNED_IN` when there is none — a recoverable state the UI answers by
/// launching sign-in, not an internal fault. Otherwise it downloads,
/// **verifies and sanitises before caching** (so the cache can only ever hold
/// vetted markup), stores, and returns.
#[tauri::command]
pub async fn theme_pack(app: AppHandle, id: String) -> Result<ThemePackPayload, ThemeError> {
    // DEBUG BUILDS ONLY (`VITE_DEV_THEMES_DIR`): a theme in the local directory
    // is read from it — through the same `verify_pack_body` gate — and touches
    // no cache, token or licence identity (see `dev_themes.rs`).
    #[cfg(debug_assertions)]
    if let Some(dir) = crate::dev_themes::dir() {
        if let Some(result) = crate::dev_themes::pack_from(&dir, &id) {
            return result;
        }
    }

    if let PackSource::Cache(payload) = pack_source(read_cached_pack(&app, &id), &id) {
        return Ok(*payload);
    }

    let token = crate::commands::stored_token(&app).ok_or_else(ThemeError::not_signed_in)?;
    let payload = download_pack(&id, &token).await?;

    write_cached_pack(&app, &id, &CachedPack::from_payload(&payload, now_secs()));
    Ok(payload)
}

/// Re-download a theme that is already cached — the "Update" action.
///
/// Licence-gated exactly like a first download (the cache-first shortcut in
/// [`theme_pack`] deliberately does not apply), and it goes through the same
/// [`verify_pack_body`] gate (size → id → checksum → sanitise). Only a pack
/// that passes everything replaces the cached one; on **any** failure — offline,
/// signed out, not owned, checksum mismatch, sanitiser rejection — the cached
/// pack is left byte-for-byte as it was and keeps working.
#[tauri::command]
pub async fn theme_pack_update(app: AppHandle, id: String) -> Result<ThemePackPayload, ThemeError> {
    // DEBUG BUILDS ONLY: re-read from the dev directory; see `theme_pack`.
    #[cfg(debug_assertions)]
    if let Some(dir) = crate::dev_themes::dir() {
        if let Some(result) = crate::dev_themes::pack_from(&dir, &id) {
            return result;
        }
    }

    let body = match crate::commands::stored_token(&app) {
        None => Err(ThemeError::not_signed_in()),
        Some(token) => fetch_pack_body(&id, &token).await,
    };
    commit_update(&app, &id, now_secs(), body)
}

/// Verify a freshly fetched body and, only if it passes, replace the cached
/// pack. The single place the update path writes.
fn commit_update(
    store: &impl PackStore,
    id: &str,
    now: u64,
    body: Result<String, ThemeError>,
) -> Result<ThemePackPayload, ThemeError> {
    let payload = verify_pack_body(id, &body?)?;
    store.put(id, &CachedPack::from_payload(&payload, now));
    Ok(payload)
}

async fn download_pack(id: &str, token: &str) -> Result<ThemePackPayload, ThemeError> {
    verify_pack_body(id, &fetch_pack_body(id, token).await?)
}

/// The network half of a pack download: the raw response body, unverified.
async fn fetch_pack_body(id: &str, token: &str) -> Result<String, ThemeError> {
    let url = format!(
        "{}/themes/{}/pack",
        crate::commands::api_base().trim_end_matches('/'),
        urlencoding(id)
    );
    let resp = reqwest::Client::new()
        .get(&url)
        .bearer_auth(token)
        .send()
        .await
        .map_err(|e| ThemeError::unavailable(id, e))?;

    let status = resp.status();
    if !status.is_success() {
        return Err(status_error(id, status.as_u16()));
    }

    resp.text()
        .await
        .map_err(|e| ThemeError::unavailable(id, e))
}

/// Everything that happens to a downloaded pack body before it may be cached:
/// size cap -> parse -> id match -> checksum -> sanitise. Split out of
/// [`download_pack`] so the same path is exercised by tests without a network.
pub(crate) fn verify_pack_body(id: &str, body: &str) -> Result<ThemePackPayload, ThemeError> {
    if body.len() > MAX_PACK_BYTES {
        return Err(ThemeError::rejected(id, "pack exceeds the size limit"));
    }
    let payload: ThemePackPayload =
        serde_json::from_str(body).map_err(|e| ThemeError::rejected(id, e))?;

    if payload.id != id {
        return Err(ThemeError::rejected(
            id,
            format!("server returned `{}`", payload.id),
        ));
    }

    // Both ends hash the same bytes by agreement (see `theme_pack::checksum`),
    // so a mismatch here is real: a corrupted transfer or a tampered payload.
    let computed = pack_checksum(&payload.pack);
    if computed != payload.checksum {
        return Err(ThemeError::rejected(
            id,
            format!(
                "checksum mismatch (expected {}, got {computed})",
                payload.checksum
            ),
        ));
    }

    // Sanitise BEFORE the caller can cache it, so nothing unvetted is ever
    // written to disk. A pack that fails is refused outright and not cached.
    sanitize_pack(&payload.pack).map_err(|e| ThemeError::rejected(id, e))?;

    Ok(payload)
}

/// Map the contract's HTTP statuses onto the codes the UI switches on.
///
/// Per the contract: **401** missing/invalid license token · **403** a valid
/// token whose `ownedThemes` lacks this id · **404** unknown id. A 401 is
/// genuinely "sign in again", so it collapses onto the existing recoverable
/// `NOT_SIGNED_IN` code the sign-in flow already handles.
fn status_error(id: &str, status: u16) -> ThemeError {
    match status {
        401 => ThemeError::not_signed_in(),
        403 => ThemeError::not_owned(id),
        404 => ThemeError::not_found(id),
        other => ThemeError::unavailable(id, format!("server returned HTTP {other}")),
    }
}

/// Percent-encode a theme id for use as a path segment. Ids are slugs today,
/// but the id reaches here from the frontend, so it is encoded rather than
/// trusted to be path-safe.
fn urlencoding(id: &str) -> String {
    use percent_encoding::{utf8_percent_encode, NON_ALPHANUMERIC};
    utf8_percent_encode(id, NON_ALPHANUMERIC).to_string()
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    fn catalog(version: &str) -> ThemeCatalog {
        ThemeCatalog {
            version: version.into(),
            themes: vec![CatalogTheme {
                id: "aurora".into(),
                kind: "app".into(),
                name: "Aurora".into(),
                price_usd: 0.99,
                preview: ThemePreview {
                    swatches: vec!["#0b1020".into()],
                    node_url: None,
                },
                checksum: "sha256:abc".into(),
                purchasable: true,
                descriptions: BTreeMap::new(),
                update_available: false,
            }],
            dev_owned: false,
        }
    }

    /// A catalog cached (or served) before `purchasable` existed must still
    /// parse, and must not turn every Buy button off on that silence.
    #[test]
    fn a_catalog_without_purchasable_defaults_to_sellable() {
        let row: CatalogTheme = serde_json::from_value(json!({
            "id": "aurora",
            "kind": "app",
            "name": "Aurora",
            "priceUsd": 0.99,
            "preview": { "swatches": ["#0b1020"] },
            "checksum": "sha256:abc"
        }))
        .expect("an older catalog row still parses");
        assert!(row.purchasable);
    }

    /// …but an explicit `false` is carried through to the UI verbatim.
    #[test]
    fn purchasable_false_is_preserved() {
        let row: CatalogTheme = serde_json::from_value(json!({
            "id": "aurora",
            "kind": "app",
            "name": "Aurora",
            "priceUsd": 0.99,
            "preview": { "swatches": ["#0b1020"] },
            "checksum": "sha256:abc",
            "purchasable": false
        }))
        .expect("row parses");
        assert!(!row.purchasable);
        let back = serde_json::to_value(&row).unwrap();
        assert_eq!(back["purchasable"], serde_json::Value::Bool(false));
    }

    // ── Catalog TTL ─────────────────────────────────────────────────────────

    #[test]
    fn serves_a_catalog_cached_inside_the_ttl() {
        let cached = CachedCatalog {
            fetched_at: 1_000,
            payload: catalog("v1"),
        };
        assert_eq!(
            catalog_action(Some(&cached), false, 1_000 + CATALOG_TTL_SECS - 1),
            CatalogAction::Serve(catalog("v1"))
        );
    }

    #[test]
    fn refetches_once_the_ttl_has_elapsed() {
        let cached = CachedCatalog {
            fetched_at: 1_000,
            payload: catalog("v1"),
        };
        assert_eq!(
            catalog_action(Some(&cached), false, 1_000 + CATALOG_TTL_SECS),
            CatalogAction::Fetch
        );
    }

    #[test]
    fn force_refresh_ignores_a_fresh_cache() {
        let cached = CachedCatalog {
            fetched_at: 1_000,
            payload: catalog("v1"),
        };
        assert_eq!(
            catalog_action(Some(&cached), true, 1_001),
            CatalogAction::Fetch
        );
    }

    #[test]
    fn fetches_when_nothing_is_cached() {
        assert_eq!(catalog_action(None, false, 1_000), CatalogAction::Fetch);
    }

    #[test]
    fn treats_a_backwards_clock_as_stale_rather_than_eternally_fresh() {
        assert!(!catalog_is_fresh(5_000, 1_000));
    }

    // ── Pack: cache first, never expiring ───────────────────────────────────

    fn cached_pack(now: u64) -> CachedPack {
        let pack = json!({ "id": "aurora", "name": "Aurora", "vars": { "fg": "#fff" } });
        CachedPack::from_payload(
            &ThemePackPayload {
                id: "aurora".into(),
                kind: "app".into(),
                name: "Aurora".into(),
                // What the server would have sent: both ends hash the same way.
                checksum: pack_checksum(&pack),
                pack,
            },
            now,
        )
    }

    #[test]
    fn serves_a_cached_pack_without_touching_the_network() {
        match pack_source(Some(cached_pack(1_000)), "aurora") {
            PackSource::Cache(p) => {
                assert_eq!(p.id, "aurora");
                assert_eq!(p.kind, "app");
                assert_eq!(p.name, "Aurora");
                assert_eq!(p.pack["vars"]["fg"], json!("#fff"));
            }
            PackSource::Download => panic!("cache-first was not honoured"),
        }
    }

    #[test]
    fn a_cached_pack_never_expires() {
        // Ten years on, an owned theme still resolves from cache: it was paid
        // for, and offline use must not decay.
        let ancient = cached_pack(0);
        assert!(matches!(
            pack_source(Some(ancient), "aurora"),
            PackSource::Cache(_)
        ));
    }

    #[test]
    fn downloads_when_nothing_is_cached() {
        assert_eq!(pack_source(None, "aurora"), PackSource::Download);
    }

    #[test]
    fn refuses_a_cached_pack_whose_checksum_no_longer_matches() {
        let mut corrupt = cached_pack(1_000);
        corrupt.pack = json!({ "id": "aurora", "vars": { "fg": "#000" } });
        assert_eq!(pack_source(Some(corrupt), "aurora"), PackSource::Download);
    }

    #[test]
    fn the_checksum_ignores_key_order_but_not_content() {
        let a = json!({ "a": 1, "b": { "c": 2, "d": 3 } });
        let b = json!({ "b": { "d": 3, "c": 2 }, "a": 1 });
        assert_eq!(pack_checksum(&a), pack_checksum(&b));
        assert_ne!(pack_checksum(&a), pack_checksum(&json!({ "a": 2 })));
    }

    /// The checksum rule is a cross-service agreement with the license server
    /// (`src/themes.rs`): compact, no whitespace, object keys lexicographic.
    /// Pin the exact canonical rendering — if this drifts, every cache-hit
    /// verification and every download check silently starts failing.
    #[test]
    fn the_canonical_rendering_matches_the_rule_shared_with_the_api() {
        let v = json!({ "z": 1, "a": { "n": [1, 2], "m": "x" }, "b": true, "c": null });
        use sha2::{Digest, Sha256};
        let canonical = r#"{"a":{"m":"x","n":[1,2]},"b":true,"c":null,"z":1}"#;
        assert_eq!(
            pack_checksum(&v),
            format!("sha256:{:x}", Sha256::digest(canonical.as_bytes()))
        );
        assert!(pack_checksum(&v).starts_with("sha256:"));
        assert_eq!(pack_checksum(&v).len(), "sha256:".len() + 64);
    }

    // ── Error codes the UI switches on ──────────────────────────────────────

    /// The contract's three failure statuses have to reach the user as three
    /// different sentences, so they must not collapse into one code.
    #[test]
    fn maps_each_contract_status_to_its_own_code() {
        assert_eq!(status_error("aurora", 401).code, "NOT_SIGNED_IN");
        assert_eq!(status_error("aurora", 403).code, "THEME_NOT_OWNED");
        assert_eq!(status_error("aurora", 404).code, "THEME_NOT_FOUND");
        assert_eq!(status_error("aurora", 500).code, "THEME_UNAVAILABLE");
    }

    #[test]
    fn a_theme_error_serialises_like_an_adgitter_error() {
        // The frontend's `isAdgitterError` guard checks for exactly {code, message}.
        let v = serde_json::to_value(ThemeError::not_owned("aurora")).unwrap();
        assert_eq!(v["code"], json!("THEME_NOT_OWNED"));
        assert!(v["message"].as_str().unwrap().contains("aurora"));
        assert_eq!(v.as_object().unwrap().len(), 2);
    }

    // ── Post-download pipeline: size -> checksum -> sanitise ────────────────

    fn envelope(id: &str, pack: &Value) -> String {
        json!({
            "id": id, "kind": "graph", "name": id,
            "checksum": pack_checksum(pack), "pack": pack
        })
        .to_string()
    }

    fn b64(bytes: &[u8]) -> String {
        use base64::Engine as _;
        base64::engine::general_purpose::STANDARD.encode(bytes)
    }

    const PNG_SIG: [u8; 8] = [0x89, b'P', b'N', b'G', 0x0D, 0x0A, 0x1A, 0x0A];

    fn rejected_by_pipeline(pack: Value) -> ThemeError {
        verify_pack_body("t", &envelope("t", &pack)).expect_err("must be rejected")
    }


    #[test]
    fn rejects_a_png_media_type_carrying_jpeg_bytes() {
        let uri = format!("data:image/png;base64,{}", b64(&[0xFF, 0xD8, 0xFF, 0xE0]));
        let err = rejected_by_pipeline(json!({ "id": "t", "head": { "url": uri } }));
        assert_eq!(err.code, "THEME_REJECTED");
    }

    #[test]
    fn rejects_a_png_data_uri_whose_bytes_are_svg_or_html() {
        for body in [
            &b"<svg xmlns='http://www.w3.org/2000/svg'/>"[..],
            &b"<html></html>"[..],
        ] {
            let uri = format!("data:image/png;base64,{}", b64(body));
            let err = rejected_by_pipeline(json!({ "id": "t", "head": { "url": uri } }));
            assert_eq!(err.code, "THEME_REJECTED");
        }
    }

    #[test]
    fn rejects_an_oversize_raster() {
        let mut bytes = PNG_SIG.to_vec();
        bytes.resize(1024 * 1024 + 1, 0);
        let uri = format!("data:image/png;base64,{}", b64(&bytes));
        let err = rejected_by_pipeline(json!({ "id": "t", "head": { "url": uri } }));
        assert_eq!(err.code, "THEME_REJECTED");
    }

    #[test]
    fn rejects_a_gif_data_uri() {
        let uri = format!("data:image/gif;base64,{}", b64(b"GIF89a\x01\x00"));
        let err = rejected_by_pipeline(json!({ "id": "t", "head": { "url": uri } }));
        assert_eq!(err.code, "THEME_REJECTED");
    }

    #[test]
    fn rejects_a_raster_data_uri_in_an_svg_field_or_a_background_string() {
        let uri = format!("data:image/png;base64,{}", b64(&PNG_SIG));
        let in_svg = rejected_by_pipeline(json!({ "id": "t", "head": { "svg": uri.clone() } }));
        assert_eq!(in_svg.code, "THEME_REJECTED");
        let bare_bg = rejected_by_pipeline(json!({ "id": "t", "background": uri.clone() }));
        assert_eq!(bare_bg.code, "THEME_REJECTED");
        let other = rejected_by_pipeline(json!({ "id": "t", "description": uri }));
        assert_eq!(other.code, "THEME_REJECTED");
    }

    #[test]
    fn rejects_a_pack_of_two_mib_plus_one_byte_and_accepts_exactly_two_mib() {
        let id = "t";
        let pack = json!({ "id": id });
        let base = envelope(id, &pack);
        // Pad the envelope with insignificant whitespace to hit exact sizes.
        let pad = |n: usize| format!("{base}{}", " ".repeat(n - base.len()));
        let at_cap = pad(MAX_PACK_BYTES);
        assert_eq!(at_cap.len(), MAX_PACK_BYTES);
        assert!(verify_pack_body(id, &at_cap).is_ok());
        let over = pad(MAX_PACK_BYTES + 1);
        let err = verify_pack_body(id, &over).expect_err("2 MiB + 1 must be rejected");
        assert!(err.message.contains("size limit"), "{}", err.message);
    }

    #[test]
    fn a_tampered_pack_fails_the_checksum_before_sanitising() {
        let pack = json!({ "id": "t", "name": "x" });
        let mut v: Value = serde_json::from_str(&envelope("t", &pack)).unwrap();
        v["pack"]["name"] = json!("y");
        let err = verify_pack_body("t", &v.to_string()).expect_err("mismatch");
        assert!(err.message.contains("checksum mismatch"));
    }

    #[test]
    fn a_raster_node_url_is_accepted_in_a_catalog_preview_and_a_bad_one_dropped() {
        let mut c = catalog("v1");
        c.themes[0].preview.node_url = Some(format!("data:image/png;base64,{}", b64(&PNG_SIG)));
        assert_eq!(filter_catalog(c.clone()).themes.len(), 1);
        c.themes[0].preview.node_url =
            Some(format!("data:image/png;base64,{}", b64(b"<svg onload=x/>")));
        assert!(filter_catalog(c).themes.is_empty());
    }

    // ── updateAvailable (derived on every call) ─────────────────────────────

    use std::cell::RefCell;
    use std::collections::HashMap;

    fn checksums(pairs: &[(&str, &str)]) -> HashMap<String, String> {
        pairs
            .iter()
            .map(|(k, v)| (k.to_string(), v.to_string()))
            .collect()
    }

    #[test]
    fn update_available_is_false_when_the_pack_is_not_cached() {
        let c = annotate_updates(catalog("v1"), &checksums(&[]));
        assert!(!c.themes[0].update_available);
    }

    #[test]
    fn update_available_is_false_when_the_checksum_is_unchanged() {
        let c = annotate_updates(catalog("v1"), &checksums(&[("aurora", "sha256:abc")]));
        assert!(!c.themes[0].update_available);
    }

    #[test]
    fn update_available_is_true_only_when_a_cached_checksum_differs() {
        let mut cat = catalog("v1");
        cat.themes.push(CatalogTheme {
            id: "other".into(),
            ..cat.themes[0].clone()
        });
        let c = annotate_updates(cat, &checksums(&[("aurora", "sha256:old")]));
        assert!(c.themes[0].update_available);
        // `other` has no cached pack, so nothing to update.
        assert!(!c.themes[1].update_available);
    }

    #[test]
    fn update_available_flips_to_false_after_an_update_without_a_refetch() {
        // The same (cached) catalogue, re-annotated against the new cache.
        let cat = catalog("v1");
        let before = annotate_updates(cat.clone(), &checksums(&[("aurora", "sha256:old")]));
        assert!(before.themes[0].update_available);
        let after = annotate_updates(cat, &checksums(&[("aurora", "sha256:abc")]));
        assert!(!after.themes[0].update_available);
    }

    #[test]
    fn update_available_is_never_read_from_the_wire_or_the_cache() {
        let row: CatalogTheme = serde_json::from_value(json!({
            "id": "aurora", "kind": "app", "name": "Aurora", "priceUsd": 0.99,
            "preview": { "swatches": ["#0b1020"] }, "checksum": "sha256:abc",
            "updateAvailable": true
        }))
        .unwrap();
        assert!(!row.update_available);
        // …but it is part of what the IPC emits.
        assert_eq!(
            serde_json::to_value(&row).unwrap()["updateAvailable"],
            json!(false)
        );
    }

    // ── theme_pack_update: only a verified pack replaces the cache ──────────

    #[derive(Default)]
    struct MemStore {
        puts: RefCell<Vec<(String, CachedPack)>>,
    }
    impl PackStore for MemStore {
        fn put(&self, id: &str, entry: &CachedPack) {
            self.puts.borrow_mut().push((id.to_string(), entry.clone()));
        }
    }

    #[test]
    fn a_verified_update_replaces_the_cached_pack() {
        let store = MemStore::default();
        let pack = json!({ "id": "t", "name": "v2" });
        let payload =
            commit_update(&store, "t", 42, Ok(envelope("t", &pack))).expect("update succeeds");
        assert_eq!(payload.pack, pack);
        assert_eq!(payload.checksum, pack_checksum(&pack));
        let puts = store.puts.borrow();
        assert_eq!(puts.len(), 1);
        assert_eq!(puts[0].0, "t");
        assert_eq!(puts[0].1.checksum, pack_checksum(&pack));
        assert_eq!(puts[0].1.fetched_at, 42);
        assert_eq!(puts[0].1.pack, pack);
    }

    fn assert_untouched(store: &MemStore, err: ThemeError, code: &str) {
        assert_eq!(err.code, code);
        assert!(store.puts.borrow().is_empty(), "cache must not be written");
    }

    #[test]
    fn a_failed_update_never_touches_the_cache() {
        // Offline / signed out / not owned / unknown id: the fetch itself failed.
        for (err, code) in [
            (ThemeError::unavailable("t", "offline"), "THEME_UNAVAILABLE"),
            (ThemeError::not_signed_in(), "NOT_SIGNED_IN"),
            (status_error("t", 403), "THEME_NOT_OWNED"),
            (status_error("t", 404), "THEME_NOT_FOUND"),
        ] {
            let store = MemStore::default();
            let got = commit_update(&store, "t", 1, Err(err)).expect_err("must fail");
            assert_untouched(&store, got, code);
        }

        // Checksum mismatch.
        let store = MemStore::default();
        let mut v: Value = serde_json::from_str(&envelope("t", &json!({ "id": "t" }))).unwrap();
        v["pack"]["name"] = json!("tampered");
        let got = commit_update(&store, "t", 1, Ok(v.to_string())).expect_err("mismatch");
        assert!(got.message.contains("checksum mismatch"));
        assert_untouched(&store, got, "THEME_REJECTED");

        // Sanitiser rejection (valid checksum, hostile SVG).
        let store = MemStore::default();
        let evil = json!({ "id": "t", "head": { "svg": "<svg onload='x()'/>" } });
        let got = commit_update(&store, "t", 1, Ok(envelope("t", &evil))).expect_err("sanitiser");
        assert_untouched(&store, got, "THEME_REJECTED");

        // Wrong id and oversize.
        let store = MemStore::default();
        let got = commit_update(&store, "t", 1, Ok(envelope("x", &json!({ "id": "x" }))))
            .expect_err("id");
        assert_untouched(&store, got, "THEME_REJECTED");
        let store = MemStore::default();
        let got =
            commit_update(&store, "t", 1, Ok(" ".repeat(MAX_PACK_BYTES + 1))).expect_err("size");
        assert_untouched(&store, got, "THEME_REJECTED");
    }

    // ── Catalog previews ────────────────────────────────────────────────────

    #[test]
    fn drops_only_the_catalog_entry_whose_preview_is_unsafe() {
        let mut c = catalog("v1");
        c.themes.push(CatalogTheme {
            id: "evil".into(),
            kind: "graph".into(),
            name: "Evil".into(),
            price_usd: 1.99,
            preview: ThemePreview {
                swatches: vec!["#000".into()],
                node_url: Some(
                    "data:image/svg+xml;utf8,%3Csvg%20onload%3D%22alert(1)%22%3E%3C/svg%3E".into(),
                ),
            },
            checksum: "sha256:def".into(),
            purchasable: true,
            descriptions: BTreeMap::new(),
            update_available: false,
        });

        let filtered = filter_catalog(c);

        // One bad row is hidden; the store as a whole stays usable.
        assert_eq!(
            filtered
                .themes
                .iter()
                .map(|t| t.id.as_str())
                .collect::<Vec<_>>(),
            vec!["aurora"]
        );
    }

    #[test]
    fn keeps_a_catalog_entry_with_a_safe_preview_asset() {
        let mut c = catalog("v1");
        c.themes[0].preview.node_url = Some(
            "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'><circle r='4'/></svg>"
                .into(),
        );
        assert_eq!(filter_catalog(c).themes.len(), 1);
    }

    // ── Localised descriptions ──────────────────────────────────────────────

    fn descs(pairs: &[(&str, &str)]) -> BTreeMap<String, String> {
        pairs
            .iter()
            .map(|(k, v)| ((*k).to_string(), (*v).to_string()))
            .collect()
    }

    /// A catalogue from before `descriptions` existed (older server, or the
    /// 24 h cache written by an older build) must still decode, as "none".
    #[test]
    fn a_catalogue_without_descriptions_still_decodes() {
        let wire = r##"{ "version": "v", "themes": [{
            "id": "a", "kind": "app", "name": "A", "priceUsd": 1.0,
            "preview": { "swatches": ["#000", "#111", "#222"] },
            "checksum": "sha256:abc" }] }"##;
        let parsed: ThemeCatalog = serde_json::from_str(wire).unwrap();
        assert!(parsed.themes[0].descriptions.is_empty());
        // …and an empty map is not echoed back to the frontend as `{}`.
        let back = serde_json::to_value(&parsed.themes[0]).unwrap();
        assert!(back.get("descriptions").is_none());
    }

    #[test]
    fn descriptions_decode_and_round_trip_to_the_frontend() {
        let wire = r##"{ "version": "v", "themes": [{
            "id": "a", "kind": "app", "name": "A", "priceUsd": 1.0,
            "preview": { "swatches": ["#000", "#111", "#222"] },
            "checksum": "sha256:abc",
            "descriptions": { "en": "Calm.", "zh-Hant": "沉靜。" } }] }"##;
        let parsed: ThemeCatalog = serde_json::from_str(wire).unwrap();
        let back = serde_json::to_value(&parsed.themes[0]).unwrap();
        assert_eq!(back["descriptions"]["zh-Hant"], json!("沉靜。"));
        assert_eq!(filter_catalog(parsed).themes.len(), 1);
    }

    #[test]
    fn drops_only_the_entry_whose_descriptions_fail_validation() {
        let hostile = [
            descs(&[("xx", "unknown locale")]),
            descs(&[("en", "")]),
            descs(&[("en", &"x".repeat(601))]),
            descs(&[("en", "bell\u{7}")]),
            descs(&[("en", "url(https://evil.example/x)")]),
        ];
        for bad in hostile {
            let mut c = catalog("v1");
            c.themes.push(CatalogTheme {
                id: "bad".into(),
                descriptions: bad.clone(),
                ..c.themes[0].clone()
            });
            let ids: Vec<String> = filter_catalog(c).themes.into_iter().map(|t| t.id).collect();
            assert_eq!(ids, ["aurora"], "{bad:?}");
        }
    }

    /// `devOwned` is derived locally and never read from the wire: a server
    /// (or a tampered cache) cannot make the UI treat the whole store as owned.
    #[test]
    fn dev_owned_can_never_arrive_over_the_wire() {
        let wire = r#"{ "version": "v", "themes": [], "devOwned": true }"#;
        let parsed: ThemeCatalog = serde_json::from_str(wire).unwrap();
        assert!(!parsed.dev_owned);
    }

    // ── The dev directory can never reach a release build ──────────────────

    /// `VITE_DEV_THEMES_DIR` serves paid themes without a licence, so it gets the
    /// same layered defence as `VITE_DEV_PLAN` (see
    /// `commands::the_runtime_dev_switch_is_guarded_out_of_release_builds`):
    ///
    ///   - `mod dev_themes` is `#[cfg(debug_assertions)]` and fails the build
    ///     (`compile_error!`) if that guard is removed;
    ///   - every entry into it from this file is `#[cfg(debug_assertions)]`, with
    ///     no `#[cfg(not(debug_assertions))]` fallback arm — drop a guard and the
    ///     release build cannot resolve `crate::dev_themes`;
    ///   - `build.rs` bakes nothing under `PROFILE=release`.
    ///
    /// Absence cannot be asserted from inside the binary that lacks it, so this
    /// requires each guard to be physically present — exactly the edits that
    /// would re-open the hole. It runs in both profiles.
    #[test]
    fn the_dev_theme_directory_is_guarded_out_of_release_builds() {
        let lib_rs = include_str!("lib.rs");
        assert!(
            lib_rs.contains("#[cfg(debug_assertions)]\nmod dev_themes;"),
            "mod dev_themes must stay #[cfg(debug_assertions)]"
        );
        assert!(
            lib_rs.contains("#[cfg(debug_assertions)]\n    dev_themes::log_status();"),
            "the startup warning call must be #[cfg(debug_assertions)] too"
        );

        // Production half of this file only: the test module below names the
        // entry point in its own needles.
        let src = include_str!("themes.rs");
        let production = src.split("#[cfg(test)]\nmod tests").next().unwrap();
        let lines: Vec<&str> = production.lines().collect();
        let entries: Vec<usize> = (0..lines.len())
            .filter(|&i| lines[i].contains("crate::dev_themes::dir()"))
            .collect();
        assert_eq!(
            entries.len(),
            3,
            "theme_catalog, theme_pack and theme_pack_update are the only entries"
        );
        for i in entries {
            assert_eq!(
                lines[i - 1].trim(),
                "#[cfg(debug_assertions)]",
                "line {}: every dev_themes entry must be guarded",
                i + 1
            );
        }
        assert!(
            !production.contains("not(debug_assertions)"),
            "no release-side fallback arm: dev_themes must be ABSENT in release"
        );

        let build_rs = include_str!("../build.rs");
        let bake = build_rs
            .split("fn bake_dev_themes_dir()")
            .nth(1)
            .expect("build.rs bakes the dev themes dir");
        let release_skip = bake
            .find("== Ok(\"release\")")
            .expect("build.rs must skip baking under PROFILE=release");
        let first_bake = bake.find("cargo:rustc-env").expect("it does bake in debug");
        assert!(
            release_skip < first_bake,
            "the PROFILE=release early return must come before anything is baked"
        );
    }

    // ── Wire shape ──────────────────────────────────────────────────────────

    #[test]
    fn decodes_the_catalog_contract_verbatim() {
        // Guards the field names against drift from the server's contract.
        let wire = r##"{
            "version": "2026-08-10T00:00:00Z",
            "themes": [{
                "id": "synthwave", "kind": "graph", "name": "Synthwave",
                "priceUsd": 1.99,
                "preview": { "swatches": ["#0b1020", "#5ec8ff"], "nodeUrl": "data:image/svg+xml,x" },
                "checksum": "sha256:deadbeef",
                "purchasable": false
            }]
        }"##;
        let parsed: ThemeCatalog = serde_json::from_str(wire).unwrap();
        assert_eq!(parsed.version, "2026-08-10T00:00:00Z");
        let t = &parsed.themes[0];
        assert_eq!(
            (t.id.as_str(), t.kind.as_str(), t.price_usd),
            ("synthwave", "graph", 1.99)
        );
        assert_eq!(t.preview.swatches.len(), 2);
        assert_eq!(t.preview.node_url.as_deref(), Some("data:image/svg+xml,x"));
        assert!(!t.purchasable);
    }

    #[test]
    fn decodes_the_pack_contract_verbatim() {
        let wire = r##"{
            "id": "aurora", "kind": "app", "name": "Aurora", "checksum": "sha256:abc",
            "pack": { "id": "aurora", "name": "Aurora", "vars": { "fg": "#e6fffb" } }
        }"##;
        let parsed: ThemePackPayload = serde_json::from_str(wire).unwrap();
        assert_eq!(parsed.kind, "app");
        assert_eq!(parsed.pack["vars"]["fg"], json!("#e6fffb"));
    }
}
