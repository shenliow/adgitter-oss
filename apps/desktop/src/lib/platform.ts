/**
 * Platform detection for platform-correct shortcuts (⌘ on macOS, Ctrl
 * elsewhere). Pure web APIs, so it works in WKWebView, WebView2 and
 * WebKitGTK without a Tauri plugin.
 *
 * Tests can force a platform with `setPlatformOverride()` or, for e2e where
 * the page is a real browser, `window.__ADGITTER_PLATFORM__ = "macos"` set
 * (e.g. via `addInitScript`) before the app loads.
 */

export type Platform = "macos" | "windows" | "linux";

declare global {
  interface Window {
    __ADGITTER_PLATFORM__?: Platform;
  }
}

let override: Platform | null = null;

/** Force (or, with `null`, stop forcing) the platform. For tests. */
export function setPlatformOverride(p: Platform | null): void {
  override = p;
}

function isPlatform(v: unknown): v is Platform {
  return v === "macos" || v === "windows" || v === "linux";
}

/** Classify a UA / `platform` string. iPadOS and unknowns fall to linux. */
export function platformFromString(s: string): Platform {
  if (/mac|iphone|ipad|ipod/i.test(s)) return "macos";
  if (/win/i.test(s)) return "windows";
  return "linux";
}

/** The current platform: test override, then window hook, then the browser. */
export function detectPlatform(): Platform {
  if (override) return override;
  if (typeof window !== "undefined" && isPlatform(window.__ADGITTER_PLATFORM__))
    return window.__ADGITTER_PLATFORM__;
  if (typeof navigator === "undefined") return "linux";
  const nav = navigator as Navigator & {
    userAgentData?: { platform?: string };
  };
  const hint =
    nav.userAgentData?.platform || nav.platform || nav.userAgent || "";
  return platformFromString(hint);
}

export function isMac(): boolean {
  return detectPlatform() === "macos";
}
