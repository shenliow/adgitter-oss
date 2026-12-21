import { execFileSync } from "node:child_process";

/**
 * Runs once before any spec. The bridge's history engine replays commits with
 * `git merge-tree --write-tree --merge-base`, which needs git >= 2.40 (Ubuntu
 * 22.04 ships 2.34). Without this check an old git surfaces as a dozen
 * unrelated-looking failures — dialogs that never close, rebases that "do
 * nothing" — instead of one message that names the cause.
 */
export default function globalSetup(): void {
  const out = execFileSync("git", ["--version"], { encoding: "utf8" }).trim();
  const m = /(\d+)\.(\d+)/.exec(out);
  const [major, minor] = m ? [Number(m[1]), Number(m[2])] : [0, 0];
  if (major < 2 || (major === 2 && minor < 40)) {
    throw new Error(
      `e2e needs git >= 2.40 on PATH (found "${out}"). See e2e/README.md → Running.`,
    );
  }
}
