//! Pausable conflict resolution for merge and the rebase engine.
//!
//! Historically every history-rewriting op that hit a genuine content
//! conflict aborted back to its pre-op state and returned
//! [`crate::error::AdgitterError::Conflict`] — no half-applied state was ever
//! left on disk (see the module docs on `history.rs`/`rebase.rs`). This module
//! replaces that abort-on-conflict behaviour for `merge` and the whole
//! rebase-engine family (`rebase`, `rebase_onto`, `rebase_branch`,
//! `drop_commit`, `squash_range`, and `reword` of an older commit): instead of
//! aborting, the op **pauses** — the conflicted index and worktree are left in
//! place exactly as libgit2 wrote them, and enough state is persisted to
//! `<repo>/.git/adgitter-resolve.json` that the pause survives an app
//! restart. The frontend probes it with [`conflict_state`], and once the user
//! has staged every resolution, finishes it with [`continue_op`] (which may
//! re-pause on a LATER conflicting step) or throws it away with [`abort_op`].
//!
//! # Why a real (materialized) conflict for rebase, not just an in-memory one
//! `rebase.rs`'s replay engine builds its whole chain as detached, in-memory
//! commits — no ref/worktree writes — precisely so a conflict can be detected
//! without touching disk. A pause inverts that: the user needs an actual
//! conflicted index and worktree (with `<<<<<<<` markers) to resolve in their
//! editor, exactly like `git rebase` leaves behind. So [`materialize_pause`]
//! detaches HEAD at the partial chain's tip and runs a REAL
//! `repo.cherrypick(...)` of the same commit that just failed in-memory. This
//! is the same three-way merge (`cherrypick_commit`'s in-memory version merges
//! the identical base/ours/theirs trees), so it is expected to reproduce the
//! identical conflict — this module asserts that rather than silently trusting
//! it, and surfaces a clear internal error in the (should-be-impossible) case
//! it doesn't, rather than persisting a pause that doesn't match reality.
//!
//! # Meld-on-continue
//! A `Squash`/`Fixup` step that paused mid-meld is finished the same way a
//! fresh one would have been: [`crate::rebase::finish_step`] is the single
//! place that builds a step's commit from a conflict-free tree, shared by the
//! first pass (`apply_step`, tree from an in-memory cherry-pick) and a resume
//! (this module, tree from the user's staged index) — so "author kept from
//! the running head, committer freshly stamped, message per the meld rule" is
//! identical whichever path built the tree.

//!
//! # Never stranded: every stopped state has an in-app exit
//! * **Managed pauses** (`merge`, the rebase-engine family — which now includes
//!   `cherry_pick`) persist a pause record. [`continue_op`] finishes it,
//!   [`abort_op`] restores the exact pre-op state, and a last-resort
//!   [`discard_pause`] ("force abort") does the same best-effort and
//!   failure-tolerant: it drops the bookkeeping first, hard-resets to the
//!   pre-op state (destroying edits made DURING the pause) and pops the
//!   autostash, reporting any failed step as a warning.
//! * **Autostash** parks the user's tracked uncommitted edits for the whole life
//!   of a pause. The stash is identified by its commit oid (recorded in the
//!   pause), never by position, so a stash the user makes meanwhile is never
//!   popped by mistake. `continue`/`abort` finish ALL bookkeeping (pause file,
//!   backup) BEFORE popping, so a failed pop can never leave a half-finished
//!   op — it is reported with the stash's location and the op still ends.
//! * **External states** (a merge/cherry-pick/revert/rebase started outside the
//!   app, or orphaned from a pause file) are reported by [`conflict_state`] with
//!   `external: true`; [`abort_op`] restores them like `git reset --merge`
//!   (only conflicted/index-staged paths are reset — other unstaged edits stay)
//!   and [`continue_op`] commits a resolved merge/cherry-pick/revert from git's
//!   own `MERGE_MSG`/`*_HEAD`. `rebase-apply`/`am` states cannot be driven by
//!   libgit2, so those return the exact git command to run.
//! * [`ensure_not_paused`] guards every other mutating entry point (checkout,
//!   reset, revert, commit, pull, branch delete/rename, …) with the typed
//!   `OPERATION_IN_PROGRESS` error, because e.g. a checkout re-attaches HEAD and
//!   would silently orphan a rebase pause.

use std::collections::HashMap;
use std::path::PathBuf;

use git2::{
    build::CheckoutBuilder, CherrypickOptions, ErrorCode, Oid, Repository, RepositoryState,
};
use serde::{Deserialize, Serialize};

use crate::error::{AdgitterError, AdgitterResult};
use crate::git::open_repo;
use crate::history::{abort_to, drop_backup, resolve_commit, signature};
use crate::mutate::{lock_mutations, Backup};
use crate::rebase::{
    finish_graft, finish_step, graft_index, graft_parents, run_replay, RebaseStep, ReplayCursor,
    ReplayRun,
};
use crate::remap::{remap_descendants, RemapOutcome};

/// Name of the paused-state file, written inside `.git/` (never the
/// worktree) so it never shows up as an untracked file and survives exactly
/// as long as the repository itself.
const PAUSED_FILE: &str = "adgitter-resolve.json";

/// An autostash parked for a paused op. Outer `None` = nothing parked; inner
/// `None` = parked by a build that predates recording the stash oid (pop by
/// index 0, the legacy behaviour).
pub(crate) type Parked = Option<Option<Oid>>;

/// Everything needed to resume — or abandon — a paused conflict, persisted as
/// pretty JSON to `.git/adgitter-resolve.json` (see [`write_paused`]).
#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(tag = "kind")]
pub enum PausedOp {
    /// A `merge` that hit a content conflict. `theirs`/`theirs_label` let
    /// [`continue_op`] build the exact same merge commit `history::merge`
    /// would have on success (same parents, same `"Merge {label}"` message).
    Merge {
        /// Backup label (`"merge"`).
        op: String,
        /// FULL ref name of the branch the merge was applied to.
        branch: String,
        /// The branch's tip before the merge started (`ours`).
        pre_tip: String,
        /// The backup ref `history::merge` already created — kept, not
        /// dropped, so undo bookkeeping still works once this resolves.
        backup: Backup,
        /// The commit that failed to apply (equals `theirs` for a merge —
        /// there is only ever one).
        conflict_sha: String,
        /// The incoming commit being merged in.
        theirs: String,
        /// The original `source` argument `history::merge` was called with
        /// (a branch/rev name), reused verbatim for the `"Merge {label}"`
        /// commit message on continue.
        theirs_label: String,
        /// Whether `merge` parked an autostash of the user's tracked
        /// uncommitted edits (popped by `continue_op`/`abort_op`).
        /// `#[serde(default)]` so older pause files still parse.
        #[serde(default)]
        restore_stashed: bool,
        /// The autostash's commit oid, so it is popped by identity, not
        /// position. `None` with `restore_stashed: true` = legacy file → index 0.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        stash_oid: Option<String>,
    },
    /// A rebase-engine run (`rebase`/`rebase_onto`/`rebase_branch`/
    /// `drop_commit`/`squash_range`/`reword`-of-an-older-commit/`cherry_pick`)
    /// that hit a content conflict partway through its plan.
    Rebase {
        /// Backup label (`"rebase"`, `"squash"`, `"cherry-pick"` — whatever
        /// `execute`'s caller passed as `op`).
        op: String,
        /// FULL ref name of the branch being rewritten. Never moved until
        /// the WHOLE plan finishes — a pause leaves it exactly where it was.
        branch: String,
        /// The branch's tip before this run started.
        pre_tip: String,
        /// The backup ref `execute` already created — kept, not dropped.
        backup: Backup,
        /// The commit that failed to apply (`current_step.commit`).
        conflict_sha: String,
        /// The original `onto` target, resolved to an oid at the start of
        /// the run (stays valid across a detached HEAD; the original rev
        /// string, e.g. `"HEAD"`, would not).
        onto: String,
        /// The partial chain's tip — HEAD is detached here while paused.
        head: String,
        /// Old oids currently folded into `head` (squash/fixup chain state).
        head_group: Vec<String>,
        /// Old->new oid map accumulated so far (everything before the
        /// paused step).
        rewritten: Vec<(String, String)>,
        /// The step that conflicted — resolved by [`continue_op`] from the
        /// user's staged index.
        current_step: RebaseStep,
        /// Steps still queued behind `current_step`, oldest-first.
        remaining_steps: Vec<RebaseStep>,
        /// The wrapper's original branch (SHORT name, `refs/heads/`
        /// stripped) to restore once the WHOLE plan finishes, when this
        /// rebase was started by [`crate::rebase::rebase_branch`] on a
        /// branch other than the one checked out at the time. `None` for a
        /// same-branch rebase or a `rebase_branch` call that targeted the
        /// already-checked-out branch. `rebase_branch` patches it onto the
        /// just-written pause via [`PausedOp::set_rebase_restore`].
        /// `#[serde(default)]` so a pause file written by a build predating
        /// this field still parses.
        #[serde(default, skip_serializing_if = "Option::is_none")]
        restore_branch: Option<String>,
        /// Whether an autostash is parked for this run — either
        /// `rebase_branch`'s (it stashed the wrapper's original dirty worktree
        /// before switching branches) or `rebase::execute`'s own same-branch
        /// one. When true, [`continue_op`] (on full completion) and
        /// [`abort_op`] pop it — after checking `restore_branch` back out if
        /// there is one. `#[serde(default)]` for forward-compat.
        #[serde(default)]
        restore_stashed: bool,
        /// The autostash's commit oid (see `Merge::stash_oid`).
        #[serde(default, skip_serializing_if = "Option::is_none")]
        stash_oid: Option<String>,
    },
}

/// Persisted form of a [`Parked`] stash.
fn parked_fields(parked: Parked) -> (bool, Option<String>) {
    match parked {
        None => (false, None),
        Some(oid) => (true, oid.map(|o| o.to_string())),
    }
}

impl PausedOp {
    fn op(&self) -> &str {
        match self {
            Self::Merge { op, .. } | Self::Rebase { op, .. } => op,
        }
    }

    fn branch(&self) -> &str {
        match self {
            Self::Merge { branch, .. } | Self::Rebase { branch, .. } => branch,
        }
    }

    fn pre_tip(&self) -> &str {
        match self {
            Self::Merge { pre_tip, .. } | Self::Rebase { pre_tip, .. } => pre_tip,
        }
    }

    fn conflict_sha(&self) -> &str {
        match self {
            Self::Merge { conflict_sha, .. } | Self::Rebase { conflict_sha, .. } => conflict_sha,
        }
    }

    fn backup(&self) -> &Backup {
        match self {
            Self::Merge { backup, .. } | Self::Rebase { backup, .. } => backup,
        }
    }

    /// The autostash this pause is holding, if any.
    pub(crate) fn parked_stash(&self) -> Parked {
        let (restore, oid) = match self {
            Self::Merge {
                restore_stashed,
                stash_oid,
                ..
            }
            | Self::Rebase {
                restore_stashed,
                stash_oid,
                ..
            } => (*restore_stashed, stash_oid),
        };
        let parsed = oid.as_deref().and_then(|s| Oid::from_str(s).ok());
        if restore || parsed.is_some() {
            Some(parsed)
        } else {
            None
        }
    }

    /// Record the calling wrapper's original branch (and the autostash it
    /// took, if any) onto an already-materialized `Rebase` pause, so
    /// [`continue_op`]/[`abort_op`] can restore them once resolved. No-op on
    /// `Merge`.
    pub(crate) fn set_rebase_restore(
        &mut self,
        restore_branch: Option<String>,
        stash: Option<Oid>,
    ) {
        if let Self::Rebase {
            restore_branch: rb,
            restore_stashed: rs,
            stash_oid: so,
            ..
        } = self
        {
            *rb = restore_branch;
            // Never overwrite an existing stash record: `rebase::execute` may
            // already have recorded its own same-branch autostash here (in
            // practice the two can't co-occur — an outer `rebase_branch` stash
            // leaves a clean tree — but losing one would strand the user's
            // changes in a stash nobody pops).
            if let Some(oid) = stash {
                if !*rs {
                    *rs = true;
                    *so = Some(oid.to_string());
                }
            }
        }
    }
}

/// Wire shape for the frontend: what op paused, which branch, and which
/// commit failed to apply. Serialized camelCase —
/// `{ op, branch, sha, stashed, external }`.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ResolveState {
    /// `"merge"` | `"rebase"` | `"squash"` | `"reword"` | `"cherry-pick"` for
    /// an app-managed pause; for an `external` state the kind git itself is
    /// in: `"merge"` | `"cherry-pick"` | `"revert"` | `"rebase"` | `"am"` |
    /// `"other"`.
    pub op: String,
    /// SHORT branch name (`refs/heads/` stripped) for display (`""` when HEAD
    /// is detached/unborn and the state is external).
    pub branch: String,
    /// The commit being applied when the conflict hit (`""` when unknown).
    pub sha: String,
    /// An autostash is parked and will be restored on continue/abort.
    pub stashed: bool,
    /// The state was NOT created by a live app pause (started outside the app,
    /// or orphaned from its pause file).
    pub external: bool,
}

fn to_dto(paused: &PausedOp) -> ResolveState {
    let branch = paused.branch();
    ResolveState {
        op: paused.op().to_string(),
        branch: branch
            .strip_prefix("refs/heads/")
            .unwrap_or(branch)
            .to_string(),
        sha: paused.conflict_sha().to_string(),
        stashed: paused.parked_stash().is_some(),
        external: false,
    }
}

/// Tagged result every history-rewriting IPC command now returns instead of
/// erroring on conflict. Serialized as `{ "status": "completed", "outcome":
/// {...} }` or `{ "status": "conflict", "state": {...} }`.
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "status", rename_all = "camelCase")]
pub enum HistoryOpResult {
    Completed { outcome: RemapOutcome },
    Conflict { state: ResolveState },
}

impl HistoryOpResult {
    pub(crate) fn completed(outcome: RemapOutcome) -> Self {
        Self::Completed { outcome }
    }

    pub(crate) fn conflict(paused: &PausedOp) -> Self {
        Self::Conflict {
            state: to_dto(paused),
        }
    }

    /// Test convenience: unwrap the `Completed` outcome, panicking (with the
    /// conflict state) if the op paused instead.
    #[cfg(test)]
    pub(crate) fn unwrap_completed(self) -> RemapOutcome {
        match self {
            Self::Completed { outcome } => outcome,
            Self::Conflict { state } => panic!("expected Completed, got Conflict: {state:?}"),
        }
    }

    /// Test convenience: unwrap the `Conflict` state, panicking if the op
    /// completed instead.
    #[cfg(test)]
    pub(crate) fn unwrap_conflict(self) -> ResolveState {
        match self {
            Self::Conflict { state } => state,
            Self::Completed { outcome } => panic!("expected Conflict, got Completed: {outcome:?}"),
        }
    }
}

/// What [`discard_pause`] (force abort) hands back. Serialized camelCase.
#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct DiscardOutcome {
    /// SHORT name of the branch HEAD ended on (empty when detached).
    pub branch: String,
    /// Commit oid of the autostash, `Some` ONLY when it is still parked
    /// because restoring it failed.
    pub stash_oid: Option<String>,
    /// `true` iff every step succeeded.
    pub restored: bool,
    /// Human-readable notes for each step that failed.
    pub warnings: Vec<String>,
}

fn paused_path(repo: &Repository) -> PathBuf {
    repo.path().join(PAUSED_FILE)
}

/// Persist `paused` to `.git/adgitter-resolve.json`.
pub(crate) fn write_paused(repo: &Repository, paused: &PausedOp) -> AdgitterResult<()> {
    let json = serde_json::to_string_pretty(paused).map_err(|e| {
        AdgitterError::Internal(format!("failed to serialize paused resolve state: {e}"))
    })?;
    std::fs::write(paused_path(repo), json)?;
    Ok(())
}

/// Delete the paused-state file, if any. Best-effort — a missing file is not
/// an error.
pub(crate) fn clear_paused(repo: &Repository) {
    let _ = std::fs::remove_file(paused_path(repo));
}

/// Parse the pause file without judging staleness. An unparsable file is
/// deleted (nothing can be done with it).
fn parse_paused(repo: &Repository) -> Option<PausedOp> {
    let contents = std::fs::read_to_string(paused_path(repo)).ok()?;
    match serde_json::from_str(&contents) {
        Ok(p) => Some(p),
        Err(_) => {
            clear_paused(repo);
            None
        }
    }
}

/// A pause is stale when the repository no longer looks like it: a `Merge`
/// pause but `state()` is `Clean` (resolved/aborted outside the app), or a
/// `Rebase` pause but HEAD is no longer detached (materializing a pause always
/// detaches HEAD).
fn is_stale(repo: &Repository, paused: &PausedOp) -> bool {
    match paused {
        PausedOp::Merge { .. } => repo.state() == RepositoryState::Clean,
        PausedOp::Rebase { .. } => !repo.head_detached().unwrap_or(false),
    }
}

/// Read back a paused state, validating it is still plausible. A stale pause
/// (see [`is_stale`]) is deleted and `None` returned — after a best-effort
/// restore of the autostash it was holding, so the user's uncommitted edits
/// are not left parked in a stash nobody tracks any more. MUST be called with
/// the mutation lock held (it can write); [`conflict_state`], the lock-free
/// probe, uses [`peek_paused`] instead.
pub(crate) fn read_paused(repo: &Repository) -> Option<PausedOp> {
    let paused = parse_paused(repo)?;
    if is_stale(repo, &paused) {
        clear_paused(repo);
        if let Some(oid) = paused.parked_stash() {
            let _ = crate::autostash::pop(repo, oid);
        }
        return None;
    }
    Some(paused)
}

/// Side-effect-free [`read_paused`] for the lock-free probe.
fn peek_paused(repo: &Repository) -> Option<PausedOp> {
    let paused = std::fs::read_to_string(paused_path(repo))
        .ok()
        .and_then(|c| serde_json::from_str::<PausedOp>(&c).ok())?;
    (!is_stale(repo, &paused)).then_some(paused)
}

/// A git operation stopped in the repository that the app has no pause record
/// for (started outside the app, or orphaned from its pause file).
struct ExternalState {
    /// `"merge"` | `"cherry-pick"` | `"revert"` | `"rebase"` | `"am"`.
    op: &'static str,
    /// The `MERGE_HEAD`/`CHERRY_PICK_HEAD`/`REVERT_HEAD` oid, or `""`.
    sha: String,
}

/// Classify `repo.state()`. `Bisect` is deliberately NOT a stopped operation —
/// it holds no index/worktree conflict, nothing is half-applied, and blocking
/// every other action (or offering an "abort") for it would be wrong.
fn external_state(repo: &Repository) -> Option<ExternalState> {
    let head_file = |name: &str| -> String {
        std::fs::read_to_string(repo.path().join(name))
            .ok()
            .and_then(|s| s.lines().next().map(|l| l.trim().to_string()))
            .unwrap_or_default()
    };
    let (op, sha) = match repo.state() {
        RepositoryState::Clean | RepositoryState::Bisect => return None,
        RepositoryState::Merge => ("merge", head_file("MERGE_HEAD")),
        RepositoryState::Revert | RepositoryState::RevertSequence => {
            ("revert", head_file("REVERT_HEAD"))
        }
        RepositoryState::CherryPick | RepositoryState::CherryPickSequence => {
            ("cherry-pick", head_file("CHERRY_PICK_HEAD"))
        }
        RepositoryState::Rebase
        | RepositoryState::RebaseInteractive
        | RepositoryState::RebaseMerge => ("rebase", String::new()),
        RepositoryState::ApplyMailbox | RepositoryState::ApplyMailboxOrRebase => {
            ("am", String::new())
        }
    };
    Some(ExternalState { op, sha })
}

/// Error out with the typed `OPERATION_IN_PROGRESS` error if an operation is
/// stopped — either an app-managed pause or an external merge/cherry-pick/
/// revert/rebase/am state. Called at the top of every history-rewriting or
/// ref-moving entry point (`merge`, the rebase-engine family via
/// `rebase::execute`, `cherry_pick`, `revert`, `reset`, `checkout`, `commit`,
/// `pull`, branch delete/rename, `purge_path`, `add_file_to_commit`,
/// `undo_last`) so a second mutation can't run — or silently orphan the pause
/// (a checkout re-attaches HEAD, which makes a rebase pause look "stale") —
/// while one is waiting for resolution. Staging/unstaging/discarding and every
/// read-only op are deliberately NOT guarded: resolving a conflict needs them.
pub(crate) fn ensure_not_paused(repo: &Repository) -> AdgitterResult<()> {
    if let Some(paused) = read_paused(repo) {
        return Err(AdgitterError::OperationInProgress {
            op: paused.op().to_string(),
        });
    }
    if let Some(ext) = external_state(repo) {
        return Err(AdgitterError::OperationInProgress {
            op: ext.op.to_string(),
        });
    }
    Ok(())
}

/// Probe whether `repo_path` has a stopped operation waiting, for the
/// frontend to poll on load/focus (and after an app restart). An app-managed
/// pause is reported as-is; otherwise any externally-created (or orphaned)
/// merge/cherry-pick/revert/rebase/am state is reported with `external: true`.
/// Lock-free and side-effect-free.
pub fn conflict_state(repo_path: PathBuf) -> AdgitterResult<Option<ResolveState>> {
    let repo = open_repo(&repo_path)?;
    if let Some(paused) = peek_paused(&repo) {
        return Ok(Some(to_dto(&paused)));
    }
    Ok(external_state(&repo).map(|ext| ResolveState {
        op: ext.op.to_string(),
        branch: current_short_branch(&repo),
        sha: ext.sha,
        stashed: false,
        external: true,
    }))
}

fn current_short_branch(repo: &Repository) -> String {
    if repo.head_detached().unwrap_or(false) {
        return String::new();
    }
    repo.head()
        .ok()
        .and_then(|h| h.shorthand().map(str::to_string))
        .unwrap_or_default()
}

/// Recreate `branch` at `tip` if the ref has gone missing (deleted/renamed
/// outside the app while paused), so abort/continue can still point HEAD at it.
fn ensure_branch_ref(repo: &Repository, branch: &str, tip: Oid) -> AdgitterResult<()> {
    if repo.find_reference(branch).is_err() {
        repo.reference(branch, tip, false, "adgitter: recreate branch for resolve")?;
    }
    Ok(())
}

/// Pop a parked autostash, mapping failure to the "op finished but your
/// changes are still in the stash" error. `what` e.g. "the merge was aborted".
fn pop_parked(repo: &Repository, what: &str, parked: Parked) -> AdgitterResult<()> {
    if let Some(oid) = parked {
        crate::autostash::pop(repo, oid)
            .map_err(|e| crate::autostash::pop_failed(repo, what, oid, e))?;
    }
    Ok(())
}

/// Materialize a rebase-engine pause: detach HEAD at the partial chain's tip,
/// force-checkout it, then run a REAL `repo.cherrypick` of the step that just
/// failed in-memory so the index/worktree carry the same conflict a `git
/// rebase` would leave — and persist everything needed to resume. See this
/// module's doc comment for why a real cherry-pick is required and why it is
/// expected to reproduce the identical conflict.
///
/// `restore_branch`/`parked` are recorded on the pause directly (they are the
/// caller's bookkeeping). On `Err` the repo may be left half-materialized
/// (HEAD detached, partial index) with NO pause file written — callers MUST
/// roll back (see `rebase::execute` and `continue_rebase`).
#[allow(clippy::too_many_arguments)]
pub(crate) fn materialize_pause(
    repo: &Repository,
    branch: &str,
    pre_tip: Oid,
    onto: &str,
    backup: &Backup,
    op: &str,
    cursor: ReplayCursor<'_>,
    current_step: RebaseStep,
    remaining_steps: Vec<RebaseStep>,
    restore_branch: Option<String>,
    parked: Parked,
) -> AdgitterResult<HistoryOpResult> {
    // The running head BEFORE the paused step — what `continue_op` resumes
    // from. For an ordinary step it is also where HEAD is detached.
    let head_id = cursor.head.id();
    let conflicting = resolve_commit(repo, &current_step.commit)?;
    if let Some(graft) = &current_step.graft {
        // A structure-preserving pick: its parents are not the running head.
        // Detach at the first parent and write the conflicted index the engine
        // computed (a 3-way merge of the new parents, or the pick replayed on
        // its single parent) with conflict markers in the worktree.
        let parents = graft_parents(repo, &cursor.rewritten, graft)?;
        repo.set_head_detached(parents[0].1)?;
        let mut checkout_head = CheckoutBuilder::new();
        checkout_head.force();
        repo.checkout_head(Some(&mut checkout_head))?;
        let conflicted = graft_index(repo, &conflicting, &parents)?;
        // Copy every entry (conflict stages included) into the repository's
        // own on-disk index, then check it out so the worktree gets the merged
        // files and the conflict markers.
        let mut index = repo.index()?;
        index.clear()?;
        for entry in conflicted.iter() {
            index.add(&entry)?;
        }
        index.write()?;
        let mut co = CheckoutBuilder::new();
        co.force().allow_conflicts(true);
        repo.checkout_index(Some(&mut index), Some(&mut co))?;
    } else {
        repo.set_head_detached(head_id)?;
        let mut checkout_head = CheckoutBuilder::new();
        checkout_head.force();
        repo.checkout_head(Some(&mut checkout_head))?;
        let mut cherrypick_checkout = CheckoutBuilder::new();
        cherrypick_checkout.force();
        let mut opts = CherrypickOptions::new();
        opts.checkout_builder(cherrypick_checkout);
        repo.cherrypick(&conflicting, Some(&mut opts))?;
    }

    if !repo.index()?.has_conflicts() {
        // The in-memory cherry-pick (`cherrypick_commit`) that triggered this
        // pause conflicted against the exact same base/ours/theirs trees this
        // real `repo.cherrypick` just merged — this should be unreachable.
        // Surface a clear error rather than silently persisting a pause that
        // doesn't match the actual repo state.
        return Err(AdgitterError::Internal(
            "conflict vanished while materializing the paused state — this is a bug".into(),
        ));
    }

    let (restore_stashed, stash_oid) = parked_fields(parked);
    let paused = PausedOp::Rebase {
        op: op.to_string(),
        branch: branch.to_string(),
        pre_tip: pre_tip.to_string(),
        backup: backup.clone(),
        conflict_sha: conflicting.id().to_string(),
        onto: onto.to_string(),
        head: head_id.to_string(),
        head_group: cursor.head_group.iter().map(Oid::to_string).collect(),
        rewritten: cursor
            .rewritten
            .iter()
            .map(|(k, v)| (k.to_string(), v.to_string()))
            .collect(),
        current_step,
        remaining_steps,
        restore_branch,
        restore_stashed,
        stash_oid,
    };
    write_paused(repo, &paused)?;
    Ok(HistoryOpResult::conflict(&paused))
}

/// Finish a paused op once the user has staged every conflicted file: builds
/// the real commit(s) from the staged resolution and, for a rebase, resumes
/// replaying whatever was still queued (which may pause again on a LATER
/// conflicting step — see [`HistoryOpResult::Conflict`]). Also finishes an
/// external (non-app) merge/cherry-pick/revert once its conflicts are staged.
pub fn continue_op(repo_path: PathBuf) -> AdgitterResult<HistoryOpResult> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    let Some(paused) = read_paused(&repo) else {
        let ext = external_state(&repo).ok_or_else(no_op_error)?;
        return continue_external(&repo, &ext);
    };
    if repo.index()?.has_conflicts() {
        return Err(unresolved_error());
    }
    match &paused {
        PausedOp::Merge { .. } => continue_merge(&repo, &paused),
        PausedOp::Rebase { .. } => continue_rebase(&repo, &paused),
    }
}

fn no_op_error() -> AdgitterError {
    AdgitterError::InvalidOperation("no operation is waiting for conflict resolution".into())
}

fn unresolved_error() -> AdgitterError {
    AdgitterError::InvalidOperation(
        "unresolved conflicts remain — stage every conflicted file first".into(),
    )
}

/// The merge's branch is still checked out (a merge pause never moves HEAD),
/// so committing via `"HEAD"` lands the merge commit on it directly. All
/// bookkeeping (pause file, backup seal) completes BEFORE the autostash pop,
/// so a failed pop reports "merge completed, changes still in the stash" and
/// never leaves the merge half-finished.
fn continue_merge(repo: &Repository, paused: &PausedOp) -> AdgitterResult<HistoryOpResult> {
    let PausedOp::Merge {
        pre_tip,
        backup,
        theirs,
        theirs_label,
        ..
    } = paused
    else {
        unreachable!("continue_merge is only called for a Merge pause");
    };
    let ours = repo.find_commit(Oid::from_str(pre_tip)?)?;
    let theirs_commit = repo.find_commit(Oid::from_str(theirs)?)?;
    let sig = signature(repo)?;
    let tree = repo.find_tree(repo.index()?.write_tree()?)?;
    repo.commit(
        Some("HEAD"),
        &sig,
        &sig,
        &format!("Merge {theirs_label}"),
        &tree,
        &[&ours, &theirs_commit],
    )?;
    repo.cleanup_state()?;
    clear_paused(repo);
    // The op only lands here — the pause kept its backup, so this is the first
    // point at which "where the app left the branch" is known.
    crate::undo::seal(repo, backup)?;
    pop_parked(repo, "the merge completed", paused.parked_stash())?;
    // A merge never remaps descendant branches (matches `history::merge`'s
    // success path).
    Ok(HistoryOpResult::completed(RemapOutcome::default()))
}

fn continue_rebase(repo: &Repository, paused: &PausedOp) -> AdgitterResult<HistoryOpResult> {
    let PausedOp::Rebase {
        op,
        branch,
        pre_tip,
        backup,
        onto,
        head,
        head_group,
        rewritten,
        current_step,
        remaining_steps,
        restore_branch,
        ..
    } = paused
    else {
        unreachable!("continue_rebase is only called for a Rebase pause");
    };
    let parked = paused.parked_stash();
    let pre_tip_oid = Oid::from_str(pre_tip)?;
    let head_commit = repo.find_commit(Oid::from_str(head)?)?;
    let head_group_oids: Vec<Oid> = head_group
        .iter()
        .map(|s| Oid::from_str(s).map_err(AdgitterError::from))
        .collect::<AdgitterResult<_>>()?;
    let rewritten_map: HashMap<Oid, Oid> = rewritten
        .iter()
        .map(|(a, b)| Ok::<_, AdgitterError>((Oid::from_str(a)?, Oid::from_str(b)?)))
        .collect::<AdgitterResult<_>>()?;

    let mut cursor = ReplayCursor {
        head: head_commit,
        // A paused step is always Pick/Reword/Squash/Fixup (Drop can never
        // conflict), and Squash/Fixup can only be reached after a preceding
        // Pick already ran — so resuming always has a real prior pick.
        picked_any: true,
        rewritten: rewritten_map,
        head_group: head_group_oids,
    };
    let committer = signature(repo)?;
    let commit = resolve_commit(repo, &current_step.commit)?;
    let tree = repo.find_tree(repo.index()?.write_tree()?)?;
    if let Some(graft) = &current_step.graft {
        let parents = graft_parents(repo, &cursor.rewritten, graft)?;
        finish_graft(repo, &mut cursor, &committer, &commit, tree, &parents)?;
    } else {
        finish_step(repo, &mut cursor, &committer, current_step, &commit, tree)?;
    }
    // Clears CHERRY_PICK_HEAD (and any other partial-op markers) now that the
    // step's commit is built — mirrors every other rewrite op's cleanup.
    repo.cleanup_state()?;

    match run_replay(repo, cursor, remaining_steps)? {
        ReplayRun::Completed(new_head, rewritten_final) => {
            ensure_branch_ref(repo, branch, pre_tip_oid)?;
            let mut reference = repo.find_reference(branch)?;
            reference.set_target(
                new_head,
                if op == "cherry-pick" {
                    "cherry-pick"
                } else {
                    "rebase"
                },
            )?;
            repo.set_head(branch)?;
            let mut co = CheckoutBuilder::new();
            co.force();
            repo.checkout_head(Some(&mut co))?;
            clear_paused(repo);
            // A cherry-pick COPIES commits — it never rewrites the originals, so
            // other branches that descend from them must not move.
            let outcome = if op == "cherry-pick" {
                RemapOutcome::default()
            } else {
                remap_descendants(repo, &rewritten_final, branch, op, backup)
            };
            // Same as `continue_merge`: a resumed rebase only reaches its final
            // ref positions here, so this is where the batch gets sealed.
            crate::undo::seal(repo, backup)?;
            // The WHOLE plan just finished — if this rebase was started by
            // `rebase_branch` on a branch other than the one checked out at
            // the time, restore that original branch (and pop its autostash)
            // now, exactly like `rebase_branch`'s own uninterrupted success
            // path does.
            if let Some(orig) = restore_branch {
                let full = format!("refs/heads/{orig}");
                let back = repo.set_head(&full).and_then(|()| {
                    let mut co = CheckoutBuilder::new();
                    co.force();
                    repo.checkout_head(Some(&mut co))
                });
                if let Err(e) = back {
                    return Err(AdgitterError::Internal(format!(
                        "the {op} completed, but checking '{orig}' back out failed: {e}{}",
                        if parked.is_some() {
                            " — your stashed changes are still saved; run `git stash pop` manually"
                        } else {
                            ""
                        }
                    )));
                }
            }
            // Pop whatever autostash this run parked — `rebase_branch`'s (only
            // now that its original branch is back) or `rebase::execute`'s
            // same-branch one. Last, after ALL bookkeeping.
            pop_parked(repo, &format!("the {op} completed"), parked)?;
            Ok(HistoryOpResult::completed(outcome))
        }
        ReplayRun::Paused {
            cursor,
            current_step,
            remaining_steps,
        } => {
            let resolved_head = cursor.head.id();
            // Re-paused on a LATER step: carry this run's restore bookkeeping
            // forward onto the new pause.
            match materialize_pause(
                repo,
                branch,
                pre_tip_oid,
                onto,
                backup,
                op,
                cursor,
                current_step,
                remaining_steps,
                restore_branch.clone(),
                parked,
            ) {
                Ok(result) => Ok(result),
                Err(e) => {
                    // The next conflict could not be put on disk (e.g. an
                    // untracked file blocks the checkout). The user's
                    // resolution of the previous step is already committed
                    // into `resolved_head`, but the old pause record (which
                    // points BEFORE that step) is no longer valid, and there is
                    // no conflict to show. Safest: abort the whole op — branch,
                    // worktree and autostash all restored — and say why, naming
                    // the commit that keeps the resolved work.
                    abort_paused(repo, paused)?;
                    Err(AdgitterError::Internal(format!(
                        "the {op} could not stop at the next conflict ({e}) and was aborted; your \
                         branch and uncommitted changes were restored. Your resolution so far is \
                         kept as commit {resolved_head}. If an untracked file is in the way, move \
                         it and retry"
                    )))
                }
            }
        }
    }
}

/// Finish an externally-created merge/cherry-pick/revert whose conflicts the
/// user has staged: commit from git's own `MERGE_MSG` and `*_HEAD`, then clear
/// the state. A cherry-pick keeps the picked commit's author.
fn continue_external(repo: &Repository, ext: &ExternalState) -> AdgitterResult<HistoryOpResult> {
    if repo.index()?.has_conflicts() {
        return Err(unresolved_error());
    }
    let sha_oid = || {
        Oid::from_str(&ext.sha).map_err(|_| {
            AdgitterError::Internal(format!(
                "cannot read the commit this {} is applying — run `git {} --continue` or \
                 `git {} --abort`",
                ext.op, ext.op, ext.op
            ))
        })
    };
    let head = repo.head()?.peel_to_commit()?;
    let sig = signature(repo)?;
    let tree = repo.find_tree(repo.index()?.write_tree()?)?;
    let message = repo.message().ok().filter(|m| !m.trim().is_empty());
    match ext.op {
        "merge" => {
            let theirs = repo.find_commit(sha_oid()?)?;
            let msg = message.unwrap_or_else(|| format!("Merge commit '{}'", theirs.id()));
            repo.commit(Some("HEAD"), &sig, &sig, &msg, &tree, &[&head, &theirs])?;
        }
        "cherry-pick" => {
            let pick = repo.find_commit(sha_oid()?)?;
            let msg =
                message.unwrap_or_else(|| pick.message().unwrap_or("cherry-pick").to_string());
            repo.commit(Some("HEAD"), &pick.author(), &sig, &msg, &tree, &[&head])?;
        }
        "revert" => {
            let target = repo.find_commit(sha_oid()?)?;
            let msg =
                message.unwrap_or_else(|| format!("Revert \"{}\"", target.summary().unwrap_or("")));
            repo.commit(Some("HEAD"), &sig, &sig, &msg, &tree, &[&head])?;
        }
        other => return Err(external_command_error(other, "--continue")),
    }
    repo.cleanup_state()?;
    Ok(HistoryOpResult::completed(RemapOutcome::default()))
}

/// The exact git command to run for a state libgit2 cannot drive.
fn external_command_error(op: &str, flag: &str) -> AdgitterError {
    let cmd = match op {
        "am" => format!("git am {flag}"),
        other => format!("git {other} {flag}"),
    };
    AdgitterError::Internal(format!(
        "this {op} was started outside ADGitter and cannot be driven from here — run `{cmd}` in \
         a terminal"
    ))
}

/// Abandon a paused op: restore the pre-op state exactly like today's
/// abort-on-conflict behaviour did (including the user's uncommitted work,
/// popped back from the autostash by oid), and drop the backup (nothing to
/// undo — a discarded pause never happened as far as the reflog-undo stack is
/// concerned). An external state (no pause record) is restored like
/// `git reset --merge` — see [`abort_external`].
pub fn abort_op(repo_path: PathBuf) -> AdgitterResult<()> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    match read_paused(&repo) {
        Some(paused) => abort_paused(&repo, &paused),
        None => {
            let ext = external_state(&repo).ok_or_else(no_op_error)?;
            abort_external(&repo, &ext)
        }
    }
}

/// Abort an app-managed pause. Order matters: (1) put refs/worktree back,
/// (2) finish ALL bookkeeping (backup, pause file), (3) only then pop the
/// autostash — so a failed pop reports "aborted, changes still in stash"
/// instead of leaving a half-aborted op. If the paused branch ref has gone
/// missing it is recreated at `pre_tip` first (also held by the backup ref),
/// so a deleted/renamed branch cannot make abort fail forever.
fn abort_paused(repo: &Repository, paused: &PausedOp) -> AdgitterResult<()> {
    repo.cleanup_state()?;
    let pre_tip = Oid::from_str(paused.pre_tip())?;
    ensure_branch_ref(repo, paused.branch(), pre_tip)?;
    match paused {
        PausedOp::Merge { branch, .. } => {
            repo.set_head(branch)?;
            abort_to(repo, pre_tip)?;
        }
        PausedOp::Rebase {
            branch,
            restore_branch,
            ..
        } => {
            // The branch ref was never moved (materialize_pause only
            // detaches HEAD), so simply pointing HEAD back at it and
            // checking it out restores the pre-op state exactly.
            repo.set_head(branch)?;
            let mut co = CheckoutBuilder::new();
            co.force();
            repo.checkout_head(Some(&mut co))?;
            // If this rebase was started by `rebase_branch` on a branch
            // other than the one checked out at the time, finish undoing
            // its checkout dance too (skipped if that branch has vanished).
            if let Some(orig) = restore_branch {
                let full = format!("refs/heads/{orig}");
                if repo.find_reference(&full).is_ok() {
                    repo.set_head(&full)?;
                    let mut co = CheckoutBuilder::new();
                    co.force();
                    repo.checkout_head(Some(&mut co))?;
                }
            }
        }
    }
    drop_backup(repo, paused.backup());
    clear_paused(repo);
    pop_parked(
        repo,
        &format!("the {} was aborted", paused.op()),
        paused.parked_stash(),
    )
}

/// Abort a state git (or an orphaned pause) left behind, WITHOUT destroying
/// unrelated uncommitted edits.
/// * merge / cherry-pick / revert: emulate `git reset --merge` — clear the
///   state, then restore to HEAD only the paths that are conflicted or whose
///   index entry differs from HEAD (index + worktree). Unstaged edits to other
///   files, and untracked files, are left alone.
/// * `rebase-merge`: libgit2's `open_rebase().abort()` when it can read it.
/// * `rebase-apply` / `am` / anything else: a clear error naming the git
///   command, since libgit2 cannot drive it.
fn abort_external(repo: &Repository, ext: &ExternalState) -> AdgitterResult<()> {
    match ext.op {
        "merge" | "cherry-pick" | "revert" => reset_merge(repo),
        "rebase" => {
            let mut rebase = repo
                .open_rebase(None)
                .map_err(|_| external_command_error("rebase", "--abort"))?;
            rebase
                .abort()
                .map_err(|_| external_command_error("rebase", "--abort"))
        }
        other => Err(external_command_error(other, "--abort")),
    }
}

/// `git reset --merge` against HEAD.
fn reset_merge(repo: &Repository) -> AdgitterResult<()> {
    let head_tree = match repo.head() {
        Ok(h) => Some(h.peel_to_tree()?),
        Err(e) if e.code() == ErrorCode::UnbornBranch => None,
        Err(e) => return Err(e.into()),
    };
    let mut index = repo.index()?;
    let mut paths: Vec<String> = Vec::new();
    // Conflicted paths (stages 1-3 present, no stage 0).
    for conflict in index.conflicts()? {
        let c = conflict?;
        for entry in [&c.our, &c.their, &c.ancestor].into_iter().flatten() {
            if let Ok(p) = String::from_utf8(entry.path.clone()) {
                if !paths.contains(&p) {
                    paths.push(p);
                }
            }
        }
    }
    // Stage-0 entries that differ from HEAD (merge-staged changes), and HEAD
    // entries missing from the index (staged deletions).
    if let Some(tree) = &head_tree {
        for entry in index.iter() {
            if (entry.flags >> 12) & 0x3 != 0 {
                continue;
            }
            let Ok(p) = String::from_utf8(entry.path.clone()) else {
                continue;
            };
            let same = tree
                .get_path(std::path::Path::new(&p))
                .map(|t| t.id() == entry.id && t.filemode() as u32 == entry.mode)
                .unwrap_or(false);
            if !same && !paths.contains(&p) {
                paths.push(p);
            }
        }
        let diff = repo.diff_tree_to_index(Some(tree), Some(&index), None)?;
        for delta in diff.deltas() {
            for f in [delta.old_file(), delta.new_file()] {
                if let Some(p) = f.path().and_then(|p| p.to_str()) {
                    if !paths.iter().any(|x| x == p) {
                        paths.push(p.to_string());
                    }
                }
            }
        }
    } else {
        for entry in index.iter() {
            if let Ok(p) = String::from_utf8(entry.path.clone()) {
                if !paths.contains(&p) {
                    paths.push(p);
                }
            }
        }
    }

    repo.cleanup_state()?;
    for p in &paths {
        let _ = index.remove_path(std::path::Path::new(p));
    }
    index.write()?;
    let Some(tree) = head_tree else {
        // Unborn branch: nothing to restore to; just drop the paths.
        for p in &paths {
            let _ = index.remove_path(std::path::Path::new(p));
        }
        index.write()?;
        return Ok(());
    };
    let head_obj = repo.head()?.peel(git2::ObjectType::Commit)?;
    let path_strs: Vec<&str> = paths.iter().map(String::as_str).collect();
    repo.reset_default(Some(&head_obj), path_strs.iter().copied())?;
    let workdir = repo.workdir().map(|p| p.to_path_buf());
    let mut co = CheckoutBuilder::new();
    co.force();
    let mut any_in_head = false;
    for p in &paths {
        if tree.get_path(std::path::Path::new(p)).is_ok() {
            co.path(p);
            any_in_head = true;
        } else if let Some(w) = &workdir {
            // Added by the stopped op, absent from HEAD: remove it.
            let _ = std::fs::remove_file(w.join(p));
        }
    }
    if any_in_head {
        repo.checkout_tree(tree.as_object(), Some(&mut co))?;
    }
    // Re-read in case checkout touched the index on another handle path.
    let mut index = repo.index()?;
    index.read(true)?;
    Ok(())
}

/// Record a failed step as a warning and keep going; `true` when it succeeded.
fn note<T, E: std::fmt::Display>(
    warnings: &mut Vec<String>,
    what: &str,
    result: Result<T, E>,
) -> bool {
    match result {
        Ok(_) => true,
        Err(e) => {
            warnings.push(format!("{what}: {e}"));
            false
        }
    }
}

/// Force abort — the last resort when [`abort_op`] cannot succeed. Returns the
/// repository COMPLETELY to the state before the operation started, including
/// the autostash (the user's pre-op uncommitted tracked edits). It is
/// destructive to anything edited DURING the pause (index and worktree are
/// hard-reset), and it is best-effort and failure-tolerant: every step that
/// fails is reported as a warning and the remaining steps still run.
///
/// Order: (1) delete the pause file and `cleanup_state` FIRST, so the user can
/// never be stuck again whatever fails later; (2) managed pause — make sure the
/// paused branch exists at `pre_tip` (recreated if deleted, reset for a merge
/// that moved it), attach HEAD and hard-reset index+worktree to it, then switch
/// to `restore_branch` (where the user was, if it still exists); (3) drop the
/// backup ref exactly like [`abort_op`] (the op never happened); (4) pop the
/// autostash by oid with the safe [`crate::autostash::pop`] — if that fails the
/// stash stays parked and its oid is returned. External states (no pause file)
/// are aborted too: merge/cherry-pick/revert by `cleanup_state` plus a hard
/// reset to HEAD, a rebase by libgit2's abort or, failing that, by hand from
/// git's `head-name`/`orig-head`; they carry no autostash.
///
/// `Ok` with `restored == false` and `warnings` for partial failures; `Err`
/// only when the repository cannot even be opened.
pub fn discard_pause(repo_path: PathBuf) -> AdgitterResult<DiscardOutcome> {
    let _lock = lock_mutations();
    let repo = open_repo(&repo_path)?;
    let mut warnings = Vec::new();
    let mut stash_oid = None;
    match read_paused(&repo) {
        Some(paused) => {
            clear_paused(&repo);
            force_abort_paused(&repo, &paused, &mut warnings, &mut stash_oid);
        }
        None => {
            clear_paused(&repo);
            if let Some(ext) = external_state(&repo) {
                force_abort_external(&repo, &ext, &mut warnings);
            }
        }
    }
    Ok(DiscardOutcome {
        branch: current_short_branch(&repo),
        stash_oid,
        restored: warnings.is_empty(),
        warnings,
    })
}

fn force_abort_paused(
    repo: &Repository,
    paused: &PausedOp,
    warnings: &mut Vec<String>,
    stash_oid: &mut Option<String>,
) {
    note(
        warnings,
        "clearing the operation state failed",
        repo.cleanup_state(),
    );
    match Oid::from_str(paused.pre_tip()) {
        Err(e) => warnings.push(format!("the recorded starting commit is invalid: {e}")),
        Ok(pre_tip) => {
            let moved = matches!(paused, PausedOp::Merge { .. })
                && repo
                    .find_reference(paused.branch())
                    .ok()
                    .and_then(|r| r.target())
                    .is_some_and(|t| t != pre_tip);
            let branch_ok = if moved {
                note(
                    warnings,
                    "resetting the branch failed",
                    repo.reference(paused.branch(), pre_tip, true, "adgitter: force abort"),
                )
            } else {
                note(
                    warnings,
                    "recreating the branch failed",
                    ensure_branch_ref(repo, paused.branch(), pre_tip),
                )
            };
            if branch_ok {
                note(
                    warnings,
                    "switching back to the branch failed",
                    repo.set_head(paused.branch()),
                );
            }
            note(
                warnings,
                "restoring the files failed",
                abort_to(repo, pre_tip),
            );
            if let PausedOp::Rebase {
                restore_branch: Some(orig),
                ..
            } = paused
            {
                let full = format!("refs/heads/{orig}");
                if repo.find_reference(&full).is_ok() {
                    let mut co = CheckoutBuilder::new();
                    co.force();
                    note(
                        warnings,
                        &format!("switching back to `{orig}` failed"),
                        repo.set_head(&full)
                            .and_then(|()| repo.checkout_head(Some(&mut co))),
                    );
                }
            }
        }
    }
    drop_backup(repo, paused.backup());
    if let Some(parked) = paused.parked_stash() {
        if let Err(e) = crate::autostash::pop(repo, parked) {
            let oid = parked.or_else(|| crate::autostash::top_stash_oid(repo));
            // Only report a stash that is actually still parked.
            *stash_oid = oid
                .filter(|o| crate::autostash::exists(repo, *o))
                .map(|o| o.to_string());
            warnings.push(format!(
                "restoring your uncommitted changes failed: {e} — they are still saved in the stash ({})",
                crate::autostash::describe(repo, oid)
            ));
        }
    }
}

fn force_abort_external(repo: &Repository, ext: &ExternalState, warnings: &mut Vec<String>) {
    let reset_head = |repo: &Repository| -> AdgitterResult<()> {
        let head = repo.head()?.peel(git2::ObjectType::Commit)?.id();
        abort_to(repo, head)
    };
    match ext.op {
        "merge" | "cherry-pick" | "revert" => {
            note(
                warnings,
                "resetting to HEAD failed",
                repo.cleanup_state()
                    .map_err(AdgitterError::from)
                    .and_then(|()| reset_head(repo)),
            );
        }
        _ => {
            if let Ok(mut rebase) = repo.open_rebase(None) {
                if rebase.abort().is_ok() {
                    return;
                }
            }
            // libgit2 cannot drive it: undo by hand from git's own files.
            let dir = ["rebase-merge", "rebase-apply"]
                .iter()
                .map(|d| repo.path().join(d))
                .find(|d| d.is_dir());
            let Some(dir) = dir else {
                note(
                    warnings,
                    "clearing the operation state failed",
                    repo.cleanup_state(),
                );
                return;
            };
            let field = |name: &str| {
                std::fs::read_to_string(dir.join(name))
                    .ok()
                    .map(|s| s.trim().to_string())
                    .filter(|s| !s.is_empty())
            };
            let head_name = field("head-name");
            let orig_head = field("orig-head").and_then(|s| Oid::from_str(&s).ok());
            note(
                warnings,
                "removing the rebase state failed",
                std::fs::remove_dir_all(&dir),
            );
            if let Some(name) = head_name.filter(|n| n.starts_with("refs/heads/")) {
                note(
                    warnings,
                    "switching back to the branch failed",
                    repo.set_head(&name),
                );
            }
            note(
                warnings,
                "restoring the files failed",
                match orig_head {
                    Some(oid) => abort_to(repo, oid),
                    None => reset_head(repo),
                },
            );
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::branch::{checkout, create_branch};
    use crate::history::merge;
    use crate::mutate::{list_backups, undo_last};
    use crate::rebase::{rebase_onto, RebaseAction};
    use crate::workdir;
    use git2::{BranchType, Repository};
    use std::path::Path;

    fn init_repo(dir: &Path) -> Repository {
        let repo = crate::test_support::init(dir);
        let mut cfg = repo.config().unwrap();
        cfg.set_str("user.name", "Tester").unwrap();
        cfg.set_str("user.email", "t@example.com").unwrap();
        repo
    }

    /// The frontend is built against these EXACT serialized shapes — lock
    /// them down independently of any repo behaviour.
    #[test]
    fn wire_shapes_match_the_ipc_contract() {
        let completed = HistoryOpResult::completed(RemapOutcome::default());
        assert_eq!(
            serde_json::to_value(&completed).unwrap(),
            serde_json::json!({
                "status": "completed",
                "outcome": { "remapped": [], "skipped": [] }
            })
        );
        let conflict = HistoryOpResult::Conflict {
            state: ResolveState {
                op: "merge".into(),
                branch: "main".into(),
                sha: "abc123".into(),
                stashed: true,
                external: false,
            },
        };
        assert_eq!(
            serde_json::to_value(&conflict).unwrap(),
            serde_json::json!({
                "status": "conflict",
                "state": { "op": "merge", "branch": "main", "sha": "abc123", "stashed": true, "external": false }
            })
        );
    }

    /// Commit `content` to `name` on HEAD via the crate's own ops; return sha.
    fn commit(dir: &Path, name: &str, content: &str) -> String {
        std::fs::write(dir.join(name), content).unwrap();
        workdir::stage(dir.to_path_buf(), vec![name.to_string()]).unwrap();
        workdir::commit(dir.to_path_buf(), format!("add {name}"), false).unwrap()
    }

    /// Resolve a conflicted `name` by writing `content` and staging it (the
    /// staging collapses the conflict's stage-1/2/3 entries to stage 0).
    fn resolve_file(dir: &Path, name: &str, content: &str) {
        std::fs::write(dir.join(name), content).unwrap();
        workdir::stage(dir.to_path_buf(), vec![name.to_string()]).unwrap();
    }

    fn tip(repo: &Repository, branch: &str) -> git2::Oid {
        repo.find_branch(branch, BranchType::Local)
            .unwrap()
            .get()
            .target()
            .unwrap()
    }

    fn file_at_tip(repo: &Repository, branch: &str, name: &str) -> String {
        let tree = repo.find_commit(tip(repo, branch)).unwrap().tree().unwrap();
        let blob = tree
            .get_path(Path::new(name))
            .unwrap()
            .to_object(repo)
            .unwrap();
        String::from_utf8(blob.as_blob().unwrap().content().to_vec()).unwrap()
    }

    /// base -> main edits a.txt; feature edits the same lines. Merging
    /// feature into main conflicts. Returns (main, feature_tip, pre_tip).
    fn merge_conflict_fixture(p: &Path, repo: &Repository) -> (String, String, String) {
        commit(p, "a.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let feature_tip = commit(p, "a.txt", "feature\n");
        checkout(p.into(), main.clone()).unwrap();
        let pre = commit(p, "a.txt", "main\n");
        let state = merge(p.into(), "feature".into()).unwrap().unwrap_conflict();
        assert_eq!(state.sha, feature_tip);
        (main, feature_tip, pre)
    }

    #[test]
    fn merge_pause_reports_conflicted_status_entries_exclusively() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let _ = merge_conflict_fixture(p, &repo);

        let st = workdir::status(p.into()).unwrap();
        assert!(
            st.conflicted
                .iter()
                .any(|e| e.path == "a.txt" && e.status == "conflicted"),
            "conflicted file reported in the conflicted group"
        );
        assert!(!st.staged.iter().any(|e| e.path == "a.txt"));
        assert!(!st.changed.iter().any(|e| e.path == "a.txt"));
        assert!(!st.untracked.iter().any(|e| e.path == "a.txt"));
    }

    #[test]
    fn merge_continue_after_staging_builds_the_merge_commit_and_undo_restores() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, feature_tip, pre) = merge_conflict_fixture(p, &repo);

        resolve_file(p, "a.txt", "resolved\n");
        let outcome = continue_op(p.into()).unwrap().unwrap_completed();
        assert_eq!(outcome, RemapOutcome::default(), "merge never remaps");

        let merge_commit = repo.head().unwrap().peel_to_commit().unwrap();
        assert_eq!(merge_commit.parent_count(), 2);
        assert_eq!(merge_commit.parent_id(0).unwrap().to_string(), pre);
        assert_eq!(merge_commit.parent_id(1).unwrap().to_string(), feature_tip);
        assert_eq!(
            merge_commit.summary().unwrap(),
            "Merge feature",
            "same message convention as a clean merge"
        );
        assert_eq!(file_at_tip(&repo, &main, "a.txt"), "resolved\n");
        assert_eq!(repo.state(), RepositoryState::Clean);
        assert!(conflict_state(p.into()).unwrap().is_none());
        assert!(!repo.path().join(PAUSED_FILE).exists());

        // The kept backup makes the whole merge undoable.
        let restored = undo_last(p.into()).unwrap().expect("a merge backup");
        assert_eq!(restored.op, "merge");
        assert_eq!(
            repo.head().unwrap().target().unwrap().to_string(),
            pre,
            "undo restores the pre-merge tip"
        );
    }

    #[test]
    fn merge_abort_restores_pre_op_state_completely() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main, _feature_tip, pre) = merge_conflict_fixture(p, &repo);

        abort_op(p.into()).unwrap();

        assert_eq!(repo.head().unwrap().target().unwrap().to_string(), pre);
        assert_eq!(std::fs::read_to_string(p.join("a.txt")).unwrap(), "main\n");
        assert_eq!(repo.state(), RepositoryState::Clean);
        assert!(!repo.index().unwrap().has_conflicts());
        assert!(list_backups(&repo).unwrap().is_empty(), "no orphan backup");
        assert!(conflict_state(p.into()).unwrap().is_none());
    }

    /// base -> feature(f1 clean, f2 conflicting, f3 clean); main edits the
    /// same lines f2 does. Rebasing feature onto main pauses at f2. Returns
    /// (main_tip, f2, feature_pre_tip).
    fn rebase_conflict_fixture(p: &Path, repo: &Repository) -> (String, String, String) {
        commit(p, "shared.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        commit(p, "extra.txt", "one\n"); // f1 — applies cleanly
        let f2 = commit(p, "shared.txt", "feature\n"); // f2 — conflicts
        let f3 = commit(p, "later.txt", "three\n"); // f3 — applies cleanly
        checkout(p.into(), main.clone()).unwrap();
        let main_tip = commit(p, "shared.txt", "main\n");
        checkout(p.into(), "feature".into()).unwrap();

        let state = rebase_onto(p.into(), main).unwrap().unwrap_conflict();
        assert_eq!(state.op, "rebase");
        assert_eq!(state.branch, "feature");
        assert_eq!(state.sha, f2);
        (main_tip, f2, f3)
    }

    #[test]
    fn rebase_pause_sits_detached_on_the_partial_chain_mid_range() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main_tip, _f2, feature_pre) = rebase_conflict_fixture(p, &repo);

        // Detached at f1' (one commit past onto), cherry-pick conflict live.
        assert!(repo.head_detached().unwrap());
        let detached = repo.head().unwrap().peel_to_commit().unwrap();
        assert_eq!(detached.parent_id(0).unwrap().to_string(), main_tip);
        assert!(detached
            .tree()
            .unwrap()
            .get_path(Path::new("extra.txt"))
            .is_ok());
        assert_eq!(repo.state(), RepositoryState::CherryPick);
        assert!(repo.index().unwrap().has_conflicts());
        assert!(p.join("extra.txt").exists(), "partial chain checked out");
        assert_eq!(
            tip(&repo, "feature").to_string(),
            feature_pre,
            "branch ref unmoved"
        );
    }

    #[test]
    fn rebase_continue_resumes_and_finishes_the_plan() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main_tip, _f2, _f3) = rebase_conflict_fixture(p, &repo);

        resolve_file(p, "shared.txt", "resolved\n");
        let outcome = continue_op(p.into()).unwrap().unwrap_completed();
        assert!(outcome.remapped.is_empty() && outcome.skipped.is_empty());

        // Back on feature; the full chain: main_tip <- f1' <- f2' <- f3'.
        assert!(!repo.head_detached().unwrap());
        assert_eq!(repo.head().unwrap().shorthand().unwrap(), "feature");
        let new_tip = repo.head().unwrap().peel_to_commit().unwrap();
        assert_eq!(new_tip.summary().unwrap(), "add later.txt");
        let f2_new = new_tip.parent(0).unwrap();
        assert_eq!(f2_new.summary().unwrap(), "add shared.txt");
        let f1_new = f2_new.parent(0).unwrap();
        assert_eq!(f1_new.summary().unwrap(), "add extra.txt");
        assert_eq!(f1_new.parent_id(0).unwrap().to_string(), main_tip);

        // The conflicted commit carries the staged resolution; later commits
        // replayed on top; worktree synced and clean.
        assert_eq!(file_at_tip(&repo, "feature", "shared.txt"), "resolved\n");
        assert!(p.join("later.txt").exists() && p.join("extra.txt").exists());
        assert_eq!(repo.state(), RepositoryState::Clean);
        assert!(conflict_state(p.into()).unwrap().is_none());
    }

    #[test]
    fn rebase_continue_remaps_pre_and_post_pause_forks_and_undo_restores_all() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "shared.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let f1 = commit(p, "extra.txt", "one\n");
        let f2 = commit(p, "shared.txt", "feature\n");
        let f3 = commit(p, "later.txt", "three\n");

        // fork1 splits off f1 (BEFORE the pause point), fork2 off f3 (AFTER).
        create_branch(p.into(), "fork1".into(), f1.clone()).unwrap();
        checkout(p.into(), "fork1".into()).unwrap();
        commit(p, "fk1.txt", "fk1\n");
        let old_fork1 = tip(&repo, "fork1");
        create_branch(p.into(), "fork2".into(), f3.clone()).unwrap();
        checkout(p.into(), "fork2".into()).unwrap();
        commit(p, "fk2.txt", "fk2\n");
        let old_fork2 = tip(&repo, "fork2");

        checkout(p.into(), main.clone()).unwrap();
        commit(p, "shared.txt", "main\n");
        checkout(p.into(), "feature".into()).unwrap();
        let old_feature = tip(&repo, "feature");

        let state = rebase_onto(p.into(), main.clone())
            .unwrap()
            .unwrap_conflict();
        assert_eq!(state.sha, f2);
        resolve_file(p, "shared.txt", "resolved\n");
        let outcome = continue_op(p.into()).unwrap().unwrap_completed();
        assert_eq!(
            outcome.remapped,
            vec![
                "refs/heads/fork1".to_string(),
                "refs/heads/fork2".to_string()
            ],
            "the accumulated map covers pre-pause AND post-pause rewrites"
        );
        assert!(outcome.skipped.is_empty());

        // fork1's new parent is f1's replayed self (reachable from feature's
        // new chain 2 commits down); fork2 sits directly on the new tip.
        let new_feature = tip(&repo, "feature");
        let f1_new = repo
            .find_commit(new_feature)
            .unwrap()
            .parent(0)
            .unwrap()
            .parent_id(0)
            .unwrap();
        assert_eq!(
            repo.find_commit(tip(&repo, "fork1"))
                .unwrap()
                .parent_id(0)
                .unwrap(),
            f1_new
        );
        assert_eq!(
            repo.find_commit(tip(&repo, "fork2"))
                .unwrap()
                .parent_id(0)
                .unwrap(),
            new_feature
        );

        // ONE undo restores the whole batch: feature and both forks.
        undo_last(p.into()).unwrap().expect("a rebase backup");
        assert_eq!(tip(&repo, "feature"), old_feature);
        assert_eq!(tip(&repo, "fork1"), old_fork1);
        assert_eq!(tip(&repo, "fork2"), old_fork2);
    }

    #[test]
    fn rebase_with_two_conflicting_steps_pauses_twice_then_completes() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "shared.txt", "base\n");
        commit(p, "other.txt", "obase\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let f1 = commit(p, "shared.txt", "feature-s\n");
        let f2 = commit(p, "other.txt", "feature-o\n");
        checkout(p.into(), main.clone()).unwrap();
        commit(p, "shared.txt", "main-s\n");
        commit(p, "other.txt", "main-o\n");
        checkout(p.into(), "feature".into()).unwrap();

        let state = rebase_onto(p.into(), main).unwrap().unwrap_conflict();
        assert_eq!(state.sha, f1, "first pause on the first conflicting step");

        resolve_file(p, "shared.txt", "r1\n");
        let state = continue_op(p.into()).unwrap().unwrap_conflict();
        assert_eq!(state.sha, f2, "continue pauses AGAIN on the second step");
        assert_eq!(repo.state(), RepositoryState::CherryPick);

        resolve_file(p, "other.txt", "r2\n");
        continue_op(p.into()).unwrap().unwrap_completed();
        assert_eq!(file_at_tip(&repo, "feature", "shared.txt"), "r1\n");
        assert_eq!(file_at_tip(&repo, "feature", "other.txt"), "r2\n");
        assert!(conflict_state(p.into()).unwrap().is_none());
        assert_eq!(repo.state(), RepositoryState::Clean);
    }

    #[test]
    fn rebase_abort_restores_branch_worktree_and_leaves_nothing_behind() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main_tip, _f2, feature_pre) = rebase_conflict_fixture(p, &repo);

        abort_op(p.into()).unwrap();

        assert!(!repo.head_detached().unwrap());
        assert_eq!(repo.head().unwrap().shorthand().unwrap(), "feature");
        assert_eq!(tip(&repo, "feature").to_string(), feature_pre);
        assert_eq!(
            std::fs::read_to_string(p.join("shared.txt")).unwrap(),
            "feature\n",
            "worktree restored to the original branch content"
        );
        assert_eq!(repo.state(), RepositoryState::Clean);
        assert!(!repo.index().unwrap().has_conflicts());
        assert!(!repo.path().join(PAUSED_FILE).exists());
        assert!(list_backups(&repo).unwrap().is_empty(), "no orphan backup");
    }

    #[test]
    fn continue_with_unresolved_conflicts_errors_and_keeps_the_pause() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main, feature_tip, _pre) = merge_conflict_fixture(p, &repo);

        let err = continue_op(p.into()).unwrap_err();
        match err {
            AdgitterError::InvalidOperation(msg) => {
                assert!(msg.contains("stage every conflicted file"), "{msg}")
            }
            other => panic!("expected InvalidOperation, got {other:?}"),
        }
        // Pause unchanged: still probeable, merge state still live.
        let state = conflict_state(p.into()).unwrap().expect("still paused");
        assert_eq!(state.sha, feature_tip);
        assert_eq!(repo.state(), RepositoryState::Merge);
        assert!(repo.index().unwrap().has_conflicts());
    }

    #[test]
    fn conflict_state_survives_an_app_restart() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, feature_tip, _pre) = merge_conflict_fixture(p, &repo);
        drop(repo); // "close the app"

        // A completely fresh Repository (as after a restart) still sees it.
        let state = conflict_state(p.into()).unwrap().expect("state persisted");
        assert_eq!(state.op, "merge");
        assert_eq!(state.branch, main);
        assert_eq!(state.sha, feature_tip);

        // And the resumed flow works off the persisted state alone.
        resolve_file(p, "a.txt", "resolved\n");
        continue_op(p.into()).unwrap().unwrap_completed();
        let reopened = Repository::open(p).unwrap();
        assert_eq!(
            reopened
                .head()
                .unwrap()
                .peel_to_commit()
                .unwrap()
                .parent_count(),
            2
        );
    }

    #[test]
    fn ensure_not_paused_blocks_every_other_history_op() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main, _feature_tip, pre) = merge_conflict_fixture(p, &repo);

        fn blocked<T: std::fmt::Debug>(r: AdgitterResult<T>) {
            match r {
                Err(AdgitterError::OperationInProgress { op }) => assert_eq!(op, "merge"),
                other => panic!("expected the paused-op guard, got {other:?}"),
            }
        }
        blocked(merge(p.into(), "feature".into()));
        blocked(crate::rebase::drop_commit(p.into(), pre.clone()));
        blocked(crate::history::reword(p.into(), pre.clone(), "x".into()));
        blocked(crate::purge::purge_path(
            p.into(),
            pre.clone(),
            "a.txt".into(),
        ));
        blocked(undo_last(p.into()));
        blocked(crate::history::cherry_pick(p.into(), vec![pre.clone()]));
        blocked(crate::history::revert(p.into(), pre.clone()));
        blocked(crate::history::reset(p.into(), pre.clone(), "hard".into()));
        blocked(checkout(p.into(), "feature".into()));
        blocked(workdir::commit(p.into(), "x".into(), false));
        blocked(crate::branch::delete_branch(p.into(), "feature".into()));
        blocked(crate::branch::rename_branch(
            p.into(),
            "feature".into(),
            "f2".into(),
        ));
        // Staging is what resolving needs — it must NOT be guarded.
        workdir::stage(p.into(), vec!["a.txt".into()]).unwrap();
        // The pause itself is untouched by the rejected attempts.
        assert!(conflict_state(p.into()).unwrap().is_some());
    }

    /// A conflicting SQUASH step (op label "squash") pauses, and continue
    /// melds from the staged resolution: parents = the running head's parent,
    /// author = the running head's author, message = the squash step's.
    #[test]
    fn squash_conflict_pauses_and_continue_melds_from_the_staged_tree() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "shared.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "side".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "side".into()).unwrap();
        let s1 = commit(p, "shared.txt", "side\n");
        checkout(p.into(), main.clone()).unwrap();
        let c1 = commit(p, "a.txt", "a\n"); // picks cleanly onto side
        let c2 = commit(p, "shared.txt", "main2\n"); // squash — conflicts with side

        let steps = vec![
            RebaseStep {
                commit: c1,
                action: RebaseAction::Pick,
                message: None,
                graft: None,
            },
            RebaseStep {
                commit: c2.clone(),
                action: RebaseAction::Squash,
                message: Some("melded".into()),
                graft: None,
            },
        ];
        // Same core `squash_range` funnels into, with its "squash" op label.
        let state = crate::rebase::execute(&repo, &s1, &steps, "squash")
            .unwrap()
            .unwrap_conflict();
        assert_eq!(state.op, "squash");
        assert_eq!(state.sha, c2);
        assert_eq!(repo.state(), RepositoryState::CherryPick);

        resolve_file(p, "shared.txt", "resolved\n");
        continue_op(p.into()).unwrap().unwrap_completed();

        let melded = repo.head().unwrap().peel_to_commit().unwrap();
        assert_eq!(melded.summary().unwrap(), "melded");
        assert_eq!(
            melded.parent_id(0).unwrap().to_string(),
            s1,
            "meld re-parents onto the running head's own parent"
        );
        assert_eq!(file_at_tip(&repo, &main, "shared.txt"), "resolved\n");
        assert!(melded.tree().unwrap().get_path(Path::new("a.txt")).is_ok());
        let backups = list_backups(&repo).unwrap();
        assert_eq!(backups.len(), 1);
        assert_eq!(backups[0].op, "squash");
    }

    #[test]
    fn reword_head_amend_still_completes_and_reword_label_pauses() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "shared.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        let head_sha = commit(p, "a.txt", "a\n");

        // HEAD amend can't conflict — always Completed.
        let outcome = crate::history::reword(p.into(), head_sha, "amended".into())
            .unwrap()
            .unwrap_completed();
        assert!(outcome.remapped.is_empty());
        assert_eq!(
            repo.head()
                .unwrap()
                .peel_to_commit()
                .unwrap()
                .summary()
                .unwrap(),
            "amended"
        );

        // The replay path shares `execute`; a conflicting plan under the
        // "reword" label pauses and reports that label.
        create_branch(p.into(), "side".into(), "HEAD~1".into()).unwrap();
        checkout(p.into(), "side".into()).unwrap();
        let s1 = commit(p, "a.txt", "side\n");
        checkout(p.into(), main).unwrap();
        let tip_sha = repo.head().unwrap().target().unwrap().to_string();
        let steps = vec![RebaseStep {
            commit: tip_sha.clone(),
            action: RebaseAction::Reword,
            message: Some("renamed".into()),
            graft: None,
        }];
        let state = crate::rebase::execute(&repo, &s1, &steps, "reword")
            .unwrap()
            .unwrap_conflict();
        assert_eq!(state.op, "reword");
        assert_eq!(state.sha, tip_sha);
        abort_op(p.into()).unwrap();
        assert!(conflict_state(p.into()).unwrap().is_none());
    }

    #[test]
    fn continue_and_abort_error_clearly_when_nothing_is_paused() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let _repo = init_repo(p);
        commit(p, "a.txt", "1\n");

        for err in [
            continue_op(p.into()).unwrap_err(),
            abort_op(p.into()).unwrap_err(),
        ] {
            match err {
                AdgitterError::InvalidOperation(msg) => assert!(
                    msg.contains("no operation is waiting for conflict resolution"),
                    "{msg}"
                ),
                other => panic!("expected InvalidOperation, got {other:?}"),
            }
        }
    }

    // ------------------------------------------------------------------
    // Never-stranded battery: cherry-pick on the engine, autostash through
    // pauses, externally created states, escape hatches.
    // ------------------------------------------------------------------

    fn stash_messages(p: &Path) -> Vec<String> {
        let mut r = Repository::open(p).unwrap();
        let mut v = Vec::new();
        r.stash_foreach(|_, m, _| {
            v.push(m.to_string());
            true
        })
        .unwrap();
        v
    }

    fn write(p: &Path, name: &str, content: &str) {
        std::fs::write(p.join(name), content).unwrap();
    }

    fn read(p: &Path, name: &str) -> String {
        std::fs::read_to_string(p.join(name)).unwrap()
    }

    fn assert_pristine(repo: &Repository) {
        assert_eq!(repo.state(), RepositoryState::Clean);
        let mut index = repo.index().unwrap();
        index.read(true).unwrap(); // other handles wrote it
        assert!(!index.has_conflicts());
        assert!(!repo.head_detached().unwrap());
        assert!(list_backups(repo).unwrap().is_empty(), "no backup leaked");
    }

    /// base(a.txt, other.txt) on main; `topic` edits a.txt (t1) and a
    /// descendant branch `descend` sits on t1; main then edits a.txt too, so
    /// picking t1 onto main conflicts. Returns (main, t1, main_pre_tip).
    fn pick_fixture(p: &Path, repo: &Repository) -> (String, String, String) {
        commit(p, "a.txt", "base\n");
        commit(p, "other.txt", "o1\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "topic".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "topic".into()).unwrap();
        let t1 = commit(p, "a.txt", "topic\n");
        create_branch(p.into(), "descend".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "descend".into()).unwrap();
        commit(p, "d.txt", "d\n");
        checkout(p.into(), main.clone()).unwrap();
        let pre = commit(p, "a.txt", "main\n");
        (main, t1, pre)
    }

    #[test]
    fn cherry_pick_conflict_with_dirty_edit_pauses_aborts_and_restores_everything() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        write(p, "other.txt", "dirty\n");

        let state = crate::history::cherry_pick(p.into(), vec![t1.clone()])
            .unwrap()
            .unwrap_conflict();
        assert_eq!(state.op, "cherry-pick");
        assert_eq!(state.sha, t1);
        assert!(state.stashed && !state.external);
        assert!(repo.head_detached().unwrap(), "paused on the engine");
        assert_eq!(
            read(p, "other.txt"),
            "o1\n",
            "dirty edit parked in the stash"
        );
        assert_eq!(stash_messages(p).len(), 1);

        abort_op(p.into()).unwrap();

        assert_pristine(&repo);
        assert_eq!(
            tip(&repo, &main).to_string(),
            pre,
            "branch exactly where it was"
        );
        assert_eq!(read(p, "other.txt"), "dirty\n", "the dirty edit is back");
        assert_eq!(read(p, "a.txt"), "main\n");
        assert!(stash_messages(p).is_empty(), "autostash consumed");
        assert!(conflict_state(p.into()).unwrap().is_none());
    }

    #[test]
    fn cherry_pick_continue_applies_in_order_without_remapping_other_branches() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        let descend_before = tip(&repo, "descend");
        let topic_before = tip(&repo, "topic");
        write(p, "other.txt", "dirty\n");

        crate::history::cherry_pick(p.into(), vec![t1.clone()])
            .unwrap()
            .unwrap_conflict();
        resolve_file(p, "a.txt", "resolved\n");
        let outcome = continue_op(p.into()).unwrap().unwrap_completed();
        assert_eq!(
            outcome,
            RemapOutcome::default(),
            "cherry-pick copies; no remap"
        );

        assert!(!repo.head_detached().unwrap());
        let new_tip = repo.find_commit(tip(&repo, &main)).unwrap();
        assert_eq!(
            new_tip.parent_id(0).unwrap().to_string(),
            pre,
            "on top of the old tip"
        );
        assert_ne!(new_tip.id().to_string(), t1, "a copy, not the original");
        assert_eq!(
            new_tip.author().name(),
            repo.find_commit(Oid::from_str(&t1).unwrap())
                .unwrap()
                .author()
                .name()
        );
        assert_eq!(read(p, "a.txt"), "resolved\n");
        assert_eq!(read(p, "other.txt"), "dirty\n", "dirty edit restored");
        assert_eq!(
            tip(&repo, "descend"),
            descend_before,
            "descendants NOT remapped"
        );
        assert_eq!(tip(&repo, "topic"), topic_before);
        assert!(stash_messages(p).is_empty());
        assert_eq!(repo.state(), RepositoryState::Clean);
        let backups = list_backups(&repo).unwrap();
        assert_eq!(backups.len(), 1);
        assert_eq!(backups[0].op, "cherry-pick");
        // One undo puts the branch back.
        undo_last(p.into()).unwrap().expect("a cherry-pick backup");
        assert_eq!(tip(&repo, &main).to_string(), pre);
    }

    #[test]
    fn multi_commit_cherry_pick_conflicting_on_the_second_is_atomic_on_abort() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "topic".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "topic".into()).unwrap();
        let c1 = commit(p, "x.txt", "x\n"); // applies cleanly
        let c2 = commit(p, "a.txt", "topic\n"); // conflicts
        checkout(p.into(), main.clone()).unwrap();
        let pre = commit(p, "a.txt", "main\n");

        let state = crate::history::cherry_pick(p.into(), vec![c1, c2.clone()])
            .unwrap()
            .unwrap_conflict();
        assert_eq!(state.sha, c2, "pauses on the second commit");
        assert!(
            p.join("x.txt").exists(),
            "first pick is part of the paused chain"
        );

        abort_op(p.into()).unwrap();
        assert_pristine(&repo);
        assert_eq!(
            tip(&repo, &main).to_string(),
            pre,
            "nothing from the pick survives"
        );
        assert!(!p.join("x.txt").exists());
    }

    #[test]
    fn merge_fast_forward_preserves_a_dirty_tracked_edit() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "base\n");
        commit(p, "other.txt", "o1\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let ft = commit(p, "b.txt", "b\n");
        checkout(p.into(), main.clone()).unwrap();
        write(p, "other.txt", "dirty\n");

        merge(p.into(), "feature".into())
            .unwrap()
            .unwrap_completed();
        assert_eq!(tip(&repo, &main).to_string(), ft);
        assert!(p.join("b.txt").exists());
        assert_eq!(
            read(p, "other.txt"),
            "dirty\n",
            "the FF did not clobber the edit"
        );
        assert!(stash_messages(p).is_empty());
    }

    /// The same-file variant: the dirty edit is on a file the FF changes. libgit2's
    /// own `stash_pop` would write conflict markers and DROP the stash; ours
    /// resets the worktree back, keeps the stash and reports where the
    /// changes are — the merge itself stays completed.
    #[test]
    fn merge_fast_forward_over_a_conflicting_dirty_file_keeps_the_stash_and_says_so() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let ft = commit(p, "a.txt", "feature\n");
        checkout(p.into(), main.clone()).unwrap();
        write(p, "a.txt", "dirty\n");

        let err = merge(p.into(), "feature".into()).unwrap_err();
        assert!(err.to_string().contains("stash"), "{err}");
        assert_eq!(
            tip(&repo, &main).to_string(),
            ft,
            "the merge itself completed"
        );
        assert_eq!(stash_messages(p).len(), 1, "edit still parked");
        assert!(
            !repo.index().unwrap().has_conflicts(),
            "pop refused, not half-applied"
        );
        assert_eq!(read(p, "a.txt"), "feature\n");
    }

    fn dirty_merge_conflict_fixture(p: &Path, repo: &Repository) -> (String, String) {
        commit(p, "a.txt", "base\n");
        commit(p, "other.txt", "o1\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        commit(p, "a.txt", "feature\n");
        checkout(p.into(), main).unwrap();
        let pre = commit(p, "a.txt", "main\n");
        write(p, "other.txt", "dirty\n");
        let state = merge(p.into(), "feature".into()).unwrap().unwrap_conflict();
        assert!(state.stashed);
        assert_eq!(read(p, "other.txt"), "o1\n", "edit parked during the pause");
        (state.branch, pre)
    }

    #[test]
    fn merge_conflict_abort_restores_an_unrelated_dirty_edit() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, pre) = dirty_merge_conflict_fixture(p, &repo);

        abort_op(p.into()).unwrap();
        assert_pristine(&repo);
        assert_eq!(tip(&repo, &main).to_string(), pre);
        assert_eq!(read(p, "other.txt"), "dirty\n");
        assert_eq!(read(p, "a.txt"), "main\n");
        assert!(stash_messages(p).is_empty());
    }

    #[test]
    fn merge_conflict_continue_restores_the_dirty_edit_too() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let _ = dirty_merge_conflict_fixture(p, &repo);

        resolve_file(p, "a.txt", "resolved\n");
        continue_op(p.into()).unwrap().unwrap_completed();
        assert_eq!(
            repo.head()
                .unwrap()
                .peel_to_commit()
                .unwrap()
                .parent_count(),
            2
        );
        assert_eq!(read(p, "other.txt"), "dirty\n");
        assert!(stash_messages(p).is_empty());
        assert_eq!(repo.state(), RepositoryState::Clean);
    }

    #[test]
    fn revert_conflict_keeps_the_dirty_edit_and_leaves_nothing_behind() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "1\n");
        commit(p, "other.txt", "o1\n");
        let c2 = commit(p, "a.txt", "2\n");
        let c3 = commit(p, "a.txt", "3\n");
        write(p, "other.txt", "dirty\n");

        let err = crate::history::revert(p.into(), c2).unwrap_err();
        assert!(matches!(err, AdgitterError::Conflict { .. }), "{err:?}");
        assert_eq!(
            read(p, "other.txt"),
            "dirty\n",
            "dirty edit survives the abort"
        );
        assert_eq!(read(p, "a.txt"), "3\n");
        assert_eq!(repo.head().unwrap().target().unwrap().to_string(), c3);
        assert_pristine(&repo);
        assert!(stash_messages(p).is_empty());

        // The success path preserves it as well.
        crate::history::revert(p.into(), c3).unwrap();
        assert_eq!(read(p, "a.txt"), "2\n");
        assert_eq!(read(p, "other.txt"), "dirty\n");
    }

    /// While a rebase is paused the user stashes something of their own: abort
    /// must pop the AUTOSTASH (by oid), not whatever sits at stash@{0}.
    #[test]
    fn abort_pops_the_autostash_by_oid_not_the_users_own_stash() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "shared.txt", "base\n");
        commit(p, "other.txt", "o1\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        commit(p, "extra.txt", "one\n");
        commit(p, "shared.txt", "feature\n");
        checkout(p.into(), main.clone()).unwrap();
        commit(p, "shared.txt", "main\n");
        checkout(p.into(), "feature".into()).unwrap();
        let pre = tip(&repo, "feature");
        write(p, "other.txt", "dirty\n");

        rebase_onto(p.into(), main).unwrap().unwrap_conflict();
        // The user's own stash, taken while paused (git itself refuses to stash
        // a conflicted index, so they stage their resolution first).
        resolve_file(p, "shared.txt", "resolved\n");
        write(p, "extra.txt", "mine\n");
        let mut other = Repository::open(p).unwrap();
        let sig = other.signature().unwrap();
        other.stash_save(&sig, "my own work", None).unwrap();
        assert_eq!(stash_messages(p).len(), 2);

        abort_op(p.into()).unwrap();
        assert_eq!(tip(&repo, "feature"), pre);
        assert_eq!(read(p, "other.txt"), "dirty\n", "the AUTOSTASH came back");
        assert_eq!(
            read(p, "extra.txt"),
            "one\n",
            "the user's stash was left alone"
        );
        let left = stash_messages(p);
        assert_eq!(left.len(), 1);
        assert!(left[0].contains("my own work"), "{left:?}");
        assert_pristine(&repo);
    }

    #[test]
    fn checkout_during_a_rebase_pause_is_refused_and_the_pause_survives() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main_tip, _f2, _f3) = rebase_conflict_fixture(p, &repo);

        match checkout(p.into(), "feature".into()) {
            Err(AdgitterError::OperationInProgress { op }) => assert_eq!(op, "rebase"),
            other => panic!("expected OPERATION_IN_PROGRESS, got {other:?}"),
        }
        assert!(repo.head_detached().unwrap(), "HEAD stays detached");
        let state = conflict_state(p.into()).unwrap().expect("pause intact");
        assert!(!state.external);
        abort_op(p.into()).unwrap();
        assert_pristine(&repo);
    }

    #[test]
    fn an_untracked_file_in_the_way_is_refused_up_front_and_nothing_changes() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "topic".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "topic".into()).unwrap();
        let t1 = commit(p, "new.txt", "from topic\n");
        checkout(p.into(), main.clone()).unwrap();
        let pre = commit(p, "b.txt", "b\n");
        write(p, "new.txt", "my precious untracked work\n");
        write(p, "a.txt", "dirty\n");

        for result in [
            crate::history::cherry_pick(p.into(), vec![t1.clone()]).map(|_| ()),
            merge(p.into(), "topic".into()).map(|_| ()),
            rebase_onto(p.into(), "topic".into()).map(|_| ()),
        ] {
            match result {
                Err(AdgitterError::UntrackedWouldBeOverwritten { paths }) => {
                    assert_eq!(paths, vec!["new.txt".to_string()])
                }
                other => panic!("expected UNTRACKED_WOULD_BE_OVERWRITTEN, got {other:?}"),
            }
            assert_pristine(&repo);
            assert_eq!(tip(&repo, &main).to_string(), pre);
            assert_eq!(read(p, "new.txt"), "my precious untracked work\n");
            assert_eq!(
                read(p, "a.txt"),
                "dirty\n",
                "tracked edit untouched, not even stashed"
            );
            assert!(stash_messages(p).is_empty());
        }
    }

    /// Item 6: materializing the pause fails midway (here: the pause file
    /// cannot be written) — everything is rolled back, nothing leaks.
    #[test]
    fn a_failed_pause_materialization_rolls_back_completely() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        write(p, "other.txt", "dirty\n");
        // A directory squatting on the pause file's path makes write_paused fail.
        std::fs::create_dir(repo.path().join(PAUSED_FILE)).unwrap();

        let err = crate::history::cherry_pick(p.into(), vec![t1]).unwrap_err();
        assert!(err.to_string().contains("nothing was changed"), "{err}");
        assert_pristine(&repo);
        assert_eq!(tip(&repo, &main).to_string(), pre);
        assert_eq!(read(p, "other.txt"), "dirty\n", "autostash popped");
        assert_eq!(read(p, "a.txt"), "main\n");
        assert!(stash_messages(p).is_empty());
    }

    // ---- externally created states ----

    fn external_pick_conflict(_p: &Path, repo: &Repository, t1: &str) {
        let commit = repo.find_commit(Oid::from_str(t1).unwrap()).unwrap();
        repo.cherrypick(&commit, None).unwrap();
        assert!(repo.index().unwrap().has_conflicts());
    }

    #[test]
    fn an_external_cherry_pick_conflict_is_reported_aborted_safely_and_continuable() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        write(p, "other.txt", "dirty\n");

        external_pick_conflict(p, &repo, &t1);
        let state = conflict_state(p.into())
            .unwrap()
            .expect("external state reported");
        assert!(state.external && !state.stashed);
        assert_eq!(state.op, "cherry-pick");
        assert_eq!(state.branch, main);
        assert_eq!(state.sha, t1);
        // Everything else refuses while it is stopped.
        assert!(matches!(
            checkout(p.into(), "topic".into()),
            Err(AdgitterError::OperationInProgress { .. })
        ));

        abort_op(p.into()).unwrap();
        assert_eq!(repo.state(), RepositoryState::Clean);
        assert_pristine(&repo);
        assert_eq!(read(p, "a.txt"), "main\n", "conflicted file restored");
        assert_eq!(read(p, "other.txt"), "dirty\n", "unrelated edit preserved");
        assert_eq!(tip(&repo, &main).to_string(), pre);
        assert!(conflict_state(p.into()).unwrap().is_none());

        // Again, but resolve and continue: the commit keeps the picked author.
        write(p, "other.txt", "o1\n");
        external_pick_conflict(p, &repo, &t1);
        // Unresolved: continue refuses.
        assert!(continue_op(p.into()).is_err());
        resolve_file(p, "a.txt", "resolved\n");
        continue_op(p.into()).unwrap().unwrap_completed();
        let c = repo.find_commit(tip(&repo, &main)).unwrap();
        assert_eq!(c.parent_id(0).unwrap().to_string(), pre);
        assert_eq!(read(p, "a.txt"), "resolved\n");
        assert_eq!(repo.state(), RepositoryState::Clean);
    }

    #[test]
    fn an_external_merge_conflict_continues_into_a_two_parent_commit() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        let theirs = repo.find_commit(Oid::from_str(&t1).unwrap()).unwrap();
        let annotated = repo.find_annotated_commit(theirs.id()).unwrap();
        repo.merge(&[&annotated], None, None).unwrap();

        let state = conflict_state(p.into()).unwrap().unwrap();
        assert!(state.external);
        assert_eq!(state.op, "merge");
        assert_eq!(state.sha, t1);

        resolve_file(p, "a.txt", "resolved\n");
        continue_op(p.into()).unwrap().unwrap_completed();
        let c = repo.find_commit(tip(&repo, &main)).unwrap();
        assert_eq!(c.parent_count(), 2);
        assert_eq!(c.parent_id(0).unwrap().to_string(), pre);
        assert_eq!(c.parent_id(1).unwrap().to_string(), t1);
        assert_eq!(repo.state(), RepositoryState::Clean);
    }

    #[test]
    fn external_rebase_apply_states_name_the_git_command() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "1\n");
        std::fs::create_dir(repo.path().join("rebase-apply")).unwrap();
        std::fs::write(repo.path().join("rebase-apply").join("applying"), "").unwrap();
        assert_eq!(repo.state(), RepositoryState::ApplyMailbox);
        let state = conflict_state(p.into()).unwrap().unwrap();
        assert!(state.external);
        assert_eq!(state.op, "am");
        let err = abort_op(p.into()).unwrap_err();
        assert!(err.to_string().contains("git am --abort"), "{err}");
    }

    // ---- escape hatches & bookkeeping ----

    #[test]
    fn abort_recreates_a_deleted_paused_branch_and_still_succeeds() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main_tip, _f2, feature_pre) = rebase_conflict_fixture(p, &repo);
        // Deleted behind the app's back while paused (HEAD is detached, so git allows it).
        repo.find_reference("refs/heads/feature")
            .unwrap()
            .delete()
            .unwrap();

        abort_op(p.into()).unwrap();
        assert_pristine(&repo);
        assert_eq!(repo.head().unwrap().shorthand().unwrap(), "feature");
        assert_eq!(tip(&repo, "feature").to_string(), feature_pre);
    }

    /// feature(extra.txt, shared.txt) with a pre-op dirty tracked edit to
    /// `extra.txt`, then a conflicting `rebase_onto(main)`. Returns feature's
    /// pre-op tip.
    fn dirty_rebase_fixture(p: &Path, repo: &Repository) -> String {
        commit(p, "shared.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        commit(p, "extra.txt", "one\n");
        commit(p, "shared.txt", "feature\n");
        let pre = commit(p, "later.txt", "three\n");
        checkout(p.into(), main.clone()).unwrap();
        commit(p, "shared.txt", "main\n");
        checkout(p.into(), "feature".into()).unwrap();
        write(p, "extra.txt", "dirty\n");
        rebase_onto(p.into(), main).unwrap().unwrap_conflict();
        assert!(repo.head_detached().unwrap());
        pre
    }

    #[test]
    fn force_discard_rebase_pause_restores_pre_op_state_and_autostash() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let pre = dirty_rebase_fixture(p, &repo);
        assert_eq!(stash_messages(p).len(), 1);
        write(p, "shared.txt", "edited during pause\n");
        write(p, "extra.txt", "during pause\n");

        let out = discard_pause(p.into()).unwrap();
        assert!(out.restored, "{:?}", out.warnings);
        assert!(out.warnings.is_empty() && out.stash_oid.is_none());
        assert_eq!(out.branch, "feature");
        assert!(!repo.head_detached().unwrap());
        assert_eq!(tip(&repo, "feature").to_string(), pre);
        assert_pristine(&repo);
        assert_eq!(read(p, "shared.txt"), "feature\n", "during-pause edit gone");
        assert_eq!(read(p, "extra.txt"), "dirty\n", "pre-op edit restored");
        assert_eq!(read(p, "later.txt"), "three\n");
        assert!(stash_messages(p).is_empty(), "stash back to pre-op length");
        assert!(!repo.path().join(PAUSED_FILE).exists());
        assert!(conflict_state(p.into()).unwrap().is_none());
    }

    #[test]
    fn force_discard_rebase_branch_pause_lands_on_original_branch_with_its_changes() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "shared.txt", "base");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "feature".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "feature".into()).unwrap();
        let feature_pre = commit(p, "shared.txt", "feature-change");
        checkout(p.into(), main.clone()).unwrap();
        let main_tip = commit(p, "shared.txt", "main-change");
        write(p, "shared.txt", "dirty on main\n");

        crate::rebase::rebase_branch(p.into(), "feature".into(), main.clone())
            .unwrap()
            .unwrap_conflict();
        assert!(repo.head_detached().unwrap());
        write(p, "shared.txt", "edited during pause\n");

        let out = discard_pause(p.into()).unwrap();
        assert!(out.restored, "{:?}", out.warnings);
        assert_eq!(out.branch, main);
        assert_eq!(repo.head().unwrap().shorthand().unwrap(), main);
        assert_eq!(tip(&repo, &main).to_string(), main_tip);
        assert_eq!(tip(&repo, "feature").to_string(), feature_pre);
        assert_pristine(&repo);
        assert_eq!(read(p, "shared.txt"), "dirty on main\n");
        assert!(stash_messages(p).is_empty());
    }

    #[test]
    fn force_discard_recreates_a_deleted_paused_branch() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main_tip, _f2, feature_pre) = rebase_conflict_fixture(p, &repo);
        repo.find_reference("refs/heads/feature")
            .unwrap()
            .delete()
            .unwrap();

        let out = discard_pause(p.into()).unwrap();
        assert!(out.restored, "{:?}", out.warnings);
        assert_eq!(out.branch, "feature");
        assert_eq!(repo.head().unwrap().shorthand().unwrap(), "feature");
        assert_eq!(tip(&repo, "feature").to_string(), feature_pre);
        assert_pristine(&repo);
    }

    #[test]
    fn force_discard_merge_pause_restores_branch_tip_and_dirty_edit() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, pre) = dirty_merge_conflict_fixture(p, &repo);
        write(p, "a.txt", "edited during pause\n");

        let out = discard_pause(p.into()).unwrap();
        assert!(out.restored, "{:?}", out.warnings);
        assert_eq!(out.branch, main);
        assert_eq!(tip(&repo, &main).to_string(), pre);
        assert_pristine(&repo);
        assert_eq!(read(p, "a.txt"), "main\n");
        assert_eq!(read(p, "other.txt"), "dirty\n");
        assert!(stash_messages(p).is_empty());
        assert!(!repo.path().join(PAUSED_FILE).exists());
    }

    #[test]
    fn force_discard_with_a_missing_autostash_still_finishes_with_a_warning() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        write(p, "other.txt", "dirty\n");
        crate::history::cherry_pick(p.into(), vec![t1])
            .unwrap()
            .unwrap_conflict();
        let mut other = Repository::open(p).unwrap();
        other.stash_drop(0).unwrap();

        let out = discard_pause(p.into()).unwrap();
        assert!(!out.restored);
        assert!(
            out.warnings.iter().any(|w| w.contains("stash")),
            "{:?}",
            out.warnings
        );
        assert_eq!(out.stash_oid, None, "nothing left parked");
        assert_eq!(out.branch, main);
        assert!(!repo.path().join(PAUSED_FILE).exists());
        assert_pristine(&repo);
        assert_eq!(tip(&repo, &main).to_string(), pre);
        // Nothing paused any more: a harmless no-op.
        assert!(discard_pause(p.into()).unwrap().restored);
    }

    #[test]
    fn force_discard_external_cherry_pick_conflict_returns_to_clean_head() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        external_pick_conflict(p, &repo, &t1);
        assert_ne!(repo.state(), RepositoryState::Clean);

        let out = discard_pause(p.into()).unwrap();
        assert!(out.restored, "{:?}", out.warnings);
        assert_eq!(out.branch, main);
        assert_pristine(&repo);
        assert_eq!(read(p, "a.txt"), "main\n");
        assert_eq!(tip(&repo, &main).to_string(), pre);
    }

    #[test]
    fn force_discard_external_rebase_returns_to_the_original_branch() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main_tip, _f2, feature_pre) = rebase_conflict_fixture(p, &repo);
        // Throw the app's pause away and start the same rebase "externally".
        discard_pause(p.into()).unwrap();
        let onto = repo
            .find_annotated_commit(Oid::from_str(&main_tip).unwrap())
            .unwrap();
        let mut rebase = repo.rebase(None, Some(&onto), None, None).unwrap();
        rebase.next().unwrap().unwrap();
        drop(rebase);
        assert_ne!(repo.state(), RepositoryState::Clean);

        let out = discard_pause(p.into()).unwrap();
        assert!(out.restored, "{:?}", out.warnings);
        assert_eq!(out.branch, "feature");
        assert_pristine(&repo);
        assert_eq!(tip(&repo, "feature").to_string(), feature_pre);
        assert!(!repo.path().join("rebase-merge").exists());
    }

    #[test]
    fn force_discard_external_rebase_falls_back_to_head_name_and_orig_head() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main_tip, _f2, feature_pre) = rebase_conflict_fixture(p, &repo);
        discard_pause(p.into()).unwrap();
        // A hand-made, libgit2-unreadable rebase-merge dir with a stray HEAD move.
        let rm = repo.path().join("rebase-merge");
        std::fs::create_dir(&rm).unwrap();
        std::fs::write(rm.join("head-name"), "refs/heads/feature\n").unwrap();
        std::fs::write(rm.join("orig-head"), format!("{feature_pre}\n")).unwrap();
        std::fs::write(rm.join("interactive"), "").unwrap();
        repo.set_head_detached(Oid::from_str(&_main_tip).unwrap())
            .unwrap();
        assert_ne!(repo.state(), RepositoryState::Clean);

        let out = discard_pause(p.into()).unwrap();
        assert!(out.restored, "{:?}", out.warnings);
        assert_eq!(out.branch, "feature");
        assert!(!rm.exists());
        assert_eq!(tip(&repo, "feature").to_string(), feature_pre);
        assert_eq!(
            repo.head().unwrap().target().unwrap().to_string(),
            feature_pre
        );
    }

    /// Item 5: a failing pop must not leave abort half-done.
    #[test]
    fn abort_finishes_all_bookkeeping_even_when_the_autostash_is_gone() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (main, t1, pre) = pick_fixture(p, &repo);
        write(p, "other.txt", "dirty\n");
        crate::history::cherry_pick(p.into(), vec![t1])
            .unwrap()
            .unwrap_conflict();
        // The user drops the stash externally.
        let mut other = Repository::open(p).unwrap();
        other.stash_drop(0).unwrap();

        let err = abort_op(p.into()).unwrap_err();
        let msg = err.to_string();
        assert!(
            msg.contains("aborted") && msg.contains("not found"),
            "{msg}"
        );
        assert_pristine(&repo);
        assert_eq!(tip(&repo, &main).to_string(), pre);
        assert!(conflict_state(p.into()).unwrap().is_none());
    }

    /// Item 5: popping onto conflicting content refuses (stash kept, nothing
    /// half-applied) and the op still finishes.
    #[test]
    fn continue_with_a_conflicting_autostash_completes_and_keeps_the_stash() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        commit(p, "a.txt", "base\n");
        commit(p, "f.txt", "base\n");
        let main = repo.head().unwrap().shorthand().unwrap().to_string();
        create_branch(p.into(), "topic".into(), "HEAD".into()).unwrap();
        checkout(p.into(), "topic".into()).unwrap();
        write(p, "a.txt", "topic\n");
        write(p, "f.txt", "topic\n");
        workdir::stage(p.into(), vec!["a.txt".into(), "f.txt".into()]).unwrap();
        let t1 = workdir::commit(p.into(), "topic edits both".into(), false).unwrap();
        checkout(p.into(), main.clone()).unwrap();
        commit(p, "a.txt", "main\n");
        write(p, "f.txt", "dirty\n");

        crate::history::cherry_pick(p.into(), vec![t1])
            .unwrap()
            .unwrap_conflict();
        resolve_file(p, "a.txt", "resolved\n");
        let err = continue_op(p.into()).unwrap_err();
        assert!(
            err.to_string().contains("completed") && err.to_string().contains("git stash pop"),
            "{err}"
        );
        assert_eq!(repo.state(), RepositoryState::Clean);
        assert!(!repo.head_detached().unwrap());
        let mut index = repo.index().unwrap();
        index.read(true).unwrap();
        assert!(!index.has_conflicts(), "pop refused, not half-applied");
        assert!(conflict_state(p.into()).unwrap().is_none());
        assert_eq!(read(p, "f.txt"), "topic\n", "worktree not half-applied");
        assert_eq!(stash_messages(p).len(), 1, "edit still safe in the stash");
        assert_eq!(
            repo.find_commit(tip(&repo, &main))
                .unwrap()
                .summary()
                .unwrap(),
            "topic edits both"
        );
    }

    #[test]
    fn an_old_pause_file_without_stash_fields_still_parses_and_pops_index_zero() {
        let dir = tempfile::TempDir::new().unwrap();
        let p = dir.path();
        let repo = init_repo(p);
        let (_main, _pre) = dirty_merge_conflict_fixture(p, &repo);
        // Strip the new fields, leaving only the legacy `restore_stashed`.
        let path = repo.path().join(PAUSED_FILE);
        let mut v: serde_json::Value =
            serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
        v.as_object_mut().unwrap().remove("stash_oid");
        std::fs::write(&path, serde_json::to_string(&v).unwrap()).unwrap();

        assert!(conflict_state(p.into()).unwrap().unwrap().stashed);
        abort_op(p.into()).unwrap();
        assert_eq!(read(p, "other.txt"), "dirty\n");
    }
}
