use std::path::{Path, PathBuf};

/// The dev-unlock switch, and the ONLY variable that controls it.
///
/// It is deliberately the *same* name the frontend already reads
/// (`import.meta.env.VITE_DEV_PLAN`, see `lib/license.svelte.ts`) from the
/// *same* file (repo-root `.env.development`, per `vite.config.ts`'s
/// `envDir: '../../'`). Two switches would mean two ways to set only half of
/// it, and half-set is the worst state to be in: the UI lights a paid button up
/// and the native gate then refuses the click (or the reverse — a working
/// backend behind a greyed-out button). One name, one file, both layers.
const DEV_PLAN_KEY: &str = "VITE_DEV_PLAN";

/// The internal name the switch is baked under, read by `dev_unlock.rs` via
/// `option_env!`. Distinct from [`DEV_PLAN_KEY`] so the value the Rust gate sees
/// is the one *this* build script decided to bake (debug profile only) rather
/// than whatever `VITE_DEV_PLAN` happened to be exported in the shell that ran
/// `cargo build --release`.
const DEV_PLAN_BAKED_KEY: &str = "ADGITTER_DEV_PLAN";

/// The dev-themes switch: a directory of theme manifests the DEBUG build serves
/// as its theme catalogue and packs, so a developer can apply paid themes
/// without a purchase or a licence (see `dev_themes.rs`). Same name, same files
/// and same precedence as [`DEV_PLAN_KEY`] — the root `.env.development`, then
/// `.env`. The frontend needs no copy of it: native code reports "this
/// catalogue is the dev one" and the UI follows.
const DEV_THEMES_DIR_KEY: &str = "VITE_DEV_THEMES_DIR";

/// The internal name it is baked under (read by `dev_themes.rs` via
/// `option_env!`), for the same reason as [`DEV_PLAN_BAKED_KEY`].
const DEV_THEMES_DIR_BAKED_KEY: &str = "ADGITTER_DEV_THEMES_DIR";

fn main() {
    // Two values are baked at compile time from the environment (and, failing
    // that, a gitignored `.env`): the Sentry DSN and the license verifying
    // (public) key. Cargo neither tracks env vars used by macros like
    // `option_env!` nor reads `.env`, so for each we wire both: rebuild on env
    // change, and feed `.env` into the build. Precedence: an already-exported
    // var (CI/shell) wins; otherwise the `.env` value is used. Empty stays inert.
    bake_from_env_or_dotenv("SENTRY_DSN");

    // The license public key is standard-base64 of the 32-byte Ed25519 key. The
    // PRODUCTION key is supplied this way at release-build time and never
    // committed. With no key baked in, release builds treat every license as
    // Invalid (inert) and debug builds fall back to the committed TEST key.
    bake_from_env_or_dotenv("LICENSE_PUBLIC_KEY");

    // Base URL of the license server. A packaged app gets essentially no shell
    // environment — launched from Finder there is no `ADGITTER_API_URL` — so
    // without baking it, every release build silently talks to
    // `http://localhost:8080` and every licence/checkout call fails with a
    // connection refusal. Baking keeps the URL out of source (the default is
    // still localhost) while making a release build able to reach anything.
    // The runtime env var still wins, so dev can point elsewhere per-run.
    bake_from_env_or_dotenv("ADGITTER_API_URL");


    bake_dev_plan();
    bake_dev_themes_dir();

    tauri_build::build()
}

/// Re-export `key` to the compiling crate via `cargo:rustc-env` so `option_env!`
/// sees it. An exported env var wins; otherwise a non-empty `.env` value is used.
fn bake_from_env_or_dotenv(key: &str) {
    println!("cargo:rerun-if-env-changed={key}");
    if std::env::var_os(key).is_none() {
        if let Some(val) = load_dotenv_var(key, ".env").filter(|v| !v.is_empty()) {
            println!("cargo:rustc-env={key}={val}");
        }
    }
}

/// Bake the DEBUG-ONLY dev-unlock switch (see [`DEV_PLAN_KEY`]).
///
/// ## Never in a release build
///
/// This is a paid-feature bypass, so "we just wouldn't set that variable" is not
/// good enough. Two independent, compile-time defences:
///
/// 1. Here: nothing is baked when `PROFILE=release`, so a release build has no
///    value to read even if the developer's shell or `.env.development` has one.
/// 2. In `dev_unlock.rs` / `commands.rs`: the module and the early-return that
///    consults it are `#[cfg(debug_assertions)]`, so the bypass is not *compiled*
///    into a release binary at all. `dev_unlock.rs` additionally carries a
///    `#[cfg(not(debug_assertions))] compile_error!`, so deleting that guard
///    breaks the release build rather than shipping the hole.
///
/// (2) is the real guarantee — `PROFILE` reports the profile *name*, and a
/// hand-rolled profile could in principle name itself "dev" with
/// `debug-assertions = false`. (1) is defence in depth and keeps the value out
/// of the release build's fingerprint entirely.
///
/// ## Precedence
///
/// Mirrors Vite's `loadEnv` for mode `development` so both layers resolve the
/// *same* value: exported shell var, then repo-root `.env.development`, then
/// repo-root `.env`. First **present** wins — a present-but-empty value in
/// `.env.development` shadows `.env` exactly as it does in Vite. That is the
/// trap this repo has already hit once (a `.env.development` copied from
/// `.env.example` whose empty values silently overrode `.env`), so the empty
/// value is baked through verbatim and `dev_unlock.rs` reports it loudly at
/// startup, rather than being quietly dropped here where nobody would see it.
///
/// The value is NOT validated here: `license::Plan::from_str` is the single
/// validator, and duplicating the tier list in a build script is how the two
/// drift apart.
fn bake_dev_plan() {
    println!("cargo:rerun-if-env-changed={DEV_PLAN_KEY}");
    // Look the value up unconditionally so the `rerun-if-changed` lines for the
    // env files are emitted in every profile — a release build that skipped them
    // would not re-run this script (and re-assert the skip) after an edit.
    let from_files = load_dotenv_var(DEV_PLAN_KEY, ".env.development")
        .or_else(|| load_dotenv_var(DEV_PLAN_KEY, ".env"));

    if std::env::var("PROFILE").as_deref() == Ok("release") {
        return;
    }

    let Some(raw) = std::env::var(DEV_PLAN_KEY).ok().or(from_files) else {
        return;
    };

    // `cargo:` instructions are line-oriented: a value carrying a newline would
    // let an env file inject arbitrary build directives. `parse_dotenv` reads a
    // single trimmed line so this should be unreachable — refuse loudly anyway
    // rather than pass it through.
    if raw.contains(['\n', '\r']) || raw.chars().any(char::is_control) {
        println!("cargo:warning={DEV_PLAN_KEY} contains control characters; ignoring it.");
        return;
    }

    println!("cargo:rustc-env={DEV_PLAN_BAKED_KEY}={raw}");
    if raw.is_empty() {
        println!(
            "cargo:warning={DEV_PLAN_KEY} is set but EMPTY — the dev paid-feature unlock is OFF. \
             (An empty value in .env.development shadows a real one in .env, in Vite and here alike.)"
        );
    } else {
        println!(
            "cargo:warning=DEV UNLOCK: building with {DEV_PLAN_KEY}={raw} — paid features are \
             unlocked in this DEBUG build without a licence. Never for release."
        );
    }
}

/// Bake the DEBUG-ONLY dev-themes directory (see [`DEV_THEMES_DIR_KEY`]).
///
/// Every rule of [`bake_dev_plan`] applies, for the same reason (the value
/// switches off a paywall for the themes it names):
///
/// * nothing is baked when `PROFILE=release`; `dev_themes.rs` and every call
///   into it are `#[cfg(debug_assertions)]`, which is the real guarantee;
/// * precedence is shell var, then root `.env.development`, then root `.env`;
///   first PRESENT wins, so an empty value shadows a real one and is baked
///   verbatim so the app can say so loudly instead of it vanishing here;
/// * control characters are refused (`cargo:` lines are line-oriented).
///
/// ## Base path
///
/// A relative value is resolved against the **repository root**, not against
/// whatever directory `pnpm dev` happens to run the app from (that differs
/// between `pnpm dev`, `cargo run` and an IDE). So `VITE_DEV_THEMES_DIR=themes`
/// is the repo's own `themes/`, from anywhere. An absolute path is used as is.
/// The result is baked as an absolute path; the directory itself is read at
/// RUN time, so editing a manifest needs no rebuild (changing the variable does).
fn bake_dev_themes_dir() {
    println!("cargo:rerun-if-env-changed={DEV_THEMES_DIR_KEY}");
    let from_files = load_dotenv_var(DEV_THEMES_DIR_KEY, ".env.development")
        .or_else(|| load_dotenv_var(DEV_THEMES_DIR_KEY, ".env"));

    if std::env::var("PROFILE").as_deref() == Ok("release") {
        return;
    }

    let Some(raw) = std::env::var(DEV_THEMES_DIR_KEY).ok().or(from_files) else {
        return;
    };

    if raw.chars().any(char::is_control) {
        println!("cargo:warning={DEV_THEMES_DIR_KEY} contains control characters; ignoring it.");
        return;
    }

    if raw.trim().is_empty() {
        println!("cargo:rustc-env={DEV_THEMES_DIR_BAKED_KEY}=");
        println!(
            "cargo:warning={DEV_THEMES_DIR_KEY} is set but EMPTY — the dev theme directory is OFF. \
             (An empty value in .env.development shadows a real one in .env, in Vite and here alike.)"
        );
        return;
    }

    let resolved = resolve_against_repo_root(raw.trim());
    println!(
        "cargo:rustc-env={DEV_THEMES_DIR_BAKED_KEY}={}",
        resolved.display()
    );
    println!(
        "cargo:warning=DEV THEMES: building with {DEV_THEMES_DIR_KEY}={} — every theme in that \
         directory is served and owned in this DEBUG build without a purchase or licence. \
         Never for release.",
        resolved.display()
    );
}

/// `value` as an absolute path: used as is when already absolute, else joined
/// onto the repository root (`apps/desktop/src-tauri/../../..`).
fn resolve_against_repo_root(value: &str) -> PathBuf {
    let path = PathBuf::from(value);
    if path.is_absolute() {
        return path;
    }
    let manifest = PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").unwrap_or_default());
    let root = manifest
        .ancestors()
        .nth(3)
        .map(Path::to_path_buf)
        .unwrap_or(manifest);
    root.join(path)
}

/// Walk up from the manifest dir looking for `file_name` (`.env`,
/// `.env.development`, …), returning the value for `key` if present. Supports
/// simple `KEY=VALUE` lines, `export KEY=...`, `#` comments, and surrounding
/// single/double quotes. Emits `rerun-if-changed` so a new value takes effect on
/// the next build.
fn load_dotenv_var(key: &str, file_name: &str) -> Option<String> {
    let manifest = PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").ok()?);
    let mut dir: Option<&Path> = Some(manifest.as_path());
    let mut found = None;
    while let Some(d) = dir {
        let candidate = d.join(file_name);
        if candidate.is_file() {
            println!("cargo:rerun-if-changed={}", candidate.display());
            if found.is_none() {
                if let Ok(contents) = std::fs::read_to_string(&candidate) {
                    found = parse_dotenv(&contents, key);
                }
            }
        }
        dir = d.parent();
    }
    found
}

fn parse_dotenv(contents: &str, key: &str) -> Option<String> {
    for line in contents.lines() {
        let line = line.trim();
        if line.is_empty() || line.starts_with('#') {
            continue;
        }
        let line = line.strip_prefix("export ").unwrap_or(line);
        // A line with no `=` is not a definition — skip it. This used to `?`,
        // which abandoned the whole file: one stray word near the top and every
        // key below it silently read as absent.
        let Some((k, v)) = line.split_once('=') else {
            continue;
        };
        if k.trim() != key {
            continue;
        }
        let v = v.trim();
        let v = v
            .strip_prefix('"')
            .and_then(|s| s.strip_suffix('"'))
            .or_else(|| v.strip_prefix('\'').and_then(|s| s.strip_suffix('\'')))
            .unwrap_or(v);
        return Some(v.to_string());
    }
    None
}
