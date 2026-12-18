/**
 * Per-repository secrets (follow-up to `projectConfig.svelte.ts`'s per-repo
 * settings).
 *
 * `adgitter.config.json` (`projectConfig.svelte.ts`) is a plain file INSIDE
 * the repo's working tree — it can be committed, synced, or accidentally
 * shared, so a secret must never be written there. Per-repo HTTPS access
 * tokens (PATs) instead live in the OS credential store (keychain / Secret
 * Service), one entry per repo, via the `git_pat_*` commands.
 *
 * `repo-secrets.json` (a plaintext `@tauri-apps/plugin-store` file keyed by
 * absolute repo path) is the LEGACY location: entries found there are moved
 * into the keychain on first load and deleted. If the keychain is unavailable
 * the plaintext copy is kept and used, so a token is never lost.
 *
 * Cross-window note: like `projectConfig.svelte.ts`'s mutators, a save here
 * is last-write-wins across windows — two windows editing the SAME repo's
 * token at once will silently clobber each other. No file-watch sync is
 * built for this (acceptable per the feature's scope).
 */
import { load, type Store } from "@tauri-apps/plugin-store";
import { gitPatGet, gitPatSet } from "./ipc";
import { warnKeychainFallbackOnce } from "./keychainFallback";

interface RepoSecret {
  accessToken: string;
}

const FILE = "repo-secrets.json";

let storeP: Promise<Store> | null = null;
function store(): Promise<Store> {
  if (!storeP) storeP = load(FILE, { autoSave: true, defaults: {} });
  return storeP;
}

/** Defensive parse: anything but a well-typed string yields "". */
function accessTokenOf(v: unknown): string {
  if (!v || typeof v !== "object") return "";
  const token = (v as Record<string, unknown>).accessToken;
  return typeof token === "string" ? token : "";
}

/**
 * Load the repo's access token from the keychain, migrating a legacy
 * plaintext entry on the way. Resolves to `""` when the repo has none (most
 * repos won't) — never throws. Not seeded from the global token: secrets are
 * never silently copied across repos.
 */
export async function loadRepoAccessToken(repoPath: string): Promise<string> {
  let legacy = "";
  let s: Store | null = null;
  try {
    s = await store();
    legacy = accessTokenOf(await s.get(repoPath));
  } catch {
    // no legacy store — fine
  }
  let kc: string | null = null;
  try {
    kc = await gitPatGet(repoPath);
  } catch (e) {
    warnKeychainFallbackOnce(e);
    return legacy; // keychain unavailable: keep working from plaintext
  }
  if (kc) {
    if (legacy && s) await s.delete(repoPath).catch(() => {});
    return kc;
  }
  if (!legacy) return "";
  try {
    await gitPatSet(repoPath, legacy);
  } catch (e) {
    warnKeychainFallbackOnce(e);
    return legacy; // keep the plaintext copy
  }
  try {
    await s?.delete(repoPath);
  } catch {
    // leftover plaintext is removed on the next load
  }
  return legacy;
}

/**
 * Persist (or, given an empty string, clear) the repo's access token in the
 * keychain. If the keychain is unavailable the token falls back to the legacy
 * plaintext store so it is not lost. Other errors are left to the caller.
 */
export async function setRepoAccessToken(
  repoPath: string,
  accessToken: string,
): Promise<void> {
  try {
    await gitPatSet(repoPath, accessToken);
  } catch (e) {
    warnKeychainFallbackOnce(e);
    const s = await store();
    if (accessToken) {
      await s.set(repoPath, { accessToken } satisfies RepoSecret);
    } else {
      await s.delete(repoPath);
    }
    return;
  }
  // Keychain holds it now; drop any stale plaintext copy.
  try {
    await (await store()).delete(repoPath);
  } catch {
    // ignore
  }
}
