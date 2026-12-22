import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// subscribeRepoChanged listens window-scoped (multi-window: each window
// watches its own repo) via getCurrentWindow().listen — not exercised by the
// tests below (they only cover the scheduler/gate/selection helpers), but
// mocked so importing this module never touches the real Tauri window API.
vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: () => ({
    listen: vi.fn(async () => () => {}),
  }),
}));

import {
  createRefreshScheduler,
  createFocusGate,
  preserveSelection,
  findRewrittenTwin,
  DEBOUNCE_MS,
} from "./repoWatch";
import type { Commit } from "./ipc";

function commit(sha: string): Commit {
  return {
    sha,
    short_sha: sha.slice(0, 7),
    author_name: "T",
    author_email: "t@e.com",
    timestamp: 0,
    subject: sha,
    body: "",
    parents: [],
  };
}

describe("createRefreshScheduler", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("debounces a burst of events into a single refresh", async () => {
    const refresh = vi.fn(async () => {});
    const s = createRefreshScheduler(refresh);
    s.schedule();
    s.schedule();
    vi.advanceTimersByTime(DEBOUNCE_MS - 10);
    s.schedule();
    expect(refresh).not.toHaveBeenCalled();
    vi.advanceTimersByTime(DEBOUNCE_MS);
    await vi.runAllTimersAsync();
    expect(refresh).toHaveBeenCalledTimes(1);
  });

  it("coalesces changes during an in-flight refresh (latest-wins)", async () => {
    let resolveFirst: () => void = () => {};
    const refresh = vi
      .fn()
      .mockImplementationOnce(
        () => new Promise<void>((r) => (resolveFirst = r)),
      )
      .mockImplementation(async () => {});
    const s = createRefreshScheduler(refresh);
    s.flushNow();
    expect(refresh).toHaveBeenCalledTimes(1);
    s.schedule();
    s.schedule();
    resolveFirst();
    await vi.runAllTimersAsync();
    expect(refresh).toHaveBeenCalledTimes(2);
  });

  it("cancel prevents a scheduled refresh", async () => {
    const refresh = vi.fn(async () => {});
    const s = createRefreshScheduler(refresh);
    s.schedule();
    s.cancel();
    vi.advanceTimersByTime(DEBOUNCE_MS * 2);
    await vi.runAllTimersAsync();
    expect(refresh).not.toHaveBeenCalled();
  });
});

describe("createFocusGate", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("runs fn on the first call", () => {
    const fn = vi.fn();
    const gate = createFocusGate(fn);
    gate();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("swallows a second call within the window", () => {
    const fn = vi.fn();
    const gate = createFocusGate(fn, 200);
    gate();
    vi.advanceTimersByTime(50);
    gate();
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("runs again once the window has elapsed", () => {
    const fn = vi.fn();
    const gate = createFocusGate(fn, 200);
    gate();
    vi.advanceTimersByTime(201);
    gate();
    expect(fn).toHaveBeenCalledTimes(2);
  });
});

describe("preserveSelection", () => {
  it("keeps the selected commit when it still exists", () => {
    expect(
      preserveSelection(commit("abc"), [commit("abc"), commit("def")])?.sha,
    ).toBe("abc");
  });
  it("clears when the commit is gone", () => {
    expect(preserveSelection(commit("gone"), [commit("abc")])).toBeNull();
  });
  it("returns null when nothing selected", () => {
    expect(preserveSelection(null, [commit("abc")])).toBeNull();
  });
});

describe("findRewrittenTwin", () => {
  // A purge keeps author / time / message, so the replacement is an identity
  // twin of the original — and the original stays LIVE (main, tags and origin
  // still reach it), so it is not necessarily a ghost.
  const twin = (sha: string, over: Partial<Commit> = {}): Commit => ({
    ...commit("Add config"),
    sha,
    timestamp: 5,
    ...over,
  });
  const old = twin("old");

  it("returns the replacement that appeared, not the live original", () => {
    const next = [twin("new"), twin("old")];
    expect(findRewrittenTwin(old, next, new Set(["old"]))?.sha).toBe("new");
    // order of the twins in the list does not matter
    expect(
      findRewrittenTwin(old, [...next].reverse(), new Set(["old"]))?.sha,
    ).toBe("new");
  });

  it("never picks a ghost or a commit that already existed", () => {
    const next = [twin("g", { ghost: true }), twin("other"), twin("old")];
    expect(
      findRewrittenTwin(old, next, new Set(["old", "other"])),
    ).toBeUndefined();
  });

  it("follows a reword by parents and new subject, not the old message", () => {
    const next = [
      twin("sibling", { subject: "Fixed", parents: ["other"] }),
      twin("new", { subject: "Fixed", parents: ["p"] }),
      twin("old", { parents: ["p"] }),
    ];
    const prev = twin("old", { parents: ["p"] });
    expect(
      findRewrittenTwin(prev, next, new Set(["old"]), "  Fixed\n\nwhy\n")?.sha,
    ).toBe("new");
  });

  it("is undefined when the rewrite changed nothing", () => {
    expect(
      findRewrittenTwin(old, [twin("old")], new Set(["old"])),
    ).toBeUndefined();
  });

  it("does not match a different commit with the same subject", () => {
    const next = [twin("new", { timestamp: 9 }), twin("old")];
    expect(findRewrittenTwin(old, next, new Set(["old"]))).toBeUndefined();
  });
});
