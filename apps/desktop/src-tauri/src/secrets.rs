//! Every secret the app keeps in the OS credential store goes through here.
//!
//! macOS asks for the login password once **per keychain item** whenever the
//! app binary's signature changed, so release builds on macOS keep all secrets
//! in a single item (the "vault") that is read once per process. Everywhere
//! else each secret is its own item: Windows limits a credential blob to 2560
//! bytes, Linux has no per-app prompt, and a debug build is rebuilt constantly
//! and must not take over the installed app's item.
//!
//! Error strings never contain secret values.

use crate::commands::KEYCHAIN_SERVICE;

/// The raw credential store: one item per account under [`KEYCHAIN_SERVICE`].
pub(crate) trait Backend: Send + Sync {
    /// `Ok(None)` when there is no item.
    fn read(&self, account: &str) -> Result<Option<String>, String>;
    fn write(&self, account: &str, value: &str) -> Result<(), String>;
    /// Removing a missing item is not an error. Must not read the item's data,
    /// which on macOS would raise an authorisation prompt.
    fn remove(&self, account: &str) -> Result<(), String>;
}

struct Os;

impl Os {
    fn entry(account: &str) -> Result<keyring::Entry, String> {
        keyring::Entry::new(KEYCHAIN_SERVICE, account).map_err(|e| e.to_string())
    }
}

impl Backend for Os {
    fn read(&self, account: &str) -> Result<Option<String>, String> {
        match Os::entry(account)?.get_password() {
            Ok(p) => Ok(Some(p)),
            Err(keyring::Error::NoEntry) => Ok(None),
            Err(e) => Err(e.to_string()),
        }
    }

    fn write(&self, account: &str, value: &str) -> Result<(), String> {
        Os::entry(account)?
            .set_password(value)
            .map_err(|e| e.to_string())
    }

    #[cfg(target_os = "macos")]
    fn remove(&self, account: &str) -> Result<(), String> {
        // Not `keyring`'s delete: that looks the item up together with its
        // data first, and so prompts.
        const ERR_SEC_ITEM_NOT_FOUND: i32 = -25300;
        match security_framework::passwords::delete_generic_password(KEYCHAIN_SERVICE, account) {
            Ok(()) => Ok(()),
            Err(e) if e.code() == ERR_SEC_ITEM_NOT_FOUND => Ok(()),
            Err(e) => Err(e.to_string()),
        }
    }

    #[cfg(not(target_os = "macos"))]
    fn remove(&self, account: &str) -> Result<(), String> {
        match Os::entry(account)?.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(e) => Err(e.to_string()),
        }
    }
}

/// Whether the credential store can be addressed at all. `false` means there is
/// no usable backend, so nothing of ours can be stored in it.
pub(crate) fn addressable(account: &str) -> bool {
    Os::entry(account).is_ok()
}

#[cfg(all(target_os = "macos", not(debug_assertions)))]
mod store {
    use std::sync::OnceLock;

    use super::{vault, Os};

    fn vault() -> &'static vault::Vault<Os> {
        static VAULT: OnceLock<vault::Vault<Os>> = OnceLock::new();
        VAULT.get_or_init(|| vault::Vault::new(Os, vault::running_binary_id()))
    }

    pub(crate) fn get(account: &str) -> Result<Option<String>, String> {
        vault().get(account)
    }

    pub(crate) fn set(account: &str, value: &str) -> Result<(), String> {
        vault().set(account, value)
    }

    /// Deleting a missing entry is not an error.
    pub(crate) fn delete(account: &str) -> Result<(), String> {
        vault().delete(account)
    }

    /// Drop the in-memory state, so the next `get` reads the OS store.
    pub(crate) fn reload() {
        vault().reload();
    }
}

#[cfg(not(all(target_os = "macos", not(debug_assertions))))]
mod store {
    use super::{Backend, Os};

    pub(crate) fn get(account: &str) -> Result<Option<String>, String> {
        Os.read(account)
    }

    pub(crate) fn set(account: &str, value: &str) -> Result<(), String> {
        Os.write(account, value)
    }

    /// Deleting a missing entry is not an error.
    pub(crate) fn delete(account: &str) -> Result<(), String> {
        Os.remove(account)
    }

    /// Nothing is held in memory here: every `get` already reads the OS store.
    pub(crate) fn reload() {}
}

pub(crate) use store::{delete, get, reload, set};

/// Compiled everywhere so it is unit tested everywhere; only used by macOS
/// release builds.
#[cfg_attr(not(all(target_os = "macos", not(debug_assertions))), allow(dead_code))]
mod vault {
    use std::collections::{BTreeMap, HashMap};
    use std::sync::{Mutex, MutexGuard};

    use serde::{Deserialize, Serialize};
    use sha2::{Digest, Sha256};

    use super::Backend;

    /// The two accounts the vault alternates between when it is re-created.
    pub(super) const SLOTS: [&str; 2] = ["vault-a", "vault-b"];
    const VERSION: u32 = 1;

    /// Identifies the running binary: the hex SHA-256 of its executable, or ""
    /// when that cannot be read (which turns rebinding off).
    pub(super) fn running_binary_id() -> String {
        std::env::current_exe()
            .and_then(std::fs::read)
            .map(|bytes| {
                Sha256::digest(bytes)
                    .iter()
                    .map(|b| format!("{b:02x}"))
                    .collect()
            })
            .unwrap_or_default()
    }

    #[derive(Serialize, Deserialize)]
    struct Blob {
        v: u32,
        rev: u64,
        /// The binary that *created* the item, i.e. the one its ACL trusts.
        writer: String,
        secrets: BTreeMap<String, String>,
    }

    impl Blob {
        fn encode(&self) -> Result<String, String> {
            serde_json::to_string(self).map_err(|_| "cannot encode the secret store".to_string())
        }

        fn decode(json: &str) -> Result<Blob, String> {
            // The parser's own message is dropped: it can quote the input.
            match serde_json::from_str::<Blob>(json) {
                Ok(b) if b.v == VERSION => Ok(b),
                _ => Err("the stored secrets are in an unreadable format".to_string()),
            }
        }
    }

    struct Loaded {
        /// Index into [`SLOTS`]; `None` until the vault is first written.
        slot: Option<usize>,
        blob: Blob,
    }

    enum State {
        NotLoaded,
        Unreadable(String),
        Loaded(Loaded),
    }

    struct Inner {
        state: State,
        /// What looking at an account's legacy per-item entry found, for
        /// entries that did not end up in the vault. Each is read at most once.
        legacy: HashMap<String, Result<Option<String>, String>>,
    }

    pub(super) struct Vault<B: Backend> {
        backend: B,
        writer: String,
        /// Held across backend reads ON PURPOSE: concurrent first readers wait
        /// for the one read in flight and so share a single prompt.
        inner: Mutex<Inner>,
    }

    impl<B: Backend> Vault<B> {
        pub(super) fn new(backend: B, writer: String) -> Self {
            Vault {
                backend,
                writer,
                inner: Mutex::new(Inner {
                    state: State::NotLoaded,
                    legacy: HashMap::new(),
                }),
            }
        }

        pub(super) fn get(&self, account: &str) -> Result<Option<String>, String> {
            let mut inner = self.lock();
            let Inner { state, legacy } = &mut *inner;
            let loaded = self.loaded(state, false)?;
            if let Some(v) = loaded.blob.secrets.get(account) {
                return Ok(Some(v.clone()));
            }
            if let Some(seen) = legacy.get(account) {
                return seen.clone();
            }
            let found = self.backend.read(account);
            if let Ok(Some(value)) = &found {
                let mut secrets = loaded.blob.secrets.clone();
                secrets.insert(account.to_string(), value.clone());
                // Only once the vault holds it may the old item go.
                if self.commit(loaded, secrets).is_ok() {
                    let _ = self.backend.remove(account);
                    return found;
                }
            }
            legacy.insert(account.to_string(), found.clone());
            found
        }

        pub(super) fn set(&self, account: &str, value: &str) -> Result<(), String> {
            let mut inner = self.lock();
            let Inner { state, legacy } = &mut *inner;
            let loaded = self.loaded(state, true)?;
            if loaded.blob.secrets.get(account).map(String::as_str) != Some(value) {
                let mut secrets = loaded.blob.secrets.clone();
                secrets.insert(account.to_string(), value.to_string());
                self.commit(loaded, secrets)?;
            }
            legacy.remove(account);
            let _ = self.backend.remove(account);
            Ok(())
        }

        pub(super) fn delete(&self, account: &str) -> Result<(), String> {
            let mut inner = self.lock();
            let Inner { state, legacy } = &mut *inner;
            let from_vault = self.loaded(state, true).and_then(|loaded| {
                let mut secrets = loaded.blob.secrets.clone();
                match secrets.remove(account) {
                    Some(_) => self.commit(loaded, secrets),
                    None => Ok(()),
                }
            });
            // Attempted even if the vault failed: removing this copy never
            // touches the vault, and the caller wants every copy gone.
            let from_legacy = self.backend.remove(account);
            if from_legacy.is_ok() {
                legacy.insert(account.to_string(), Ok(None));
            }
            from_vault.and(from_legacy)
        }

        pub(super) fn reload(&self) {
            let mut inner = self.lock();
            inner.state = State::NotLoaded;
            inner.legacy.clear();
        }

        fn lock(&self) -> MutexGuard<'_, Inner> {
            // Memory only changes after a successful store operation, so a
            // poisoned lock still guards consistent state.
            self.inner.lock().unwrap_or_else(|e| e.into_inner())
        }

        /// The loaded vault, reading it if needed. A vault that could not be
        /// read is only tried again when `retry` (an explicit user action).
        fn loaded<'a>(&self, state: &'a mut State, retry: bool) -> Result<&'a mut Loaded, String> {
            let load = match state {
                State::NotLoaded => true,
                State::Unreadable(_) => retry,
                State::Loaded(_) => false,
            };
            if load {
                *state = match self.load() {
                    Ok(l) => State::Loaded(l),
                    Err(e) => State::Unreadable(e),
                };
            }
            match state {
                State::Loaded(l) => Ok(l),
                State::Unreadable(e) => Err(e.clone()),
                State::NotLoaded => Err("the secret store was not read".to_string()),
            }
        }

        fn read_slot(&self, slot: usize) -> Result<Option<Blob>, String> {
            self.backend
                .read(SLOTS[slot])?
                .map(|json| Blob::decode(&json))
                .transpose()
        }

        /// Any slot that cannot be read or parsed fails the whole load, so
        /// that nothing is ever written over it.
        fn load(&self) -> Result<Loaded, String> {
            let (slot, blob) = match (self.read_slot(0)?, self.read_slot(1)?) {
                (None, None) => {
                    return Ok(Loaded {
                        slot: None,
                        blob: Blob {
                            v: VERSION,
                            rev: 0,
                            writer: self.writer.clone(),
                            secrets: BTreeMap::new(),
                        },
                    })
                }
                (Some(a), None) => (0, a),
                (None, Some(b)) => (1, b),
                // Both: a rebind stopped half way. The higher revision wins.
                (Some(a), Some(b)) => {
                    let (slot, blob) = if b.rev > a.rev { (1, b) } else { (0, a) };
                    let _ = self.backend.remove(SLOTS[1 - slot]);
                    (slot, blob)
                }
            };
            let mut loaded = Loaded {
                slot: Some(slot),
                blob,
            };
            if !self.writer.is_empty() && loaded.blob.writer != self.writer {
                self.rebind(&mut loaded, slot);
            }
            Ok(loaded)
        }

        /// Move the vault to a newly created item, whose ACL trusts this
        /// binary, so later launches of it are not prompted. Best effort: on
        /// failure the old item stays in use.
        fn rebind(&self, loaded: &mut Loaded, old: usize) {
            let new = 1 - old;
            let next = Blob {
                v: VERSION,
                rev: loaded.blob.rev + 1,
                writer: self.writer.clone(),
                secrets: loaded.blob.secrets.clone(),
            };
            let Ok(json) = next.encode() else { return };
            // Removed first: writing over a leftover item would keep its ACL.
            let verified = self.backend.remove(SLOTS[new]).is_ok()
                && self.backend.write(SLOTS[new], &json).is_ok()
                && matches!(self.backend.read(SLOTS[new]), Ok(Some(back)) if back == json);
            if verified && self.backend.remove(SLOTS[old]).is_ok() {
                *loaded = Loaded {
                    slot: Some(new),
                    blob: next,
                };
            } else if self.backend.remove(SLOTS[new]).is_err() {
                // The new item is stuck there. If it is a good copy, use it;
                // otherwise make sure later writes outrank it.
                if verified {
                    *loaded = Loaded {
                        slot: Some(new),
                        blob: next,
                    };
                } else {
                    loaded.blob.rev = next.rev;
                }
            }
        }

        /// Write `secrets` to the active item. Memory changes only on success.
        fn commit(
            &self,
            loaded: &mut Loaded,
            secrets: BTreeMap<String, String>,
        ) -> Result<(), String> {
            let slot = loaded.slot.unwrap_or(0);
            let next = Blob {
                v: VERSION,
                rev: loaded.blob.rev + 1,
                // Writing in place keeps the item's ACL, hence its creator.
                writer: loaded.blob.writer.clone(),
                secrets,
            };
            self.backend.write(SLOTS[slot], &next.encode()?)?;
            *loaded = Loaded {
                slot: Some(slot),
                blob: next,
            };
            Ok(())
        }
    }
}

#[cfg(test)]
mod tests {
    use std::collections::{HashMap, HashSet};
    use std::sync::{Arc, Mutex};

    use super::vault::{running_binary_id, Vault};
    use super::Backend;

    #[derive(Default)]
    struct Inner {
        items: HashMap<String, String>,
        reads: HashMap<String, usize>,
        /// Every write and remove, plus reads, in call order.
        log: Vec<String>,
        fail_read: HashSet<String>,
        fail_write: HashSet<String>,
        fail_remove: HashSet<String>,
        /// Accounts whose writes silently store something else.
        garble_write: HashSet<String>,
    }

    #[derive(Clone, Default)]
    struct Fake(Arc<Mutex<Inner>>);

    impl Backend for Fake {
        fn read(&self, a: &str) -> Result<Option<String>, String> {
            // Widen the window for the concurrency test.
            std::thread::sleep(std::time::Duration::from_millis(1));
            let mut i = self.0.lock().unwrap();
            *i.reads.entry(a.into()).or_default() += 1;
            i.log.push(format!("read {a}"));
            if i.fail_read.contains(a) {
                return Err("denied".into());
            }
            Ok(i.items.get(a).cloned())
        }

        fn write(&self, a: &str, v: &str) -> Result<(), String> {
            let mut i = self.0.lock().unwrap();
            i.log.push(format!("write {a}"));
            if i.fail_write.contains(a) {
                return Err("write failed".into());
            }
            let v = if i.garble_write.contains(a) { "??" } else { v };
            i.items.insert(a.into(), v.into());
            Ok(())
        }

        fn remove(&self, a: &str) -> Result<(), String> {
            let mut i = self.0.lock().unwrap();
            i.log.push(format!("remove {a}"));
            if i.fail_remove.contains(a) {
                return Err("remove failed".into());
            }
            i.items.remove(a);
            Ok(())
        }
    }

    impl Fake {
        fn with<R>(&self, f: impl FnOnce(&mut Inner) -> R) -> R {
            f(&mut self.0.lock().unwrap())
        }
        fn item(&self, a: &str) -> Option<String> {
            self.with(|i| i.items.get(a).cloned())
        }
        fn put(&self, a: &str, v: &str) {
            self.with(|i| i.items.insert(a.into(), v.into()));
        }
        fn reads(&self, a: &str) -> usize {
            self.with(|i| i.reads.get(a).copied().unwrap_or(0))
        }
        /// Writes and removes since the last call.
        fn changes(&self) -> Vec<String> {
            self.with(|i| {
                std::mem::take(&mut i.log)
                    .into_iter()
                    .filter(|l| !l.starts_with("read "))
                    .collect()
            })
        }
        fn vault(&self, writer: &str) -> Vault<Fake> {
            Vault::new(self.clone(), writer.into())
        }
    }

    fn blob(rev: u64, writer: &str, key: &str, value: &str) -> String {
        format!(r#"{{"v":1,"rev":{rev},"writer":"{writer}","secrets":{{"{key}":"{value}"}}}}"#)
    }

    #[test]
    fn many_gets_read_once() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "s"));
        let v = f.vault("w");
        for _ in 0..5 {
            assert_eq!(v.get("k").unwrap().as_deref(), Some("s"));
            assert_eq!(v.get("absent").unwrap(), None);
        }
        assert_eq!(f.reads("vault-a"), 1);
        assert_eq!(f.reads("vault-b"), 1);
        assert_eq!(f.reads("absent"), 1);
        assert!(f.changes().is_empty());
    }

    #[test]
    fn concurrent_first_gets_read_once() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "s"));
        let v = f.vault("w");
        std::thread::scope(|s| {
            for _ in 0..8 {
                s.spawn(|| assert_eq!(v.get("k").unwrap().as_deref(), Some("s")));
            }
        });
        assert_eq!(f.reads("vault-a"), 1);
    }

    #[test]
    fn migration_moves_then_deletes_legacy() {
        let f = Fake::default();
        f.put("license", "s1");
        f.put("git-pat:global", "s2");
        let v = f.vault("w");
        assert_eq!(v.get("license").unwrap().as_deref(), Some("s1"));
        assert_eq!(f.changes(), ["write vault-a", "remove license"]);
        assert_eq!(v.get("git-pat:global").unwrap().as_deref(), Some("s2"));
        assert_eq!(f.item("license"), None);
        let again = f.vault("w");
        assert_eq!(again.get("license").unwrap().as_deref(), Some("s1"));
        assert_eq!(again.get("git-pat:global").unwrap().as_deref(), Some("s2"));
        assert_eq!(f.reads("license"), 1);
    }

    #[test]
    fn failed_migration_keeps_legacy() {
        let f = Fake::default();
        f.put("license", "s");
        f.with(|i| i.fail_write.insert("vault-a".into()));
        let v = f.vault("w");
        assert_eq!(v.get("license").unwrap().as_deref(), Some("s"));
        assert_eq!(v.get("license").unwrap().as_deref(), Some("s"));
        assert_eq!(f.reads("license"), 1);
        assert_eq!(f.item("license").as_deref(), Some("s"));
        assert_eq!(f.changes(), ["write vault-a"]);
    }

    #[test]
    fn denied_legacy_read_is_not_repeated_until_set() {
        let f = Fake::default();
        f.with(|i| i.fail_read.insert("license".into()));
        let v = f.vault("w");
        assert!(v.get("license").is_err());
        assert!(v.get("license").is_err());
        assert_eq!(f.reads("license"), 1);
        v.set("license", "new").unwrap();
        assert_eq!(v.get("license").unwrap().as_deref(), Some("new"));
    }

    #[test]
    fn denied_vault_is_never_written() {
        // Either slot failing is enough, even when the other one reads.
        for denied in ["vault-a", "vault-b"] {
            let f = Fake::default();
            f.put("vault-a", &blob(1, "old", "k", "s"));
            f.with(|i| i.fail_read.insert(denied.into()));
            let v = f.vault("w");
            assert!(v.get("k").is_err());
            let reads = f.reads(denied);
            assert!(v.get("k").is_err());
            assert!(v.get("other").is_err());
            assert_eq!(f.reads(denied), reads, "get must not prompt again");
            assert!(v.set("k", "x").is_err());
            assert_eq!(f.reads(denied), reads + 1, "set retries once");
            assert!(v.delete("k").is_err());
            assert_eq!(f.reads(denied), reads + 2);
            // Only the legacy per-item copy is touched.
            assert_eq!(f.changes(), ["remove k"]);
            assert_eq!(f.item("vault-a"), Some(blob(1, "old", "k", "s")));
        }
    }

    #[test]
    fn a_retry_that_succeeds_recovers() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "s"));
        f.with(|i| i.fail_read.insert("vault-a".into()));
        let v = f.vault("w");
        assert!(v.get("k").is_err());
        f.with(|i| i.fail_read.clear());
        v.set("j", "t").unwrap();
        assert_eq!(v.get("k").unwrap().as_deref(), Some("s"));
    }

    #[test]
    fn unparsable_or_unknown_blob_is_never_overwritten() {
        for bad in [
            "not json",
            r#"{"v":2,"rev":1,"writer":"w","secrets":{}}"#,
            r#"{"v":1,"rev":"SECRET","writer":"w","secrets":{}}"#,
        ] {
            let f = Fake::default();
            f.put("vault-a", bad);
            f.put("vault-b", &blob(9, "w", "k", "s"));
            let v = f.vault("w");
            let e = v.get("k").unwrap_err();
            assert!(!e.contains("SECRET"));
            assert!(v.set("k", "x").is_err());
            assert!(f.changes().is_empty());
            assert_eq!(f.item("vault-a").as_deref(), Some(bad));
        }
    }

    #[test]
    fn rebind_writes_verifies_then_removes() {
        let f = Fake::default();
        f.put("vault-a", &blob(3, "old", "k", "s"));
        let v = f.vault("new");
        assert_eq!(v.get("k").unwrap().as_deref(), Some("s"));
        let log = f.with(|i| i.log.clone());
        assert_eq!(
            log,
            [
                "read vault-a",
                "read vault-b",
                "remove vault-b",
                "write vault-b",
                "read vault-b",
                "remove vault-a",
            ]
        );
        assert_eq!(f.item("vault-a"), None);
        assert_eq!(f.item("vault-b"), Some(blob(4, "new", "k", "s")));
        // The same binary does not rebind again.
        f.changes();
        v.reload();
        assert_eq!(v.get("k").unwrap().as_deref(), Some("s"));
        assert!(f.changes().is_empty());
    }

    #[test]
    fn unknown_binary_does_not_rebind() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "old", "k", "s"));
        assert_eq!(f.vault("").get("k").unwrap().as_deref(), Some("s"));
        assert!(f.changes().is_empty());
    }

    #[test]
    fn failed_rebind_keeps_the_old_item() {
        type Break = fn(&mut Inner);
        let cases: [Break; 4] = [
            |i| {
                i.fail_write.insert("vault-b".into());
            },
            |i| {
                i.garble_write.insert("vault-b".into());
            },
            |i| {
                i.fail_remove.insert("vault-b".into());
            },
            |i| {
                i.fail_remove.insert("vault-a".into());
            },
        ];
        for case in cases {
            let f = Fake::default();
            f.put("vault-a", &blob(3, "old", "k", "s"));
            f.with(case);
            let v = f.vault("new");
            assert_eq!(v.get("k").unwrap().as_deref(), Some("s"));
            assert_eq!(f.item("vault-a"), Some(blob(3, "old", "k", "s")));
            assert_eq!(f.item("vault-b"), None);
            // Writes go to the old item, which keeps its creator so that a
            // later launch tries again.
            v.set("j", "t").unwrap();
            assert!(f.item("vault-a").unwrap().contains(r#""writer":"old""#));
        }
    }

    #[test]
    fn a_stuck_bad_new_item_is_outranked() {
        let f = Fake::default();
        f.put("vault-a", &blob(3, "old", "k", "s"));
        // The new item gets written, cannot be read back, and cannot be removed.
        struct Stuck(Fake);
        impl Backend for Stuck {
            fn read(&self, a: &str) -> Result<Option<String>, String> {
                match (a, self.0.item(a)) {
                    ("vault-b", Some(_)) => Err("denied".into()),
                    _ => self.0.read(a),
                }
            }
            fn write(&self, a: &str, v: &str) -> Result<(), String> {
                self.0.write(a, v)
            }
            fn remove(&self, a: &str) -> Result<(), String> {
                if a == "vault-b" && self.0.item(a).is_some() {
                    return Err("stuck".into());
                }
                self.0.remove(a)
            }
        }
        let v = Vault::new(Stuck(f.clone()), "new".into());
        v.set("j", "t").unwrap();
        assert!(f.item("vault-a").unwrap().contains(r#""rev":5"#));
    }

    #[test]
    fn crash_leftovers_choose_the_higher_revision() {
        for (a, b, gone) in [(1, 2, "vault-a"), (2, 1, "vault-b")] {
            let f = Fake::default();
            f.put("vault-a", &blob(a, "w", "k", &format!("s{a}")));
            f.put("vault-b", &blob(b, "w", "k", &format!("s{b}")));
            let v = f.vault("w");
            assert_eq!(v.get("k").unwrap().as_deref(), Some("s2"));
            assert_eq!(f.changes(), [format!("remove {gone}")]);
        }
    }

    #[test]
    fn unchanged_set_does_not_write_the_vault() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "s"));
        f.vault("w").set("k", "s").unwrap();
        assert_eq!(f.changes(), ["remove k"]);
    }

    #[test]
    fn failed_set_leaves_the_old_value() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "s"));
        f.with(|i| i.fail_write.insert("vault-a".into()));
        let v = f.vault("w");
        let e = v.set("k", "SECRET").unwrap_err();
        assert!(!e.contains("SECRET"));
        assert_eq!(v.get("k").unwrap().as_deref(), Some("s"));
        assert_eq!(f.changes(), ["write vault-a"]);
    }

    #[test]
    fn delete_removes_vault_and_legacy() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "s"));
        f.put("k", "stale");
        let v = f.vault("w");
        v.delete("k").unwrap();
        assert_eq!(v.get("k").unwrap(), None);
        assert_eq!(f.item("k"), None);
        assert_eq!(f.vault("w").get("k").unwrap(), None);
        v.delete("never-there").unwrap();
    }

    #[test]
    fn delete_reports_failures() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "SECRET"));
        f.with(|i| i.fail_write.insert("vault-a".into()));
        let v = f.vault("w");
        assert!(!v.delete("k").unwrap_err().contains("SECRET"));
        assert_eq!(v.get("k").unwrap().as_deref(), Some("SECRET"));
        f.with(|i| {
            i.fail_write.clear();
            i.fail_remove.insert("k".into());
        });
        assert!(v.delete("k").is_err());
    }

    #[test]
    fn reload_rereads_and_forgets_legacy_results() {
        let f = Fake::default();
        f.put("vault-a", &blob(1, "w", "k", "s"));
        let v = f.vault("w");
        assert_eq!(v.get("late").unwrap(), None);
        f.put("vault-a", &blob(2, "w", "k", "changed"));
        f.put("late", "l");
        assert_eq!(v.get("k").unwrap().as_deref(), Some("s"));
        assert_eq!(v.get("late").unwrap(), None);
        v.reload();
        assert_eq!(v.get("k").unwrap().as_deref(), Some("changed"));
        assert_eq!(v.get("late").unwrap().as_deref(), Some("l"));
    }

    #[test]
    fn binary_id_is_sha256_hex() {
        let id = running_binary_id();
        assert_eq!(id.len(), 64);
        assert!(id.bytes().all(|b| b.is_ascii_hexdigit()));
    }
}
