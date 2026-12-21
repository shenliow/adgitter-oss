import { LOCALES, type Locale } from "./messages";

/** Map one BCP-47 tag (e.g. `zh-TW`, `de-AT`) onto a supported locale. */
export function matchLocale(tag: string): Locale | null {
  const parts = tag.trim().toLowerCase().replace(/_/g, "-").split("-");
  const lang = parts[0];
  if (lang === "zh") {
    const rest = parts.slice(1);
    if (
      rest.includes("hant") ||
      rest.some((p) => p === "tw" || p === "hk" || p === "mo")
    )
      return "zh-Hant";
    return "zh-Hans";
  }
  return LOCALES.find((l) => l.code === lang)?.code ?? null;
}

/** First supported locale among the preferred languages, else `en`. */
export function detectLocale(languages: readonly string[]): Locale {
  for (const tag of languages) {
    const hit = matchLocale(tag);
    if (hit) return hit;
  }
  return "en";
}

/** Detect from the browser/OS preference list (`en` when unavailable). */
export function detectBrowserLocale(): Locale {
  if (typeof navigator === "undefined") return "en";
  const list = navigator.languages?.length
    ? navigator.languages
    : navigator.language
      ? [navigator.language]
      : [];
  return detectLocale(list);
}
