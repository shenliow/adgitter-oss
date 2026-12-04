//! Autostash: park uncommitted work while a rewriting op moves the working
//! tree, then put it back (PRD User Story 19 — "a gesture operation on a dirty
//! working tree stashes automatically and pops automatically when it's done").
//!
//! Every rewriting op in this crate ends by force-checking-out the rewritten
//! tip (`CheckoutBuilder::force()` + `checkout_head`), and every *failing* one
//! ends by hard-resetting back to the pre-op tip (`history::abort_to`). Both
//! overwrite unstaged edits to tracked files. `rebase_branch` already solved
//! this for the "we have to switch branches" case with a stash/pop pair; this
//! module is that same mechanism, factored out so the SAME-branch rewrite
//! paths (`rebase::execute`, `inject`, `purge`) can use it too, and so
//! `rebase_branch` keeps exactly one implementation of it.
//!
//! ## Tracked-only by default
//!
//! [`stash_if_dirty`] takes an `include_untracked` flag because the two
//! callers need different reach:
//!
//! * A **branch switch** (`rebase_branch`) must include untracked files: the
//!   checkout can refuse or clobber them, and they belong to the branch the
//!   user was on.
//! * A **same-branch rewrite** must NOT: a forced `checkout_head` never
//!   removes untracked files (that would need `REMOVE_UNTRACKED`), so they are
//!   not at risk — and stashing them would actively break
//!   `inject::add_file_to_commit`, whose whole input is an untracked file that
//!   the op then commits. Popping it back afterwards would collide with the
//!   very file the op just checked out.
//!
//! ## Two repository handles
//!
//! `Repository::stash_save`/`stash_pop` need `&mut Repository`, but the
//! callers hold a shared `&Repository` (often with live `Commit` borrows out
//! of it). So the stash itself runs on a second handle opened on the same
//! path — the identical split `resolve::continue_rebase` already uses. The
//! caller's handle then re-reads its index so it cannot act on a stale
//! snapshot of one we just rewrote underneath it.
//!
//! ## Identifying the stash by oid
//!
//! The stash commit's oid is recorded when it is created
//! ([`stash_if_dirty`] returns it) and persisted on a paused op. [`pop`] finds
//! that commit in the stash list rather than assuming index 0, because the user
//! may `git stash` something of their own while an op is paused. If the oid is
//! no longer in the list, popping fails with a clear error instead of popping
//! somebody else's stash. (A pause file written before oids were recorded only
//! says "a stash exists"; those fall back to index 0 via `pop(repo, None)`.)
//!
//! ## Untracked collisions
//!
//! A tracked-only stash leaves untracked files in place, and the engines'
//! forced checkouts would silently overwrite one that an incoming tree also
//! contains. [`ensure_no_untracked_collisions`] refuses such a run up-front.
//!
//! ## Locking
//!
//! These functions take NO lock: they are called from inside code that
//! already holds the (non-reentrant) mutation lock. `rebase_branch`'s
//! path-based wrappers keep their own lock scopes.

use std::path::Path;

use git2::{ObjectType, Oid, Repository, StashFlags, Status, StatusOptions};

use crate::error::{AdgitterError, AdgitterResult};
use crate::history::signature;

/// True when the working tree or index has uncommitted changes. Ignored files
/// never count (nothing to lose there, and `stash_save` doesn't take them
/// without `INCLUDE_IGNORED`); untracked ones count only if asked for.
fn is_dirty(repo: &Repository, include_untracked: bool) -> AdgitterResult<bool> {
    let mut opts = StatusOptions::new();
    opts.include_untracked(include_untracked)
        .recurse_untracked_dirs(include_untracked)
        .include_ignored(false);
    Ok(!repo.statuses(Some(&mut opts))?.is_empty())
}

/// Open a second handle on `repo`'s path so `&mut self` stash calls are
/// possible while the caller keeps its shared borrow.
fn writable(repo: &Repository) -> AdgitterResult<Repository> {
    Ok(Repository::open(repo.path())?)
}

/// Re-read the caller's index from disk after the other handle changed it, so
/// a later `checkout_head`/`write_tree` cannot resurrect a stale snapshot.
fn refresh_index(repo: &Repository) {
    if let Ok(mut index) = repo.index() {
        let _ = index.read(true);
    }
}

/// Stash the working tree/index if dirty, labelled `label`. Returns the new
/// stash commit's oid when one was created — pass it to [`pop`] (or persist it,
/// as a paused op does) so the pop only happens when there is something to pop
/// and always targets THIS stash.
pub(crate) fn stash_if_dirty(
    repo: &Repository,
    label: &str,
    include_untracked: bool,
) -> AdgitterResult<Option<Oid>> {
    if !is_dirty(repo, include_untracked)? {
        return Ok(None);
    }
    let mut writable = writable(repo)?;
    let sig = signature(&writable)?;
    let flags = if include_untracked {
        StashFlags::INCLUDE_UNTRACKED
    } else {
        StashFlags::DEFAULT
    };
    let oid = writable.stash_save(&sig, label, Some(flags))?;
    refresh_index(repo);
    Ok(Some(oid))
}

/// Index of the stash whose commit is `oid`, if it is still in the list.
fn find_index(repo: &mut Repository, oid: Oid) -> AdgitterResult<Option<usize>> {
    let mut found = None;
    repo.stash_foreach(|i, _msg, id| {
        if *id == oid {
            found = Some(i);
            false
        } else {
            true
        }
    })?;
    Ok(found)
}

/// Commit oid of the stash at index 0, if any (used only to describe a legacy
/// pause record that never recorded its stash's oid).
pub(crate) fn top_stash_oid(repo: &Repository) -> Option<Oid> {
    let mut w = writable(repo).ok()?;
    let mut top = None;
    let _ = w.stash_foreach(|i, _m, id| {
        if i == 0 {
            top = Some(*id);
        }
        false
    });
    top
}

/// Whether a stash with commit `oid` is still in the stash list.
pub(crate) fn exists(repo: &Repository, oid: Oid) -> bool {
    writable(repo)
        .and_then(|mut w| find_index(&mut w, oid))
        .map(|i| i.is_some())
        .unwrap_or(false)
}

/// Human description of where a stash lives, for error messages
/// (`stash@{n}, abc1234`).
pub(crate) fn describe(repo: &Repository, oid: Option<Oid>) -> String {
    let Some(oid) = oid else {
        return "stash@{0}".into();
    };
    let short: String = oid.to_string().chars().take(7).collect();
    match writable(repo).and_then(|mut w| find_index(&mut w, oid)) {
        Ok(Some(i)) => format!("stash@{{{i}}}, {short}"),
        _ => short,
    }
}

/// Pop the stash [`stash_if_dirty`] created, located by its commit `oid`
/// (never by position — the user may have stashed since). `None` is the legacy
/// path for a pause file written before oids were recorded: index 0.
///
/// # Safe against conflicts
/// libgit2's `stash_pop` does NOT refuse a conflicting stash: it writes
/// conflict markers into the worktree, leaves a conflicted index and still
/// drops the stash — an unrecoverable-feeling state with no pause behind it. So
/// this applies first, and only drops the stash once the apply is clean. If the
/// apply conflicts (or errors), the worktree and index are hard-reset back to
/// HEAD and the stash is KEPT, and an error says so. That reset is safe
/// because the pop is only attempted on a tracked-clean tree (everything
/// uncommitted was parked in this very stash); a dirty tree is refused
/// outright rather than risk the reset eating someone's edits.
pub(crate) fn pop(repo: &Repository, oid: Option<Oid>) -> AdgitterResult<()> {
    let mut writable = writable(repo)?;
    let index = match oid {
        Some(oid) => find_index(&mut writable, oid)?.ok_or_else(|| {
            AdgitterError::Internal(format!(
                "the autostash {oid} was not found in the stash list — your changes may already \
                 have been applied or dropped"
            ))
        })?,
        None => 0,
    };
    {
        let mut opts = StatusOptions::new();
        opts.include_untracked(false).include_ignored(false);
        if !repo.statuses(Some(&mut opts))?.is_empty() {
            return Err(AdgitterError::Internal(
                "the working tree has uncommitted changes, so the stash was not applied (it could \
                 collide with them)"
                    .into(),
            ));
        }
    }
    let applied = writable.stash_apply(index, None);
    refresh_index(repo);
    let conflicted = repo.index().map(|i| i.has_conflicts()).unwrap_or(true);
    match applied {
        Ok(()) if !conflicted => {
            writable.stash_drop(index)?;
            refresh_index(repo);
            Ok(())
        }
        other => {
            // Undo whatever the apply wrote; the stash stays.
            let head = repo.head()?.peel(ObjectType::Commit)?;
            let mut co = git2::build::CheckoutBuilder::new();
            co.force();
            repo.reset(&head, git2::ResetType::Hard, Some(&mut co))?;
            refresh_index(repo);
            match other {
                Err(e) => Err(e.into()),
                Ok(()) => Err(AdgitterError::Internal(
                    "the stashed changes conflict with the current files".into(),
                )),
            }
        }
    }
}

/// The error a failed pop turns into: the operation itself finished (`what`
/// says how, e.g. "the merge succeeded" / "the abort succeeded"), so the user
/// must be told their changes are parked, not lost.
pub(crate) fn pop_failed(
    repo: &Repository,
    what: &str,
    oid: Option<Oid>,
    e: AdgitterError,
) -> AdgitterError {
    AdgitterError::Internal(format!(
        "{what}, but restoring your uncommitted changes failed: {e} — they are still saved in \
         the stash ({}); run `git stash pop`",
        describe(repo, oid)
    ))
}

/// Refuse (before anything is touched) when an untracked file in the working
/// tree sits at a path that any of `commits`' trees contains with DIFFERENT
/// content — a forced checkout of that tree would silently overwrite it. A
/// byte-identical file is harmless and not reported.
pub(crate) fn ensure_no_untracked_collisions(
    repo: &Repository,
    commits: &[Oid],
) -> AdgitterResult<()> {
    let Some(workdir) = repo.workdir() else {
        return Ok(());
    };
    let mut opts = StatusOptions::new();
    opts.include_untracked(true)
        .recurse_untracked_dirs(true)
        .include_ignored(false);
    let statuses = repo.statuses(Some(&mut opts))?;
    let untracked: Vec<String> = statuses
        .iter()
        .filter(|s| s.status().contains(Status::WT_NEW))
        .filter_map(|s| s.path().map(str::to_string))
        .collect();
    if untracked.is_empty() {
        return Ok(());
    }
    let trees = commits
        .iter()
        .map(|o| Ok(repo.find_commit(*o)?.tree()?))
        .collect::<AdgitterResult<Vec<_>>>()?;
    let mut collisions = Vec::new();
    for path in untracked {
        for tree in &trees {
            let Ok(entry) = tree.get_path(Path::new(&path)) else {
                continue;
            };
            if entry.kind() != Some(ObjectType::Blob) {
                continue;
            }
            let same = Oid::hash_file(ObjectType::Blob, workdir.join(&path))
                .map(|h| h == entry.id())
                .unwrap_or(false);
            if !same {
                collisions.push(path);
                break;
            }
        }
    }
    if collisions.is_empty() {
        Ok(())
    } else {
        collisions.sort();
        Err(AdgitterError::UntrackedWouldBeOverwritten { paths: collisions })
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::workdir;
    use std::path::Path;

    fn init_repo(dir: &Path) -> Repository {
        let repo = crate::test_support::init(dir);
        let mut cfg = repo.config().unwrap();
        cfg.set_str("user.name", "Tester").unwrap();
        cfg.set_str("user.email", "t@example.com").unwrap();
        repo
    }

    fn commit(dir: &Path, name: &str, content: &str) {
        std::fs::write(dir.join(name), content).unwrap();
        workdir::stage(dir.to_path_buf(), vec![name.to_string()]).unwrap();
        workdir::commit(dir.to_path_buf(), format!("add {name}"), false).unwrap();
    }

    /// The same-branch rewrite paths pass `include_untracked = false` on
    /// purpose: an untracked file (inject's whole input) must stay put, while
    /// a tracked edit is parked and restored.
    #[test]
    fn tracked_only_stash_parks_the_edit_and_leaves_untracked_files_alone() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "committed\n");
        std::fs::write(p.join("a.txt"), "edited\n").unwrap();
        std::fs::write(p.join("new.txt"), "untracked\n").unwrap();

        let stash = stash_if_dirty(&repo, "test", false).unwrap();
        assert!(stash.is_some());
        assert_eq!(
            std::fs::read_to_string(p.join("a.txt")).unwrap(),
            "committed\n",
            "the tracked edit is parked"
        );
        assert!(
            p.join("new.txt").exists(),
            "an untracked file is not swept into a tracked-only stash"
        );

        pop(&repo, stash).unwrap();
        assert_eq!(
            std::fs::read_to_string(p.join("a.txt")).unwrap(),
            "edited\n",
            "the tracked edit comes back"
        );
    }

    /// A clean tree stashes nothing — so the caller's `stashed` flag stays
    /// false and no pop is attempted against an empty stack.
    #[test]
    fn a_clean_tree_is_not_stashed() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "committed\n");
        assert!(stash_if_dirty(&repo, "test", false).unwrap().is_none());
        // An untracked file alone is not "dirty" for a tracked-only stash…
        std::fs::write(p.join("new.txt"), "untracked\n").unwrap();
        assert!(stash_if_dirty(&repo, "test", false).unwrap().is_none());
        // …but it is for a branch-switch stash.
        let stash = stash_if_dirty(&repo, "test", true).unwrap();
        assert!(stash.is_some());
        assert!(!p.join("new.txt").exists());
        pop(&repo, stash).unwrap();
        assert!(p.join("new.txt").exists());
    }
}
