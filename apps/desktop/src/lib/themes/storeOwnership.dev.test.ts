/**
 * DEBUG-BUILD dev catalogue (`VITE_DEV_THEMES_DIR`): every theme in a catalogue
 * the native side built from the developer's local directory counts as owned —
 * in the mock store and the real one alike — so Apply works without a purchase.
 * The packs come from the same directory (Rust), so there is nothing to buy.
 *
 * The flag is `devOwned` on the catalogue, derived natively and never from the
 * network. Modules are imported dynamically because `MOCK_STORE` is read once at
 * module scope.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({ invoke }));

const row = (id: string) => ({
  id,
  kind: "graph" as const,
  name: id,
  priceUsd: 3,
  preview: { swatches: ["#000000", "#111111", "#222222"] },
  checksum: "sha256:x",
  purchasable: false,
});

function serve(devOwned: boolean | undefined, ...ids: string[]) {
  invoke.mockImplementation(async (cmd: string) =>
    cmd === "theme_catalog"
      ? { version: "dev-1", themes: ids.map(row), devOwned }
      : undefined,
  );
}

async function load(mock: "true" | "false") {
  vi.resetModules();
  vi.stubEnv("VITE_STORE_MOCK", mock);
  const own = await import("./storeOwnership.svelte");
  const remote = await import("./remote.svelte");
  return { ...own, ...remote };
}

beforeEach(() => {
  invoke.mockReset();
  vi.stubEnv("VITE_CLERK_PUBLISHABLE_KEY", "");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe.each(["true", "false"] as const)(
  "dev catalogue ownership (VITE_STORE_MOCK=%s)",
  (mock) => {
    it("treats every theme in the dev catalogue as owned", async () => {
      serve(true, "fx-a", "fx-b");
      const s = await load(mock);
      expect(s.ownsStoreTheme("fx-a")).toBe(false); // before the catalogue loads
      await s.loadCatalog();
      expect(s.ownsStoreTheme("fx-a")).toBe(true);
      expect(s.ownsStoreTheme("fx-b")).toBe(true);
      expect(s.isDevCatalogueTheme("fx-a")).toBe(true);
    });

    it("does not own an id the dev catalogue does not list", async () => {
      serve(true, "fx-a");
      const s = await load(mock);
      await s.loadCatalog();
      expect(s.ownsStoreTheme("fx-other")).toBe(false);
    });

    it("a normal catalogue (no devOwned flag) grants nothing", async () => {
      for (const flag of [undefined, false]) {
        serve(flag, "fx-a");
        const s = await load(mock);
        await s.loadCatalog();
        expect(s.ownsStoreTheme("fx-a")).toBe(false);
        expect(s.isDevCatalogueTheme("fx-a")).toBe(false);
      }
    });

    it("ownership follows the latest catalogue (the flag is not sticky)", async () => {
      serve(true, "fx-a");
      const s = await load(mock);
      await s.loadCatalog();
      expect(s.ownsStoreTheme("fx-a")).toBe(true);
      serve(false, "fx-a");
      await s.loadCatalog(true);
      expect(s.ownsStoreTheme("fx-a")).toBe(false);
    });
  },
);
