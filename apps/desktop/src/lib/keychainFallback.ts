/**
 * One console line per session when the OS credential store can't be used and
 * a Git access token stays in (or falls back to) the plaintext app store.
 */
let warned = false;

export function warnKeychainFallbackOnce(e: unknown): void {
  if (warned) return;
  warned = true;
  console.warn(
    "OS credential store unavailable; keeping Git access tokens in the app settings file instead",
    e,
  );
}

/** Test seam. */
export function resetKeychainFallbackWarning(): void {
  warned = false;
}
