//! Planner for a structure-preserving cherry-pick of an arbitrary commit
//! selection. It only PLANS; the rebase engine (`rebase::execute`) replays the
//! plan, so every engine guarantee — autostash, backup/undo, in-app pause and
//! continue/abort on conflict, atomic branch move — applies unchanged.
//!
//! The selection is treated as a set, never as a click-order list. Each
//! selected commit is replayed after everything it descends from within the
//! selection (topological order, ties broken oldest-author-time first, then
//! input position), and the selection's own shape is rebuilt on the target:
//!
//! * every parent edge of a selected commit is re-pointed at the replay of the
//!   *nearest selected ancestor* along that edge, or at the target tip when the
//!   edge reaches no selected commit;
//! * a merge whose parent edges still land on >=2 distinct, mutually unrelated
//!   new parents is re-created as a merge of those parents (the engine 3-way
//!   merges them, like `git rebase --rebase-merges`);
//! * a merge whose edges collapse onto one new parent becomes an ordinary
//!   commit carrying the merge's changes relative to that edge's parent
//!   (`git cherry-pick -m <n>`).
//!
//! A selection with several independent tips (lines no selected merge joins)
//! cannot all end on one branch, so the lines are stacked: each later line
//! (ordered by its tip's author time) is rooted on the previous line's
//! replayed tip instead of on the target tip, keeping each line's own shape.
//! The last replayed commit is therefore a descendant of every other one and
//! becomes the branch tip.
//!
//! Output: one `RebaseStep` (a `Pick`) per selected commit. A step whose only
//! parent is the previous step's result (or the target for the first one) is a
//! plain linear step; every other step carries explicit `GraftParent`s.

use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap, HashSet};

use git2::{Oid, Repository};

use crate::error::{AdgitterError, AdgitterResult};
use crate::rebase::{GraftParent, RebaseAction, RebaseStep};

/// Where a planned commit's parent edge points.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum NewParent {
    /// The replay of this selected commit.
    Picked(Oid),
    /// The commit the selection is rooted on (target tip, or the previous
    /// line's tip for a stacked independent line).
    Base,
}

/// The selection's nearest selected ancestor along `parent`, or `None` when
/// that edge reaches no selected commit. When several unrelated selected
/// commits are equally near, the one latest in `rank` wins.
fn nearest_selected(
    repo: &Repository,
    parent: Oid,
    selected: &[Oid],
    rank: &HashMap<Oid, (i64, usize)>,
) -> AdgitterResult<Option<Oid>> {
    let mut reach = Vec::new();
    for &s in selected {
        if s == parent || repo.graph_descendant_of(parent, s)? {
            reach.push(s);
        }
    }
    // Keep only the maximal ones (not an ancestor of another reachable one).
    let mut best: Option<Oid> = None;
    for &a in &reach {
        let mut dominated = false;
        for &b in &reach {
            if a != b && repo.graph_descendant_of(b, a)? {
                dominated = true;
                break;
            }
        }
        if !dominated && best.is_none_or(|cur| rank[&a] > rank[&cur]) {
            best = Some(a);
        }
    }
    Ok(best)
}

/// Build the replay plan for `selected` (deduplicated, any order).
pub(crate) fn plan(
    repo: &Repository,
    selected: &[Oid],
    onto: Oid,
) -> AdgitterResult<Vec<RebaseStep>> {
    let mut uniq = Vec::new();
    let mut seen = HashSet::new();
    for &s in selected {
        if seen.insert(s) {
            uniq.push(s);
        }
    }
    let mut rank = HashMap::new();
    for (i, &s) in uniq.iter().enumerate() {
        let c = repo.find_commit(s)?;
        rank.insert(s, (c.author().when().seconds(), i));
    }

    // Induced parent edges.
    let mut edges: HashMap<Oid, Vec<NewParent>> = HashMap::new();
    for &s in &uniq {
        let c = repo.find_commit(s)?;
        // A parentless (root) commit is rooted on the base like any other.
        let mut ps = if c.parent_count() == 0 {
            vec![NewParent::Base]
        } else {
            Vec::new()
        };
        for p in c.parent_ids() {
            ps.push(match nearest_selected(repo, p, &uniq, &rank)? {
                Some(a) => NewParent::Picked(a),
                None => NewParent::Base,
            });
        }
        edges.insert(s, ps);
    }

    // Tips = selected commits no other selected commit points at.
    let mut has_child = HashSet::new();
    for ps in edges.values() {
        for p in ps {
            if let NewParent::Picked(a) = p {
                has_child.insert(*a);
            }
        }
    }
    let mut tips: Vec<Oid> = uniq
        .iter()
        .copied()
        .filter(|s| !has_child.contains(s))
        .collect();
    tips.sort_by_key(|t| rank[t]);

    // Line membership: each later tip's not-yet-covered ancestry is rooted on
    // the previous tip (stacking), the first line on the target tip.
    let mut base_of: HashMap<Oid, Option<Oid>> = HashMap::new();
    let mut prev_tip: Option<Oid> = None;
    for &tip in &tips {
        let mut stack = vec![tip];
        while let Some(n) = stack.pop() {
            if base_of.contains_key(&n) {
                continue;
            }
            base_of.insert(n, prev_tip);
            for p in &edges[&n] {
                if let NewParent::Picked(a) = p {
                    stack.push(*a);
                }
            }
        }
        prev_tip = Some(tip);
    }
    // In a stacked line, an edge into an earlier line (or to the base) now
    // lands on the previous line's tip, which already contains every earlier
    // line — the line is rebased onto it with its own shape intact.
    for (&n, ps) in edges.iter_mut() {
        let line = base_of[&n];
        if line.is_none() {
            continue;
        }
        for p in ps.iter_mut() {
            if let NewParent::Picked(a) = *p {
                if base_of[&a] != line {
                    *p = NewParent::Base;
                }
            }
        }
    }

    // Kahn's topological sort over picked edges + stacking edges, ready set
    // ordered oldest author time first, then input position.
    let deps = |n: Oid| -> Vec<Oid> {
        let mut d: Vec<Oid> = edges[&n]
            .iter()
            .filter_map(|p| match p {
                NewParent::Picked(a) => Some(*a),
                NewParent::Base => None,
            })
            .collect();
        if edges[&n].contains(&NewParent::Base) {
            if let Some(Some(b)) = base_of.get(&n) {
                d.push(*b);
            }
        }
        d.sort();
        d.dedup();
        d
    };
    let mut indeg: HashMap<Oid, usize> = HashMap::new();
    let mut children: HashMap<Oid, Vec<Oid>> = HashMap::new();
    for &n in &uniq {
        let d = deps(n);
        indeg.insert(n, d.len());
        for a in d {
            children.entry(a).or_default().push(n);
        }
    }
    let mut ready: BinaryHeap<Reverse<((i64, usize), Oid)>> = uniq
        .iter()
        .filter(|n| indeg[n] == 0)
        .map(|&n| Reverse((rank[&n], n)))
        .collect();
    let mut out: Vec<RebaseStep> = Vec::with_capacity(uniq.len());
    let mut prev: Option<Oid> = None;
    while let Some(Reverse((_, n))) = ready.pop() {
        let base = base_of.get(&n).copied().flatten();
        let parents: Vec<GraftParent> = edges[&n]
            .iter()
            .map(|p| match p {
                NewParent::Picked(a) => GraftParent::Picked(a.to_string()),
                NewParent::Base => match base {
                    Some(tip) => GraftParent::Picked(tip.to_string()),
                    None => GraftParent::Onto(onto.to_string()),
                },
            })
            .collect();
        // Plain linear step: one parent, an ordinary commit, and that parent
        // is exactly the running head (previous result, or the target).
        let linear = repo.find_commit(n)?.parent_count() == 1
            && match (&parents[..], prev) {
                ([GraftParent::Picked(a)], Some(p)) => *a == p.to_string(),
                ([GraftParent::Onto(_)], None) => true,
                _ => false,
            };
        out.push(RebaseStep {
            commit: n.to_string(),
            action: RebaseAction::Pick,
            message: None,
            graft: (!linear).then_some(parents),
        });
        prev = Some(n);
        for &c in children.get(&n).map(Vec::as_slice).unwrap_or(&[]) {
            let e = indeg.get_mut(&c).unwrap();
            *e -= 1;
            if *e == 0 {
                ready.push(Reverse((rank[&c], c)));
            }
        }
    }
    if out.len() != uniq.len() {
        return Err(AdgitterError::Internal(
            "cherry-pick selection has a cycle".into(),
        ));
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use git2::{Repository, Signature, Time};
    use std::path::Path;

    fn init(dir: &Path) -> Repository {
        let repo = Repository::init(dir).unwrap();
        let mut cfg = repo.config().unwrap();
        cfg.set_str("user.name", "Tester").unwrap();
        cfg.set_str("user.email", "t@example.com").unwrap();
        repo
    }

    /// Commit (off-HEAD, on no ref) `files` added to `parents[0]`'s tree —
    /// or, for a merge, onto the union given by `files` — at author time `t`.
    fn mk(
        repo: &Repository,
        parents: &[git2::Oid],
        files: &[(&str, &str)],
        msg: &str,
        t: i64,
    ) -> git2::Oid {
        let mut tb = match parents.first() {
            Some(p) => repo
                .treebuilder(Some(&repo.find_commit(*p).unwrap().tree().unwrap()))
                .unwrap(),
            None => repo.treebuilder(None).unwrap(),
        };
        // A merge carries over the second parent's files too.
        for p in parents.iter().skip(1) {
            let tree = repo.find_commit(*p).unwrap().tree().unwrap();
            for e in tree.iter() {
                tb.insert(e.name().unwrap(), e.id(), e.filemode()).unwrap();
            }
        }
        for (name, content) in files {
            let blob = repo.blob(content.as_bytes()).unwrap();
            tb.insert(name, blob, 0o100644).unwrap();
        }
        let tree = repo.find_tree(tb.write().unwrap()).unwrap();
        let sig = Signature::new("A", "a@x", &Time::new(t, 0)).unwrap();
        let ps: Vec<_> = parents
            .iter()
            .map(|p| repo.find_commit(*p).unwrap())
            .collect();
        let pr: Vec<_> = ps.iter().collect();
        repo.commit(None, &sig, &sig, msg, &tree, &pr).unwrap()
    }

    /// Point `main` at `at`, check it out (forced) and return the repo path.
    fn checkout_main(repo: &Repository, at: git2::Oid) {
        repo.reference("refs/heads/main", at, true, "t").unwrap();
        repo.set_head("refs/heads/main").unwrap();
        let mut co = git2::build::CheckoutBuilder::new();
        co.force();
        repo.checkout_head(Some(&mut co)).unwrap();
    }

    fn pick(
        dir: &Path,
        shas: &[git2::Oid],
    ) -> crate::error::AdgitterResult<crate::resolve::HistoryOpResult> {
        crate::cherry_pick(
            dir.to_path_buf(),
            shas.iter().map(|s| s.to_string()).collect(),
        )
    }

    fn head(repo: &Repository) -> git2::Commit<'_> {
        repo.head().unwrap().peel_to_commit().unwrap()
    }

    fn summary(c: &git2::Commit<'_>) -> String {
        c.summary().unwrap().to_string()
    }

    /// base ← target (main) ; base ← c1 ← … source history.
    struct Fx {
        _dir: tempfile::TempDir,
        repo: Repository,
        target: git2::Oid,
    }

    fn fixture() -> (Fx, git2::Oid) {
        let dir = tempfile::TempDir::new().unwrap();
        let repo = init(dir.path());
        let base = mk(&repo, &[], &[("base.txt", "b")], "base", 100);
        let target = mk(&repo, &[base], &[("t.txt", "t")], "target", 150);
        checkout_main(&repo, target);
        (
            Fx {
                _dir: dir,
                repo,
                target,
            },
            base,
        )
    }

    #[test]
    fn click_order_is_ignored_history_order_is_used() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        let c1 = mk(r, &[base], &[("1", "1")], "c1", 200);
        let c2 = mk(r, &[c1], &[("2", "2")], "c2", 300);
        let c3 = mk(r, &[c2], &[("3", "3")], "c3", 400);
        let c4 = mk(r, &[c3], &[("4", "4")], "c4", 500);

        pick(r.workdir().unwrap(), &[c1, c4, c3, c2])
            .unwrap()
            .unwrap_completed();

        let mut cur = head(r);
        let mut seen = vec![];
        while cur.id() != fx.target {
            assert_eq!(cur.parent_count(), 1);
            seen.push(summary(&cur));
            cur = cur.parent(0).unwrap();
        }
        assert_eq!(seen, ["c4", "c3", "c2", "c1"]);
        assert!(r.workdir().unwrap().join("4").exists());
    }

    #[test]
    fn a_selected_merge_is_rebuilt_as_a_merge() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        // c1 (main line) and s2 (side) both fork from base; m3 merges s2
        // into c1; c4 follows the merge.
        let c1 = mk(r, &[base], &[("1", "1")], "c1", 200);
        let s2 = mk(r, &[base], &[("2", "2")], "s2", 300);
        let m3 = mk(r, &[c1, s2], &[], "m3", 400);
        let c4 = mk(r, &[m3], &[("4", "4")], "c4", 500);

        pick(r.workdir().unwrap(), &[c1, c4, m3, s2])
            .unwrap()
            .unwrap_completed();

        let tip = head(r);
        assert_eq!(summary(&tip), "c4");
        let m = tip.parent(0).unwrap();
        assert_eq!(summary(&m), "m3");
        assert_eq!(m.parent_count(), 2, "merge structure restored");
        let (p1, p2) = (m.parent(0).unwrap(), m.parent(1).unwrap());
        assert_eq!((summary(&p1).as_str(), summary(&p2).as_str()), ("c1", "s2"));
        assert_eq!(p1.parent_id(0).unwrap(), fx.target);
        assert_eq!(p2.parent_id(0).unwrap(), fx.target);
        for f in ["t.txt", "1", "2", "4"] {
            assert!(r.workdir().unwrap().join(f).exists(), "{f}");
        }
    }

    #[test]
    fn a_merge_with_an_unselected_side_becomes_a_plain_commit() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        let c1 = mk(r, &[base], &[("1", "1")], "c1", 200);
        let s2 = mk(r, &[base], &[("2", "2")], "s2", 300);
        let m3 = mk(r, &[c1, s2], &[], "m3", 400);

        pick(r.workdir().unwrap(), &[m3, c1])
            .unwrap()
            .unwrap_completed();

        let tip = head(r);
        assert_eq!(summary(&tip), "m3");
        assert_eq!(tip.parent_count(), 1);
        assert_eq!(summary(&tip.parent(0).unwrap()), "c1");
        // The merge's changes (the side's file) come along, like `-m 1`.
        assert!(r.workdir().unwrap().join("2").exists());
    }

    #[test]
    fn independent_lines_are_stacked_in_time_order_keeping_their_shape() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        let a1 = mk(r, &[base], &[("a1", "x")], "a1", 200);
        let b1 = mk(r, &[base], &[("b1", "x")], "b1", 250);
        let a2 = mk(r, &[a1], &[("a2", "x")], "a2", 300);
        let b2 = mk(r, &[b1], &[("b2", "x")], "b2", 350);

        pick(r.workdir().unwrap(), &[b2, a1, b1, a2])
            .unwrap()
            .unwrap_completed();

        let mut cur = head(r);
        let mut seen = vec![];
        while cur.id() != fx.target {
            seen.push(summary(&cur));
            cur = cur.parent(0).unwrap();
        }
        assert_eq!(seen, ["b2", "b1", "a2", "a1"]);
    }

    /// Stage a manual resolution of `name`, as the app's resolve UI does.
    fn resolve_file(dir: &Path, name: &str, content: &str) {
        std::fs::write(dir.join(name), content).unwrap();
        crate::workdir::stage(dir.to_path_buf(), vec![name.to_string()]).unwrap();
    }

    fn assert_pristine(repo: &Repository, at: git2::Oid) {
        assert_eq!(repo.state(), git2::RepositoryState::Clean);
        assert!(!repo.head_detached().unwrap());
        assert_eq!(head(repo).id(), at, "branch exactly where it was");
        let mut idx = repo.index().unwrap();
        idx.read(true).unwrap();
        assert!(!idx.has_conflicts());
        assert!(crate::mutate::list_backups(repo).unwrap().is_empty());
        assert!(
            crate::resolve::conflict_state(repo.workdir().unwrap().to_path_buf())
                .unwrap()
                .is_none()
        );
    }

    /// A plain conflict (a linear step) PAUSES — unlike the off-HEAD replay it
    /// was ported from — and abort puts everything back.
    #[test]
    fn a_conflict_pauses_and_abort_restores_everything() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        let ok = mk(r, &[base], &[("ok", "x")], "ok", 200);
        let clash = mk(r, &[ok], &[("t.txt", "different")], "clash", 300);
        let dir = r.workdir().unwrap();
        std::fs::write(dir.join("base.txt"), "dirty edit").unwrap();

        let state = pick(dir, &[ok, clash]).unwrap().unwrap_conflict();
        assert_eq!(state.op, "cherry-pick");
        assert_eq!(state.sha, clash.to_string());
        assert!(state.stashed);
        assert!(r.head_detached().unwrap(), "paused on the engine");
        assert_eq!(
            fx.repo.find_reference("refs/heads/main").unwrap().target(),
            Some(fx.target),
            "the branch has not moved"
        );

        crate::abort_op(dir.to_path_buf()).unwrap();
        assert_pristine(r, fx.target);
        assert!(!dir.join("ok").exists());
        assert_eq!(std::fs::read_to_string(dir.join("t.txt")).unwrap(), "t");
        assert_eq!(
            std::fs::read_to_string(dir.join("base.txt")).unwrap(),
            "dirty edit",
            "autostashed edit is back"
        );
    }

    /// base has x.txt; c1 and s2 both change it; the selected merge m3 carries
    /// a resolution. Re-creating m3 as a merge of c1' and s2' conflicts.
    fn merge_conflict_fixture() -> (Fx, [git2::Oid; 3]) {
        let dir = tempfile::TempDir::new().unwrap();
        let repo = init(dir.path());
        let base = mk(
            &repo,
            &[],
            &[("base.txt", "b"), ("x.txt", "orig")],
            "base",
            100,
        );
        let target = mk(&repo, &[base], &[("t.txt", "t")], "target", 150);
        checkout_main(&repo, target);
        let c1 = mk(&repo, &[base], &[("x.txt", "one")], "c1", 200);
        let s2 = mk(&repo, &[base], &[("x.txt", "two")], "s2", 300);
        let m3 = mk(&repo, &[c1, s2], &[("x.txt", "both")], "m3", 400);
        (
            Fx {
                _dir: dir,
                repo,
                target,
            },
            [c1, s2, m3],
        )
    }

    #[test]
    fn a_conflict_in_a_merge_step_pauses_and_continue_makes_the_merge() {
        let (fx, [c1, s2, m3]) = merge_conflict_fixture();
        let r = &fx.repo;
        let dir = r.workdir().unwrap();
        std::fs::write(dir.join("base.txt"), "dirty edit").unwrap();

        let state = pick(dir, &[m3, c1, s2]).unwrap().unwrap_conflict();
        assert_eq!(state.sha, m3.to_string());
        assert!(state.stashed);
        let marked = std::fs::read_to_string(dir.join("x.txt")).unwrap();
        assert!(marked.contains("<<<<<<<") && marked.contains("one") && marked.contains("two"));
        // The pause survives being re-read from disk.
        assert!(crate::resolve::conflict_state(dir.to_path_buf())
            .unwrap()
            .is_some());

        resolve_file(dir, "x.txt", "both");
        let done = crate::continue_op(dir.to_path_buf()).unwrap();
        done.unwrap_completed();

        assert!(!r.head_detached().unwrap());
        let tip = head(r);
        assert_eq!(summary(&tip), "m3");
        assert_eq!(tip.parent_count(), 2, "merge re-created");
        let (p1, p2) = (tip.parent(0).unwrap(), tip.parent(1).unwrap());
        assert_eq!((summary(&p1).as_str(), summary(&p2).as_str()), ("c1", "s2"));
        assert_eq!(p1.parent_id(0).unwrap(), fx.target);
        assert_eq!(p2.parent_id(0).unwrap(), fx.target);
        assert_eq!(tip.author().name(), Some("A"));
        assert_eq!(std::fs::read_to_string(dir.join("x.txt")).unwrap(), "both");
        assert_eq!(
            std::fs::read_to_string(dir.join("base.txt")).unwrap(),
            "dirty edit"
        );
        assert!(dir.join("t.txt").exists());

        // ...and the finished pick is one undo step.
        crate::mutate::undo_last(dir.to_path_buf())
            .unwrap()
            .unwrap();
        assert_eq!(head(r).id(), fx.target);
    }

    #[test]
    fn aborting_a_conflicted_merge_step_restores_everything() {
        let (fx, [c1, s2, m3]) = merge_conflict_fixture();
        let r = &fx.repo;
        let dir = r.workdir().unwrap();
        std::fs::write(dir.join("base.txt"), "dirty edit").unwrap();

        pick(dir, &[s2, m3, c1]).unwrap().unwrap_conflict();
        crate::abort_op(dir.to_path_buf()).unwrap();

        assert_pristine(r, fx.target);
        assert_eq!(std::fs::read_to_string(dir.join("x.txt")).unwrap(), "orig");
        assert_eq!(
            std::fs::read_to_string(dir.join("base.txt")).unwrap(),
            "dirty edit"
        );
        assert!(crate::resolve::conflict_state(dir.to_path_buf())
            .unwrap()
            .is_none());
    }

    /// A conflict in a later plain step after a merge was re-created resumes
    /// with the merge already in place.
    #[test]
    fn a_pause_after_a_recreated_merge_continues_on_top_of_it() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        let c1 = mk(r, &[base], &[("1", "1")], "c1", 200);
        let s2 = mk(r, &[base], &[("2", "2")], "s2", 300);
        let m3 = mk(r, &[c1, s2], &[], "m3", 400);
        let c4 = mk(r, &[m3], &[("t.txt", "clash")], "c4", 500);
        let dir = r.workdir().unwrap();

        let state = pick(dir, &[c4, m3, c1, s2]).unwrap().unwrap_conflict();
        assert_eq!(state.sha, c4.to_string());
        resolve_file(dir, "t.txt", "fixed");
        crate::continue_op(dir.to_path_buf())
            .unwrap()
            .unwrap_completed();

        let tip = head(r);
        assert_eq!(summary(&tip), "c4");
        assert_eq!(tip.parent_count(), 1);
        let m = tip.parent(0).unwrap();
        assert_eq!((summary(&m).as_str(), m.parent_count()), ("m3", 2));
    }

    #[test]
    fn undo_after_a_structure_preserving_pick_restores_the_branch() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        let c1 = mk(r, &[base], &[("1", "1")], "c1", 200);
        let s2 = mk(r, &[base], &[("2", "2")], "s2", 300);
        let m3 = mk(r, &[c1, s2], &[], "m3", 400);
        let dir = r.workdir().unwrap();

        pick(dir, &[c1, s2, m3]).unwrap().unwrap_completed();
        assert_eq!(head(r).parent_count(), 2);
        assert!(dir.join("2").exists());

        crate::mutate::undo_last(dir.to_path_buf())
            .unwrap()
            .unwrap();
        assert_eq!(head(r).id(), fx.target);
        assert!(!dir.join("2").exists() && !dir.join("1").exists());
    }

    #[test]
    fn a_successful_pick_keeps_uncommitted_edits() {
        let (fx, base) = fixture();
        let r = &fx.repo;
        let c1 = mk(r, &[base], &[("1", "1")], "c1", 200);
        let s2 = mk(r, &[base], &[("2", "2")], "s2", 300);
        let m3 = mk(r, &[c1, s2], &[], "m3", 400);
        let dir = r.workdir().unwrap();
        std::fs::write(dir.join("base.txt"), "dirty edit").unwrap();

        pick(dir, &[m3, s2, c1]).unwrap().unwrap_completed();
        assert_eq!(head(r).parent_count(), 2);
        assert_eq!(
            std::fs::read_to_string(dir.join("base.txt")).unwrap(),
            "dirty edit"
        );
    }

    #[test]
    fn a_flattened_merge_conflict_pauses_and_continues_as_a_plain_commit() {
        let (fx, [c1, s2, m3]) = merge_conflict_fixture();
        let r = &fx.repo;
        let dir = r.workdir().unwrap();
        // Only m3 selected: both its edges land on the target, so it becomes
        // a plain commit with its changes relative to parent 1 (c1) — which
        // clash with the target's x.txt.
        let state = pick(dir, &[m3]).unwrap().unwrap_conflict();
        assert_eq!(state.sha, m3.to_string());
        resolve_file(dir, "x.txt", "mixed");
        crate::continue_op(dir.to_path_buf())
            .unwrap()
            .unwrap_completed();
        let tip = head(r);
        assert_eq!((summary(&tip).as_str(), tip.parent_count()), ("m3", 1));
        assert_eq!(tip.parent_id(0).unwrap(), fx.target);
        assert_eq!(std::fs::read_to_string(dir.join("x.txt")).unwrap(), "mixed");
        assert!(c1 != s2);
    }

    #[test]
    fn a_pause_file_without_a_graft_field_still_parses() {
        let step: crate::rebase::RebaseStep =
            serde_json::from_str(r#"{"commit":"abc","action":"pick"}"#).unwrap();
        assert!(step.graft.is_none());
        let round = serde_json::to_string(&step).unwrap();
        assert!(!round.contains("graft"));
    }
}
