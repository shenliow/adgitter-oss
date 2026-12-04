//! libgit2-sys 0.17 calls advapi32 functions on Windows (CryptoAPI hashing and
//! seeding, `GetNamedSecurityInfoW`) but never asks the linker for advapi32, and
//! Rust's std no longer links it either. A binary whose only advapi32 user is
//! libgit2 (a downstream crate's end-to-end test binary, for example) then fails
//! with LNK2019. Every crate that uses git2 depends on git-core, and a library's
//! link directive propagates to every binary built on it, so this one line
//! covers them all.

fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        println!("cargo:rustc-link-lib=advapi32");
    }
}
