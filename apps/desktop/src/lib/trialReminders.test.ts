import { describe, it, expect } from "vitest";
import {
  checkTrial,
  nextTrialCheck,
  trialDaysLeft,
  type TrialRecord,
} from "./trialReminders";

const DAY = 86_400_000;
const END = Date.UTC(2030, 0, 15, 12);

const running = (now: number, record: TrialRecord | null = null) =>
  checkTrial(record, { now, plan: "advance", endsMs: END });

describe("trialDaysLeft", () => {
  it("rounds up and never goes below zero", () => {
    expect(trialDaysLeft(END, END - 14 * DAY)).toBe(14);
    expect(trialDaysLeft(END, END - 3 * DAY)).toBe(3);
    expect(trialDaysLeft(END, END - 3 * DAY - 1)).toBe(4);
    expect(trialDaysLeft(END, END - 1)).toBe(1);
    expect(trialDaysLeft(END, END)).toBe(0);
    expect(trialDaysLeft(END, END + DAY)).toBe(0);
  });
});

describe("checkTrial", () => {
  it("records a trial and says nothing while it has more than 3 days", () => {
    const out = running(END - 4 * DAY);
    expect(out.notice).toBeNull();
    expect(out.record).toEqual({
      endsMs: END,
      reminded: [],
      endNotified: false,
    });
    expect(running(END - 4 * DAY, out.record).record).toBe(out.record);
  });

  it("reminds once at 3 days and once at 1 day", () => {
    const first = running(END - 3 * DAY);
    expect(first.notice).toEqual({ kind: "remaining", days: 3 });
    expect(running(END - 2 * DAY, first.record).notice).toBeNull();
    const second = running(END - DAY, first.record);
    expect(second.notice).toEqual({ kind: "remaining", days: 1 });
    expect(running(END - 1000, second.record).notice).toBeNull();
  });

  it("says it once when both thresholds passed while closed", () => {
    const out = running(END - 1000);
    expect(out.notice).toEqual({ kind: "remaining", days: 1 });
    expect(out.record?.reminded).toEqual([3, 1]);
  });

  it("announces the end once, with or without the licence's end time", () => {
    const { record } = running(END - 10 * DAY);
    for (const endsMs of [END, null]) {
      const out = checkTrial(record, { now: END + DAY, plan: "free", endsMs });
      expect(out.notice).toEqual({ kind: "ended" });
      expect(
        checkTrial(out.record, { now: END + 2 * DAY, plan: "free", endsMs })
          .notice,
      ).toBeNull();
    }
  });

  it("does not announce a trial first seen long after it ended", () => {
    const late = checkTrial(null, {
      now: END + 30 * DAY,
      plan: "free",
      endsMs: END,
    });
    expect(late.notice).toBeNull();
    expect(late.record).toMatchObject({ endsMs: END, endNotified: true });
    const recent = checkTrial(null, {
      now: END + 2 * DAY,
      plan: "free",
      endsMs: END,
    });
    expect(recent.notice).toEqual({ kind: "ended" });
    // A trial this install watched is announced however long it was closed.
    const { record } = running(END - 10 * DAY);
    expect(
      checkTrial(record, { now: END + 30 * DAY, plan: "free", endsMs: null })
        .notice,
    ).toEqual({ kind: "ended" });
  });

  it("waits for the entitlement to drop before announcing the end", () => {
    expect(running(END + 1).notice).toBeNull();
  });

  it("says nothing after a purchase, then or later", () => {
    const { record } = running(END - 10 * DAY);
    const bought = checkTrial(record, {
      now: END - DAY,
      plan: "advance",
      endsMs: null,
    });
    expect(bought.notice).toBeNull();
    expect(
      checkTrial(bought.record, {
        now: END + DAY,
        plan: "free",
        endsMs: null,
      }).notice,
    ).toBeNull();
  });

  it("starts over for a different trial", () => {
    const old = { endsMs: END - 100 * DAY, reminded: [3], endNotified: true };
    expect(running(END - 2 * DAY, old).notice).toEqual({
      kind: "remaining",
      days: 2,
    });
  });

  it("when quiet, records but leaves the notice due", () => {
    const state = { now: END - DAY, plan: "advance", endsMs: END } as const;
    const out = checkTrial(null, { ...state, quiet: true });
    expect(out.notice).toBeNull();
    expect(checkTrial(out.record, state).notice).not.toBeNull();
  });

  it("has nothing to say without a trial", () => {
    expect(checkTrial(null, { now: END, plan: "basic", endsMs: null })).toEqual(
      { record: null, notice: null },
    );
  });
});

describe("nextTrialCheck", () => {
  const record = { endsMs: END, reminded: [], endNotified: false };

  it("waits for the next threshold, then just past the end", () => {
    expect(nextTrialCheck(record, END - 5 * DAY)).toBe(2 * DAY);
    expect(nextTrialCheck(record, END - 3 * DAY)).toBe(2 * DAY);
    expect(nextTrialCheck(record, END - DAY)).toBe(DAY + 1000);
    expect(nextTrialCheck(record, END + 1000)).toBeNull();
  });

  it("stays within setTimeout's range", () => {
    expect(nextTrialCheck(record, END - 100 * DAY)).toBe(2 ** 31 - 1);
  });

  it("is idle with nothing left to say", () => {
    expect(nextTrialCheck(null, END)).toBeNull();
    expect(
      nextTrialCheck({ ...record, endNotified: true }, END - 5 * DAY),
    ).toBeNull();
  });
});
