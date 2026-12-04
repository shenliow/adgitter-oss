/**
 * Remote theme delivery.
 *
 * The seam between the two Rust IPC commands (`theme_catalog`, `theme_pack`)
 * and the theme engines in `lib/theme.ts` / `lib/graphTheme.ts`. It owns three
 * things:
 *
 * 1. **The store listing.** Exactly what the remote catalogue advertises, minus
 *    any id that collides with a free built-in (a remote pack can never shadow
 *    one). No paid theme is bundled: names and prices come from the catalogue.
 * 2. **The resolution order** — built-in → cache → download. A built-in theme
 *    never touches the network: {@link ensureThemePack} returns immediately for
 *    one, without an IPC call at all. Cache-vs-download is decided in Rust,
 *    where the cache lives.
 * 3. **Recoverable failure.** Applying an owned theme that is neither built-in
 *    nor cached, with no network, must leave the current theme alone and say
 *    why. Callers get a typed {@link ThemeLoadError} rather than a raw IPC
 *    rejection, and nothing is applied until a pack is actually in hand.
 *
 * Sanitisation is *not* this module's job — it happens in Rust before anything
 * is cached, so every pack that arrives here has already been vetted.
 */
import {
  themeCatalog,
  themePack,
  themePackUpdate,
  type CatalogThemeDto,
  type ThemePackPayloadDto,
  type ThemePackErrorCode,
} from "../ipc";
import {
  registerRemoteThemePack,
  themePackAvailable,
  THEMES,
  type ThemePack,
} from "../theme";
import {
  registerRemoteGraphThemePack,
  graphThemePackAvailable,
  graphThemes,
  type GraphThemePack,
} from "../graphTheme";
import type { MessageKey } from "../i18n/messages";

/** A store row, whatever its provenance. */
export interface StoreListing {
  id: string;
  kind: "app" | "graph";
  name: string;
  priceUsd: number;
  /** Colour swatches for the preview. Remote rows only ever get this subset —
   *  the full pack stays behind the license — so the store must be able to sell
   *  from it alone. */
  swatches: string[];
  /** A representative asset for graph themes (already-sanitised data URI). */
  nodeUrl?: string;
  /** True when a pack for this theme is cached locally and the catalogue
   *  advertises a different checksum for it (Rust derives this on every call).
   *  Only meaningful for an owned theme: the store offers "Update" for it. */
  updateAvailable: boolean;
  /** Whether the server can actually take money for this theme (it has a Polar
   *  product mapped). `true` whenever the server said nothing — an unreachable
   *  or older server is not evidence that a theme is unsellable, and the
   *  checkout still fails safely if it turns out to be. */
  purchasable: boolean;
  /** Localised store descriptions (BCP 47 tag -> plain text) from the manifest;
   *  see `graphThemeDescription` for how one is picked. */
  descriptions?: Record<string, string>;
}

/** Why a theme could not be made ready to apply. */
export class ThemeLoadError extends Error {
  constructor(
    readonly code: ThemePackErrorCode,
    /** The user-facing message key — every failure has something to say. */
    readonly messageKey: MessageKey,
    readonly themeId: string,
  ) {
    super(`theme ${themeId}: ${code}`);
    this.name = "ThemeLoadError";
  }
}

/** Map a backend code onto the sentence the user should read. */
function messageKeyFor(code: ThemePackErrorCode): MessageKey {
  switch (code) {
    case "NOT_SIGNED_IN":
      return "themeStore.error.signIn";
    case "THEME_NOT_OWNED":
      return "themeStore.error.notOwned";
    case "THEME_NOT_FOUND":
      return "themeStore.error.notFound";
    case "THEME_REJECTED":
      return "themeStore.error.rejected";
    default:
      return "themeStore.error.offline";
  }
}

function codeOf(err: unknown): ThemePackErrorCode {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? (err as { code: unknown }).code
      : undefined;
  return typeof code === "string"
    ? (code as ThemePackErrorCode)
    : "THEME_UNAVAILABLE";
}

// ── Catalog ─────────────────────────────────────────────────────────────────

let remote = $state<CatalogThemeDto[]>([]);
/** DEV BUILDS ONLY: the catalogue came from `VITE_DEV_THEMES_DIR`, so its
 *  themes count as owned. Rust only ever sets this in a debug build; the
 *  `import.meta.env.DEV` guard keeps the frontend honest even if it were set. */
let devOwned = $state(false);
let loading = $state(false);
/** True once a catalog load has completed, however it went. */
let loaded = $state(false);

/** Whether a catalog fetch is in flight (drives the store's busy state). */
export function catalogLoading(): boolean {
  return loading;
}

export function catalogLoaded(): boolean {
  return loaded;
}

/**
 * Load the remote catalog. Safe to call on every store open: the Rust side
 * serves it from cache inside a 24 h TTL, and `force` (the Refresh button)
 * skips that.
 *
 * Never throws. The command already degrades an unreachable server to the last
 * cached catalog, or to an empty list — in which case the store simply shows
 * the built-ins, which is the correct offline experience for a shop.
 */
export async function loadCatalog(force = false): Promise<void> {
  loading = true;
  try {
    const cat = await themeCatalog(force);
    remote = cat.themes;
    devOwned = import.meta.env.DEV && cat.devOwned === true;
  } catch {
    // A hard IPC failure (rather than a network one, which Rust absorbs) still
    // must not break the dialog — fall back to whatever we already listed.
    remote = remote.length > 0 ? remote : [];
  } finally {
    loading = false;
    loaded = true;
  }
  // A refresh is a good moment to retry a saved theme that could not be fetched.
  void retryUnresolvedThemes();
}

/**
 * The store listing, straight from the remote catalogue. With an empty or
 * unreachable catalogue the store is simply empty: the free built-ins are not
 * for sale, and a paid theme cannot be sold from a server we cannot reach.
 *
 * `purchasable` defaults to `true` when the server says nothing (see
 * `asset-delivery.md`): an older server is not evidence a theme is unsellable.
 */
export function storeListings(): StoreListing[] {
  return remote
    .filter((r) => !isBuiltInId(r.id, r.kind))
    .map((r) => ({
      id: r.id,
      kind: r.kind,
      name: r.name,
      priceUsd: r.priceUsd,
      swatches: r.preview.swatches ?? [],
      nodeUrl: r.preview.nodeUrl,
      purchasable: r.purchasable !== false,
      updateAvailable: r.updateAvailable === true,
      descriptions: r.descriptions,
    }));
}

/**
 * Whether `id` is owned only because the dev catalogue (`VITE_DEV_THEMES_DIR`)
 * lists it: the developer pointed the debug build at a directory of manifests,
 * and the packs are served from there without a licence. Always `false` in a
 * release build and whenever the catalogue came from the network.
 */
export function isDevCatalogueTheme(id: string): boolean {
  return devOwned && remote.some((r) => r.id === id);
}

/** A free bundled theme: never listed from, nor shadowed by, the network. */
function isBuiltInId(id: string, kind: "app" | "graph"): boolean {
  return kind === "graph"
    ? graphThemes().some((g) => g.id === id)
    : THEMES.some((t) => t.id === id);
}

// ── Pack resolution ─────────────────────────────────────────────────────────

/**
 * Make `id` resolvable by the theme engines, fetching it only if it isn't
 * already — the **built-in → cache → download** order.
 *
 * A built-in (or an already-registered) theme returns without any IPC call, so
 * the offline promise for bundled themes is structural rather than incidental.
 * Everything else defers to `theme_pack`, which is itself cache-first.
 *
 * @throws {ThemeLoadError} when the pack cannot be obtained. The caller must
 * treat this as recoverable and leave the current theme in place.
 */
export async function ensureThemePack(
  id: string,
  kind: "app" | "graph" = "app",
): Promise<void> {
  if (kind === "graph" ? graphThemePackAvailable(id) : themePackAvailable(id)) {
    return;
  }

  let payload;
  try {
    payload = await themePack(id);
  } catch (err) {
    const code = codeOf(err);
    throw new ThemeLoadError(code, messageKeyFor(code), id);
  }

  registerPayload(payload);
}

/** Register a verified pack with the engine of its kind. The pack body is the
 *  shape the engines already consume; the delivery layer adds no format of its
 *  own. The id/name are stamped from the envelope so a pack always registers
 *  under the id it was requested by. Registering an id again replaces it (an
 *  update), and the engines' registries are reactive, so whatever is showing
 *  that theme re-renders. */
function registerPayload(payload: ThemePackPayloadDto): void {
  const body = (payload.pack ?? {}) as Record<string, unknown>;
  const withIdentity = { ...body, id: payload.id, name: payload.name };

  if (payload.kind === "graph") {
    registerRemoteGraphThemePack(withIdentity as unknown as GraphThemePack);
  } else {
    registerRemoteThemePack(withIdentity as unknown as ThemePack);
  }
}

/**
 * The "Update" action: re-download an owned, cached theme and swap it in.
 *
 * On success the new pack replaces the registered one and the listing's
 * `updateAvailable` flag is cleared locally (Rust already stopped reporting it;
 * this avoids a catalogue round trip). On failure nothing changes — the current
 * pack stays registered and in use — and a {@link ThemeLoadError} says why.
 */
export async function updateThemePack(id: string): Promise<void> {
  let payload;
  try {
    payload = await themePackUpdate(id);
  } catch (err) {
    const code = codeOf(err);
    throw new ThemeLoadError(code, messageKeyFor(code), id);
  }
  registerPayload(payload);
  remote = remote.map((r) =>
    r.id === id
      ? { ...r, checksum: payload.checksum, updateAvailable: false }
      : r,
  );
}

// ── Launch: resolve a persisted choice that is not bundled ──────────────────

/** Persisted theme ids (by kind) whose pack could not be obtained yet — retried
 *  after the next catalogue refresh or sign-in. Never written to settings. */
const unresolved = new Map<string, "app" | "graph">();
const inFlight = new Set<string>();

/**
 * Make a *persisted* theme choice renderable, without ever touching the saved
 * choice. Used at launch (and whenever the effective selection changes) for
 * someone whose settings name a non-built-in theme this install has no pack for
 * — typically an upgrade from a build that bundled it.
 *
 * Built-ins and already-registered packs return immediately (no IPC). Otherwise
 * it asks Rust, which serves the cache or downloads (licence-gated). Success
 * registers the pack, and the reactive registries re-render the app in the
 * theme. Failure (offline, signed out, not owned…) is swallowed: the engines
 * keep rendering the default theme, the settings are left exactly as they were,
 * and the id is remembered so {@link retryUnresolvedThemes} can try again.
 */
export async function restorePersistedTheme(
  id: string,
  kind: "app" | "graph",
): Promise<void> {
  const key = `${kind}:${id}`;
  if (inFlight.has(key)) return;
  const available =
    kind === "graph" ? graphThemePackAvailable(id) : themePackAvailable(id);
  if (available) {
    unresolved.delete(key);
    return;
  }
  inFlight.add(key);
  try {
    await ensureThemePack(id, kind);
    unresolved.delete(key);
  } catch {
    unresolved.set(key, kind);
  } finally {
    inFlight.delete(key);
  }
}

/** Retry every persisted theme that is still unresolved. Called after a
 *  catalogue refresh and after sign-in. */
export function retryUnresolvedThemes(): Promise<void[]> {
  return Promise.all(
    [...unresolved].map(([key, kind]) =>
      restorePersistedTheme(key.slice(kind.length + 1), kind),
    ),
  );
}

/** TEST-ONLY: clear the cached catalog state. */
export function __resetRemoteCatalog(): void {
  remote = [];
  devOwned = false;
  loading = false;
  loaded = false;
  unresolved.clear();
  inFlight.clear();
}
