import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mount, unmount, flushSync, type ComponentProps } from "svelte";

const license = vi.hoisted(() => ({ ready: true }));
vi.mock("../lib/license.svelte", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/license.svelte")>()),
  entitlementReady: () => license.ready,
}));

import AdBanner from "./AdBanner.svelte";
import { setPlan } from "../lib/license.svelte";
import { setLocale } from "../lib/i18n/index.svelte";

let host: HTMLDivElement;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let app: any;

// An ad build: both Carbon codes baked in (lib/ads/config.ts).
beforeEach(() => {
  license.ready = true;
  setPlan("free");
  vi.stubEnv("VITE_CARBON_SERVE", "TEST");
  vi.stubEnv("VITE_CARBON_PLACEMENT", "adgitter");
});
afterEach(() => {
  if (app) unmount(app);
  host?.remove();
  app = undefined;
  setPlan("free");
  setLocale("en");
  document.documentElement.removeAttribute("style");
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function render(over: Partial<ComponentProps<typeof AdBanner>> = {}) {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(AdBanner, {
    target: host,
    props: { consent: "granted", ...over },
  });
  flushSync();
  return host;
}

/** Let the async load().then(render) microtask settle, then flush DOM. */
async function settle() {
  await new Promise((r) => setTimeout(r, 0));
  flushSync();
}

describe("AdBanner", () => {
  it("mounts a sandboxed ad iframe on free + granted consent", async () => {
    const h = render({ consent: "granted" });
    await settle();
    const iframe = h.querySelector("iframe.ad-frame") as HTMLIFrameElement;
    expect(iframe).not.toBeNull();
    expect(iframe.getAttribute("sandbox")).not.toContain("allow-same-origin");
  });

  // The consent is asked by AdGate now; undecided is just no ad.
  it("loads no ad while consent is unset", async () => {
    const h = render({ consent: "unset" });
    await settle();
    expect(h.querySelector(".ad")).not.toBeNull();
    expect(h.querySelector("iframe")).toBeNull();
  });

  it("renders a blank strip (no ad, no notice) when declined", async () => {
    const h = render({ consent: "declined" });
    await settle();
    expect(h.querySelector(".ad")).not.toBeNull();
    expect(h.querySelector(".consent")).toBeNull();
    expect(h.querySelector("iframe")).toBeNull();
  });

  it("needs both codes for a Carbon ad, not just one", async () => {
    vi.stubEnv("VITE_CARBON_PLACEMENT", "");
    const h = render({ consent: "granted" });
    await settle();
    expect(h.querySelector("iframe")).toBeNull();
    expect(h.querySelector(".house")).not.toBeNull();
  });

  it("never swaps a house ad in for a Carbon one", async () => {
    for (const consent of ["unset", "declined", "granted"] as const) {
      const h = render({ consent });
      await settle();
      expect(h.querySelector(".house")).toBeNull();
      unmount(app);
      host.remove();
      app = undefined;
    }
  });

  it("renders nothing on a paid plan", async () => {
    setPlan("advance");
    const h = render({ consent: "granted" });
    await settle();
    expect(h.querySelector(".ad")).toBeNull();
    expect(h.querySelector("iframe")).toBeNull();
  });

  it("hands the frame its message in the app's language", async () => {
    const h = render();
    await settle();
    const first = h.querySelector("iframe") as HTMLIFrameElement;
    expect(first.srcdoc).toContain("Switch to a paid plan to remove it.");
    expect(first.title).toBe("Advertisement");

    setLocale("zh-Hant");
    await settle();
    const next = h.querySelector("iframe") as HTMLIFrameElement;
    expect(next.srcdoc).toContain("改用付費方案即可移除");
    expect(next.title).toBe("廣告");
    expect(h.querySelectorAll("iframe")).toHaveLength(1);
  });

  // A rebuilt frame is a fresh ad request, so only a real change may cost one.
  it("rebuilds the frame when the strip is re-themed, not on other restyles", async () => {
    const h = render();
    await settle();
    const first = h.querySelector("iframe") as HTMLIFrameElement;
    expect(first.srcdoc).toContain("color:#2b2b2b");

    // What `applyTheme` does on every settings change: rewrite :root's style.
    document.documentElement.style.setProperty("--row-line", "#333336");
    await settle();
    expect(h.querySelector("iframe")).toBe(first);

    // jsdom doesn't resolve `var(--ad-bg)`, so re-theme the strip directly.
    (h.querySelector(".ad") as HTMLElement).style.backgroundColor = "#232838";
    document.documentElement.style.setProperty("--ad-bg", "#232838");
    await settle();
    const next = h.querySelector("iframe") as HTMLIFrameElement;
    expect(next).not.toBe(first);
    expect(next.srcdoc).toContain("background:rgb(35, 40, 56)");
    expect(next.srcdoc).toContain("color:#ededee");
    expect(h.querySelectorAll("iframe")).toHaveLength(1);
  });

  it("offers a way out of ads only alongside an ad", async () => {
    const onOpenSettings = vi.fn();
    const h = render({ consent: "granted", onOpenSettings });
    await settle();
    const button = h.querySelector("button.remove") as HTMLButtonElement;
    expect(button.textContent).toBe("Remove ads");
    button.click();
    expect(onOpenSettings.mock.calls).toEqual([["Plan"]]);
    unmount(app);
    host.remove();

    // Declined (where that's allowed) is a blank strip: nothing to remove.
    const blank = render({ consent: "declined", onOpenSettings });
    await settle();
    expect(blank.querySelector("button.remove")).toBeNull();
    unmount(app);
    host.remove();

    // No handler, no button.
    const bare = render({ consent: "granted" });
    await settle();
    expect(bare.querySelector("button.remove")).toBeNull();
  });

  it("disposes the ad immediately on upgrade", async () => {
    const h = render({ consent: "granted" });
    await settle();
    expect(h.querySelector("iframe")).not.toBeNull();
    setPlan("basic");
    flushSync();
    expect(h.querySelector(".ad")).toBeNull();
    expect(h.querySelector("iframe")).toBeNull();
  });
});

describe("AdBanner without Carbon codes", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_CARBON_SERVE", "");
    vi.stubEnv("VITE_CARBON_PLACEMENT", "");
    vi.spyOn(Math, "random").mockReturnValue(0);
  });

  it("shows a labelled house ad whatever the ad consent, and loads nothing", async () => {
    for (const consent of ["unset", "declined", "granted"] as const) {
      const h = render({ consent });
      await settle();
      const strip = h.querySelector(".ad")!;
      expect(strip.getAttribute("aria-label")).toBe("Advertisement");
      expect(strip.hasAttribute("aria-hidden")).toBe(false);
      expect(strip.querySelector(".tag")!.textContent).toBe("Advertisement");
      expect(strip.textContent).toContain("Enjoying ADGitter?");
      expect(h.querySelector("iframe, script, img")).toBeNull();
      unmount(app);
      host.remove();
      app = undefined;
    }
  });

  it("leads to the ad's own Settings tab, and to the plans to remove it", async () => {
    // Draws the themes ad whether or not the trial is among the candidates.
    vi.mocked(Math.random).mockReturnValue(0.5);
    const onOpenSettings = vi.fn();
    const h = render({ onOpenSettings });
    await settle();
    const cta = h.querySelector("button.cta") as HTMLButtonElement;
    expect(cta.textContent).toBe("Choose a theme");
    cta.click();
    (h.querySelector("button.remove") as HTMLButtonElement).click();
    expect(onOpenSettings.mock.calls).toEqual([["Personalize"], ["Plan"]]);
  });

  it("follows the app's language", async () => {
    const h = render();
    await settle();
    setLocale("zh-Hant");
    flushSync();
    expect(h.querySelector(".house")!.textContent).toContain(
      "喜歡 ADGitter 嗎？",
    );
  });

  // Every plan reads as free until then, a paying user's included.
  it("waits for the entitlement to be read", async () => {
    license.ready = false;
    const h = render();
    await settle();
    expect(h.querySelector(".ad")).toBeNull();
  });

  it("is gone on a paid plan, and the moment one starts", async () => {
    const h = render();
    await settle();
    expect(h.querySelector(".house")).not.toBeNull();
    setPlan("basic");
    flushSync();
    expect(h.querySelector(".ad")).toBeNull();
  });
});
