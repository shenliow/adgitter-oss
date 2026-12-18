//! Git HTTPS personal access tokens, kept in the OS credential store.
//!
//! One keychain item per repository (service `adgitter`, account
//! `git-pat:<canonical repo path>`) plus one for the global/default token
//! (account `git-pat:global`). The token never touches a JSON file.

use std::path::Path;

use git_core::{AdgitterError, AdgitterResult};

use crate::commands::KEYCHAIN_SERVICE;

const ACCOUNT_PREFIX: &str = "git-pat:";
const GLOBAL_KEY: &str = "global";

/// Minimal credential-store surface so the logic is testable without the
/// real OS keychain.
pub(crate) trait PatStore {
    /// `Ok(None)` when there is no entry.
    fn get(&self, account: &str) -> Result<Option<String>, String>;
    fn set(&self, account: &str, token: &str) -> Result<(), String>;
    /// Deleting a missing entry is not an error.
    fn delete(&self, account: &str) -> Result<(), String>;
}

struct KeyringStore;

impl PatStore for KeyringStore {
    fn get(&self, account: &str) -> Result<Option<String>, String> {
        let entry = keyring::Entry::new(KEYCHAIN_SERVICE, account).map_err(|e| e.to_string())?;
        match entry.get_password() {
            Ok(p) => Ok(Some(p)),
            Err(keyring::Error::NoEntry) => Ok(None),
            Err(e) => Err(e.to_string()),
        }
    }

    fn set(&self, account: &str, token: &str) -> Result<(), String> {
        keyring::Entry::new(KEYCHAIN_SERVICE, account)
            .and_then(|e| e.set_password(token))
            .map_err(|e| e.to_string())
    }

    fn delete(&self, account: &str) -> Result<(), String> {
        let entry = keyring::Entry::new(KEYCHAIN_SERVICE, account).map_err(|e| e.to_string())?;
        match entry.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(e) => Err(e.to_string()),
        }
    }
}

/// Keychain account for a repo path, or for the global token when `None`.
pub(crate) fn account_for(repo_path: Option<&Path>) -> String {
    match repo_path {
        None => format!("{ACCOUNT_PREFIX}{GLOBAL_KEY}"),
        Some(p) => {
            // Canonical so `/a/b` and `/a/./b` (or a symlink) share one entry;
            // fall back to the raw path when the directory is unreachable.
            let canon = std::fs::canonicalize(p).unwrap_or_else(|_| p.to_path_buf());
            format!("{ACCOUNT_PREFIX}{}", canon.to_string_lossy())
        }
    }
}

fn unavailable(msg: String) -> AdgitterError {
    AdgitterError::KeychainUnavailable(msg)
}

pub(crate) fn get_with(
    store: &dyn PatStore,
    repo_path: Option<&Path>,
) -> AdgitterResult<Option<String>> {
    store
        .get(&account_for(repo_path))
        .map(|t| t.filter(|t| !t.is_empty()))
        .map_err(unavailable)
}

/// An empty token deletes the entry.
pub(crate) fn set_with(
    store: &dyn PatStore,
    repo_path: Option<&Path>,
    token: &str,
) -> AdgitterResult<()> {
    let account = account_for(repo_path);
    let r = if token.is_empty() {
        store.delete(&account)
    } else {
        store.set(&account, token)
    };
    r.map_err(unavailable)
}

pub(crate) fn delete_with(store: &dyn PatStore, repo_path: Option<&Path>) -> AdgitterResult<()> {
    store.delete(&account_for(repo_path)).map_err(unavailable)
}

/// The token saved for exactly this repo (no global fallback), if any.
/// Any keychain failure reads as "none".
#[allow(dead_code)] // consumed by Rust-side remote operations
pub fn git_pat_for_repo(repo_path: &Path) -> Option<String> {
    get_with(&KeyringStore, Some(repo_path)).ok().flatten()
}

fn opt_path(repo_path: &Option<String>) -> Option<&Path> {
    repo_path.as_deref().map(Path::new)
}

#[tauri::command]
pub async fn git_pat_get(repo_path: Option<String>) -> AdgitterResult<Option<String>> {
    // Off the main thread: a keychain call can block (e.g. a macOS access prompt).
    tauri::async_runtime::spawn_blocking(move || get_with(&KeyringStore, opt_path(&repo_path)))
        .await
        .map_err(|e| AdgitterError::Internal(e.to_string()))?
}

#[tauri::command]
pub async fn git_pat_set(repo_path: Option<String>, token: String) -> AdgitterResult<()> {
    // Off the main thread: a keychain call can block (e.g. a macOS access prompt).
    tauri::async_runtime::spawn_blocking(move || {
        set_with(&KeyringStore, opt_path(&repo_path), &token)
    })
    .await
    .map_err(|e| AdgitterError::Internal(e.to_string()))?
}

#[tauri::command]
pub async fn git_pat_delete(repo_path: Option<String>) -> AdgitterResult<()> {
    // Off the main thread: a keychain call can block (e.g. a macOS access prompt).
    tauri::async_runtime::spawn_blocking(move || delete_with(&KeyringStore, opt_path(&repo_path)))
        .await
        .map_err(|e| AdgitterError::Internal(e.to_string()))?
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::RefCell;
    use std::collections::HashMap;

    #[derive(Default)]
    struct Fake {
        map: RefCell<HashMap<String, String>>,
        broken: bool,
    }

    impl PatStore for Fake {
        fn get(&self, a: &str) -> Result<Option<String>, String> {
            if self.broken {
                return Err("no backend".into());
            }
            Ok(self.map.borrow().get(a).cloned())
        }
        fn set(&self, a: &str, t: &str) -> Result<(), String> {
            if self.broken {
                return Err("no backend".into());
            }
            self.map.borrow_mut().insert(a.into(), t.into());
            Ok(())
        }
        fn delete(&self, a: &str) -> Result<(), String> {
            if self.broken {
                return Err("no backend".into());
            }
            self.map.borrow_mut().remove(a);
            Ok(())
        }
    }

    #[test]
    fn global_account() {
        assert_eq!(account_for(None), "git-pat:global");
    }

    #[test]
    fn repo_account_is_canonical() {
        let dir = std::env::temp_dir();
        let canon = std::fs::canonicalize(&dir).unwrap();
        let dotted = dir.join(".");
        assert_eq!(account_for(Some(&dotted)), account_for(Some(&canon)));
        assert_eq!(
            account_for(Some(&canon)),
            format!("git-pat:{}", canon.to_string_lossy())
        );
    }

    #[test]
    fn missing_path_falls_back_to_raw() {
        let p = Path::new("/definitely/not/here-xyz");
        assert_eq!(
            account_for(Some(p)),
            "git-pat:/definitely/not/here-xyz".to_string()
        );
    }

    #[test]
    fn set_get_delete_roundtrip_and_isolation() {
        let s = Fake::default();
        let a = Path::new("/nope/a");
        let b = Path::new("/nope/b");
        assert_eq!(get_with(&s, Some(a)).unwrap(), None);
        set_with(&s, Some(a), "tok-a").unwrap();
        set_with(&s, None, "tok-g").unwrap();
        assert_eq!(get_with(&s, Some(a)).unwrap().as_deref(), Some("tok-a"));
        assert_eq!(get_with(&s, Some(b)).unwrap(), None);
        assert_eq!(get_with(&s, None).unwrap().as_deref(), Some("tok-g"));
        delete_with(&s, Some(a)).unwrap();
        assert_eq!(get_with(&s, Some(a)).unwrap(), None);
        assert_eq!(get_with(&s, None).unwrap().as_deref(), Some("tok-g"));
    }

    #[test]
    fn empty_token_deletes() {
        let s = Fake::default();
        set_with(&s, None, "x").unwrap();
        set_with(&s, None, "").unwrap();
        assert_eq!(get_with(&s, None).unwrap(), None);
    }

    #[test]
    fn backend_failure_is_keychain_unavailable() {
        let s = Fake {
            broken: true,
            ..Default::default()
        };
        for e in [
            get_with(&s, None).unwrap_err(),
            set_with(&s, None, "x").unwrap_err(),
            delete_with(&s, None).unwrap_err(),
        ] {
            assert_eq!(e.code(), "KEYCHAIN_UNAVAILABLE");
        }
    }
}
