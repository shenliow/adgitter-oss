import { describe, it, expect, afterEach } from "vitest";
import {
  detectPlatform,
  isMac,
  platformFromString,
  setPlatformOverride,
} from "./platform";

afterEach(() => {
  setPlatformOverride(null);
  delete window.__ADGITTER_PLATFORM__;
});

describe("platform", () => {
  it("classifies platform strings", () => {
    expect(platformFromString("MacIntel")).toBe("macos");
    expect(platformFromString("Win32")).toBe("windows");
    expect(platformFromString("Linux x86_64")).toBe("linux");
  });

  it("honours the setter, then the window hook", () => {
    window.__ADGITTER_PLATFORM__ = "windows";
    expect(detectPlatform()).toBe("windows");
    setPlatformOverride("macos");
    expect(detectPlatform()).toBe("macos");
    expect(isMac()).toBe(true);
  });
});
