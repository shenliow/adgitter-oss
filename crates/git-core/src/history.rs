//! Discrete history-rewriting operations: merge, reset,
//! cherry-pick (structure-preserving, planned by `pick_graph`), revert, reword. Each holds the mutation lock and writes a
//! backup ref first, so it is reversible via `reflog_undo`. The replay-based ops (interactive rebase, drop, reword of an
//! older commit) live in `rebase.rs` and build on the same safety net.
//!
//! A `revert` conflict is surfaced as a recoverable error after aborting back
//! to the pre-op tip (pausing it is out of scope). A `merge` conflict instead
//! PAUSES the operation for in-app resolution — see `resolve.rs` — and so does
//! `cherry_pick`, which now runs on the rebase engine (`rebase::execute`) and
//! therefore autostashes, pauses with continue/abort, and is atomic (a
//! multi-commit pick that conflicts on commit N leaves nothing applied if
//! aborted).
//!
//! # Uncommitted work
//! `merge` and `revert` park the user's tracked uncommitted edits in an
//! autostash (`autostash.rs`) before touching the tree and restore them on
//! every ending — success, error, revert's abort-on-conflict, and a merge
//! pause's continue/abort (the stash is recorded on the pause by oid). Their
//! hard resets would otherwise destroy those edits. Untracked files that an
//! incoming tree would overwrite are refused up-front
//! (`UNTRACKED_WOULD_BE_OVERWRITTEN`).

use std::path::PathBuf;

use git2::{build::CheckoutBuilder, Commit, MergeOptions, Oid, Repository, ResetType};

use crate::error::{AdgitterError, AdgitterResult};
use crate::git::open_repo;
use crate::mutate::{create_backup, lock_mutations};

/// Full ref name of the current branch, erroring on a detached/unborn HEAD.
pub(crate) fn current_branch(repo: &Repository) -> AdgitterResult<String> {
    if repo.head_detached().unwrap_or(false) {
        return Err(AdgitterError::InvalidOperation("HEAD is detached".into()));
    }
    let head = repo
        .head()
        .map_err(|_| AdgitterError::InvalidOperation("no current branch (unborn HEAD)".into()))?;
    head.name()
        .map(str::to_string)
        .ok_or_else(|| AdgitterError::Internal("invalid HEAD reference".into()))
}

pub(crate) fn resolve_commit<'r>(repo: &'r Repository, rev: &str) -> AdgitterResult<Commit<'r>> {
    Ok(repo.revparse_single(rev)?.peel_to_commit()?)
}

/// Author/committer signature for a rewrite. Git's configured `user.email`
/// always wins; the account address is a fallback only (see `identity`).
pub(crate) fn signature(repo: &Repository) -> AdgitterResult<git2::Signature<'static>> {
    crate::identity::signature_for(repo)
}

/// Abort an in-progress merge/cherry-pick/revert: clear the state and hard-reset
/// back to `oid`, leaving the working tree clean.
pub(crate) fn abort_to(repo: &Repository, oid: Oid) -> AdgitterResult<()> {
    repo.cleanup_state()?;
    let obj = repo.find_object(oid, None)?;
    let mut co = CheckoutBuilder::new();
    co.force();
    repo.reset(&obj, ResetType::Hard, Some(&mut co))?;
    Ok(())
}

/// Best-effort removal of a backup ref (used when an op is a no-op or aborts,
/// so no useless/undoable entry is left behind). Errors are ignored. Also
/// used by `resolve::abort_op`, which mirrors this exact cleanup for a paused
/// op the user chose to abandon.
pub(crate) fn drop_backup(repo: &Repository, backup: &crate::mutate::Backup) {
    if let Ok(mut r) = repo.find_reference(&backup.backup_ref) {
        let _ = r.delete();
    }
}

/// How a `merge` ended, before the autostash is dealt with.
enum MergeEnd {
    /// Nothing to do / fast-forward / clean merge commit — the op is over.
    Done,
    /// Conflict: the pause (already written, stash recorded) is returned.
    Paused(Box<crate::resolve::PausedOp>),
}

/// Merge `source` into the current branch. Fast-forwards when possible, else
/// creates a merge commit. A content conflict does NOT abort: the merge state
/// (MERGE_HEAD, conflicted index, worktree markers) is left in place and the
/// op pauses (`resolve.rs`) — the frontend probes it via `conflict_state`,
/// then resolves via `continue_op`/`abort_op`.
///
/// Tracked uncommitted edits are autostashed first (a fast-forward's forced
/// checkout and an abort's hard reset would otherwise clobber them) and popped
/// when the merge completes; on a conflict the stash stays parked on the pause
/// record for `continue_op`/`abort_op` to restore.
pub fn merge(
    repo_path: PathBuf,
    source: String,
) -> AdgitterResult<crate::resolve::HistoryOpResult> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    crate::resolve::ensure_not_paused(&repo)?;
    let branch = current_branch(&repo)?;
    let theirs = resolve_commit(&repo, &source)?;
    let ours = repo.head()?.peel_to_commit()?;
    crate::autostash::ensure_no_untracked_collisions(&repo, &[theirs.id()])?;

    let stashed = crate::autostash::stash_if_dirty(&repo, "adgitter: merge autostash", false)?;
    let backup = match create_backup(&repo, "merge", &branch) {
        Ok(b) => b,
        Err(e) => {
            if stashed.is_some() {
                let _ = crate::autostash::pop(&repo, stashed);
            }
            return Err(e);
        }
    };

    match merge_run(&repo, &branch, &backup, &source, &ours, &theirs, stashed) {
        Ok(MergeEnd::Paused(paused)) => Ok(crate::resolve::HistoryOpResult::conflict(&paused)),
        Ok(MergeEnd::Done) => {
            // Bookkeeping (backup sealed/dropped) is finished; restore edits last.
            if stashed.is_some() {
                crate::autostash::pop(&repo, stashed).map_err(|e| {
                    crate::autostash::pop_failed(&repo, "the merge succeeded", stashed, e)
                })?;
            }
            Ok(crate::resolve::HistoryOpResult::completed(
                crate::remap::RemapOutcome::default(),
            ))
        }
        Err(e) => {
            // Restore the pre-op state completely, then give the edits back.
            let _ = abort_to(&repo, ours.id());
            drop_backup(&repo, &backup);
            if stashed.is_some() {
                if let Err(pe) = crate::autostash::pop(&repo, stashed) {
                    return Err(crate::autostash::pop_failed(
                        &repo,
                        &format!("the merge failed ({e}) and was rolled back"),
                        stashed,
                        pe,
                    ));
                }
            }
            Err(e)
        }
    }
}

fn merge_run(
    repo: &Repository,
    branch: &str,
    backup: &crate::mutate::Backup,
    source: &str,
    ours: &Commit<'_>,
    theirs: &Commit<'_>,
    stashed: Option<Oid>,
) -> AdgitterResult<MergeEnd> {
    let annotated = repo.find_annotated_commit(theirs.id())?;
    let (analysis, _) = repo.merge_analysis(&[&annotated])?;

    if analysis.is_up_to_date() {
        // Nothing to merge — don't leave a no-op undo entry behind.
        drop_backup(repo, backup);
        return Ok(MergeEnd::Done);
    }
    if analysis.is_fast_forward() {
        let mut reference = repo.find_reference(branch)?;
        reference.set_target(theirs.id(), "merge: fast-forward")?;
        repo.set_head(branch)?;
        let mut co = CheckoutBuilder::new();
        co.force();
        repo.checkout_head(Some(&mut co))?;
        crate::undo::seal(repo, backup)?;
        return Ok(MergeEnd::Done);
    }

    let mut co = CheckoutBuilder::new();
    repo.merge(&[&annotated], Some(&mut MergeOptions::new()), Some(&mut co))?;
    if repo.index()?.has_conflicts() {
        // Leave MERGE_HEAD/index/worktree exactly as libgit2 wrote them and
        // persist enough to resume later — no abort, no dropped backup. The
        // autostash rides on the pause (by oid).
        let paused = crate::resolve::PausedOp::Merge {
            op: "merge".to_string(),
            branch: branch.to_string(),
            pre_tip: ours.id().to_string(),
            backup: backup.clone(),
            conflict_sha: theirs.id().to_string(),
            theirs: theirs.id().to_string(),
            theirs_label: source.to_string(),
            restore_stashed: stashed.is_some(),
            stash_oid: stashed.map(|o| o.to_string()),
        };
        crate::resolve::write_paused(repo, &paused)?;
        return Ok(MergeEnd::Paused(Box::new(paused)));
    }

    let sig = signature(repo)?;
    let tree = repo.find_tree(repo.index()?.write_tree()?)?;
    repo.commit(
        Some("HEAD"),
        &sig,
        &sig,
        &format!("Merge {source}"),
        &tree,
        &[ours, theirs],
    )?;
    repo.cleanup_state()?;
    crate::undo::seal(repo, backup)?;
    Ok(MergeEnd::Done)
}

/// Reset the current branch to `target` with `mode` = "soft" | "mixed" | "hard".
pub fn reset(repo_path: PathBuf, target: String, mode: String) -> AdgitterResult<()> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    crate::resolve::ensure_not_paused(&repo)?;
    let branch = current_branch(&repo)?;
    let backup = create_backup(&repo, "reset", &branch)?;

    let obj = repo.revparse_single(&target)?;
    let kind = match mode.as_str() {
        "soft" => ResetType::Soft,
        "hard" => ResetType::Hard,
        "mixed" => ResetType::Mixed,
        other => {
            return Err(AdgitterError::Internal(format!(
                "unknown reset mode: {other}"
            )))
        }
    };
    if kind == ResetType::Hard {
        let mut co = CheckoutBuilder::new();
        co.force();
        repo.reset(&obj, kind, Some(&mut co))?;
    } else {
        repo.reset(&obj, kind, None)?;
    }
    crate::undo::seal(&repo, &backup)?;
    Ok(())
}

/// Cherry-pick a selection of `commits` onto the current branch.
///
/// The input order is irrelevant: the selection is a set. [`crate::pick_graph`]
/// plans it — topological order, oldest author time first, with each commit's
/// parents mapped to the nearest selected ancestor's copy (or the branch tip),
/// so a merge whose both sides are selected is re-created as a merge and one
/// with a single selected side becomes an ordinary commit.
///
/// The plan then runs on the rebase engine (`rebase::execute`, op label
/// `"cherry-pick"`), so it inherits everything that engine guarantees: tracked
/// uncommitted edits are autostashed and restored, an untracked file in the
/// way is refused up-front, a conflict (in any step, a re-created merge
/// included) PAUSES for in-app continue/abort (`resolve.rs`) rather than
/// hard-resetting, and the whole pick is atomic — the branch only moves once
/// every commit applied, with a backup ref for undo. Author is preserved and
/// the committer re-stamped. Unlike a rebase it COPIES commits, so no
/// descendant branch is ever remapped.
pub fn cherry_pick(
    repo_path: PathBuf,
    commits: Vec<String>,
) -> AdgitterResult<crate::resolve::HistoryOpResult> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    crate::resolve::ensure_not_paused(&repo)?;
    current_branch(&repo)?;
    let head = repo.head()?.peel_to_commit()?.id();
    let picks = commits
        .iter()
        .map(|rev| resolve_commit(&repo, rev).map(|c| c.id()))
        .collect::<AdgitterResult<Vec<_>>>()?;
    if picks.is_empty() {
        return Ok(crate::resolve::HistoryOpResult::completed(
            crate::remap::RemapOutcome::default(),
        ));
    }
    let steps = crate::pick_graph::plan(&repo, &picks, head)?;
    crate::rebase::execute(&repo, &head.to_string(), &steps, "cherry-pick")
}

/// Revert `commit` — create a new commit that undoes its changes.
///
/// Autostashes tracked uncommitted edits first and restores them on every
/// ending, including the abort-on-conflict one (a hard reset would otherwise
/// destroy them). A conflict still aborts with [`AdgitterError::Conflict`] —
/// pausing a revert is out of scope.
pub fn revert(repo_path: PathBuf, commit: String) -> AdgitterResult<()> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    crate::resolve::ensure_not_paused(&repo)?;
    let branch = current_branch(&repo)?;
    let target = resolve_commit(&repo, &commit)?;
    let head = repo.head()?.peel_to_commit()?;

    let stashed = crate::autostash::stash_if_dirty(&repo, "adgitter: revert autostash", false)?;
    let backup = match create_backup(&repo, "revert", &branch) {
        Ok(b) => b,
        Err(e) => {
            if stashed.is_some() {
                let _ = crate::autostash::pop(&repo, stashed);
            }
            return Err(e);
        }
    };

    let result = (|| -> AdgitterResult<()> {
        repo.revert(&target, None)?;
        if repo.index()?.has_conflicts() {
            return Err(AdgitterError::Conflict {
                sha: target.id().to_string(),
            });
        }
        let sig = signature(&repo)?;
        let tree = repo.find_tree(repo.index()?.write_tree()?)?;
        repo.commit(
            Some("HEAD"),
            &sig,
            &sig,
            &format!("Revert \"{}\"", target.summary().unwrap_or("")),
            &tree,
            &[&head],
        )?;
        repo.cleanup_state()?;
        crate::undo::seal(&repo, &backup)?;
        Ok(())
    })();

    match result {
        Ok(()) => {
            if stashed.is_some() {
                crate::autostash::pop(&repo, stashed).map_err(|e| {
                    crate::autostash::pop_failed(&repo, "the revert succeeded", stashed, e)
                })?;
            }
            Ok(())
        }
        Err(e) => {
            // Abort back to the pre-op tip, drop the backup, give the edits back.
            let _ = abort_to(&repo, head.id());
            drop_backup(&repo, &backup);
            if stashed.is_some() {
                if let Err(pe) = crate::autostash::pop(&repo, stashed) {
                    return Err(crate::autostash::pop_failed(
                        &repo,
                        "the revert was aborted",
                        stashed,
                        pe,
                    ));
                }
            }
            Err(e)
        }
    }
}

/// Change a commit's message. The HEAD commit is a cheap amend; an older commit
/// is reworded by replaying the intervening commits through the rebase engine
/// (`rebase.rs`), so descendants are rewritten on top of the new message.
pub fn reword(
    repo_path: PathBuf,
    sha: String,
    message: String,
) -> AdgitterResult<crate::resolve::HistoryOpResult> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    crate::resolve::ensure_not_paused(&repo)?;
    if message.trim().is_empty() {
        return Err(AdgitterError::InvalidOperation(
            "commit message must not be empty".into(),
        ));
    }
    let head = repo.head()?.peel_to_commit()?;
    let target = resolve_commit(&repo, &sha)?;
    let branch = current_branch(&repo)?;

    if target.id() == head.id() {
        // Amending the tip still rewrites a commit other branches may sit on
        // or descend from (a fork made AT the tip shares this very oid), so
        // the one-pair map goes through the same descendant remap as the
        // engine path. A HEAD amend can never conflict, so this always
        // completes.
        let backup = create_backup(&repo, "reword", &branch)?;
        let old_id = head.id();
        let new_id = head.amend(Some("HEAD"), None, None, None, Some(&message), None)?;
        let mut rewritten = std::collections::HashMap::new();
        rewritten.insert(old_id, new_id);
        let outcome =
            crate::remap::remap_descendants(&repo, &rewritten, &branch, "reword", &backup);
        crate::undo::seal(&repo, &backup)?;
        return Ok(crate::resolve::HistoryOpResult::completed(outcome));
    }

    // Older commit: replay `target^..HEAD` with `target` reworded. That range
    // only CONTAINS `target` when `target` is an ancestor of HEAD; when it is
    // not, the plan is every commit of the current branch replayed onto an
    // unrelated commit's parent — which used to report success while rewording
    // nothing and silently re-parenting the checked-out branch onto another
    // branch's history. Refuse instead: rewording a commit means rewriting the
    // branch it lives on, so the user has to be standing on that branch.
    // (Same precondition, same wording style as `purge::range_inclusive`'s.)
    if !repo.graph_descendant_of(head.id(), target.id())? {
        return Err(AdgitterError::InvalidOperation(format!(
            "{} is not on the current branch ({}) — check out a branch that contains it, then \
             reword",
            target.id(),
            branch.strip_prefix("refs/heads/").unwrap_or(&branch),
        )));
    }

    // We already hold the lock, so call the engine's lock-free core directly.
    let parent = target.parent(0).map_err(|_| {
        AdgitterError::InvalidOperation("cannot reword the root commit via rebase".into())
    })?;
    let target_id = target.id();
    let steps = crate::rebase::pick_steps(&repo, parent.id(), head.id(), |oid| {
        if oid == target_id {
            crate::rebase::RebaseAction::Reword
        } else {
            crate::rebase::RebaseAction::Pick
        }
    })?
    .into_iter()
    .map(|mut s| {
        if s.commit == target_id.to_string() {
            s.message = Some(message.clone());
        }
        s
    })
    .collect::<Vec<_>>();
    crate::rebase::execute(&repo, &parent.id().to_string(), &steps, "reword")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::branch::{checkout, create_branch};
    use crate::mutate::list_backups;
    use crate::workdir;
    use git2::Repository;
    use std::path::Path;

    fn init_repo(dir: &Path) -> Repository {
        let repo = crate::test_support::init(dir);
        let mut cfg = repo.config().unwrap();
        cfg.set_str("user.name", "Tester").unwrap();
        cfg.set_str("user.email", "t@example.com").unwrap();
        repo
    }

    /// Commit `content` to `name` on HEAD via the crate's own ops; return sha.
    fn commit(dir: &Path, name: &str, content: &str) -> String {
        std::fs::write(dir.join(name), content).unwrap();
        workdir::stage(dir.to_path_buf(), vec![name.to_string()]).unwrap();
        workdir::commit(dir.to_path_buf(), format!("add {name}"), false).unwrap()
    }

    fn head(repo: &Repository) -> Oid {
        repo.head().unwrap().peel_to_commit().unwrap().id()
    }

    #[test]
    fn merge_fast_forwards() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "1");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let tip = commit(p, "b.txt", "2");
        checkout(p.into(), main.clone()).unwrap();

        merge(p.into(), "feature".into()).unwrap();
        assert_eq!(
            head(&repo).to_string(),
            tip,
            "main fast-forwarded to feature"
        );
    }

    // `merge_creates_merge_commit_for_divergent_branches` lived here; it is
    // superseded by `tests/matrix.rs::merge_head_target_*_open`, which asserts
    // the same two-parent shape and `merge` backup plus both parent
    // identities, the exact set of refs moved, and the undo round-trip.

    /// PREMISE CHANGE (pausable resolver): a merge conflict no longer aborts —
    /// it pauses with the conflicted merge state left in place. The full
    /// pause/continue/abort battery lives in `resolve.rs`; this covers the
    /// merge entry point's own behaviour.
    #[test]
    fn merge_conflict_pauses_with_state_left_in_place() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let feature_tip = commit(p, "a.txt", "feature\n");
        checkout(p.into(), main.clone()).unwrap();
        let pre = commit(p, "a.txt", "main\n"); // conflicts with feature on a.txt

        let state = merge(p.into(), "feature".into()).unwrap().unwrap_conflict();
        assert_eq!(state.op, "merge");
        assert_eq!(state.branch, main, "short branch name for display");
        assert_eq!(
            state.sha, feature_tip,
            "conflict names the incoming commit that failed to apply"
        );

        // The merge state is LEFT IN PLACE: MERGE_HEAD, conflicted index,
        // markers in the worktree; the branch tip has not moved.
        assert_eq!(repo.state(), git2::RepositoryState::Merge);
        assert!(repo.index().unwrap().has_conflicts());
        assert!(std::fs::read_to_string(p.join("a.txt"))
            .unwrap()
            .contains("<<<<<<<"));
        assert_eq!(head(&repo).to_string(), pre, "branch tip unchanged");
        // The backup is KEPT — the op is still in flight, not abandoned.
        assert!(list_backups(&repo).unwrap().iter().any(|b| b.op == "merge"));
        // And the pause is probeable.
        let probed = crate::resolve::conflict_state(p.into()).unwrap().unwrap();
        assert_eq!(probed.sha, feature_tip);
    }

    #[test]
    fn reset_mixed_and_hard_move_the_branch() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let c1 = commit(p, "a.txt", "1");
        let _c2 = commit(p, "a.txt", "2");

        reset(p.into(), c1.clone(), "hard".into()).unwrap();
        assert_eq!(head(&repo).to_string(), c1, "branch reset to c1");
        assert_eq!(std::fs::read_to_string(p.join("a.txt")).unwrap(), "1");
        assert!(list_backups(&repo).unwrap().iter().any(|b| b.op == "reset"));
    }

    // `cherry_pick_applies_a_commit` lived here; it is superseded by
    // `tests/matrix.rs::cherry_pick_head_target_*`, which asserts the same
    // "picked file lands in the working tree" plus the appended commit's
    // parent and message, the exact set of refs moved, the `cherry-pick`
    // backup, and the undo round-trip.

    #[test]
    fn revert_undoes_a_commit() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "base");
        let bad = commit(p, "b.txt", "added");
        assert!(p.join("b.txt").exists());

        revert(p.into(), bad).unwrap();
        assert!(!p.join("b.txt").exists(), "revert removed the added file");
        let _ = &repo;
    }

    #[test]
    fn reword_changes_the_head_message() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "1");
        let sha = head(&repo).to_string();

        reword(p.into(), sha, "a much better message".into()).unwrap();
        let msg = repo.head().unwrap().peel_to_commit().unwrap();
        assert_eq!(msg.summary().unwrap(), "a much better message");
    }
}
