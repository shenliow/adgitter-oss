/**
 * The Account Portal host of a Clerk instance, from its Frontend API host.
 *
 * Development: `x.clerk.accounts.dev` → `x.accounts.dev`. Production, where the
 * Frontend API is `clerk.` on the app's own domain: `clerk.example.com` →
 * `accounts.example.com`, Clerk's default for the portal.
 */
export function clerkPortalHost(frontendApi: string): string {
  return frontendApi.startsWith("clerk.")
    ? `accounts.${frontendApi.slice("clerk.".length)}`
    : frontendApi.replace(".clerk.", ".");
}
