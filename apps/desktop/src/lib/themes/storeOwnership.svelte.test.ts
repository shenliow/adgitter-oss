/**
 * Theme-store ownership with the *mock* backend.
 *
 * The env is pinned rather than inherited. Vitest runs through the Vite
 * config, so it loads the repo-root `.env` — and a developer who sets
 * `VITE_STORE_MOCK=false` there to exercise real checkout against a deployed
 * API used to silently fail these tests with "expected false to be true",
 * which points at nothing. `storeOwnership.real.test.ts` pins the other direction
 * for the same reason.
 */
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { resolveGraphThemePack } from "../graphTheme";
import { FX_DRAFT } from "../../test/fixturePacks";

// The Tauri boundary is faked so mock mode's "never touches the network"
// promise is an assertion rather than a claim — `refreshOwnership` gained a
// real-mode licence renew, and mock mode must stay entirely local.
const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({ invoke }));

vi.stubEnv("VITE_STORE_MOCK", "true");
const {
  MOCK_STORE,
  ownsStoreTheme,
  isPurchasable,
  canPurchase,
  buyStoreTheme,
  refreshOwnership,
  __resetMockOwnership,
} = await import("./storeOwnership.svelte");

afterAll(() => {
  vi.unstubAllEnvs();
});

describe("storeOwnership (mock ownership)", () => {
  beforeEach(() => {
    invoke.mockReset();
    __resetMockOwnership();
  });

  it("defaults to the mock backend under test", () => {
    expect(MOCK_STORE).toBe(true);
    // Mock can always take payment (no checkout URL needed).
    expect(canPurchase()).toBe(true);
  });

  it("free built-ins (no price) are always owned and never purchasable", () => {
    const def = resolveGraphThemePack("default");
    expect(def.priceUsd).toBeUndefined();
    expect(ownsStoreTheme("default")).toBe(true);
    expect(ownsStoreTheme("midnight")).toBe(true);
    expect(isPurchasable(def)).toBe(false);
  });

  it("a priced theme is purchasable until bought, then owned", async () => {
    // A downloaded store pack (synthetic): priced, so never free.
    const bp = FX_DRAFT;
    expect(bp.priceUsd).toBeGreaterThan(0);

    expect(ownsStoreTheme(bp.id)).toBe(false);
    expect(isPurchasable(bp)).toBe(true);

    await buyStoreTheme(bp.id);

    expect(ownsStoreTheme(bp.id)).toBe(true);
    expect(isPurchasable(bp)).toBe(false);
  });

  it("starts out owning nothing that is sold — there is no demo seed", () => {
    // A mock-owned theme cannot be applied without a licence that owns it (the
    // pack is downloaded, never bundled), so nothing is pre-owned.
    localStorage.removeItem("adgitter.mockOwnedGraphThemes");
    return refreshOwnership().then(() => {
      expect(ownsStoreTheme(FX_DRAFT.id)).toBe(false);
      expect(ownsStoreTheme("default")).toBe(true);
    });
  });

  it("grants locally — no checkout, and the grant is persisted", async () => {
    // Mock mode must stay exactly as it was after the real path moved onto the
    // shared checkout flow: instant ownership, nothing sent anywhere.
    const result = await buyStoreTheme("fx-draft");

    expect(result).toEqual({ status: "granted" });
    expect(ownsStoreTheme("fx-draft")).toBe(true);
    expect(
      JSON.parse(localStorage.getItem("adgitter.mockOwnedGraphThemes") ?? "[]"),
    ).toContain("fx-draft");
  });

  it("refreshes from local storage alone — no licence renew, no network", async () => {
    // Real mode renews the licence here to recover a purchase whose deep link
    // never arrived. Mock mode has no server to recover from, and a dev box
    // with no Polar configuration must keep a working shop.
    localStorage.setItem(
      "adgitter.mockOwnedGraphThemes",
      JSON.stringify(["fx-draft"]),
    );

    await refreshOwnership();

    expect(ownsStoreTheme("fx-draft")).toBe(true);
    expect(invoke).not.toHaveBeenCalled();
  });
});
