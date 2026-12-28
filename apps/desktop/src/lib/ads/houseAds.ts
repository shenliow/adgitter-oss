/**
 * House ads: ADGitter's own messages for the ad strip, shown to free users of
 * a build that has no Carbon codes (`./config.ts`).
 *
 * They are bundled text drawn by the app itself. Nothing is fetched, counted
 * or sent anywhere, which is why they need no ad consent. Keep it that way: an
 * entry that loads or reports anything belongs behind the consent gate.
 *
 * An entry must also be true for everyone who sees it. This build may lack the
 * paid features (`lib/pro.ts`), and a user may have spent their trial already;
 * `when` is where an entry says so.
 */
import type { MessageKey } from "../i18n/messages";
import { trialEndsMs } from "../license.svelte";
import { pro } from "../pro";

/** The Settings tabs a house ad can lead to. */
export type HouseAdTab = "Plan" | "Personalize";

export interface HouseAd {
  id: string;
  title: MessageKey;
  body: MessageKey;
  cta: MessageKey;
  tab: HouseAdTab;
  /** Whether it applies to this build and user. Absent ⇒ always.
   *  `trialSeen`: this install has had a trial before. */
  when?: (user: { trialSeen: boolean }) => boolean;
}

export const HOUSE_ADS: readonly HouseAd[] = [
  {
    id: "support",
    title: "ad.house.support.title",
    body: "ad.house.support.body",
    cta: "ad.house.plans",
    tab: "Plan",
  },
  {
    id: "themes",
    title: "ad.house.themes.title",
    body: "ad.house.themes.body",
    cta: "ad.house.themes.cta",
    tab: "Personalize",
  },
  {
    // The Plan panel has the button; the server has the last word on who may
    // start a trial.
    id: "trial",
    title: "trial.offer",
    body: "trial.note",
    cta: "ad.house.plans",
    tab: "Plan",
    when: ({ trialSeen }) =>
      pro !== null && !trialSeen && trialEndsMs() === null,
  },
];

/**
 * The ad for `seed` (0 ≤ seed < 1) among those that apply. The caller keeps
 * its seed, so the choice holds still while nothing relevant changes.
 */
export function pickHouseAd(
  seed: number,
  ads: readonly HouseAd[] = HOUSE_ADS,
  trialSeen = false,
): HouseAd | null {
  const eligible = ads.filter((ad) => ad.when?.({ trialSeen }) ?? true);
  return eligible[Math.floor(seed * eligible.length)] ?? null;
}
