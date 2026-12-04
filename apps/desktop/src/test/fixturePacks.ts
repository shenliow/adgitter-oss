/**
 * SYNTHETIC graph-theme packs for tests.
 *
 * Paid themes are never bundled with the app — they arrive over the network
 * (`lib/themes/remote.svelte.ts`) — so tests that need a "purchased, themed
 * graph" register one of these instead. They are not the real paid themes and
 * read nothing from `themes/`: each is a small hand-made pack with the same
 * SHAPE as one kind of real theme (which seams it uses, which sizes it
 * declares), so the renderer's seams stay covered:
 *
 *  - `fx-neon`   — tintable `svg` head/node, lane palette, glow rails, float.
 *  - `fx-draft`  — every themeable seam: 3 node states, pattern + run tiles +
 *                  one rotated corner, both decor layers, 1x geometry.
 *  - `fx-tiled`  — the 10 role tiles (4 corner + 4 junction + 2 run), a
 *                  2x geometry, strip-scrolling fit background, `trackWidth`.
 */
import {
  registerRemoteGraphThemePack,
  __resetRemoteGraphThemePacks,
  type GraphAsset,
  type GraphThemePack,
} from "../lib/graphTheme";

/** A tiny, distinct `data:image/svg+xml` asset of the declared drawn size. */
function asset(name: string, width: number, height: number): GraphAsset {
  return {
    url: `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'><rect id='${name}' width='${width}' height='${height}' fill='gray'/></svg>`,
    width,
    height,
  };
}

export const FX_NEON: GraphThemePack = {
  id: "fx-neon",
  name: "Neon",
  premium: true,
  priceUsd: 2.99,
  author: "Fixture",
  version: "1.0.0",
  description: "Synthetic neon-style fixture.",
  date: "2026/01/01",
  text: { fontFamily: '"Segoe UI", system-ui, sans-serif' },
  lanes: [
    "#ff2d95",
    "#00e6e6",
    "#b56bff",
    "#ffcf3f",
    "#3df5a0",
    "#ff7a3d",
    "#4d9fff",
    "#ff4d6d",
  ],
  head: {
    ...asset("neon-head", 22, 18),
    svg: '<path d="M-9 6 L-9 -6 L0 0 L9 -6 L9 6 Z" fill="currentColor"/>',
  },
  node: {
    normal: {
      ...asset("neon-node", 26, 26),
      svg: '<circle r="11" fill="currentColor"/>',
    },
  },
  background: "linear-gradient(180deg,#1b0033 0%,#3d1766 100%)",
  float: true,
  edges: { glow: { blur: 4, widthScale: 1.1 } },
  decorUnder: {
    background: "radial-gradient(ellipse at 50% 0%, #ff2d95, transparent 60%)",
    sprites: [
      { asset: asset("neon-sun", 44, 26), x: 0.5, y: 0.02, opacity: 0.9 },
    ],
  },
  decorOver: {
    background:
      "repeating-linear-gradient(0deg, rgba(0,0,0,0.12) 0 1px, transparent 1px 3px)",
  },
};

export const FX_DRAFT: GraphThemePack = {
  id: "fx-draft",
  name: "Draft",
  premium: true,
  priceUsd: 1.99,
  author: "Fixture",
  version: "1.0.0",
  description: "Synthetic every-seam fixture.",
  date: "2026/01/02",
  head: asset("draft-head", 22, 20),
  node: {
    normal: asset("draft-node", 26, 26),
    selected: asset("draft-node-sel", 26, 26),
    dropTarget: asset("draft-node-drop", 30, 30),
  },
  background: "#0d1b2a",
  edges: {
    pattern: asset("draft-pattern", 8, 8),
    vertical: asset("draft-v", 7, 8),
    horizontal: asset("draft-h", 8, 7),
    corner: asset("draft-corner", 16, 16),
  },
  decorUnder: {
    background: "radial-gradient(circle at 50% 0%, #1b3a5c, transparent 70%)",
    sprites: [
      { asset: asset("draft-under", 40, 40), x: 0.5, y: 0.04, opacity: 0.5 },
    ],
  },
  decorOver: {
    background: "linear-gradient(180deg, rgba(0,0,0,0.12), transparent 30%)",
    sprites: [
      { asset: asset("draft-over", 28, 28), x: 0.95, y: 0.03, opacity: 0.85 },
    ],
  },
};

export const FX_TILED: GraphThemePack = {
  id: "fx-tiled",
  name: "Tiled",
  premium: true,
  priceUsd: 3.99,
  author: "Fixture",
  version: "1.0.0",
  description: "Synthetic role-tile fixture.",
  date: "2026/01/03",
  text: { color: "#f7faf5", colorMuted: "#e2e8dc", halo: "#0d1a07" },
  geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
  lanes: [
    "#d94f2b",
    "#2b6cd9",
    "#e0a626",
    "#8a3fd9",
    "#2ba88a",
    "#d94f8f",
    "#5b7bd9",
    "#c97a2b",
  ],
  head: asset("tiled-head", 24, 24),
  node: { normal: asset("tiled-node", 28, 28) },
  background: "#529432",
  float: true,
  backgroundFit: { size: "width", scroll: "strip", pixelated: true },
  edges: {
    vertical: asset("tiled-v", 10, 32),
    horizontal: asset("tiled-h", 32, 10),
    fromLeft: asset("tiled-from-left", 32, 32),
    fromRight: asset("tiled-from-right", 32, 32),
    toLeft: asset("tiled-to-left", 32, 32),
    toRight: asset("tiled-to-right", 32, 32),
    forkLeft: asset("tiled-fork-left", 32, 32),
    forkRight: asset("tiled-fork-right", 32, 32),
    mergeLeft: asset("tiled-merge-left", 32, 32),
    mergeRight: asset("tiled-merge-right", 32, 32),
    trackWidth: 3,
  },
};

/** Make the three fixtures resolvable, as a downloaded pack would be. */
export function registerFixturePacks(): void {
  for (const p of [FX_NEON, FX_DRAFT, FX_TILED])
    registerRemoteGraphThemePack(p);
}

export { __resetRemoteGraphThemePacks as resetFixturePacks };
