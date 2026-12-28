/** The account menu's "Upgrade" button leads to Settings → Plan. */
import { describe, it, expect, afterEach } from "vitest";
import { t } from "./lib/i18n/index.svelte";
import { byText, cleanupApp, mountApp, settle } from "./test/appHarness";
import { signInMock, signOut } from "./lib/auth.svelte";
import { setPlan } from "./lib/license.svelte";

afterEach(() => {
  cleanupApp();
  signOut();
});

describe("App — Upgrade in the account menu", () => {
  it("closes the menu and shows Settings on the Plan tab", async () => {
    const h = await mountApp();
    signInMock();
    setPlan("free");
    h.querySelector<HTMLButtonElement>(".icon-btn.avatar")!.click();
    await settle();

    byText(h, "button", t("user.upgrade"))!.click();
    await settle();

    expect(h.querySelector('[role="menu"] .actions')).toBeNull();
    expect(
      h.querySelector('[data-tutorial="settings-tab-Plan"].active'),
    ).not.toBeNull();
    expect(h.querySelector(".matrix")).not.toBeNull();
  });
});
