import { describe, it, expect, beforeEach, vi } from "vitest";

const state = vi.hoisted(() => ({
  pro: null as object | null,
  trialEnds: null as number | null,
}));
vi.mock("../pro", () => ({
  get pro() {
    return state.pro;
  },
}));
vi.mock("../license.svelte", () => ({ trialEndsMs: () => state.trialEnds }));

import { HOUSE_ADS, pickHouseAd, type HouseAd } from "./houseAds";

/** Every ad a user could draw right now. */
const drawable = (trialSeen = false) =>
  new Set(
    Array.from(
      { length: 100 },
      (_, i) => pickHouseAd(i / 100, HOUSE_ADS, trialSeen)?.id,
    ),
  );

beforeEach(() => {
  state.pro = null;
  state.trialEnds = null;
});

describe("pickHouseAd", () => {
  it("offers the trial only where its features exist and it is unspent", () => {
    expect(drawable()).toEqual(new Set(["support", "themes"]));
    state.pro = {};
    expect(drawable()).toEqual(new Set(["support", "themes", "trial"]));
    state.trialEnds = 1; // a lapsed trial still carries its end
    expect(drawable()).toEqual(new Set(["support", "themes"]));
  });

  it("does not offer a trial again once one has been seen", () => {
    state.pro = {};
    // The licence may have dropped the lapsed trial's end.
    expect(drawable(true)).toEqual(new Set(["support", "themes"]));
  });

  it("is stable for a seed and covers the whole range", () => {
    expect(pickHouseAd(0)?.id).toBe("support");
    expect(pickHouseAd(0)?.id).toBe("support");
    expect(pickHouseAd(0.999999)?.id).toBe("themes");
  });

  it("returns null when nothing applies", () => {
    const never: HouseAd = { ...HOUSE_ADS[0], when: () => false };
    expect(pickHouseAd(0.5, [never])).toBeNull();
    expect(pickHouseAd(0.5, [])).toBeNull();
  });
});
