import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import { mount, unmount, flushSync } from "svelte";
import { resolveThemePack, registerRemoteThemePack } from "../lib/theme";
import { resolveGraphThemePack } from "../lib/graphTheme";
import type { PersonalizeSettings } from "../lib/settings";
import type { ThemePackPayloadDto } from "../lib/ipc";

// Drive the entitlement store's ownership + refresh from the test.
const { lic, ipc, auth } = vi.hoisted(() => ({
  lic: { owned: [] as string[], refresh: vi.fn(async () => {}) },
  ipc: {
    openExternalUrl: vi.fn(async () => {}),
    createCheckout: vi.fn(async () => "https://checkout.polar.sh/x"),
    isAdgitterError: (e: unknown) =>
      typeof e === "object" && e !== null && "code" in e && "message" in e,
    // Remote delivery. Default: a deployment serving three synthetic themes
    // (two app, one graph) — paid themes are never bundled, so the store lists
    // exactly what the catalogue says. Ids are synthetic on purpose: nothing
    // here may depend on the real paid themes.
    baseCatalog: {
      version: "2026-08-10T00:00:00Z",
      themes: [
        {
          id: "nebula",
          kind: "app" as const,
          name: "Nebula",
          priceUsd: 1.49,
          preview: { swatches: ["#101026", "#20204a", "#7c5cff"] },
          checksum: "sha256:nebula",
        },
        {
          id: "orbit",
          kind: "app" as const,
          name: "Orbit",
          priceUsd: 0.99,
          preview: { swatches: ["#101026", "#20204a", "#ff5c7c"] },
          checksum: "sha256:orbit",
          purchasable: true,
        },
        {
          id: "ribbon",
          kind: "graph" as const,
          name: "Ribbon",
          priceUsd: 2.99,
          preview: { swatches: ["#101026", "#20204a", "#5cffb0"] },
          checksum: "sha256:ribbon",
          purchasable: true,
        },
      ] as Record<string, unknown>[],
    },
    themeCatalog: vi.fn(),
    // Typed explicitly: an always-throwing implementation would otherwise
    // infer `Promise<never>` and reject every `mockResolvedValueOnce`.
    themePack: vi.fn(async (_id: string): Promise<ThemePackPayloadDto> => {
      throw new Error("themePack not stubbed for this test");
    }),
    themePackUpdate: vi.fn(
      async (_id: string): Promise<ThemePackPayloadDto> => {
        throw new Error("themePackUpdate not stubbed for this test");
      },
    ),
  },
  // The store runs the real checkout flow; only the browser round-trip it
  // can't perform in a test is faked. `settle` ends the pending sign-in wait
  // the way a deep-link callback (or the user giving up) would.
  auth: {
    configured: true,
    status: "signed-out" as string,
    settle: (_outcome: string) => {},
  },
}));

vi.mock("../lib/license.svelte", () => ({
  ownsTheme: (id: string) => lic.owned.includes(id),
  refreshEntitlement: lic.refresh,
}));
vi.mock("../lib/ipc", () => ipc);
vi.mock("../lib/auth.svelte", () => ({
  clerkConfigured: () => auth.configured,
  authState: () => ({ status: auth.status }),
  startSignIn: async () => {
    auth.status = "signing-in";
  },
  waitForSignIn: () =>
    new Promise((resolve) => {
      auth.settle = (outcome: string) => {
        if (outcome === "signed-in") auth.status = "signed-in";
        resolve(outcome);
      };
    }),
}));

import { __resetRemoteCatalog } from "../lib/themes/remote.svelte";
import { __resetRemoteThemePacks } from "../lib/theme";
import { __resetRemoteGraphThemePacks } from "../lib/graphTheme";

// This suite exercises the *real* store backend (ownership from the license,
// purchase through Polar checkout) — the same idiom as
// `lib/themes/storeOwnership.real.test.ts`: pin the env rather than inherit
// it, and import the component dynamically because `MOCK_STORE` (read by
// `lib/themes/storeOwnership.svelte`, which `ThemeStore.svelte` imports) is
// evaluated once at module scope. Without this, a worktree/CI checkout with
// no local `.env` silently runs the suite in mock mode instead, and every
// `lic.owned`/`ipc.createCheckout` stub in this file stops applying.
vi.stubEnv("VITE_STORE_MOCK", "false");
const ThemeStore = (await import("./ThemeStore.svelte")).default;
ipc.themeCatalog.mockImplementation(async () => ipc.baseCatalog);

afterAll(() => {
  vi.unstubAllEnvs();
});

/** The store lists exactly the catalogue's rows. */
const LISTED = 3; // nebula, orbit, ribbon

let host: HTMLDivElement;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let app: any;

afterEach(() => {
  if (app) unmount(app);
  host?.remove();
  app = undefined;
  lic.owned = [];
  lic.refresh.mockClear();
  ipc.createCheckout.mockReset();
  ipc.createCheckout.mockResolvedValue("https://checkout.polar.sh/x");
  ipc.openExternalUrl.mockClear();
  ipc.themeCatalog.mockReset();
  ipc.themeCatalog.mockImplementation(async () => ipc.baseCatalog);
  ipc.themePack.mockReset();
  ipc.themePack.mockRejectedValue(new Error("themePack not stubbed"));
  ipc.themePackUpdate.mockReset();
  ipc.themePackUpdate.mockRejectedValue(
    new Error("themePackUpdate not stubbed"),
  );
  auth.configured = true;
  auth.status = "signed-out";
  // The catalog + downloaded packs are module-level state shared across tests.
  __resetRemoteCatalog();
  __resetRemoteThemePacks();
  __resetRemoteGraphThemePacks();
});

/** A synthetic app-theme pack payload as `theme_pack` / `theme_pack_update` return it. */
function appPayload(
  id: string,
  ring: string,
  checksum = `sha256:${id}`,
): ThemePackPayloadDto {
  return {
    id,
    kind: "app",
    name: id,
    checksum,
    pack: { id, name: id, vars: { "select-ring": ring } },
  };
}

/** Let every queued task run, then re-render. */
async function settled() {
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

/** The tagged error the backend returns when there is no license yet. */
const NOT_SIGNED_IN = { code: "NOT_SIGNED_IN", message: "not signed in" };

function render(value: PersonalizeSettings) {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(ThemeStore, { target: host, props: { value } });
  flushSync();
  return host;
}

function personalize(theme = "default"): PersonalizeSettings {
  return {
    theme,
    color: "default",
    textSize: "medium",
    font: "system",
    graphTheme: "default",
    animations: true,
  };
}

describe("ThemeStore", () => {
  it("shows Buy for unowned and Apply for owned themes", async () => {
    lic.owned = ["nebula"];
    const h = render(personalize());
    await settled();

    const items = h.querySelectorAll("li.item");
    expect(items.length).toBe(LISTED);

    // Owned → Apply; the rest → Buy $price.
    expect(h.querySelectorAll(".btn.apply").length).toBe(1);
    expect(h.querySelectorAll(".btn.buy").length).toBe(LISTED - 1);

    const buy = h.querySelector<HTMLButtonElement>(".btn.buy")!;
    expect(buy.textContent).toContain("$");
  });

  it("the row preview is painted from the catalogue's swatches alone", async () => {
    const h = render(personalize());
    await settled();
    const preview = h.querySelector<HTMLElement>(
      '.preview[data-theme="orbit"]',
    )!;
    expect(preview.style.getPropertyValue("--select-ring")).toBe("#ff5c7c");
    // Selling from the subset: no full pack was fetched to draw the row.
    expect(ipc.themePack).not.toHaveBeenCalled();
  });

  it("names and prices come from the catalogue only", async () => {
    const h = render(personalize());
    await settled();
    const row = h
      .querySelector<HTMLElement>('.preview[data-theme="ribbon"]')!
      .closest("li")!;
    expect(row.querySelector(".name")!.textContent).toBe("Ribbon");
    expect(row.querySelector(".price")!.textContent).toBe("$2.99");
  });

  it("Apply writes the theme id into the bound personalize slice", async () => {
    lic.owned = ["nebula"];
    ipc.themePack.mockResolvedValueOnce(appPayload("nebula", "#7c5cff"));
    const value = personalize();
    const h = render(value);
    await settled();
    h.querySelector<HTMLButtonElement>(".btn.apply")!.click();
    await settled();
    expect(value.theme).toBe("nebula");
  });

  it("applying a graph theme writes graphTheme, not theme", async () => {
    lic.owned = ["ribbon"];
    ipc.themePack.mockResolvedValueOnce({
      id: "ribbon",
      kind: "graph",
      name: "Ribbon",
      checksum: "sha256:ribbon",
      pack: { id: "ribbon", name: "Ribbon", lanes: ["#5cffb0"] },
    });
    const value = personalize();
    const h = render(value);
    await settled();
    h.querySelector<HTMLButtonElement>(".btn.apply")!.click();
    await settled();
    expect(value.graphTheme).toBe("ribbon");
    expect(value.theme).toBe("default");
    expect(resolveGraphThemePack("ribbon").lanes).toEqual(["#5cffb0"]);
  });

  // ── Remote delivery (asset-delivery.md) ─────────────────────────────────

  it("lists the themes the server advertises", async () => {
    const h = render(personalize());
    await settled();

    expect(ipc.themeCatalog).toHaveBeenCalled();
    expect(h.querySelectorAll("li.item").length).toBe(LISTED);
    // Sold from the preview subset — no pack was fetched to render the row.
    expect(
      h
        .querySelector<HTMLElement>('.preview[data-theme="nebula"]')!
        .style.getPropertyValue("--select-ring"),
    ).toBe("#7c5cff");
    expect(ipc.themePack).not.toHaveBeenCalled();
  });

  // A pack already registered (cached by Rust, resolved earlier) is applied
  // without another round trip.
  it("applying an already-registered pack does not hit the network again", async () => {
    lic.owned = ["nebula"];
    registerRemoteThemePack({
      id: "nebula",
      name: "Nebula",
      vars: { "select-ring": "#7c5cff" },
    });
    const value = personalize();
    const h = render(value);
    await settled();

    h.querySelector<HTMLButtonElement>(".btn.apply")!.click();
    await settled();

    expect(value.theme).toBe("nebula");
    expect(ipc.themePack).not.toHaveBeenCalled();
  });

  it("applying an owned remote theme downloads the pack first, then applies", async () => {
    lic.owned = ["nebula"];
    ipc.themePack.mockResolvedValueOnce({
      id: "nebula",
      kind: "app",
      name: "Nebula",
      checksum: "sha256:nebula",
      pack: {
        id: "nebula",
        name: "Nebula",
        vars: { "select-ring": "#7c5cff" },
      },
    });
    const value = personalize();
    const h = render(value);
    await settled();

    h.querySelector<HTMLButtonElement>(".btn.apply")!.click();
    await settled();

    expect(ipc.themePack).toHaveBeenCalledWith("nebula");
    expect(value.theme).toBe("nebula");
    // Registered with the engine, so the theme actually resolves now.
    expect(resolveThemePack("nebula").vars["select-ring"]).toBe("#7c5cff");
  });

  // Owned, not cached, no network: the failure has to be recoverable and must
  // NOT leave the user on a half-applied theme.
  it("offline: says so and keeps the current theme when the pack can't be fetched", async () => {
    lic.owned = ["nebula"];
    ipc.themePack.mockRejectedValueOnce({
      code: "THEME_UNAVAILABLE",
      message: "network down",
    });
    const value = personalize("dark");
    const h = render(value);
    await settled();

    h.querySelector<HTMLButtonElement>(".btn.apply")!.click();
    await settled();

    expect(value.theme).toBe("dark"); // unchanged
    const notice = h.querySelector('[data-theme-notice="nebula"]');
    expect(notice?.textContent).toContain("connection");
    // Recoverable: the button is live again for a retry.
    expect(h.querySelector<HTMLButtonElement>(".btn.apply")!.disabled).toBe(
      false,
    );
  });

  // Each backend code is a different thing to tell the user, so they must not
  // collapse into one generic failure.
  it.each([
    ["NOT_SIGNED_IN", "Sign in"],
    ["THEME_NOT_OWNED", "purchases"],
    ["THEME_NOT_FOUND", "no longer available"],
    ["THEME_REJECTED", "safety check"],
  ])("reports %s with its own message", async (code, expected) => {
    lic.owned = ["nebula"];
    ipc.themePack.mockRejectedValueOnce({ code, message: code });
    const value = personalize("dark");
    const h = render(value);
    await settled();

    h.querySelector<HTMLButtonElement>(".btn.apply")!.click();
    await settled();

    expect(
      h.querySelector('[data-theme-notice="nebula"]')?.textContent,
    ).toContain(expected);
    expect(value.theme).toBe("dark");
  });

  it("an empty catalogue (offline, nothing cached) lists nothing and does not break", async () => {
    // Rust degrades a network failure to an empty list; the free built-ins are
    // not for sale, so the store is simply empty rather than broken.
    ipc.themeCatalog.mockResolvedValueOnce({ version: "", themes: [] });
    const h = render(personalize());
    await settled();

    expect(h.querySelectorAll("li.item").length).toBe(0);
    expect(h.querySelector(".btn.refresh")).not.toBeNull();
  });

  it("a catalogue row that collides with a free built-in id is not listed", async () => {
    ipc.themeCatalog.mockResolvedValueOnce({
      version: "v",
      themes: [
        {
          id: "dark",
          kind: "app",
          name: "Impostor",
          priceUsd: 9,
          preview: { swatches: ["#000", "#111", "#222"] },
          checksum: "sha256:x",
        },
      ],
    });
    const h = render(personalize());
    await settled();
    expect(h.querySelectorAll("li.item").length).toBe(0);
  });

  // Buying goes through the protected, license-authenticated checkout — never
  // a static link — so a purchase is always tied to a real account and to the
  // theme that was actually clicked.
  it("Buy creates a server-side checkout for that theme and opens it", async () => {
    auth.status = "signed-in";
    const target = { id: "orbit" };
    ipc.createCheckout.mockResolvedValueOnce("https://checkout.polar.sh/orbit");
    const h = render(personalize());
    await settled();
    const buttons = h.querySelectorAll<HTMLButtonElement>(".btn.buy");

    buttons[1].click();
    await settled();

    expect(ipc.createCheckout).toHaveBeenCalledWith("theme", target.id);
    expect(ipc.openExternalUrl).toHaveBeenCalledWith(
      "https://checkout.polar.sh/orbit",
    );
    expect(h.querySelector(".notice")).toBeNull();
  });

  // The lazy-sign-in contract: one click, even with no
  // account yet.
  it("signed out: Buy signs in and then opens the checkout by itself", async () => {
    const target = { id: "nebula" };
    ipc.createCheckout
      .mockRejectedValueOnce(NOT_SIGNED_IN)
      .mockResolvedValueOnce("https://checkout.polar.sh/nebula");
    const h = render(personalize());
    await settled();
    const buy = h.querySelectorAll<HTMLButtonElement>(".btn.buy")[0];

    buy.click();
    await settled();
    // Waiting on the browser — the button says so and can't be double-clicked.
    expect(buy.disabled).toBe(true);
    expect(buy.textContent).toContain("sign-in");
    expect(ipc.openExternalUrl).not.toHaveBeenCalled();

    auth.settle("signed-in");
    await settled();

    expect(ipc.createCheckout).toHaveBeenCalledTimes(2);
    // The resumed purchase is for the theme that was clicked, not another one.
    expect(ipc.createCheckout).toHaveBeenLastCalledWith("theme", target.id);
    expect(ipc.openExternalUrl).toHaveBeenCalledWith(
      "https://checkout.polar.sh/nebula",
    );
    expect(buy.disabled).toBe(false);
  });

  it("says so and recovers when the user abandons sign-in", async () => {
    const target = { id: "nebula" };
    ipc.createCheckout.mockRejectedValueOnce(NOT_SIGNED_IN);
    const h = render(personalize());
    await settled();
    const buy = h.querySelectorAll<HTMLButtonElement>(".btn.buy")[0];

    buy.click();
    await settled();
    auth.settle("cancelled");
    await settled();

    // The message names the theme it belongs to, and nothing was bought.
    const notice = h.querySelector(`[data-theme-notice="${target.id}"]`);
    expect(notice?.textContent).toContain("cancelled");
    expect(ipc.openExternalUrl).not.toHaveBeenCalled();
    expect(buy.disabled).toBe(false);
  });

  it("says so when the checkout itself can't be created", async () => {
    auth.status = "signed-in";
    ipc.createCheckout.mockRejectedValueOnce({
      code: "INTERNAL_ERROR",
      message: "polar not provisioned",
    });
    const h = render(personalize());
    await settled();

    h.querySelectorAll<HTMLButtonElement>(".btn.buy")[0].click();
    await settled();

    expect(h.querySelector(".notice")?.textContent).toContain(
      "isn't available",
    );
  });

  it("Refresh re-verifies the entitlement and re-pulls the catalog past its TTL", async () => {
    const h = render(personalize());
    await settled();
    ipc.themeCatalog.mockClear();

    h.querySelector<HTMLButtonElement>(".btn.refresh")!.click();
    await settled();

    expect(lic.refresh).toHaveBeenCalledOnce();
    // `true` = bypass the 24 h cache, which is the point of the button.
    expect(ipc.themeCatalog).toHaveBeenCalledWith(true);
  });

  // ── Updates (remote-catalogue.md → Desktop) ───────────────────────────────

  /** A catalogue where `orbit` and `ribbon` carry `updateAvailable: true`. */
  function catalogWithUpdates(ids: string[]) {
    return async () => {
      const base = ipc.baseCatalog;
      return {
        ...base,
        themes: base.themes.map((t) => ({
          ...t,
          updateAvailable: ids.includes(t.id as string),
        })),
      };
    };
  }

  it("shows Update only on an owned theme that has an update available", async () => {
    ipc.themeCatalog.mockImplementation(
      catalogWithUpdates(["nebula", "orbit"]),
    );
    lic.owned = ["nebula"]; // orbit has an update but is NOT owned
    const h = render(personalize());
    await settled();

    const updates = h.querySelectorAll<HTMLButtonElement>("[data-update]");
    expect([...updates].map((b) => b.dataset.update)).toEqual(["nebula"]);
    expect(updates[0].textContent).toContain("Update");
    expect(h.querySelector('[data-update-badge="nebula"]')).not.toBeNull();
    // Owned but no update (ribbon owned too): no button, no badge.
    expect(h.querySelector('[data-update="ribbon"]')).toBeNull();
    // Nothing is downloaded until the user asks.
    expect(ipc.themePackUpdate).not.toHaveBeenCalled();
  });

  it("no Update when the catalogue says the cached pack is current", async () => {
    lic.owned = ["nebula", "orbit", "ribbon"];
    const h = render(personalize());
    await settled();
    expect(h.querySelector("[data-update]")).toBeNull();
  });

  it("Update calls the IPC, is busy meanwhile, then re-applies the applied theme live", async () => {
    ipc.themeCatalog.mockImplementation(catalogWithUpdates(["nebula"]));
    lic.owned = ["nebula"];
    registerRemoteThemePack({
      id: "nebula",
      name: "Nebula",
      vars: { "select-ring": "#111111", "old-only": "#222222" },
    });
    const value = personalize("nebula");
    const h = render(value);
    await settled();
    // Applied with the old pack: both vars on :root.
    const { applyTheme } = await import("../lib/theme");
    applyTheme(value);
    expect(document.documentElement.style.getPropertyValue("--old-only")).toBe(
      "#222222",
    );

    let finish!: (p: ThemePackPayloadDto) => void;
    ipc.themePackUpdate.mockReturnValueOnce(
      new Promise<ThemePackPayloadDto>((r) => (finish = r)),
    );
    const btn = h.querySelector<HTMLButtonElement>('[data-update="nebula"]')!;
    btn.click();
    flushSync();
    expect(ipc.themePackUpdate).toHaveBeenCalledWith("nebula");
    expect(btn.disabled).toBe(true);
    expect(btn.textContent).toContain("Updating");

    finish(appPayload("nebula", "#abcdef", "sha256:new"));
    await settled();

    // New pack registered; the applied theme was re-applied (and the var the new
    // pack dropped is gone from :root, not stuck).
    expect(resolveThemePack("nebula").vars["select-ring"]).toBe("#abcdef");
    expect(
      document.documentElement.style.getPropertyValue("--select-ring"),
    ).toBe("#abcdef");
    expect(document.documentElement.style.getPropertyValue("--old-only")).toBe(
      "",
    );
    // The action disappears without a catalogue refetch.
    expect(h.querySelector('[data-update="nebula"]')).toBeNull();
    expect(h.querySelector('[data-update-badge="nebula"]')).toBeNull();
    expect(value.theme).toBe("nebula");
    document.documentElement.removeAttribute("style");
  });

  it("a failed update keeps the current pack and says why inline", async () => {
    ipc.themeCatalog.mockImplementation(catalogWithUpdates(["nebula"]));
    lic.owned = ["nebula"];
    registerRemoteThemePack({
      id: "nebula",
      name: "Nebula",
      vars: { "select-ring": "#111111" },
    });
    ipc.themePackUpdate.mockRejectedValueOnce({
      code: "THEME_UNAVAILABLE",
      message: "offline",
    });
    const value = personalize("nebula");
    const h = render(value);
    await settled();

    h.querySelector<HTMLButtonElement>('[data-update="nebula"]')!.click();
    await settled();

    expect(resolveThemePack("nebula").vars["select-ring"]).toBe("#111111");
    expect(value.theme).toBe("nebula");
    expect(
      h.querySelector('[data-theme-notice="nebula"]')?.textContent,
    ).toContain("connection");
    // Still offered, and retryable.
    const btn = h.querySelector<HTMLButtonElement>('[data-update="nebula"]')!;
    expect(btn.disabled).toBe(false);
  });

  it.each([
    ["THEME_REJECTED", "safety check"],
    ["NOT_SIGNED_IN", "Sign in"],
    ["THEME_NOT_OWNED", "purchases"],
  ])(
    "update failure %s is reported with its own message",
    async (code, text) => {
      ipc.themeCatalog.mockImplementation(catalogWithUpdates(["nebula"]));
      lic.owned = ["nebula"];
      ipc.themePackUpdate.mockRejectedValueOnce({ code, message: code });
      const h = render(personalize());
      await settled();
      h.querySelector<HTMLButtonElement>('[data-update="nebula"]')!.click();
      await settled();
      expect(
        h.querySelector('[data-theme-notice="nebula"]')?.textContent,
      ).toContain(text);
    },
  );
});
