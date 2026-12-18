/**
 * One sign-in is one license exchange, always with this install's device id —
 * never the anonymous telemetry `installId` (an App-level effect used to run a
 * second exchange with it, registering two devices for one computer).
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanupApp, ipc, mountApp, settle } from "./test/appHarness";
import { receiveDeepLink, startSignIn } from "./lib/auth.svelte";

afterEach(() => cleanupApp());

describe("App sign-in", () => {
  it("exchanges the callback once, with the device id and not the installId", async () => {
    ipc.issueLicense.mockResolvedValue({
      status: "active",
      plan: "advance",
      error: null,
      expiresMs: Date.now() + 86_400_000,
      features: [],
      ownedThemes: [],
    });
    await mountApp({ openRepo: false, recents: [] });

    await startSignIn();
    await receiveDeepLink("adgitter://callback?token=jwt-app");
    await settle();

    expect(ipc.issueLicense).toHaveBeenCalledTimes(1);
    expect(ipc.issueLicense).toHaveBeenCalledWith(
      "jwt-app",
      "device-json-id",
      false,
    );
    expect(ipc.issueLicense).not.toHaveBeenCalledWith(
      expect.anything(),
      "test-install-id",
      expect.anything(),
    );
  });
});
