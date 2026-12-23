import { describe, expect, it } from "vitest";
import { clerkPortalHost } from "./clerkHosts";

describe("clerkPortalHost", () => {
  it.each([
    ["discrete-ibex-7.clerk.accounts.dev", "discrete-ibex-7.accounts.dev"],
    ["clerk.example.com", "accounts.example.com"],
    ["clerk.app.example.com", "accounts.app.example.com"],
  ])("%s → %s", (frontendApi, portal) => {
    expect(clerkPortalHost(frontendApi)).toBe(portal);
  });
});
