//! Every secret the app keeps in the OS credential store goes through here.
//!
//! macOS asks for the login password once **per keychain item** whenever the
//! app binary's signature changed, so release builds on macOS keep all secrets
//! in a single item (the "vault") that is read once per process. Everywhere
//! else each secret is its own item: Linux has no per-app prompt, and a debug
//! build is rebuilt constantly and must not take over the installed app's item.
//! Windows limits an item to 2560 bytes, so there a longer secret is split
//! over several items (see [`split`]).
//!
//! Error strings never contain secret values.

use crate::commands::KEYCHAIN_SERVICE;

fn entry(account: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(KEYCHAIN_SERVICE, account).map_err(|e| e.to_string())
}

fn read_item(account: &str) -> Result<Option<String>, String> {
    match entry(account)?.get_password() {
        Ok(p) => Ok(Some(p)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

fn write_item(account: &str, value: &str) -> Result<(), String> {
    entry(account)?
        .set_password(value)
        .map_err(|e| e.to_string())
}

/// Whether the credential store can be addressed at all. `false` means there is
/// no usable backend, so nothing of ours can be stored in it.
pub(crate) fn addressable(account: &str) -> bool {
    entry(account).is_ok()
}

#[cfg(all(target_os = "macos", not(debug_assertions)))]
mod store {
    use std::sync::OnceLock;

    use security_framework::item::{ItemClass, ItemSearchOptions, Limit};
    use security_framework::os::macos::keychain::SecKeychain;
    use security_framework::passwords::delete_generic_password;

    use super::{read_item, vault, write_item, KEYCHAIN_SERVICE};

    const ERR_SEC_ITEM_NOT_FOUND: i32 = -25300;

    struct MacKeychain;

    impl vault::Backend for MacKeychain {
        fn list(&self) -> Result<Vec<String>, String> {
            // Attributes only: they are not protected, so this never prompts.
            let found = ItemSearchOptions::new()
                .class(ItemClass::generic_password())
                .service(KEYCHAIN_SERVICE)
                .load_attributes(true)
                .limit(Limit::All)
                .search();
            match found {
                Ok(items) => Ok(items
                    .iter()
                    // "acct" is the value of `kSecAttrAccount`.
                    .filter_map(|i| i.simplify_dict()?.remove("acct"))
                    .collect()),
                Err(e) if e.code() == ERR_SEC_ITEM_NOT_FOUND => Ok(Vec::new()),
                Err(e) => Err(e.to_string()),
            }
        }

        fn read(&self, account: &str) -> Result<Option<String>, String> {
            read_item(account)
        }

        fn write(&self, account: &str, value: &str) -> Result<(), String> {
            write_item(account, value)
        }

        fn remove_quietly(&self, account: &str) -> Result<(), String> {
            // Not `keyring`'s delete, which reads the secret first. macOS
            // refuses this for an item another build created; with interaction
            // off it refuses silently instead of asking the user.
            let _no_prompt = SecKeychain::disable_user_interaction().map_err(|e| e.to_string())?;
            match delete_generic_password(KEYCHAIN_SERVICE, account) {
                Ok(()) => Ok(()),
                Err(e) if e.code() == ERR_SEC_ITEM_NOT_FOUND => Ok(()),
                Err(e) => Err(e.to_string()),
            }
        }
    }

    fn vault() -> &'static vault::Vault<MacKeychain> {
        static VAULT: OnceLock<vault::Vault<MacKeychain>> = OnceLock::new();
        VAULT.get_or_init(|| vault::Vault::new(MacKeychain, vault::running_binary_id()))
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

#[cfg(target_os = "windows")]
mod store {
    use super::{entry, read_item, split, write_item};

    struct Items;

    impl split::Backend for Items {
        fn read(&self, account: &str) -> Result<Option<String>, String> {
            read_item(account)
        }

        fn write(&self, account: &str, value: &str) -> Result<(), String> {
            write_item(account, value)
        }

        fn remove(&self, account: &str) -> Result<bool, String> {
            match entry(account)?.delete_credential() {
                Ok(()) => Ok(true),
                Err(keyring::Error::NoEntry) => Ok(false),
                Err(e) => Err(e.to_string()),
            }
        }
    }

    static STORE: split::Store<Items> = split::Store::new(Items);

    pub(crate) fn get(account: &str) -> Result<Option<String>, String> {
        STORE.get(account)
    }

    pub(crate) fn set(account: &str, value: &str) -> Result<(), String> {
        STORE.set(account, value)
    }

    /// Deleting a missing entry is not an error.
    pub(crate) fn delete(account: &str) -> Result<(), String> {
        STORE.delete(account)
    }

    /// Nothing is held in memory here: every `get` already reads the OS store.
    pub(crate) fn reload() {}
}

#[cfg(not(any(target_os = "windows", all(target_os = "macos", not(debug_assertions)))))]
mod store {
    use super::{entry, read_item, write_item};

    pub(crate) fn get(account: &str) -> Result<Option<String>, String> {
        read_item(account)
    }

    pub(crate) fn set(account: &str, value: &str) -> Result<(), String> {
        write_item(account, value)
    }

    /// Deleting a missing entry is not an error.
    pub(crate) fn delete(account: &str) -> Result<(), String> {
        match entry(account)?.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(e) => Err(e.to_string()),
        }
    }

    /// Nothing is held in memory here: every `get` already reads the OS store.
    pub(crate) fn reload() {}
}

pub(crate) use store::{delete, get, reload, set};

/// Compiled everywhere so it is unit tested everywhere; only used on Windows,
/// whose credential store refuses more than 2560 bytes (1280 UTF-16 units) per
/// item. OAuth tokens can be several times that.
///
/// A secret that fits is stored as it is, under its own account. A longer one
/// is cut into parts, `<account>#<generation>.<n>`, and the account itself
/// holds a header naming the generation and the number of parts. New parts go
/// to the generation not in use, and the header is written last: until then the
/// previous value is intact, so an interrupted write loses nothing.
#[cfg_attr(not(target_os = "windows"), allow(dead_code))]
mod split {
    use std::sync::{Mutex, MutexGuard};

    pub(super) const MAX_UNITS: usize = 1280;
    pub(super) const HEADER: &str = "adgitter-split-v1:";

    pub(super) trait Backend: Send + Sync {
        /// `Ok(None)` when there is no item.
        fn read(&self, account: &str) -> Result<Option<String>, String>;
        fn write(&self, account: &str, value: &str) -> Result<(), String>;
        /// `Ok(false)` when there was no item.
        fn remove(&self, account: &str) -> Result<bool, String>;
    }

    #[derive(Clone, Copy)]
    struct Header {
        generation: u8,
        parts: usize,
    }

    impl Header {
        fn encode(self) -> String {
            format!("{HEADER}{}:{}", self.generation, self.parts)
        }

        /// `None` for a secret stored whole.
        fn decode(item: &str) -> Result<Option<Header>, String> {
            let Some(rest) = item.strip_prefix(HEADER) else {
                return Ok(None);
            };
            rest.split_once(':')
                .and_then(|(generation, parts)| {
                    Some(Header {
                        generation: generation.parse().ok()?,
                        parts: parts.parse().ok()?,
                    })
                })
                .map(Some)
                .ok_or_else(|| "the stored secret is in an unreadable format".to_string())
        }
    }

    fn part_name(account: &str, generation: u8, n: usize) -> String {
        format!("{account}#{generation}.{n}")
    }

    /// Cut `value` into pieces of at most [`MAX_UNITS`] UTF-16 units each.
    fn cut(value: &str) -> Vec<&str> {
        let mut parts = Vec::new();
        let (mut start, mut units) = (0, 0);
        for (at, c) in value.char_indices() {
            if units + c.len_utf16() > MAX_UNITS {
                parts.push(&value[start..at]);
                (start, units) = (at, 0);
            }
            units += c.len_utf16();
        }
        parts.push(&value[start..]);
        parts
    }

    pub(super) struct Store<B: Backend> {
        backend: B,
        /// One secret is several items, so an access is several calls: without
        /// this a reader could see the parts of two different values.
        lock: Mutex<()>,
    }

    impl<B: Backend> Store<B> {
        pub(super) const fn new(backend: B) -> Self {
            Store {
                backend,
                lock: Mutex::new(()),
            }
        }

        fn lock(&self) -> MutexGuard<'_, ()> {
            self.lock.lock().unwrap_or_else(|e| e.into_inner())
        }

        /// Remove the parts of `generation` from number `from` on.
        fn remove_parts(&self, account: &str, generation: u8, from: usize) -> Result<(), String> {
            let mut n = from;
            while self.backend.remove(&part_name(account, generation, n))? {
                n += 1;
            }
            Ok(())
        }

        pub(super) fn get(&self, account: &str) -> Result<Option<String>, String> {
            let _guard = self.lock();
            let Some(item) = self.backend.read(account)? else {
                return Ok(None);
            };
            let Some(header) = Header::decode(&item)? else {
                return Ok(Some(item));
            };
            let mut value = String::new();
            for n in 0..header.parts {
                let part = self
                    .backend
                    .read(&part_name(account, header.generation, n))?
                    .ok_or("the stored secret is incomplete")?;
                value.push_str(&part);
            }
            Ok(Some(value))
        }

        pub(super) fn set(&self, account: &str, value: &str) -> Result<(), String> {
            let _guard = self.lock();
            // An unreadable header is about to be replaced: treat it as none.
            let old = match self.backend.read(account)? {
                Some(item) => Header::decode(&item).ok().flatten(),
                None => None,
            };
            let parts = cut(value);
            if parts.len() == 1 && !value.starts_with(HEADER) {
                self.backend.write(account, value)?;
            } else {
                let generation = old.map_or(0, |h| u8::from(h.generation == 0));
                for (n, part) in parts.iter().enumerate() {
                    self.backend
                        .write(&part_name(account, generation, n), part)?;
                }
                let header = Header {
                    generation,
                    parts: parts.len(),
                };
                self.backend.write(account, &header.encode())?;
                // Left by a longer value, or by a write that was interrupted.
                let _ = self.remove_parts(account, generation, parts.len());
            }
            // The new value is in place; what is left of the old one is only
            // litter, which the next `set` or `delete` tries to remove again.
            if let Some(old) = old {
                let _ = self.remove_parts(account, old.generation, 0);
            }
            Ok(())
        }

        /// Deleting a missing secret is not an error. The parts go first: if
        /// one cannot be removed, the header stays and this can be repeated.
        pub(super) fn delete(&self, account: &str) -> Result<(), String> {
            let _guard = self.lock();
            for generation in [0, 1] {
                self.remove_parts(account, generation, 0)?;
            }
            self.backend.remove(account).map(|_| ())
        }
    }
}

/// Compiled everywhere so it is unit tested everywhere; only used by macOS
/// release builds.
///
/// macOS lets only the build that created an item read it without a prompt,
/// and refuses to let any other build change or delete it. So the vault never
/// relies on removing an old item:
///
/// - The vault is the item `vault-<n>` with the highest `n`. Item names can be
///   listed without a prompt; only that one item is ever read.
/// - After an app update the vault is read once (one prompt) and written to a
///   new item, `n + 1`, which this build owns. Later launches never prompt,
///   whichever button the user chose.
/// - An older entry that cannot be removed is recorded as `retired` when its
///   secret is deleted, so it is never read back.
#[cfg_attr(not(all(target_os = "macos", not(debug_assertions))), allow(dead_code))]
mod vault {
    use std::collections::{BTreeMap, BTreeSet, HashMap};
    use std::sync::{Mutex, MutexGuard};

    use serde::{Deserialize, Serialize};
    use sha2::{Digest, Sha256};

    const PREFIX: &str = "vault-";
    const VERSION: u32 = 1;

    pub(super) trait Backend: Send + Sync {
        /// The account of every item of ours. Must not prompt.
        fn list(&self) -> Result<Vec<String>, String>;
        /// `Ok(None)` when there is no item. May prompt.
        fn read(&self, account: &str) -> Result<Option<String>, String>;
        fn write(&self, account: &str, value: &str) -> Result<(), String>;
        /// Removing a missing item is not an error. Must not prompt; fails for
        /// an item another build created.
        fn remove_quietly(&self, account: &str) -> Result<(), String>;
    }

    /// Identifies the running binary: the hex SHA-256 of its executable, or ""
    /// when that cannot be read.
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

    #[derive(Clone, Default, Serialize, Deserialize)]
    struct Blob {
        v: u32,
        /// The binary that created the item, i.e. the one macOS trusts with it.
        writer: String,
        secrets: BTreeMap<String, String>,
        /// Accounts whose older per-secret item must not be read any more.
        #[serde(default)]
        retired: BTreeSet<String>,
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
        /// The `n` of the active `vault-<n>`; `None` until one is written.
        slot: Option<u64>,
        blob: Blob,
        /// Per-secret items written by versions without a vault: `None` until
        /// read, then the outcome. Each is read at most once per process.
        legacy: HashMap<String, Option<Result<String, String>>>,
    }

    enum State {
        NotLoaded,
        Unreadable(String),
        Loaded(Loaded),
    }

    pub(super) struct Vault<B: Backend> {
        backend: B,
        writer: String,
        /// Held across backend reads ON PURPOSE: concurrent first readers wait
        /// for the one read in flight and so share a single prompt.
        state: Mutex<State>,
    }

    fn slot_name(n: u64) -> String {
        format!("{PREFIX}{n}")
    }

    fn slot_number(account: &str) -> Option<u64> {
        account.strip_prefix(PREFIX)?.parse().ok()
    }

    impl<B: Backend> Vault<B> {
        pub(super) fn new(backend: B, writer: String) -> Self {
            Vault {
                backend,
                writer,
                state: Mutex::new(State::NotLoaded),
            }
        }

        pub(super) fn get(&self, account: &str) -> Result<Option<String>, String> {
            let mut state = self.lock();
            let loaded = self.loaded(&mut state, false)?;
            if let Some(v) = loaded.blob.secrets.get(account) {
                return Ok(Some(v.clone()));
            }
            if loaded.blob.retired.contains(account) {
                return Ok(None);
            }
            match loaded.legacy.get(account) {
                None => return Ok(None),
                Some(Some(seen)) => return seen.clone().map(Some),
                Some(None) => {}
            }
            let value = match self.backend.read(account) {
                Ok(Some(value)) => value,
                Ok(None) => {
                    loaded.legacy.remove(account);
                    return Ok(None);
                }
                Err(e) => {
                    let seen = Some(Err(e.clone()));
                    loaded.legacy.insert(account.to_string(), seen);
                    return Err(e);
                }
            };
            let mut blob = loaded.blob.clone();
            blob.secrets.insert(account.to_string(), value.clone());
            if self.commit(loaded, blob).is_ok() {
                // Only once the vault holds it may the old item go.
                self.drop_legacy(loaded, account);
            } else {
                let seen = Some(Ok(value.clone()));
                loaded.legacy.insert(account.to_string(), seen);
            }
            Ok(Some(value))
        }

        pub(super) fn set(&self, account: &str, value: &str) -> Result<(), String> {
            let mut state = self.lock();
            let loaded = self.loaded(&mut state, true)?;
            if loaded.blob.secrets.get(account).map(String::as_str) != Some(value) {
                let mut blob = loaded.blob.clone();
                blob.secrets.insert(account.to_string(), value.to_string());
                self.commit(loaded, blob)?;
            }
            self.drop_legacy(loaded, account);
            Ok(())
        }

        pub(super) fn delete(&self, account: &str) -> Result<(), String> {
            let mut state = self.lock();
            let loaded = self.loaded(&mut state, true)?;
            let mut blob = loaded.blob.clone();
            let mut changed = blob.secrets.remove(account).is_some();
            if !self.drop_legacy(loaded, account) {
                changed |= blob.retired.insert(account.to_string());
            }
            if changed {
                self.commit(loaded, blob)?;
            }
            Ok(())
        }

        pub(super) fn reload(&self) {
            *self.lock() = State::NotLoaded;
        }

        fn lock(&self) -> MutexGuard<'_, State> {
            // Memory only changes after a successful store operation, so a
            // poisoned lock still guards consistent state.
            self.state.lock().unwrap_or_else(|e| e.into_inner())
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

        /// A vault that exists but cannot be read or parsed fails the load, so
        /// that nothing is ever written in its place.
        fn load(&self) -> Result<Loaded, String> {
            let accounts = self.backend.list()?;
            let slot = accounts.iter().filter_map(|a| slot_number(a)).max();
            let blob = match slot {
                None => Blob {
                    v: VERSION,
                    writer: self.writer.clone(),
                    ..Blob::default()
                },
                Some(n) => {
                    let json = self
                        .backend
                        .read(&slot_name(n))?
                        .ok_or("the stored secrets disappeared")?;
                    Blob::decode(&json)?
                }
            };
            let legacy = accounts
                .into_iter()
                .filter(|a| slot_number(a).is_none())
                .map(|a| (a, None))
                .collect();
            let mut loaded = Loaded { slot, blob, legacy };
            if slot.is_some() && loaded.blob.writer != self.writer {
                // Best effort: on failure the old item stays in use.
                let same = loaded.blob.clone();
                let _ = self.commit(&mut loaded, same);
            }
            Ok(loaded)
        }

        /// Write `blob` to the active item if this binary created it, else to a
        /// new one that then becomes the active item. Memory changes only on
        /// success.
        fn commit(&self, loaded: &mut Loaded, mut blob: Blob) -> Result<(), String> {
            let n = match loaded.slot {
                Some(n) if loaded.blob.writer == self.writer => n,
                Some(n) => n + 1,
                None => 1,
            };
            blob.writer = self.writer.clone();
            let json = blob.encode()?;
            let written = self.backend.write(&slot_name(n), &json);
            if loaded.slot != Some(n) {
                // A new item outranks the old one from now on, so make sure it
                // is good before relying on it.
                let verified = written.is_ok()
                    && matches!(self.backend.read(&slot_name(n)), Ok(Some(back)) if back == json);
                if !verified {
                    let _ = self.backend.remove_quietly(&slot_name(n));
                    return Err("the secret store could not be written".to_string());
                }
                if let Some(old) = loaded.slot {
                    // Often refused, since another build created it. It is
                    // then left behind and never read again.
                    let _ = self.backend.remove_quietly(&slot_name(old));
                }
            } else {
                written?;
            }
            loaded.slot = Some(n);
            loaded.blob = blob;
            Ok(())
        }

        /// Remove an account's per-secret item. `false` when it is still there.
        fn drop_legacy(&self, loaded: &mut Loaded, account: &str) -> bool {
            if !loaded.legacy.contains_key(account) {
                return true;
            }
            let gone = self.backend.remove_quietly(account).is_ok();
            if gone {
                loaded.legacy.remove(account);
            }
            gone
        }
    }
}

#[cfg(test)]
mod split_tests {
    use std::collections::BTreeMap;
    use std::sync::Mutex;

    use super::split::{Backend, Store, HEADER, MAX_UNITS};

    /// Refuses what Windows refuses, and any write to `fail_write`.
    #[derive(Default)]
    struct Windows {
        items: Mutex<BTreeMap<String, String>>,
        fail_write: Mutex<Option<String>>,
    }

    impl Backend for &Windows {
        fn read(&self, account: &str) -> Result<Option<String>, String> {
            Ok(self.items.lock().unwrap().get(account).cloned())
        }

        fn write(&self, account: &str, value: &str) -> Result<(), String> {
            if value.encode_utf16().count() > MAX_UNITS {
                return Err("too long".into());
            }
            if self.fail_write.lock().unwrap().as_deref() == Some(account) {
                return Err("refused".into());
            }
            let mut items = self.items.lock().unwrap();
            items.insert(account.into(), value.into());
            Ok(())
        }

        fn remove(&self, account: &str) -> Result<bool, String> {
            Ok(self.items.lock().unwrap().remove(account).is_some())
        }
    }

    impl Windows {
        fn names(&self) -> Vec<String> {
            self.items.lock().unwrap().keys().cloned().collect()
        }
    }

    /// Every character differs from its neighbours, so a lost or swapped part
    /// cannot go unnoticed.
    fn long(units: usize, seed: usize) -> String {
        (0..units)
            .map(|i| char::from(b'!' + ((i * 7 + i / MAX_UNITS + seed) % 90) as u8))
            .collect()
    }

    #[test]
    fn a_secret_that_fits_is_stored_as_it_is() {
        let win = Windows::default();
        let store = Store::new(&win);
        let value = long(MAX_UNITS, 0);
        store.set("a", &value).unwrap();
        assert_eq!(win.names(), ["a"]);
        assert_eq!(win.items.lock().unwrap()["a"], value);
        assert_eq!(store.get("a").unwrap(), Some(value));
        assert_eq!(store.get("b").unwrap(), None);
    }

    #[test]
    fn a_long_secret_survives_and_leaves_nothing_when_replaced_or_deleted() {
        let win = Windows::default();
        let store = Store::new(&win);
        for (seed, units) in [MAX_UNITS + 1, 6000, 3000, 20_000, 2 * MAX_UNITS, 10]
            .into_iter()
            .enumerate()
        {
            let value = long(units, seed);
            store.set("a", &value).unwrap();
            assert_eq!(store.get("a").unwrap(), Some(value), "{units} units");
            let parts = units.div_ceil(MAX_UNITS);
            let items = if parts == 1 { 1 } else { parts + 1 };
            assert_eq!(win.names().len(), items, "{units} units: {:?}", win.names());
        }
        store.set("a", &long(5000, 9)).unwrap();
        store.set("a2", "other").unwrap();
        store.delete("a").unwrap();
        assert_eq!(win.names(), ["a2"]);
        assert_eq!(store.get("a").unwrap(), None);
        store.delete("a").unwrap();
    }

    #[test]
    fn characters_of_two_units_are_never_cut_in_half() {
        let win = Windows::default();
        let store = Store::new(&win);
        let value = format!("x{}", "😀".repeat(MAX_UNITS));
        store.set("a", &value).unwrap();
        assert_eq!(store.get("a").unwrap(), Some(value));
    }

    #[test]
    fn an_interrupted_write_keeps_the_previous_secret() {
        let win = Windows::default();
        let store = Store::new(&win);
        let old = long(4000, 1);
        store.set("a", &old).unwrap();
        for refused in ["a#1.2", "a"] {
            *win.fail_write.lock().unwrap() = Some(refused.into());
            assert!(store.set("a", &long(6000, 2)).is_err());
            assert_eq!(store.get("a").unwrap().as_deref(), Some(old.as_str()));
        }
        *win.fail_write.lock().unwrap() = None;
        // What the interrupted writes left behind goes with the next one.
        let new = long(3000, 3);
        store.set("a", &new).unwrap();
        assert_eq!(store.get("a").unwrap(), Some(new));
        assert_eq!(win.names().len(), 4, "{:?}", win.names());
    }

    #[test]
    fn a_secret_that_looks_like_a_header_is_not_mistaken_for_one() {
        let win = Windows::default();
        let store = Store::new(&win);
        let value = format!("{HEADER}0:9");
        store.set("a", &value).unwrap();
        assert_eq!(store.get("a").unwrap(), Some(value));
    }

    /// The real Windows store, which refuses `value` as a single item.
    #[cfg(target_os = "windows")]
    #[test]
    fn a_long_secret_round_trips_through_the_windows_store() {
        let account = format!("split-test-{}", std::process::id());
        let value = long(6000, 4);
        assert!(super::write_item(&account, &value).is_err());
        let stored = super::set(&account, &value);
        let read = super::get(&account);
        super::delete(&account).unwrap();
        stored.unwrap();
        assert_eq!(read.unwrap(), Some(value));
        assert_eq!(super::get(&account).unwrap(), None);
        assert_eq!(super::get(&format!("{account}#0.0")).unwrap(), None);
    }

    #[test]
    fn a_missing_part_is_an_error_not_a_shorter_secret() {
        let win = Windows::default();
        let store = Store::new(&win);
        store.set("a", &long(4000, 1)).unwrap();
        (&win).remove("a#0.1").unwrap();
        assert!(store.get("a").is_err());
        // Signing in again replaces it.
        store.set("a", "new").unwrap();
        assert_eq!(store.get("a").unwrap().as_deref(), Some("new"));
    }
}

#[cfg(test)]
mod tests {
    use std::collections::{HashMap, HashSet};
    use std::sync::{Arc, Mutex};

    use super::vault::{running_binary_id, Backend, Vault};

    /// A keychain that behaves like macOS: an item belongs to the binary that
    /// created it. Another binary's read prompts (and here the user picks
    /// "Allow", which does not last), and its writes and removes are refused.
    #[derive(Default)]
    struct Keychain {
        items: HashMap<String, (String, String)>,
        prompts: Vec<String>,
        reads: Vec<String>,
        writes: Vec<String>,
        deny: bool,
        fail_write: HashSet<String>,
        garble_write: HashSet<String>,
    }

    #[derive(Clone, Default)]
    struct Mac(Arc<Mutex<Keychain>>);

    struct App {
        mac: Mac,
        id: String,
    }

    impl Backend for App {
        fn list(&self) -> Result<Vec<String>, String> {
            Ok(self.mac.with(|k| k.items.keys().cloned().collect()))
        }

        fn read(&self, a: &str) -> Result<Option<String>, String> {
            // Widen the window for the concurrency test.
            std::thread::sleep(std::time::Duration::from_millis(1));
            self.mac.with(|k| {
                k.reads.push(a.into());
                let Some((owner, v)) = k.items.get(a).cloned() else {
                    return Ok(None);
                };
                if owner != self.id {
                    k.prompts.push(a.into());
                    if k.deny {
                        return Err("denied".into());
                    }
                }
                Ok(Some(v))
            })
        }

        fn write(&self, a: &str, v: &str) -> Result<(), String> {
            self.mac.with(|k| {
                let foreign = matches!(k.items.get(a), Some((o, _)) if *o != self.id);
                if foreign || k.fail_write.contains(a) {
                    return Err("write refused".into());
                }
                k.writes.push(a.into());
                let v = if k.garble_write.contains(a) { "??" } else { v };
                k.items.insert(a.into(), (self.id.clone(), v.into()));
                Ok(())
            })
        }

        fn remove_quietly(&self, a: &str) -> Result<(), String> {
            self.mac.with(|k| match k.items.get(a) {
                Some((o, _)) if *o != self.id => Err("not the owner".into()),
                _ => {
                    k.items.remove(a);
                    Ok(())
                }
            })
        }
    }

    impl Mac {
        fn with<R>(&self, f: impl FnOnce(&mut Keychain) -> R) -> R {
            f(&mut self.0.lock().unwrap())
        }
        /// Start the app: a new process of the build `id`.
        fn launch(&self, id: &str) -> Vault<App> {
            let app = App {
                mac: self.clone(),
                id: id.into(),
            };
            Vault::new(app, id.into())
        }
        fn put(&self, owner: &str, a: &str, v: &str) {
            self.with(|k| k.items.insert(a.into(), (owner.into(), v.into())));
        }
        fn item(&self, a: &str) -> Option<String> {
            self.with(|k| k.items.get(a).map(|(_, v)| v.clone()))
        }
        fn prompts(&self) -> Vec<String> {
            self.with(|k| std::mem::take(&mut k.prompts))
        }
        fn names(&self) -> Vec<String> {
            let mut n: Vec<_> = self.with(|k| k.items.keys().cloned().collect());
            n.sort();
            n
        }
    }

    fn some(v: &str) -> Result<Option<String>, String> {
        Ok(Some(v.to_string()))
    }

    #[test]
    fn many_gets_read_the_vault_once() {
        let mac = Mac::default();
        mac.launch("1").set("k", "s").unwrap();
        mac.with(|k| k.reads.clear());
        let v = mac.launch("1");
        for _ in 0..5 {
            assert_eq!(v.get("k"), some("s"));
            assert_eq!(v.get("absent"), Ok(None));
        }
        assert_eq!(mac.with(|k| k.reads.clone()), ["vault-1"]);
        assert!(mac.prompts().is_empty());
    }

    #[test]
    fn concurrent_first_gets_share_one_prompt() {
        let mac = Mac::default();
        mac.launch("1").set("k", "s").unwrap();
        let v = mac.launch("2");
        std::thread::scope(|s| {
            for _ in 0..8 {
                s.spawn(|| assert_eq!(v.get("k"), some("s")));
            }
        });
        assert_eq!(mac.prompts(), ["vault-1"]);
    }

    #[test]
    fn each_update_prompts_once_then_never_again() {
        let mac = Mac::default();
        let v = mac.launch("1");
        v.set("license", "l").unwrap();
        v.set("git-pat:global", "g").unwrap();
        for build in ["2", "3", "4"] {
            let v = mac.launch(build);
            assert_eq!(v.get("license"), some("l"));
            assert_eq!(v.get("git-pat:global"), some("g"));
            v.set("license", "l").unwrap();
            assert_eq!(mac.prompts().len(), 1, "first launch of {build}");
            let v = mac.launch(build);
            assert_eq!(v.get("license"), some("l"));
            v.set("other", build).unwrap();
            assert!(mac.prompts().is_empty(), "second launch of {build}");
        }
    }

    #[test]
    fn migration_prompts_once_per_old_item_and_only_once_ever() {
        let mac = Mac::default();
        mac.put("old", "license", "l");
        mac.put("old", "git-pat:global", "g");
        let v = mac.launch("1");
        assert_eq!(v.get("license"), some("l"));
        assert_eq!(v.get("license"), some("l"));
        assert_eq!(v.get("git-pat:global"), some("g"));
        assert_eq!(mac.prompts(), ["license", "git-pat:global"]);
        // The old items could not be removed, and are still never read again.
        assert!(mac.item("license").is_some());
        let v = mac.launch("1");
        assert_eq!(v.get("license"), some("l"));
        assert_eq!(v.get("git-pat:global"), some("g"));
        assert!(mac.prompts().is_empty());
    }

    #[test]
    fn migration_removes_an_old_item_it_owns() {
        let mac = Mac::default();
        mac.put("1", "license", "l");
        assert_eq!(mac.launch("1").get("license"), some("l"));
        assert_eq!(mac.names(), ["vault-1"]);
    }

    #[test]
    fn a_deleted_secret_never_comes_back_from_an_old_item() {
        let mac = Mac::default();
        mac.put("old", "license", "l");
        let v = mac.launch("1");
        assert_eq!(v.get("license"), some("l"));
        v.delete("license").unwrap();
        mac.prompts();
        for build in ["1", "2"] {
            let v = mac.launch(build);
            assert_eq!(v.get("license"), Ok(None));
            v.reload();
            assert_eq!(v.get("license"), Ok(None));
        }
        assert!(!mac.prompts().contains(&"license".to_string()));
        let v = mac.launch("2");
        v.set("license", "new").unwrap();
        assert_eq!(mac.launch("2").get("license"), some("new"));
    }

    #[test]
    fn deleting_an_unread_old_item_retires_it_without_a_prompt() {
        let mac = Mac::default();
        mac.put("old", "license", "l");
        mac.launch("1").delete("license").unwrap();
        assert_eq!(mac.launch("1").get("license"), Ok(None));
        assert!(mac.prompts().is_empty());
    }

    #[test]
    fn failed_migration_keeps_the_old_item() {
        let mac = Mac::default();
        mac.put("1", "license", "l");
        mac.with(|k| k.fail_write.insert("vault-1".into()));
        let v = mac.launch("1");
        assert_eq!(v.get("license"), some("l"));
        assert_eq!(v.get("license"), some("l"));
        assert_eq!(mac.names(), ["license"]);
        assert_eq!(
            mac.with(|k| k.reads.iter().filter(|r| *r == "license").count()),
            1
        );
    }

    #[test]
    fn a_denied_old_item_is_not_asked_for_again_until_set() {
        let mac = Mac::default();
        mac.put("old", "license", "l");
        mac.with(|k| k.deny = true);
        let v = mac.launch("1");
        assert!(v.get("license").is_err());
        assert!(v.get("license").is_err());
        assert_eq!(mac.prompts().len(), 1);
        v.set("license", "new").unwrap();
        assert_eq!(v.get("license"), some("new"));
        assert_eq!(mac.launch("1").get("license"), some("new"));
        assert!(mac.prompts().is_empty());
    }

    #[test]
    fn a_denied_vault_is_never_replaced() {
        let mac = Mac::default();
        mac.launch("1").set("k", "s").unwrap();
        mac.with(|k| k.deny = true);
        let v = mac.launch("2");
        assert!(v.get("k").is_err());
        assert!(v.get("k").is_err());
        assert_eq!(mac.prompts().len(), 1, "get does not ask again");
        assert!(v.set("k", "x").is_err());
        assert_eq!(mac.prompts().len(), 1, "an explicit save asks once more");
        assert!(v.delete("k").is_err());
        assert_eq!(mac.names(), ["vault-1"]);
        mac.with(|k| k.deny = false);
        v.set("j", "t").unwrap();
        assert_eq!(v.get("k"), some("s"));
    }

    #[test]
    fn an_unparsable_or_unknown_vault_is_never_replaced() {
        for bad in [
            "hunter2",
            r#"{"v":9,"writer":"1","secrets":{"k":"hunter2"}}"#,
        ] {
            let mac = Mac::default();
            mac.put("1", "vault-1", bad);
            let v = mac.launch("1");
            for e in [
                v.get("k").unwrap_err(),
                v.set("k", "x").unwrap_err(),
                v.delete("k").unwrap_err(),
            ] {
                assert!(!e.contains("hunter2"), "{e}");
            }
            assert_eq!(mac.item("vault-1").as_deref(), Some(bad));
            assert_eq!(mac.names(), ["vault-1"]);
        }
    }

    #[test]
    fn a_failed_move_to_a_new_item_keeps_the_old_one() {
        for garble in [false, true] {
            let mac = Mac::default();
            mac.launch("1").set("k", "s").unwrap();
            mac.with(|k| {
                let set = if garble {
                    &mut k.garble_write
                } else {
                    &mut k.fail_write
                };
                set.insert("vault-2".into())
            });
            let v = mac.launch("2");
            assert_eq!(v.get("k"), some("s"));
            assert!(v.set("k", "x").is_err());
            assert_eq!(v.get("k"), some("s"), "a failed save changes nothing");
            assert_eq!(mac.names(), ["vault-1"]);
            assert_eq!(mac.launch("1").get("k"), some("s"));
        }
    }

    #[test]
    fn the_highest_numbered_vault_is_used() {
        let mac = Mac::default();
        for n in [2, 10, 9] {
            let blob = format!(r#"{{"v":1,"writer":"1","secrets":{{"k":"{n}"}}}}"#);
            mac.put("1", &format!("vault-{n}"), &blob);
        }
        assert_eq!(mac.launch("1").get("k"), some("10"));
    }

    #[test]
    fn an_unchanged_set_does_not_write() {
        let mac = Mac::default();
        let v = mac.launch("1");
        v.set("k", "s").unwrap();
        v.set("k", "s").unwrap();
        v.delete("absent").unwrap();
        assert_eq!(mac.with(|k| k.writes.clone()), ["vault-1"]);
    }

    #[test]
    fn reload_reads_the_store_again() {
        let mac = Mac::default();
        let v = mac.launch("1");
        v.set("k", "s").unwrap();
        mac.launch("1").set("k", "t").unwrap();
        assert_eq!(v.get("k"), some("s"));
        v.reload();
        assert_eq!(v.get("k"), some("t"));
    }

    #[test]
    fn binary_id_is_sha256_hex() {
        let id = running_binary_id();
        assert_eq!(id.len(), 64);
        assert!(id.bytes().all(|b| b.is_ascii_hexdigit()));
    }
}
