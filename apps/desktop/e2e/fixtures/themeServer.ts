/**
 * A fake theme server + pack cache for the e2e bridge.
 *
 * Paid themes are not bundled with the app: they arrive through the
 * `theme_catalog` / `theme_pack` / `theme_pack_update` IPC (Rust: catalogue,
 * licence-gated download, cache). The bridge replaces all three with this
 * small stand-in so specs can apply an "owned paid theme" and run the update
 * flow without a network, and WITHOUT the real paid themes: the packs below are
 * SYNTHETIC (an id nobody sells, three colours, one node mark). Nothing here
 * reads the private top-level `themes/` directory.
 *
 * It mirrors the Rust semantics specs rely on:
 *  - the catalogue is public; a pack download needs the licence (always granted
 *    by the bridge's team entitlement);
 *  - `updateAvailable` is derived on every call: cached AND checksum differs;
 *  - `theme_pack_update` replaces the cache only on success; on a failure the
 *    cached pack is untouched.
 *
 * Specs drive "the server changed" with the `e2e_theme_server` command (see
 * `bridge.ts`): `{ publish: id }` bumps that theme's version, `{ offline: true }`
 * makes every download fail like a dead network.
 */

export interface FakeThemePayload {
  id: string;
  kind: "app" | "graph";
  name: string;
  checksum: string;
  pack: Record<string, unknown>;
}

interface Spec {
  id: string;
  kind: "app" | "graph";
  name: string;
  priceUsd: number;
  swatches: string[];
  /** The pack at server version `v` (v starts at 1). */
  pack(v: number): Record<string, unknown>;
}

/** Version → page background, so an update is visible as a colour change. */
const BACKGROUNDS = ["#0a141e", "#28323c", "#46505a", "#646e78"];
const bg = (v: number) => BACKGROUNDS[(v - 1) % BACKGROUNDS.length];

const SPECS: Spec[] = [
  {
    id: "fx-graph",
    kind: "graph",
    name: "Fixture Graph",
    priceUsd: 1.99,
    swatches: ["#0a141e", "#ff2d95", "#00e6e6"],
    pack: (v) => ({
      premium: true,
      priceUsd: 1.99,
      background: bg(v),
      lanes: ["#ff2d95", "#00e6e6", "#b56bff", "#ffcf3f"],
      // A tintable `svg` mark: the themed renderer draws each node as a <g>.
      node: {
        normal: {
          url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='26' height='26'><circle cx='13' cy='13' r='11'/></svg>",
          width: 26,
          height: 26,
          svg: '<circle r="11" fill="currentColor"/>',
        },
      },
    }),
  },
  {
    id: "fx-app",
    kind: "app",
    name: "Fixture App",
    priceUsd: 0.99,
    swatches: ["#101820", "#203040", "#7fd1ff", "#e8f0f8", "#182430"],
    pack: (v) => ({
      vars: {
        "topbar-bg": ["#101820", "#201018", "#102010", "#202010"][(v - 1) % 4],
      },
    }),
  },
];

export class FakeThemeServer {
  private versions = new Map<string, number>(SPECS.map((s) => [s.id, 1]));
  /** The local pack cache: id → the payload as downloaded. */
  private cache = new Map<string, FakeThemePayload>();
  private offline = false;

  private checksum(id: string): string {
    return `sha256:${id}-v${this.versions.get(id)}`;
  }

  private payload(s: Spec): FakeThemePayload {
    return {
      id: s.id,
      kind: s.kind,
      name: s.name,
      checksum: this.checksum(s.id),
      pack: { id: s.id, name: s.name, ...s.pack(this.versions.get(s.id)!) },
    };
  }

  catalog() {
    return {
      version: "e2e",
      themes: SPECS.map((s) => ({
        id: s.id,
        kind: s.kind,
        name: s.name,
        priceUsd: s.priceUsd,
        preview: { swatches: s.swatches },
        checksum: this.checksum(s.id),
        purchasable: true,
        updateAvailable:
          this.cache.has(s.id) &&
          this.cache.get(s.id)!.checksum !== this.checksum(s.id),
      })),
    };
  }

  /** Cache first, like `theme_pack`. */
  pack(id: string): FakeThemePayload {
    const hit = this.cache.get(id);
    if (hit) return hit;
    return this.download(id);
  }

  /** Always re-downloads, like `theme_pack_update`; the cache moves only on success. */
  update(id: string): FakeThemePayload {
    return this.download(id);
  }

  private download(id: string): FakeThemePayload {
    if (this.offline) throw themeError("THEME_UNAVAILABLE");
    const s = SPECS.find((x) => x.id === id);
    if (!s) throw themeError("THEME_NOT_FOUND");
    const p = this.payload(s);
    this.cache.set(id, p);
    return p;
  }

  /** Test control: `{ publish: id }` ships a new version; `{ offline }` toggles the network. */
  control(cmd: { publish?: string; offline?: boolean }): void {
    if (cmd.publish) {
      this.versions.set(cmd.publish, (this.versions.get(cmd.publish) ?? 1) + 1);
    }
    if (cmd.offline !== undefined) this.offline = cmd.offline;
  }
}

/** `page.exposeFunction` flattens a rejection to its message, so the typed
 *  `ThemeError` (`{ code, message }`) travels as JSON behind this prefix and
 *  `e2e/shims/core.ts` rebuilds it. */
export const E2E_ERROR_PREFIX = "E2E_IPC_ERROR:";

function themeError(code: string): Error {
  return new Error(E2E_ERROR_PREFIX + JSON.stringify({ code, message: code }));
}
