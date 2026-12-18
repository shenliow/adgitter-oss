import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { mount, unmount, flushSync } from "svelte";
import type { PersonalizeSettings } from "../../lib/settings";
import type { TutorialAction } from "../../lib/tutorial/types";
import type { StorePurchase } from "../../lib/themes/storeOwnership.svelte";
import { en, catalogs } from "../../lib/i18n/messages";
import { setLocale, t } from "../../lib/i18n/index.svelte";

// Controllable mock theme store (ownership drives Apply vs Buy).
const owned = new Set<string>();
// `MOCK_STORE` as the panel sees it — a getter below, so one test can flip to
// the real backend's "this deployment cannot sell it" rule.
let mockStore = true;
const buyStoreTheme = vi.fn<(id: string) => Promise<StorePurchase>>(
  async (id: string) => {
    owned.add(id);
    return { status: "granted" };
  },
);
const refreshOwnership = vi.fn(async () => {});
vi.mock("../../lib/themes/storeOwnership.svelte", () => ({
  ownsStoreTheme: (id: string) => id === "default" || owned.has(id),
  canPurchase: () => true,
  buyStoreTheme: (id: string) => buyStoreTheme(id),
  refreshOwnership: () => refreshOwnership(),
  get MOCK_STORE() {
    return mockStore;
  },
}));

// The remote delivery seam. Paid themes are never bundled: a sold theme is a
// catalogue row, and its pack only exists once `theme_pack` has returned it.
// Default: an unreachable server (empty catalogue) — the tests about store
// themes say what the server returns. Ids are synthetic on purpose.
const { themeCatalog, themePack, themePackUpdate } = vi.hoisted(() => ({
  themeCatalog: vi.fn(),
  themePack: vi.fn(),
  themePackUpdate: vi.fn(),
}));
vi.mock("../../lib/ipc", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../lib/ipc")>()),
  themeCatalog: (force: boolean) => themeCatalog(force),
  themePack: (id: string) => themePack(id),
  themePackUpdate: (id: string) => themePackUpdate(id),
}));

import PersonalizePanel from "./PersonalizePanel.svelte";
import {
  registerRemoteGraphThemePack,
  type GraphThemePack,
  resolveGraphThemePack,
  graphThemePackAvailable,
} from "../../lib/graphTheme";
import { __resetRemoteCatalog } from "../../lib/themes/remote.svelte";
import {
  FX_NEON,
  FX_DRAFT,
  registerFixturePacks,
  resetFixturePacks,
} from "../../test/fixturePacks";
import type { CatalogThemeDto, ThemePackPayloadDto } from "../../lib/ipc";

const EMPTY_CATALOG = { version: "", themes: [] as CatalogThemeDto[] };

// Two downloaded store packs stand in for "themes this install already has":
// `Neon` (fx-neon) and `Draft` (fx-draft). See `src/test/fixturePacks.ts`.
beforeEach(() => {
  themeCatalog.mockReset().mockResolvedValue(EMPTY_CATALOG);
  themePack.mockReset().mockRejectedValue({
    code: "NOT_SIGNED_IN",
    message: "not signed in",
  });
  themePackUpdate.mockReset().mockRejectedValue({
    code: "NOT_SIGNED_IN",
    message: "not signed in",
  });
  registerFixturePacks();
});

let host: HTMLDivElement;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let app: any;

afterEach(() => {
  if (app) unmount(app);
  host?.remove();
  app = undefined;
  owned.clear();
  mockStore = true;
  buyStoreTheme.mockClear();
  refreshOwnership.mockClear();
  setLocale("en");
  __resetRemoteCatalog();
  resetFixturePacks();
});

function value(over: Partial<PersonalizeSettings> = {}): PersonalizeSettings {
  return {
    theme: "default",
    color: "default",
    textSize: "medium",
    font: "system",
    graphTheme: "default",
    animations: true,
    ...over,
  };
}

function render(
  v: PersonalizeSettings,
  guard?: (a: TutorialAction) => boolean,
) {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(PersonalizePanel, { target: host, props: { value: v, guard } });
  flushSync();
  return host;
}

const rowFor = (h: HTMLElement, name: string) =>
  [...h.querySelectorAll<HTMLElement>(".gt-row")].find((r) =>
    r.textContent?.includes(name),
  )!;

describe("PersonalizePanel", () => {
  it("the animation-feedback checkbox reflects and edits the draft", () => {
    const v = value({ animations: true });
    const h = render(v);
    const box = [...h.querySelectorAll<HTMLLabelElement>("label.field")]
      .find((l) => l.textContent?.includes(t("personalize.animations")))!
      .querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    expect(box.checked).toBe(true);
    box.click();
    flushSync();
    expect(v.animations).toBe(false);
  });

  it("font + text-size selects reflect the draft", () => {
    const h = render(value({ font: "mono", textSize: "large" }));
    const selects = h.querySelectorAll("select");
    expect((selects[0] as HTMLSelectElement).value).toBe("mono"); // font
    expect((selects[1] as HTMLSelectElement).value).toBe("large"); // text size
  });

  it("shows In use for the applied theme, Apply for owned, Buy for purchasable", () => {
    owned.add("fx-neon");
    const h = render(value({ graphTheme: "default" }));
    // Default is applied → In use (a span, not a button).
    expect(
      rowFor(h, "Default").querySelector(".gt-action.inuse"),
    ).not.toBeNull();
    // Neon owned but not applied → Apply.
    expect(rowFor(h, "Neon").querySelector("button.apply")).not.toBeNull();
    // Draft not owned → Buy.
    expect(rowFor(h, "Draft").querySelector("button.buy")).not.toBeNull();
  });

  it("clicking a row stages it (the preview follows)", () => {
    const h = render(value({ graphTheme: "default" }));
    const bp = rowFor(h, "Draft");
    bp.click();
    flushSync();
    expect(bp.classList.contains("staged")).toBe(true);
  });

  it("Apply writes the graph theme into the draft", () => {
    owned.add("fx-neon");
    const v = value({ graphTheme: "default" });
    const h = render(v);
    (
      rowFor(h, "Neon").querySelector("button.apply") as HTMLButtonElement
    ).click();
    flushSync();
    expect(v.graphTheme).toBe("fx-neon");
  });

  // The three built-in descriptions were English literals on the pack objects,
  // so this row stayed English in every language. They now resolve via the
  // catalog; a remote pack, whose text cannot be localized, is unaffected.
  it("renders each built-in description in the active locale", () => {
    const h = render(value({ graphTheme: "default" }));
    expect(rowFor(h, "Default").querySelector(".gt-desc")?.textContent).toBe(
      en["graphTheme.default.description"],
    );

    setLocale("zh-Hant");
    flushSync();
    const desc = rowFor(h, "Default").querySelector(".gt-desc")?.textContent;
    expect(desc).toBe(catalogs["zh-Hant"]["graphTheme.default.description"]);
    expect(desc).not.toBe(en["graphTheme.default.description"]);
    // Not an unresolved key, either.
    expect(desc).not.toMatch(/^graphTheme\./);
  });

  // A store theme's translations travel with its manifest (`descriptions` in
  // the catalogue row); the desktop holds none. Resolver order: locale -> en ->
  // the pack's raw `description` -> nothing.
  describe("remote pack descriptions", () => {
    const row = (
      id: string,
      name: string,
      descriptions?: Record<string, string>,
    ): CatalogThemeDto => ({
      id,
      kind: "graph",
      name,
      priceUsd: 1,
      preview: { swatches: ["#101820", "#f2aa4c", "#4cf2aa"] },
      checksum: "sha256:x",
      purchasable: true,
      descriptions,
    });
    const settledAfter = async () => {
      await new Promise((r) => setTimeout(r, 0));
      flushSync();
    };
    const descOf = (h: HTMLElement, name: string) =>
      rowFor(h, name).querySelector(".gt-desc")?.textContent;

    it("shows the catalogue text for the current locale, and follows a locale change", async () => {
      themeCatalog.mockResolvedValue({
        version: "v1",
        themes: [
          row("fx-store", "Storey", {
            en: "English text",
            "zh-Hant": "繁體中文說明",
            de: "Deutscher Text",
          }),
        ],
      });
      registerRemoteGraphThemePack({
        id: "fx-store",
        name: "Storey",
        description: "raw pack text",
      } as GraphThemePack);
      const h = render(value());
      await settledAfter();
      expect(descOf(h, "Storey")).toBe("English text");

      setLocale("zh-Hant");
      flushSync();
      expect(descOf(h, "Storey")).toBe("繁體中文說明");
    });

    it("falls back to `en` when the locale has no entry, then to the pack's raw description", async () => {
      themeCatalog.mockResolvedValue({
        version: "v1",
        themes: [
          row("fx-a", "Alpha", { en: "Only English" }),
          row("fx-b", "Bravo", { de: "Nur Deutsch" }),
          row("fx-c", "Charlie"),
        ],
      });
      for (const id of ["fx-a", "fx-b", "fx-c"])
        registerRemoteGraphThemePack({
          id,
          name: id,
          description: `raw ${id}`,
        } as GraphThemePack);
      setLocale("ko");
      const h = render(value());
      await settledAfter();
      expect(descOf(h, "Alpha")).toBe("Only English"); // ko missing -> en
      expect(descOf(h, "Bravo")).toBe("raw fx-b"); // no ko, no en -> raw
      expect(descOf(h, "Charlie")).toBe("raw fx-c"); // no map at all -> raw
    });

    it("shows nothing at all when there is no text anywhere", async () => {
      themeCatalog.mockResolvedValue({
        version: "v1",
        themes: [row("fx-mute", "Mute")],
      });
      const h = render(value());
      await settledAfter();
      expect(rowFor(h, "Mute").querySelector(".gt-desc")).toBeNull();
    });

    it("a built-in still uses its catalogue key", () => {
      const h = render(value());
      expect(descOf(h, "Default")).toBe(en["graphTheme.default.description"]);
    });

    it("renders a hostile description as literal text, never as markup", async () => {
      const evil = '<img src=x onerror="window.__pwned=1"><b>bold</b>';
      themeCatalog.mockResolvedValue({
        version: "v1",
        themes: [row("fx-evil", "Evil", { en: evil })],
      });
      const h = render(value());
      await settledAfter();
      const el = rowFor(h, "Evil").querySelector(".gt-desc")!;
      expect(el.textContent).toBe(evil);
      expect(el.querySelector("img, b")).toBeNull();
      expect(el.children.length).toBe(0);
    });

    it("an unlisted pack in hand shows its raw description verbatim", () => {
      registerRemoteGraphThemePack({
        id: "fx-graph",
        name: "Remote Fx",
        description: "Raw <b>text</b> as-is",
      } as GraphThemePack);
      const h = render(value());
      expect(descOf(h, "Remote Fx")).toBe("Raw <b>text</b> as-is");
    });

    it("an id like a prototype key is only a lookup key", async () => {
      themeCatalog.mockResolvedValue({
        version: "v1",
        themes: [row("constructor", "Remote Ctor", { en: "from en" })],
      });
      registerRemoteGraphThemePack({
        id: "constructor",
        name: "Remote Ctor",
        description: "plain",
      } as GraphThemePack);
      const h = render(value());
      await settledAfter();
      expect(descOf(h, "Remote Ctor")).toBe("from en");
    });
  });

  it("Buy calls the store (mock grants → the row can then Apply)", async () => {
    const h = render(value({ graphTheme: "default" }));
    (
      rowFor(h, "Draft").querySelector("button.buy") as HTMLButtonElement
    ).click();
    await Promise.resolve();
    expect(buyStoreTheme).toHaveBeenCalledWith("fx-draft");
  });
});

/**
 * Regression cover for the crash: a signed-out Buy used to reject out of the
 * click handler as an unhandled rejection, which the global handler turned into
 * the "unexpected error" crash window. Every ending must instead be a sentence
 * on the row.
 */
describe("PersonalizePanel — Buy outcomes never crash", () => {
  const notice = (h: HTMLElement, id: string) =>
    h.querySelector(`[data-gt-notice="${id}"]`);

  /** Click Buy and collect anything that escaped as an unhandled rejection. */
  async function clickBuy(h: HTMLElement, name: string): Promise<unknown[]> {
    const escaped: unknown[] = [];
    const onEscape = (r: unknown) => escaped.push(r);
    process.on("unhandledRejection", onEscape);
    (rowFor(h, name).querySelector("button.buy") as HTMLButtonElement).click();
    // A macrotask turn is long enough for Node to declare a rejection unhandled.
    await new Promise((r) => setTimeout(r, 0));
    flushSync();
    process.off("unhandledRejection", onEscape);
    return escaped;
  }

  it("a mock grant says nothing (mock behaviour unchanged)", async () => {
    const h = render(value({ graphTheme: "default" }));
    expect(await clickBuy(h, "Draft")).toEqual([]);
    expect(notice(h, "fx-draft")).toBeNull();
  });

  it("shows a readable message when sign-in isn't available", async () => {
    buyStoreTheme.mockResolvedValueOnce({ status: "signin-unavailable" });
    const h = render(value({ graphTheme: "default" }));

    expect(await clickBuy(h, "Draft")).toEqual([]);

    const n = notice(h, "fx-draft");
    expect(n?.textContent).toBe(en["checkout.signInUnavailable"]);
    // Not a raw code, and certainly not a stringified object.
    expect(n?.textContent).not.toContain("NOT_SIGNED_IN");
    expect(n?.textContent).not.toContain("[object Object]");
  });

  const outcomes: [string, StorePurchase, string][] = [
    [
      "cancelled",
      { status: "cancelled", reason: "cancelled" },
      "signInCancelled",
    ],
    ["timed out", { status: "cancelled", reason: "timeout" }, "signInTimedOut"],
    ["sign-in failed", { status: "signin-failed" }, "signInFailed"],
    [
      "checkout failed",
      { status: "failed", error: new Error("x") },
      "unavailable",
    ],
  ];
  it.each(outcomes)("explains a %s checkout", async (_label, result, key) => {
    buyStoreTheme.mockResolvedValueOnce(result);
    const h = render(value({ graphTheme: "default" }));

    expect(await clickBuy(h, "Draft")).toEqual([]);

    expect(notice(h, "fx-draft")?.textContent).toBe(
      en[`checkout.${key}` as keyof typeof en],
    );
  });

  it("an opened checkout says nothing", async () => {
    buyStoreTheme.mockResolvedValueOnce({
      status: "opened",
      url: "https://checkout.polar.sh/co_1",
    });
    const h = render(value({ graphTheme: "default" }));

    expect(await clickBuy(h, "Draft")).toEqual([]);
    expect(notice(h, "fx-draft")).toBeNull();
  });

  it("swallows a rejecting store and still explains itself", async () => {
    buyStoreTheme.mockRejectedValueOnce({
      code: "NOT_SIGNED_IN",
      message: "not signed in",
    });
    const h = render(value({ graphTheme: "default" }));

    expect(await clickBuy(h, "Draft")).toEqual([]);
    expect(notice(h, "fx-draft")?.textContent).toBe(en["checkout.unavailable"]);
  });
});

describe("PersonalizePanel — guided-tutorial hooks", () => {
  it("marks every Apply button as a tutorial target carrying its theme id", () => {
    owned.add("fx-neon");
    const h = render(value({ graphTheme: "default" }));
    const btn = rowFor(h, "Neon").querySelector<HTMLButtonElement>(
      "button.apply",
    )!;
    expect(btn.getAttribute("data-tutorial")).toBe("theme-apply");
    expect(btn.getAttribute("data-tutorial-theme")).toBe("fx-neon");
  });

  it("asks the guard {applyTheme, id} and applies when it allows", () => {
    owned.add("fx-neon");
    const guard = vi.fn(() => true);
    const v = value({ graphTheme: "default" });
    const h = render(v, guard);
    rowFor(h, "Neon").querySelector<HTMLButtonElement>("button.apply")!.click();
    flushSync();
    expect(guard).toHaveBeenCalledWith({ kind: "applyTheme", id: "fx-neon" });
    expect(v.graphTheme).toBe("fx-neon");
  });

  it("a refused apply changes nothing", () => {
    owned.add("fx-neon");
    const guard = vi.fn(() => false);
    const v = value({ graphTheme: "default" });
    const h = render(v, guard);
    rowFor(h, "Neon").querySelector<HTMLButtonElement>("button.apply")!.click();
    flushSync();
    expect(guard).toHaveBeenCalledOnce();
    expect(v.graphTheme).toBe("default");
    // Still offers Apply (not "In use").
    expect(rowFor(h, "Neon").querySelector("button.apply")).not.toBeNull();
  });

  it("a refused Buy never reaches the store; staging a row is never gated", async () => {
    const guard = vi.fn((a: TutorialAction) => a.kind !== "other");
    const h = render(value({ graphTheme: "default" }), guard);
    rowFor(h, "Draft").querySelector<HTMLButtonElement>("button.buy")!.click();
    await Promise.resolve();
    expect(guard).toHaveBeenCalledWith({ kind: "other", name: "theme-buy" });
    expect(buyStoreTheme).not.toHaveBeenCalled();

    guard.mockClear();
    const bp = rowFor(h, "Draft");
    bp.click();
    flushSync();
    expect(bp.classList.contains("staged")).toBe(true);
    expect(guard).not.toHaveBeenCalled();
  });
});

/**
 * Sold themes are catalogue rows (remote-catalogue.md → Desktop). Nothing paid
 * is bundled, so: a row can exist with no pack; the first Apply downloads it;
 * and an owned theme whose cached pack is older than the catalogue's can be
 * updated by hand.
 */
describe("PersonalizePanel — store themes come from the catalogue", () => {
  /** A graph theme the server sells and this install has no pack for. */
  function listed(over: Partial<CatalogThemeDto> = {}): CatalogThemeDto {
    return {
      id: "fx-remote",
      kind: "graph",
      name: "Remote",
      priceUsd: 4.5,
      preview: {
        swatches: ["#101820", "#f2aa4c", "#4cf2aa"],
        nodeUrl:
          "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'/>",
      },
      checksum: "sha256:remote-1",
      purchasable: true,
      ...over,
    };
  }
  function serve(...themes: CatalogThemeDto[]) {
    themeCatalog.mockResolvedValue({ version: "v1", themes });
  }
  function payload(
    id: string,
    lanes: string[],
    checksum = "sha256:remote-1",
  ): ThemePackPayloadDto {
    return {
      id,
      kind: "graph",
      name: "Remote",
      checksum,
      pack: { id, name: "Remote", lanes, background: "#101820" },
    };
  }
  /** Let the catalogue load (and any other queued work) land, then re-render. */
  async function settled() {
    await new Promise((r) => setTimeout(r, 0));
    flushSync();
  }
  const notice = (h: HTMLElement, id: string) =>
    h.querySelector(`[data-gt-notice="${id}"]`);
  const updateBtn = (h: HTMLElement, id: string) =>
    h.querySelector<HTMLButtonElement>(`[data-gt-update="${id}"]`);

  it("lists a sold theme from the catalogue alone: its name, its price, Buy", async () => {
    serve(listed());
    const h = render(value());
    await settled();

    const row = rowFor(h, "Remote");
    expect(row.querySelector(".gt-name")?.textContent).toBe("Remote");
    expect(row.querySelector(".gt-price")?.textContent).toBe("$4.50");
    // Sold from the preview subset: the one asset the catalogue exposes.
    expect(row.querySelector("img.gt-thumb-node")?.getAttribute("src")).toBe(
      listed().preview.nodeUrl,
    );
    // No pack was fetched to draw the row.
    expect(themePack).not.toHaveBeenCalled();
    expect(graphThemePackAvailable("fx-remote")).toBe(false);

    row.querySelector<HTMLButtonElement>("button.buy")!.click();
    await settled();
    expect(buyStoreTheme).toHaveBeenCalledWith("fx-remote");
  });

  it("Refresh purchases says to sign in again when the licence cannot be renewed", async () => {
    mockStore = false;
    serve(listed());
    refreshOwnership.mockRejectedValueOnce({
      code: "NOT_SIGNED_IN",
      message: "not signed in",
    });
    const h = render(value());
    await settled();

    rowFor(h, "Remote")
      .querySelector<HTMLButtonElement>("button.refresh")!
      .click();
    await settled();

    expect(refreshOwnership).toHaveBeenCalledTimes(1);
    expect(notice(h, "fx-remote")?.textContent).toBe(
      en["checkout.signInFailed"],
    );
  });

  it("Refresh purchases stays quiet when the refresh succeeds", async () => {
    mockStore = false;
    serve(listed());
    const h = render(value());
    await settled();

    rowFor(h, "Remote")
      .querySelector<HTMLButtonElement>("button.refresh")!
      .click();
    await settled();

    expect(notice(h, "fx-remote")).toBeNull();
  });

  it("the free built-ins are listed with no catalogue at all, and never fetched", async () => {
    resetFixturePacks();
    const h = render(value());
    await settled();
    expect(
      [...h.querySelectorAll(".gt-name")].map((n) => n.textContent),
    ).toEqual(["Default", "Midnight"]);
    expect(themePack).not.toHaveBeenCalled();
  });

  it("a catalogue row never shadows a built-in id", async () => {
    resetFixturePacks();
    serve(listed({ id: "midnight", name: "Impostor" }));
    const h = render(value());
    await settled();
    expect(h.textContent).not.toContain("Impostor");
    expect(h.querySelectorAll(".gt-row").length).toBe(2);
  });

  it("the first Apply of an owned theme downloads the pack, then applies it", async () => {
    serve(listed());
    owned.add("fx-remote");
    let finish!: (p: ThemePackPayloadDto) => void;
    themePack.mockReturnValueOnce(
      new Promise<ThemePackPayloadDto>((r) => (finish = r)),
    );
    const v = value();
    const h = render(v);
    await settled();

    const apply = rowFor(h, "Remote").querySelector<HTMLButtonElement>(
      "button.apply",
    )!;
    apply.click();
    flushSync();
    // In flight: busy, and nothing is selected until the pack is in hand.
    expect(themePack).toHaveBeenCalledWith("fx-remote");
    expect(apply.disabled).toBe(true);
    expect(apply.textContent).toContain(en["themeStore.downloading"]);
    expect(v.graphTheme).toBe("default");

    finish(payload("fx-remote", ["#f2aa4c"]));
    await settled();

    expect(v.graphTheme).toBe("fx-remote");
    expect(resolveGraphThemePack("fx-remote").lanes).toEqual(["#f2aa4c"]);
  });

  it.each([
    ["THEME_UNAVAILABLE", "themeStore.error.offline"],
    ["NOT_SIGNED_IN", "themeStore.error.signIn"],
    ["THEME_NOT_OWNED", "themeStore.error.notOwned"],
    ["THEME_REJECTED", "themeStore.error.rejected"],
  ] as const)(
    "a download that fails with %s keeps the current theme and says why",
    async (code, key) => {
      serve(listed());
      owned.add("fx-remote");
      themePack.mockRejectedValueOnce({ code, message: code });
      const v = value({ graphTheme: "midnight" });
      const h = render(v);
      await settled();

      rowFor(h, "Remote")
        .querySelector<HTMLButtonElement>("button.apply")!
        .click();
      await settled();

      expect(v.graphTheme).toBe("midnight");
      expect(graphThemePackAvailable("fx-remote")).toBe(false);
      expect(notice(h, "fx-remote")?.textContent).toBe(en[key]);
      // Recoverable: Apply is live again for a retry.
      expect(
        rowFor(h, "Remote").querySelector<HTMLButtonElement>("button.apply")!
          .disabled,
      ).toBe(false);
    },
  );

  it("the tutorial guard is asked before any download", async () => {
    serve(listed());
    owned.add("fx-remote");
    const guard = vi.fn(() => false);
    const v = value();
    const h = render(v, guard);
    await settled();
    rowFor(h, "Remote")
      .querySelector<HTMLButtonElement>("button.apply")!
      .click();
    await settled();
    expect(guard).toHaveBeenCalledWith({ kind: "applyTheme", id: "fx-remote" });
    expect(themePack).not.toHaveBeenCalled();
    expect(v.graphTheme).toBe("default");
  });

  it("real store: a theme this deployment cannot sell has a disabled Buy that says so", async () => {
    mockStore = false;
    serve(listed({ purchasable: false }));
    const h = render(value());
    await settled();
    const btn = h.querySelector<HTMLButtonElement>(
      '[data-gt-unavailable="fx-remote"]',
    )!;
    expect(btn.disabled).toBe(true);
    expect(btn.textContent?.trim()).toBe(en["themeStore.notForSale"]);
    btn.click();
    expect(buyStoreTheme).not.toHaveBeenCalled();
  });

  // ── Updates ───────────────────────────────────────────────────────────────

  it("shows Update only on an owned theme with an update available", async () => {
    serve(
      listed({ id: "fx-neon", name: "Neon", updateAvailable: true }),
      listed({ id: "fx-draft", name: "Draft", updateAvailable: true }),
      listed({ id: "fx-tiled", name: "Tiled", updateAvailable: false }),
    );
    owned.add("fx-neon"); // update + owned
    owned.add("fx-tiled"); // owned, but current
    // fx-draft has an update but is NOT owned.
    const h = render(value());
    await settled();

    expect(
      [...h.querySelectorAll<HTMLElement>("[data-gt-update]")].map(
        (b) => b.dataset.gtUpdate,
      ),
    ).toEqual(["fx-neon"]);
    expect(updateBtn(h, "fx-neon")!.textContent?.trim()).toBe(
      en["themeStore.update"],
    );
    expect(
      h.querySelector('[data-gt-update-badge="fx-neon"]')?.textContent,
    ).toBe(en["themeStore.updateAvailable"]);
    expect(h.querySelector('[data-gt-update-badge="fx-draft"]')).toBeNull();
    expect(h.querySelector('[data-gt-update-badge="fx-tiled"]')).toBeNull();
    // Manual only: nothing is downloaded until the user asks.
    expect(themePackUpdate).not.toHaveBeenCalled();
  });

  it("Update calls the IPC, is busy meanwhile, swaps the registered pack and disappears", async () => {
    serve(listed({ id: "fx-neon", name: "Neon", updateAvailable: true }));
    owned.add("fx-neon");
    let finish!: (p: ThemePackPayloadDto) => void;
    themePackUpdate.mockReturnValueOnce(
      new Promise<ThemePackPayloadDto>((r) => (finish = r)),
    );
    // The theme being updated is the applied one.
    const v = value({ graphTheme: "fx-neon" });
    const h = render(v);
    await settled();
    expect(resolveGraphThemePack("fx-neon").lanes).toEqual(FX_NEON.lanes);

    const btn = updateBtn(h, "fx-neon")!;
    btn.click();
    flushSync();
    expect(themePackUpdate).toHaveBeenCalledWith("fx-neon");
    expect(btn.disabled).toBe(true);
    expect(btn.textContent?.trim()).toBe(en["themeStore.updating"]);
    // Until Rust has verified the download, the old pack stays in use.
    expect(resolveGraphThemePack("fx-neon").lanes).toEqual(FX_NEON.lanes);

    finish({
      id: "fx-neon",
      kind: "graph",
      name: "Neon",
      checksum: "sha256:neon-2",
      pack: { id: "fx-neon", name: "Neon", lanes: ["#010203"] },
    });
    await settled();

    // The registered pack IS the new one (this is what the live graph reads —
    // see App.test.ts for the re-render), and the saved choice is untouched.
    expect(resolveGraphThemePack("fx-neon").lanes).toEqual(["#010203"]);
    expect(v.graphTheme).toBe("fx-neon");
    // The action is gone without a catalogue refetch.
    expect(updateBtn(h, "fx-neon")).toBeNull();
    expect(h.querySelector('[data-gt-update-badge="fx-neon"]')).toBeNull();
    expect(themeCatalog).toHaveBeenCalledTimes(1);
    expect(notice(h, "fx-neon")).toBeNull();
  });

  it.each([
    ["THEME_UNAVAILABLE", "themeStore.error.offline"],
    ["NOT_SIGNED_IN", "themeStore.error.signIn"],
    ["THEME_NOT_OWNED", "themeStore.error.notOwned"],
    ["THEME_REJECTED", "themeStore.error.rejected"],
  ] as const)(
    "an update that fails with %s keeps the current pack and says why",
    async (code, key) => {
      serve(listed({ id: "fx-draft", name: "Draft", updateAvailable: true }));
      owned.add("fx-draft");
      themePackUpdate.mockRejectedValueOnce({ code, message: code });
      const v = value({ graphTheme: "fx-draft" });
      const h = render(v);
      await settled();

      updateBtn(h, "fx-draft")!.click();
      await settled();

      // Same object: nothing was re-registered.
      expect(resolveGraphThemePack("fx-draft")).toBe(FX_DRAFT);
      expect(v.graphTheme).toBe("fx-draft");
      expect(notice(h, "fx-draft")?.textContent).toBe(en[key]);
      // Still offered, and retryable.
      expect(updateBtn(h, "fx-draft")!.disabled).toBe(false);
    },
  );
});
