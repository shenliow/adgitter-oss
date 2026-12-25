/**
 * What to tell a user about their free trial, and when: a reminder with three
 * days left, another with one, and one notice once it has ended. Pure and
 * time-injected; `App.svelte` owns the timer and persists the record.
 */
import type { Plan } from "./license.svelte";

const DAY_MS = 86_400_000;

/** Days-left thresholds that are each announced once. */
const REMIND_AT = [3, 1];

/** An end first seen later than this after it passed is not announced. */
const STALE_END_MS = 7 * DAY_MS;

/** setTimeout overflows past this. */
const MAX_DELAY = 2 ** 31 - 1;

/**
 * The last trial this install has seen (persisted in Settings). The licence
 * may drop a lapsed trial's end, so this is what remembers there was one.
 */
export interface TrialRecord {
  /** When that trial ends or ended (Unix ms). */
  endsMs: number;
  /** The days-left thresholds already announced. */
  reminded: number[];
  /** Nothing more to say: the end was announced, or a purchase replaced it. */
  endNotified: boolean;
}

export type TrialNotice =
  | { kind: "remaining"; days: number }
  | { kind: "ended" };

/** Whole days left, rounding up: the last 24 hours count as 1. Never below 0. */
export function trialDaysLeft(endsMs: number, now: number): number {
  return Math.max(0, Math.ceil((endsMs - now) / DAY_MS));
}

/**
 * The record to keep and the notice to show, if any. The record comes back as
 * the same object when nothing changed. `quiet` records the trial but
 * announces nothing, leaving it due for later.
 */
export function checkTrial(
  record: TrialRecord | null,
  state: {
    now: number;
    plan: Plan;
    /** The licence's trial end, or null when it isn't a trial. */
    endsMs: number | null;
    quiet?: boolean;
  },
): { record: TrialRecord | null; notice: TrialNotice | null } {
  const { now, plan, endsMs, quiet = false } = state;
  const seen =
    endsMs !== null && endsMs !== record?.endsMs
      ? { endsMs, reminded: [], endNotified: false }
      : record;
  const nothing = { record: seen, notice: null };
  if (!seen || seen.endNotified) return nothing;
  // A paid plan that isn't a trial: it was bought.
  if (plan !== "free" && endsMs === null)
    return { record: { ...seen, endNotified: true }, notice: null };
  if (quiet) return nothing;

  if (now <= seen.endsMs) {
    // Signed out, say: the trial isn't what is running here.
    if (plan === "free") return nothing;
    const days = trialDaysLeft(seen.endsMs, now);
    const due = REMIND_AT.filter(
      (at) => days <= at && !seen.reminded.includes(at),
    );
    if (due.length === 0) return nothing;
    return {
      record: { ...seen, reminded: [...seen.reminded, ...due] },
      notice: { kind: "remaining", days },
    };
  }
  // Past the end, but the entitlement hasn't been re-read yet.
  if (plan !== "free") return nothing;
  // A trial that was over long before this install first heard of it (an
  // update arriving weeks later) is recorded without a stale announcement.
  if (record?.endsMs !== seen.endsMs && now - seen.endsMs > STALE_END_MS)
    return { record: { ...seen, endNotified: true }, notice: null };
  return {
    record: { ...seen, endNotified: true },
    notice: { kind: "ended" },
  };
}

/** How long until {@link checkTrial} could say something new, or null. */
export function nextTrialCheck(
  record: TrialRecord | null,
  now: number,
): number | null {
  if (!record || record.endNotified) return null;
  const at = [
    ...REMIND_AT.map((days) => record.endsMs - days * DAY_MS),
    // Just past the end, as `license.svelte`'s own re-read is.
    record.endsMs + 1000,
  ].find((t) => t > now);
  return at === undefined ? null : Math.min(at - now, MAX_DELAY);
}
