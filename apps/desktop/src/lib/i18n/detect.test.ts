import { describe, expect, it } from "vitest";
import { detectLocale, matchLocale } from "./detect";

describe("matchLocale", () => {
  it.each([
    ["zh-TW", "zh-Hant"],
    ["zh-HK", "zh-Hant"],
    ["zh-MO", "zh-Hant"],
    ["zh-Hant-TW", "zh-Hant"],
    ["zh-CN", "zh-Hans"],
    ["zh-SG", "zh-Hans"],
    ["zh", "zh-Hans"],
    ["zh-Hans-CN", "zh-Hans"],
    ["de-AT", "de"],
    ["fr_CA", "fr"],
    ["ja", "ja"],
    ["ko-KR", "ko"],
    ["hi-IN", "hi"],
    ["en-GB", "en"],
  ])("%s -> %s", (tag, want) => {
    expect(matchLocale(tag)).toBe(want);
  });

  it("returns null for unsupported languages", () => {
    expect(matchLocale("es-ES")).toBeNull();
    expect(matchLocale("")).toBeNull();
  });
});

describe("detectLocale", () => {
  it("takes the first supported preference", () => {
    expect(detectLocale(["es-ES", "fr-FR", "de"])).toBe("fr");
  });
  it("falls back to en", () => {
    expect(detectLocale([])).toBe("en");
    expect(detectLocale(["es", "it"])).toBe("en");
  });
});
