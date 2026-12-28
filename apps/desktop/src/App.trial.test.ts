/** The free-trial notices App shows (lib/trialReminders). */
import { describe, it, expect, afterEach, vi } from "vitest";
import { flushSync } from "svelte";
import { t } from "./lib/i18n/index.svelte";
import {
  mountApp,
  cleanupApp,
  settle,
  settingsApi,
  noticeToast,
} from "./test/appHarness";

// This build has no paid partition; stand in for one that does.
vi.mock("./lib/trialAvailable", () => ({ trialUiAvailable: () => true }));

afterEach(() => cleanupApp());

const trial = (endsMs: number, endNotified = false) => ({
  endsMs,
  reminded: [],
  endNotified,
});
const mountWith = (record: ReturnType<typeof trial>) =>
  mountApp({
    entitlementReady: true,
    settings: { trial: record },
  });
const message = () => t("trial.endedNotice", { plan: t("plan.advance") });
const saved = () => settingsApi.saveSettings.mock.calls.at(-1)?.[0];

describe("App — free trial ended", () => {
  it("says so once, and Buy opens the Plan tab", async () => {
    const past = Date.now() - 86_400_000;
    const h = await mountWith(trial(past));

    expect(noticeToast(h)).toBe(message());
    expect(h.querySelectorAll(".toast")).toHaveLength(1);
    expect(saved().trial).toEqual(trial(past, true));

    h.querySelector<HTMLButtonElement>(".toast .action")!.click();
    await settle();
    expect(noticeToast(h)).toBeNull();
    expect(h.querySelector(".matrix")).not.toBeNull();
  });

  it("stays quiet on the next launch", async () => {
    const h = await mountWith(trial(Date.now() - 86_400_000, true));
    flushSync();
    expect(noticeToast(h)).toBeNull();
  });
});
