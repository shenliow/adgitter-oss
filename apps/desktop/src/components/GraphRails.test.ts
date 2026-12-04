import { describe, it, expect, afterEach } from "vitest";
import { mount, unmount, flushSync } from "svelte";
import MetroGraph from "./MetroGraph.svelte";
import type { Commit, RefList } from "../lib/ipc";
import {
  registerRemoteGraphThemePack,
  __resetRemoteGraphThemePacks,
} from "../lib/graphTheme";
import { FX_TILED } from "../test/fixturePacks";

/**
 * The one prop `GraphRails` takes as a FUNCTION rather than as data:
 * `laneColor`. Everything the rails layer paints — rails, corners, junction
 * tints, node circles — gets its colour through it, and it resolves state
 * only MetroGraph has (the per-branch `branchColors` override, mapped
 * onto lane colour indices via `refs`).
 *
 * Pinned because the obvious "shrink the prop surface" move is to replace it
 * with a precomputed lane palette, and that breaks silently: the branch CHIPS
 * deliberately bypass `laneColor` (they read the override directly), so every
 * existing override test would stay green while every rail and node quietly
 * fell back to the default `--lane-N` palette.
 */

function commit(sha: string, parents: string[] = []): Commit {
  return {
    sha,
    short_sha: sha.slice(0, 7),
    author_name: "Tester",
    author_email: "t@example.com",
    timestamp: 1700000000,
    subject: `subject ${sha}`,
    body: "",
    parents,
  };
}

// Same shape as the theme suite's fixture: a merge DAG, so the graph has more
// than one lane colour and an override can be shown NOT to leak onto the other.
const commits = [
  commit("m", ["c3", "c2"]),
  commit("c3", ["c1"]),
  commit("c2", ["c1"]),
  commit("c1", []),
];

const refs: RefList = {
  head: { branch: "main", target: "m", detached: false },
  branches: [{ name: "main", kind: "branch", target: "m" }],
  remotes: [],
  tags: [],
};

let host: HTMLDivElement;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let app: any;

afterEach(() => {
  if (app) unmount(app);
  host?.remove();
  app = undefined;
});

function render(props: Record<string, unknown>) {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(MetroGraph, { target: host, props });
  flushSync();
  return host;
}

const OVERRIDE = "#123456";

function nodeFills(h: HTMLElement): string[] {
  return [...h.querySelectorAll("g.nodes circle.node")].map(
    (c) => c.getAttribute("fill") ?? "",
  );
}

function railStrokes(h: HTMLElement): string[] {
  return [...h.querySelectorAll("g.edges path")].map(
    (p) => p.getAttribute("stroke") ?? "",
  );
}

describe("GraphRails' laneColor prop contract", () => {
  it("resolves a per-branch colour override for the nodes it draws", () => {
    const h = render({ commits, refs, branchColors: { main: OVERRIDE } });
    const fills = nodeFills(h);
    // main's lane is recoloured...
    expect(fills).toContain(OVERRIDE);
    // ...and the fork's lane still comes from the default palette, so this is
    // the override path and not a blanket recolour.
    expect(fills.some((f) => f.startsWith("var(--lane-"))).toBe(true);
  });

  it("resolves the same override for the rails it draws", () => {
    const h = render({ commits, refs, branchColors: { main: OVERRIDE } });
    expect(railStrokes(h)).toContain(OVERRIDE);
  });

  it("falls back to the lane palette with no override", () => {
    const h = render({ commits, refs });
    expect(nodeFills(h).every((f) => f.startsWith("var(--lane-"))).toBe(true);
    expect(railStrokes(h)).not.toContain(OVERRIDE);
  });
});

/**
 * The other prop the rails layer must be HANDED rather than derive itself:
 * `geom`. GraphRails could perfectly well call `resolveGraphGeometry(gtheme)`
 * on its own — and that is the trap. MetroGraph positions `.row`, the crown,
 * the merge handles and the "+" hit area on the same numbers, so two
 * independent resolutions are two things to drift apart; one resolution passed
 * down cannot.
 */
describe("GraphRails' geom prop contract", () => {
  afterEach(() => __resetRemoteGraphThemePacks());

  /** Every stroke-width the edges layer paints a rail with. */
  function railWidths(h: HTMLElement): number[] {
    return [...h.querySelectorAll("g.edges path")].map((p) =>
      parseFloat(p.getAttribute("stroke-width")!),
    );
  }

  it("strokes rails at RAIL_W, and its casing 2px wider, by default", () => {
    const widths = new Set(railWidths(render({ commits, refs })));
    // The coloured rail plus its fixed 1px-per-side casing rim.
    expect([...widths].sort((a, b) => a - b)).toEqual([7, 9]);
  });

  it("scales the rail with the theme's spriteScale, rim weight unchanged", () => {
    registerRemoteGraphThemePack({
      id: "rails-geom-test",
      name: "Rails Geom Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
    });
    const widths = new Set(
      railWidths(render({ commits, refs, graphTheme: "rails-geom-test" })),
    );
    // A branch line is one of the marks the scale is about — but the casing is
    // still the same 1px-per-side rim it was designed as, not 2px.
    expect([...widths].sort((a, b) => a - b)).toEqual([14, 16]);
  });

  it("turns corners on the scaled radius the rails layer decomposes from", () => {
    // `edgeSegments` takes its corner radius from `edgeMapping.corner`, which
    // follows the scale. A decomposition on the unscaled default would leave a
    // gap between a straight run and the corner tile that joins it.
    registerRemoteGraphThemePack({
      id: "rails-corner-test",
      name: "Rails Corner Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
    });
    const h = render({ commits, refs, graphTheme: "rails-corner-test" });
    // The merge edge turns; `edgePath`'s Q control point is the elbow and the
    // radius is min(CORNER*2, dx/2, dy/2) = min(28, 30, 42) = 28.
    const turning = [...h.querySelectorAll("g.edges path")]
      .map((p) => p.getAttribute("d") ?? "")
      .filter((d) => d.includes("Q"));
    expect(turning.length).toBeGreaterThan(0);
    for (const d of turning) {
      const [, ex, ey, cx, cy] = d.match(
        /Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)/,
      )!;
      // The run resumes exactly the radius away from the elbow.
      const dist = Math.hypot(+cx - +ex, +cy - +ey);
      expect(dist).toBeCloseTo(28, 5);
    }
  });
});

/**
 * The fault this layer's run drawing exists to make impossible.
 *
 * A straight run used to be one `<rect>` filled with a
 * `<pattern patternUnits="userSpaceOnUse">` that declared no `x`/`y`/
 * `patternTransform` — so its tile grid was anchored to the SVG ORIGIN while
 * the rect sat at an arbitrary lane x / row y. A run tile is exactly one rail
 * thick across its width and its two outer edge columns are PARTLY
 * TRANSPARENT by design (an irregular stone-path edge, say). Whenever the
 * grid's phase disagreed with the rail's own edge, those transparent columns
 * landed INSIDE the road and the background showed through as a seam down the
 * middle of the rail.
 *
 * The phase could not be patched, either: all lanes share one x-phase only
 * because `laneW` happens to divide by the drawn tile width, and `rowH` is NOT
 * a multiple of the drawn tile height, so two horizontal runs on different
 * rows want different phases and no single pattern offset serves both.
 *
 * So what is pinned here is the INVARIANT, not the mechanism: a run's tiles
 * are placed relative to the RUN, never to the document origin. The fixture is
 * deliberately chosen to be off-phase (see `laneW: 57`) so the assertion has
 * something to catch — a lane pitch that happened to line up would make every
 * assertion below pass under the old, broken drawing too.
 */
describe("a run's tiles line up with the run, not with the SVG origin", () => {
  afterEach(() => __resetRemoteGraphThemePacks());

  /** The tiled fixture's road tiles (10x32 / 32x10, as a 2x pixel-art pack
   *  ships them) on a lane pitch that lands the rails off-phase.
   *  `laneW: 57` keeps `resolveGraphGeometry`'s `min(rowH, laneW) / 24`
   *  ceiling above `spriteScale: 2`, so the tiles still draw at 20×64. */
  function offPhaseTheme() {
    registerRemoteGraphThemePack({
      id: "rail-phase-test",
      name: "Rail Phase Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 57 },
      edges: {
        vertical: FX_TILED.edges!.vertical,
        horizontal: FX_TILED.edges!.horizontal,
        trackWidth: 3,
      },
    });
    return render({ commits, refs, graphTheme: "rail-phase-test" });
  }

  function runs(h: HTMLElement): SVGSVGElement[] {
    return [...h.querySelectorAll<SVGSVGElement>("g.edges > svg.edge-run")];
  }

  function num(el: Element, name: string): number {
    return parseFloat(el.getAttribute(name)!);
  }

  it("puts each tile's edge on the rail's edge, at an off-phase rail position", () => {
    const h = offPhaseTheme();
    const all = runs(h);
    expect(all.length).toBeGreaterThan(0);
    // Nothing may re-anchor a run to the document origin — which is what any
    // `<pattern>` without an explicit `x`/`y`/`patternTransform` does.
    expect(h.querySelectorAll("svg defs pattern").length).toBe(0);

    // The fixture has to actually BE off-phase, or this whole test proves
    // nothing: an origin-anchored pattern is only wrong where the rail's own
    // origin is not a multiple of the tile it repeats.
    let offPhase = 0;

    for (const run of all) {
      const tiles = [...run.querySelectorAll("image")];
      expect(tiles.length).toBeGreaterThan(0);

      const runW = num(run, "width");
      const runH = num(run, "height");
      const tileW = num(tiles[0], "width");
      const tileH = num(tiles[0], "height");
      // A run is exactly ONE tile thick across its width; which axis that is
      // says whether it is a vertical or a horizontal run.
      const vertical = tileW === runW;
      expect(vertical || tileH === runH).toBe(true);

      // Cross-axis: every tile starts at the viewport's local origin, i.e.
      // exactly on the rail's own edge. This is the assertion the pattern
      // could not make — its grid started at the document origin instead.
      for (const t of tiles) {
        expect(num(t, vertical ? "x" : "y")).toBe(0);
      }

      // Long axis: tiles step by exactly one tile from the run's own start,
      // and together they cover the whole run.
      const step = vertical ? tileH : tileW;
      const len = vertical ? runH : runW;
      expect(tiles.map((t) => num(t, vertical ? "y" : "x"))).toEqual(
        tiles.map((_, i) => i * step),
      );
      expect((tiles.length - 1) * step).toBeLessThan(len);
      expect(tiles.length * step).toBeGreaterThanOrEqual(len);

      // The rail's ABSOLUTE cross-axis origin — what an origin-anchored
      // pattern would have phased against.
      const origin = vertical ? num(run, "x") : num(run, "y");
      const period = vertical ? tileW : tileH;
      if (origin % period !== 0) offPhase++;
    }

    expect(
      offPhase,
      "fixture must place at least one rail off the tile grid, or this test " +
        "would pass under the origin-anchored pattern it exists to forbid",
    ).toBeGreaterThan(0);
  });

  it("clips the last, always-partial tile to the run's own end", () => {
    const all = runs(offPhaseTheme());
    // `rowH: 84` against a 64px drawn tile: a run is never a whole number of
    // tiles, so the last one ALWAYS overruns and something has to cut it.
    const overrunning = all.filter((run) => {
      const tiles = [...run.querySelectorAll("image")];
      const vertical = num(tiles[0], "width") === num(run, "width");
      const step = num(tiles[0], vertical ? "height" : "width");
      const len = num(run, vertical ? "height" : "width");
      return tiles.length * step > len;
    });
    expect(overrunning.length).toBeGreaterThan(0);

    // What cuts it is the nested `<svg>` VIEWPORT the tiles sit in — its
    // default `overflow: hidden` — and not any arithmetic on the tile list.
    // So the invariant to hold is that each run is a nested viewport sized to
    // the run, with no `viewBox` rescaling its contents.
    for (const run of all) {
      expect(run.tagName.toLowerCase()).toBe("svg");
      expect(run.hasAttribute("viewBox")).toBe(false);
      expect(num(run, "width")).toBeGreaterThan(0);
      expect(num(run, "height")).toBeGreaterThan(0);
    }
  });
});
