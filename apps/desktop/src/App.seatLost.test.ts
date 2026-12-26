/** The notice App shows when another device took this one's seat. */
import { describe, it, expect, afterEach } from "vitest";
import { t } from "./lib/i18n/index.svelte";
import { byText, cleanupApp, ipc, mountApp, settle } from "./test/appHarness";
import {
  authState,
  refreshAccountProfile,
  signInMock,
} from "./lib/auth.svelte";

afterEach(() => cleanupApp());

describe("App — device seat taken", () => {
  it("signs out on a declined prompt and offers to sign in again", async () => {
    const h = await mountApp({ openRepo: false, recents: [] });
    signInMock();
    ipc.renewLicense.mockRejectedValueOnce({
      code: "DEVICE_SEAT_LIMIT",
      message: "full",
    });
    const pending = refreshAccountProfile();
    await settle();
    byText(h, "button", t("common.cancel"))!.click();
    await pending;
    await settle();

    expect(authState().status).toBe("signed-out");
    const toast = h.querySelector(".toast.warning")!;
    expect(toast.querySelector("strong")?.textContent).toBe(
      t("deviceSeat.signedOut"),
    );

    const action = toast.querySelector<HTMLButtonElement>(".action")!;
    expect(action.textContent).toBe(t("account.signIn"));
    action.click();
    await settle();
    expect(h.querySelector(".toast.warning")).toBeNull();
  });
});
