import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { mount, unmount, flushSync } from "svelte";
import MetroGraph from "./MetroGraph.svelte";
import type { Commit, RefList } from "../lib/ipc";
import {
  resolveGraphThemePack,
  registerRemoteGraphThemePack,
  __resetRemoteGraphThemePacks,
  type GraphThemePack,
} from "../lib/graphTheme";
import { registerFixturePacks } from "../test/fixturePacks";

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

// A small merge DAG so at least one edge is cross-lane (exercises the corner
// seam): m merges c3 (mainline) and c2 (a fork off c1).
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

// Paid themes are never bundled; these synthetic packs stand in for a
// downloaded one (see `src/test/fixturePacks.ts`).
beforeEach(() => registerFixturePacks());

afterEach(() => {
  if (app) unmount(app);
  host?.remove();
  app = undefined;
  __resetRemoteGraphThemePacks();
});

/** A drag event with the `dataTransfer` stub MetroGraph's handlers need —
 *  same shape as `MetroGraph.gestures.test.ts`'s, trimmed to the two event
 *  types the reset preview takes to reach `.discarding`. */
function fireDrag(el: Element, type: "dragstart" | "dragover") {
  const ev = new MouseEvent(type, { bubbles: true, cancelable: true });
  Object.defineProperty(ev, "dataTransfer", {
    value: {
      effectAllowed: "",
      dropEffect: "",
      _d: {} as Record<string, string>,
      setData(k: string, v: string) {
        this._d[k] = v;
      },
      getData(k: string) {
        return this._d[k] ?? "";
      },
      setDragImage() {},
      types: [] as string[],
    },
  });
  el.dispatchEvent(ev);
}

function render(props: Record<string, unknown>) {
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(MetroGraph, { target: host, props });
  flushSync();
  return host;
}

describe("MetroGraph graph themes", () => {
  it("default id renders today's plain circles/paths — no themed assets", () => {
    const h = render({ commits, refs, graphTheme: "default" });
    expect(h.querySelectorAll("svg image").length).toBe(0);
    expect(h.querySelector(".decor-under")).toBeNull();
    expect(h.querySelector(".decor-over")).toBeNull();
    expect(h.querySelectorAll("svg defs pattern").length).toBe(0);
    // Nodes still render as plain circles.
    expect(h.querySelectorAll("g.nodes circle.node").length).toBe(
      commits.length,
    );
    // The crown is still the inline glyph, not an <img>.
    expect(h.querySelector(".crown svg.crown-glyph")).not.toBeNull();
    expect(h.querySelector(".crown img")).toBeNull();
  });

  it("fx-draft exercises every seam", () => {
    const bp = resolveGraphThemePack("fx-draft");
    const h = render({
      commits,
      refs,
      selectedSha: "c3",
      graphTheme: "fx-draft",
    });

    // Surface background matches the theme (jsdom normalizes the hex into
    // the rgb() form in the style attribute — see MetroGraph.chips.test.ts).
    const scroller = h.querySelector<HTMLElement>(".scroller")!;
    expect(scroller.style.background).toContain("rgb(13, 27, 42)"); // == #0d1b2a
    expect(bp.background).toBe("#0d1b2a");

    // HEAD crown renders an <img>, not the inline crown svg.
    const crown = h.querySelector(".crown")!;
    const headImg = crown.querySelector("img")!;
    expect(headImg).not.toBeNull();
    expect(headImg.getAttribute("src")).toBe(bp.head!.url);
    expect(crown.querySelector("svg.crown-glyph")).toBeNull();

    // Node images: the normal asset for an unselected commit, the selected
    // asset for the selected one.
    const images = [...h.querySelectorAll<SVGImageElement>("g.nodes image")];
    expect(images.length).toBeGreaterThan(0);
    const hrefs = images.map((img) => img.getAttribute("href"));
    expect(hrefs).toContain(bp.node!.normal.url);
    expect(hrefs).toContain(bp.node!.selected!.url);

    // Both decoration layers render, each with a sprite. Both carry the
    // shared `.decor` class, whose rule sets `pointer-events: none` (so they
    // never steal hit-testing from the interactive layers) — asserted on the
    // class rather than jsdom's getComputedStyle, which doesn't resolve
    // Svelte's injected scoped stylesheet in this test environment.
    const under = h.querySelector<HTMLElement>(".decor-under")!;
    const over = h.querySelector<HTMLElement>(".decor-over")!;
    expect(under).not.toBeNull();
    expect(over).not.toBeNull();
    expect(under.classList.contains("decor")).toBe(true);
    expect(over.classList.contains("decor")).toBe(true);
    expect(under.querySelector("img")).not.toBeNull();
    expect(over.querySelector("img")).not.toBeNull();

    // Edges: a clipping nested-<svg> viewport per straight run, tiles placed
    // inside it, at least one corner <image> for a cross-lane (merge) edge.
    expect(h.querySelectorAll("svg defs pattern").length).toBe(0);
    const runs = [
      ...h.querySelectorAll<SVGSVGElement>("g.edges > svg.edge-run"),
    ];
    expect(runs.length).toBeGreaterThan(0);
    for (const run of runs) {
      const tiles = [...run.querySelectorAll("image")];
      expect(tiles.length).toBeGreaterThan(0);
      for (const t of tiles) {
        expect([
          bp.edges!.vertical!.url,
          bp.edges!.horizontal!.url,
          bp.edges!.pattern!.url,
        ]).toContain(t.getAttribute("href"));
      }
    }
    const cornerImages = [
      ...h.querySelectorAll<SVGImageElement>("g.edges image.edge-corner"),
    ];
    expect(cornerImages.length).toBeGreaterThan(0);
    expect(cornerImages[0].getAttribute("href")).toBe(bp.edges!.corner!.url);
    expect(cornerImages[0].getAttribute("transform")).toMatch(/^rotate\(/);
  });

  it("casings the default stroked rail — same path, wider, themed-bg coloured", () => {
    // Metro-map casing (user request: "graph branch 線段都加上 1px 陰影，避免同色疊在一
    // 起分不出來"): every rail is drawn twice, casing first, so a 1px rim in
    // the canvas backdrop colour separates two branches that share a lane
    // colour once the palette wraps.
    const h = render({ commits, refs, graphTheme: "default" });
    const paths = [...h.querySelectorAll<SVGPathElement>("g.edges path")];
    // This fixture's DAG has 4 edges (m->c3, m->c2, c3->c1, c2->c1): one
    // casing + one coloured rail per edge.
    expect(paths.length).toBe(8);
    for (let i = 0; i + 1 < paths.length; i += 2) {
      const casing = paths[i];
      const rail = paths[i + 1];
      // Same geometry, casing drawn first (underneath, per SVG paint order).
      expect(casing.getAttribute("d")).toBe(rail.getAttribute("d"));
      // Casing is exactly 2px wider than its rail (a 1px rim on each side).
      const casingW = Number(casing.getAttribute("stroke-width"));
      const railW = Number(rail.getAttribute("stroke-width"));
      expect(casingW).toBe(railW + 2);
      // Casing is theme-aware — the workspace-bg CSS var, never a literal.
      expect(casing.getAttribute("stroke")).toBe("var(--workspace-bg)");
      expect(rail.getAttribute("stroke")).not.toBe("var(--workspace-bg)");
      expect(rail.getAttribute("stroke")).not.toMatch(/^#|^rgb/);
    }
  });

  it("a theme with tiled runs but no corner asset still casings its stroked corner fallback", () => {
    // Some future/remote theme may ship vertical+horizontal run tiles
    // without a corner tile: MetroGraph falls back to a stroked
    // `defaultCornerPath` for just the corner arc, which needs the same
    // casing treatment as the plain default rail.
    registerRemoteGraphThemePack({
      id: "casing-fallback-test",
      name: "Casing Fallback Test",
      edges: {
        vertical: {
          url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='7' height='8'/>",
          width: 7,
          height: 8,
        },
        horizontal: {
          url: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='8' height='7'/>",
          width: 8,
          height: 7,
        },
        // no `corner` — forces the stroked defaultCornerPath fallback below.
      },
    });
    const h = render({
      commits,
      refs,
      graphTheme: "casing-fallback-test",
    });
    // No corner image asset on this theme.
    expect(h.querySelectorAll("g.edges image.edge-corner").length).toBe(0);
    // The straight runs still tile (unchanged, no casing expected there —
    // they aren't lane-coloured strokes).
    expect(h.querySelectorAll("g.edges > svg.edge-run").length).toBeGreaterThan(
      0,
    );
    // Every corner falls back to a casing+rail stroked path pair.
    const cornerPaths = [...h.querySelectorAll<SVGPathElement>("g.edges path")];
    expect(cornerPaths.length).toBeGreaterThan(0);
    expect(cornerPaths.length % 2).toBe(0);
    for (let i = 0; i < cornerPaths.length; i += 2) {
      const casing = cornerPaths[i];
      const rail = cornerPaths[i + 1];
      expect(casing.getAttribute("d")).toBe(rail.getAttribute("d"));
      expect(casing.getAttribute("stroke")).toBe("var(--workspace-bg)");
      expect(Number(casing.getAttribute("stroke-width"))).toBe(
        Number(rail.getAttribute("stroke-width")) + 2,
      );
      expect(rail.getAttribute("stroke")).not.toBe("var(--workspace-bg)");
    }
  });

  it("a themed background overrides the casing colour, not just --workspace-bg", () => {
    // fx-neon sets edges.glow (no image tiles), so it still takes the
    // default stroked-path branch above, and it sets a custom `background`
    // (a purple gradient) that MetroGraph applies to `.scroller` via an
    // inline style, overriding the CSS class's `var(--workspace-bg)`. The
    // casing must follow that same override — otherwise it paints the
    // chrome's light/dark workspace colour as a mismatched rim over a
    // themed gradient it's supposed to blend into.
    const sw = resolveGraphThemePack("fx-neon");
    expect(sw.background).toMatch(/^linear-gradient\(/);
    const h = render({ commits, refs, graphTheme: "fx-neon" });
    const scroller = h.querySelector<HTMLElement>(".scroller")!;
    expect(scroller.style.background).toContain("linear-gradient");
    const paths = [...h.querySelectorAll<SVGPathElement>("g.edges path")];
    expect(paths.length).toBe(8); // 4 edges * (casing + rail), still stroked
    for (let i = 0; i + 1 < paths.length; i += 2) {
      const casing = paths[i];
      const rail = paths[i + 1];
      expect(casing.getAttribute("stroke")).toBe(sw.background);
      expect(casing.getAttribute("stroke")).not.toBe("var(--workspace-bg)");
      expect(rail.getAttribute("stroke")).not.toBe(sw.background);
    }
  });

  it("fx-tiled exercises every themed seam: background, node, head, and the new junction tiles", () => {
    const tiled = resolveGraphThemePack("fx-tiled");
    const h = render({
      commits,
      refs,
      graphTheme: "fx-tiled",
    });

    // Background: the strip is positioned against the pane, not the scrollable
    // content (`backgroundFit.scroll: "strip"` -> background-attachment:
    // scroll), pixel-art image + a grass fallback fill. The fit/travel/
    // filtering seams themselves are covered in "themed background fit" below.
    const scroller = h.querySelector<HTMLElement>(".scroller")!;
    expect(scroller.style.background).toContain("rgb(82, 148, 50)"); // #529432
    expect(scroller.style.backgroundAttachment).toBe("scroll");

    // HEAD crown renders the fx-tiled sprite <img>, not the inline glyph.
    const crown = h.querySelector(".crown")!;
    const headImg = crown.querySelector("img")!;
    expect(headImg.getAttribute("src")).toBe(tiled.head!.url);
    expect(crown.querySelector("svg.crown-glyph")).toBeNull();

    // Node: the village sprite for every commit (fx-tiled ships no
    // selected/dropTarget state, so every node uses `normal`).
    const nodeImages = [
      ...h.querySelectorAll<SVGImageElement>("g.nodes image"),
    ];
    expect(nodeImages.length).toBe(commits.length);
    for (const img of nodeImages) {
      expect(img.getAttribute("href")).toBe(tiled.node!.normal.url);
    }

    // Edges: the road tiles are lane-agnostic, so every lane draws the same
    // two tiles — this fixture lays c3/c2 out on two lanes and still uses
    // exactly the theme's `vertical`/`horizontal` assets and nothing else.
    // Direct children only: the run rails are the nested viewports parented
    // straight to `g.edges`.
    const runs = [
      ...h.querySelectorAll<SVGSVGElement>("g.edges > svg.edge-run"),
    ];
    expect(runs.length).toBeGreaterThan(0);
    const tileUrls = new Set(
      runs.flatMap((r) =>
        [...r.querySelectorAll("image")].map((i) => i.getAttribute("href")),
      ),
    );
    expect([...tileUrls].sort()).toEqual(
      [tiled.edges!.vertical!.url, tiled.edges!.horizontal!.url].sort(),
    );

    // Corners: this fixture's DAG (c1 forks into c3/c2, m merges them back)
    // has at least one cross-lane corner. fx-tiled supplies a specific tile per
    // direction-set, so it renders UNROTATED — unlike fx-draft's single
    // rotated `corner` asset.
    const corners = [
      ...h.querySelectorAll<SVGImageElement>("g.edges image.edge-corner"),
    ];
    expect(corners.length).toBeGreaterThan(0);
    const cornerUrls = [
      tiled.edges!.fromLeft!.url,
      tiled.edges!.fromRight!.url,
      tiled.edges!.toLeft!.url,
      tiled.edges!.toRight!.url,
    ];
    for (const img of corners) {
      expect(cornerUrls).toContain(img.getAttribute("href"));
      expect(img.getAttribute("transform")).toBeNull();
    }

    // T-junctions: this DAG forks at c1 (two children) and merges at m (two
    // parents), so at least one junction tile renders, at one of fx-tiled's four
    // fork/merge role tiles.
    const junctions = [
      ...h.querySelectorAll<SVGImageElement>("g.edges image.edge-junction"),
    ];
    expect(junctions.length).toBeGreaterThan(0);
    const junctionUrls = [
      tiled.edges!.forkLeft!.url,
      tiled.edges!.forkRight!.url,
      tiled.edges!.mergeLeft!.url,
      tiled.edges!.mergeRight!.url,
    ];
    for (const img of junctions) {
      expect(junctionUrls).toContain(img.getAttribute("href"));
    }

    // The branch track, stroked over all of it: one path per edge, at the
    // theme's `trackWidth`, in that edge's own lane colour — this is what
    // carries branch identity now that the artwork is lane-agnostic.
    const track = [...h.querySelectorAll<SVGPathElement>("path.edge-track")];
    expect(track.length).toBeGreaterThan(0);
    for (const p of track) {
      expect(p.getAttribute("stroke-width")).toBe("3");
    }
    const trackColours = new Set(track.map((p) => p.getAttribute("stroke")));
    expect(trackColours.size).toBe(2); // two lanes, two colours
  });

  it("a themed edge tile draws as an <image>, and every lane draws the same run tiles", () => {
    // The regression guard for the per-lane tiling machinery that the stroked
    // track replaced. A run tile is lane-agnostic road art, so the set of run
    // tiles in play is a property of the THEME (its two axes), never of the
    // layout — a graph with eight lanes must still draw only those. Checked
    // on both tiled themes, since they reach the arm by different routes
    // (fx-tiled's ten role tiles vs fx-draft's `pattern` + rotated `corner`).
    for (const id of ["fx-tiled", "fx-draft"] as const) {
      const pack = resolveGraphThemePack(id);
      const h = render({ commits, refs, graphTheme: id });
      // No `<pattern>` anywhere. A pattern anchors its tile grid to the SVG
      // ORIGIN rather than to the rail it fills, which is what used to land
      // the tile's transparent edge columns inside the road; the runs place
      // their tiles explicitly now (see `GraphRails.svelte`).
      expect(h.querySelectorAll("svg defs pattern").length, id).toBe(0);
      const runTileUrls = new Set(
        [
          ...h.querySelectorAll<SVGSVGElement>("g.edges > svg.edge-run"),
        ].flatMap((r) =>
          [...r.querySelectorAll("image")].map((i) => i.getAttribute("href")),
        ),
      );
      expect(runTileUrls.size, id).toBeGreaterThan(0);
      const runUrls = [
        pack.edges!.vertical,
        pack.edges!.horizontal,
        pack.edges!.pattern,
      ]
        .filter(Boolean)
        .map((a) => a!.url);
      for (const url of runTileUrls) expect(runUrls, id).toContain(url);
      // No inlined `<g>` anywhere in the edges layer: nothing about a road
      // tile follows the branch colour, so there is nothing to tint.
      expect(h.querySelectorAll("g.edges g.edge-corner").length, id).toBe(0);
      expect(h.querySelectorAll("g.edges g.edge-junction").length, id).toBe(0);
      const corner = h.querySelector<SVGImageElement>(
        "g.edges image.edge-corner",
      )!;
      expect(corner, id).not.toBeNull();
      // Whichever turn this DAG happens to take first, it draws one of the
      // theme's own corner assets — fx-tiled's four role tiles, or fx-draft's
      // single rotated legacy `corner`.
      const cornerUrls = [
        pack.edges!.fromLeft,
        pack.edges!.fromRight,
        pack.edges!.toLeft,
        pack.edges!.toRight,
        pack.edges!.corner,
      ]
        .filter(Boolean)
        .map((a) => a!.url);
      expect(cornerUrls, id).toContain(corner.getAttribute("href"));
      unmount(app);
      host.remove();
      app = undefined;
    }
  });

  it("the track's width comes from the theme, and does NOT follow spriteScale", () => {
    // `trackWidth` is a DRAWN width, in the same absolute-pixel currency as
    // the casing rim and the select ring: a theme author reads the on-screen
    // weight straight off the number. A scaled one would silently double the
    // moment the pack changed its sprite scale.
    registerRemoteGraphThemePack({
      id: "track-width-test",
      name: "Track Width Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
      edges: {
        vertical: { url: "data:image/png;base64,v", width: 10, height: 32 },
        horizontal: { url: "data:image/png;base64,h", width: 32, height: 10 },
        trackWidth: 5,
      },
    });
    const h = render({ commits, refs, graphTheme: "track-width-test" });
    const track = [...h.querySelectorAll<SVGPathElement>("path.edge-track")];
    expect(track.length).toBeGreaterThan(0);
    for (const p of track) expect(p.getAttribute("stroke-width")).toBe("5");
  });

  it("a tiled theme with no trackWidth strokes no track at all", () => {
    // A tiled pack's tiles carry their own line; an overlay would double it.
    const h = render({ commits, refs, graphTheme: "fx-draft" });
    expect(h.querySelectorAll("path.edge-track").length).toBe(0);
  });

  it("the track dims with its edge's ghost and reset-discard state", () => {
    // Both dimming states have to reach the overlay, or the two previews that
    // depend on them go half-drawn: a rewrite ghost's rails, and the live
    // "what would this reset drop?" preview. The tiles under the track
    // already dim; a track that stayed at full strength would sit on faded
    // road.
    const ghosted = [
      commit("m", ["c3", "c2"]),
      { ...commit("c3", ["c1"]), ghost: true },
      commit("c2", ["c1"]),
      commit("c1", []),
    ];
    const hGhost = render({ commits: ghosted, refs, graphTheme: "fx-tiled" });
    expect(
      hGhost.querySelectorAll("path.edge-track.ghost").length,
    ).toBeGreaterThan(0);
    unmount(app);
    host.remove();
    app = undefined;

    // Reset preview: hold a HEAD-crown drag over c1 and everything the reset
    // would drop is `.discarding` — including its track.
    const h = render({ commits, refs, graphTheme: "fx-tiled" });
    const rows = [...h.querySelectorAll(".row")];
    fireDrag(h.querySelector(".crown")!, "dragstart");
    fireDrag(rows[3], "dragover");
    flushSync();
    expect(
      h.querySelectorAll("path.edge-track.discarding").length,
    ).toBeGreaterThan(0);
  });

  it("float:true pins the background (background-attachment: scroll); absent/false scrolls it with the graph (local)", () => {
    // fx-neon: float:true — must stay pinned (regression guard: this is
    // the theme whose rendering `float`'s default was chosen to preserve).
    const sw = resolveGraphThemePack("fx-neon");
    expect(sw.float).toBe(true);
    const hSw = render({ commits, refs, graphTheme: "fx-neon" });
    expect(
      hSw.querySelector<HTMLElement>(".scroller")!.style.backgroundAttachment,
    ).toBe("scroll");

    // A theme with a `background` but no explicit `float` scrolls with the
    // graph content (local) — the new default.
    registerRemoteGraphThemePack({
      id: "float-default-test",
      name: "Float Default Test",
      background: "#222222",
    });
    const hDefault = render({
      commits,
      refs,
      graphTheme: "float-default-test",
    });
    expect(
      hDefault.querySelector<HTMLElement>(".scroller")!.style
        .backgroundAttachment,
    ).toBe("local");
  });

  it("an unknown theme id falls back to default rendering", () => {
    const h = render({ commits, refs, graphTheme: "not-a-real-theme" });
    expect(h.querySelectorAll("svg image").length).toBe(0);
    expect(h.querySelector(".decor-under")).toBeNull();
    expect(h.querySelector(".decor-over")).toBeNull();
    expect(h.querySelectorAll("g.nodes circle.node").length).toBe(
      commits.length,
    );
  });
});

/**
 * `GraphThemePack.text` → `--graph-text*` custom properties on `.scroller`.
 *
 * The seam is deliberately fallback-shaped: the CSS rules carry today's
 * colours/sizes inside `var(..., <fallback>)`, so the guarantee worth testing
 * is that a theme which says nothing sets NO custom property at all — that is
 * what keeps default/fx-draft rendering byte-identically to before the seam
 * existed. jsdom doesn't resolve Svelte's scoped stylesheet, so the assertions
 * are on the properties the component writes, not on computed colours.
 */
const TEXT_PROPS = [
  "--graph-text",
  "--graph-text-muted",
  "--graph-text-halo",
  "--graph-text-family",
  "--graph-text-scale",
];

function scrollerStyle(h: HTMLElement): CSSStyleDeclaration {
  return h.querySelector<HTMLElement>(".scroller")!.style;
}

/** The inline size of the "drag to merge" dot on `sha`'s row. The dot only
 *  mounts while its node is hovered, so this hovers the node handle first —
 *  same trick `MetroGraph.mergeDrag.test.ts` uses. */
function mergeDotSize(
  h: HTMLElement,
  sha: string,
): { width: string; height: string } {
  const i = commits.findIndex((c) => c.sha === sha);
  const handle = [...h.querySelectorAll<HTMLElement>(".node-handle")][i];
  handle.dispatchEvent(new MouseEvent("pointerenter", { cancelable: true }));
  flushSync();
  const dot = h.querySelector<HTMLElement>(".merge-handle-dot");
  if (!dot) throw new Error(`no merge dot on ${sha}`);
  return { width: dot.style.width, height: dot.style.height };
}

describe("MetroGraph graph-theme text styling", () => {
  it.each(["default", "fx-draft"])(
    "%s sets no text custom property — unchanged from before the seam",
    (id) => {
      const s = scrollerStyle(render({ commits, refs, graphTheme: id }));
      for (const p of TEXT_PROPS) expect(s.getPropertyValue(p)).toBe("");
    },
  );

  it("a theme's colour/muted/halo become the matching custom properties", () => {
    registerRemoteGraphThemePack({
      id: "text-colour-test",
      name: "Text Colour Test",
      text: { color: "#f7faf5", colorMuted: "#e2e8dc", halo: "#0d1a07" },
    });
    const s = scrollerStyle(
      render({ commits, refs, graphTheme: "text-colour-test" }),
    );
    expect(s.getPropertyValue("--graph-text")).toBe("#f7faf5");
    expect(s.getPropertyValue("--graph-text-muted")).toBe("#e2e8dc");
    expect(s.getPropertyValue("--graph-text-halo")).toBe("#0d1a07");
    // Untouched fields stay unset rather than landing as empty values.
    expect(s.getPropertyValue("--graph-text-family")).toBe("");
    expect(s.getPropertyValue("--graph-text-scale")).toBe("");
  });

  it("fx-tiled ships the light-text + dark-halo treatment its artwork needs", () => {
    const tiled = resolveGraphThemePack("fx-tiled");
    expect(tiled.text).toEqual({
      color: "#f7faf5",
      colorMuted: "#e2e8dc",
      halo: "#0d1a07",
    });
  });

  it("sizeScale is clamped at both ends so the fixed row geometry holds", () => {
    // Above the ceiling: the axis column (150px wide, 24px padded) cannot
    // hold its timestamp past 1.4.
    registerRemoteGraphThemePack({
      id: "scale-huge-test",
      name: "Scale Huge Test",
      text: { sizeScale: 9 },
    });
    expect(
      scrollerStyle(
        render({ commits, refs, graphTheme: "scale-huge-test" }),
      ).getPropertyValue("--graph-text-scale"),
    ).toBe("1.4");

    // Below the floor: the 11px email would drop under 8px and stop being
    // readable over artwork.
    registerRemoteGraphThemePack({
      id: "scale-tiny-test",
      name: "Scale Tiny Test",
      text: { sizeScale: 0.1 },
    });
    expect(
      scrollerStyle(
        render({ commits, refs, graphTheme: "scale-tiny-test" }),
      ).getPropertyValue("--graph-text-scale"),
    ).toBe("0.75");

    // In range, it passes through untouched.
    registerRemoteGraphThemePack({
      id: "scale-ok-test",
      name: "Scale Ok Test",
      text: { sizeScale: 1.2 },
    });
    expect(
      scrollerStyle(
        render({ commits, refs, graphTheme: "scale-ok-test" }),
      ).getPropertyValue("--graph-text-scale"),
    ).toBe("1.2");
  });

  it("an explicit personalize font beats the theme's fontFamily", () => {
    registerRemoteGraphThemePack({
      id: "text-font-test",
      name: "Text Font Test",
      text: { fontFamily: '"Segoe UI", system-ui, sans-serif' },
    });

    // `system` is the personalize default — the user has not chosen, so the
    // theme's own preference applies.
    expect(
      scrollerStyle(
        render({
          commits,
          refs,
          graphTheme: "text-font-test",
          personalizeFont: "system",
        }),
      ).getPropertyValue("--graph-text-family"),
    ).toBe('"Segoe UI", system-ui, sans-serif');

    // An explicit choice wins: the property is never set, so the row keeps
    // inheriting the app's `--sans`.
    expect(
      scrollerStyle(
        render({
          commits,
          refs,
          graphTheme: "text-font-test",
          personalizeFont: "mono",
        }),
      ).getPropertyValue("--graph-text-family"),
    ).toBe("");
  });
});

/**
 * `GraphThemePack.geometry` — the sprite scale and the row/lane pitch.
 *
 * The bar these guard is that the two knobs move independently AND that the
 * HTML text layer's row pitch never drifts from the SVG node layer's: `.row`
 * is a CSS height and `rowY` is an SVG coordinate, so they are only in step
 * because `--graph-row-h` carries the same number to both.
 */
describe("MetroGraph theme geometry", () => {
  const PAD_TOP = 100;

  /** Every row's inline `top`, in order. */
  function rowTops(h: HTMLElement): number[] {
    return [...h.querySelectorAll<HTMLElement>(".row")].map((r) =>
      parseFloat(r.style.top),
    );
  }
  /** The default stroked node circles' centres + radius. */
  function nodeCircles(h: HTMLElement) {
    return [...h.querySelectorAll("g.nodes circle.node")].map((c) => ({
      cx: parseFloat(c.getAttribute("cx")!),
      cy: parseFloat(c.getAttribute("cy")!),
      r: parseFloat(c.getAttribute("r")!),
    }));
  }

  it("a theme with no geometry keeps today's pitch and sets no row property", () => {
    const h = render({ commits, refs, graphTheme: "default" });
    // Rows step by ROW_H (56) from PAD_TOP (100).
    expect(rowTops(h)).toEqual([100, 156, 212, 268]);
    // The custom property is never emitted, so `.row`'s own 56px fallback
    // carries the height — byte-identical markup to before the seam existed.
    expect(scrollerStyle(h).getPropertyValue("--graph-row-h")).toBe("");
    const nodes = nodeCircles(h);
    // Node centres sit on the same pitch, offset by half a row.
    expect(nodes.map((n) => n.cy)).toEqual([128, 184, 240, 296]);
    expect(nodes.map((n) => n.r)).toEqual([12, 12, 12, 12]);
    // c2 is the forked lane: one LANE_W (30) off the lane-0 column.
    expect(Math.abs(nodes[0].cx - nodes[2].cx)).toBe(30);
    // The app's own crown glyph draws at its authored size.
    const crown = h.querySelector("svg.crown-glyph")!;
    expect(crown.getAttribute("width")).toBe("24");
    expect(crown.getAttribute("height")).toBe("20");
  });

  it("rowH moves the SVG layout and the .row CSS height together", () => {
    registerRemoteGraphThemePack({
      id: "geom-rowh-test",
      name: "Geom RowH Test",
      geometry: { rowH: 84 },
    });
    const h = render({ commits, refs, graphTheme: "geom-rowh-test" });
    expect(rowTops(h)).toEqual([100, 184, 268, 352]);
    // The HTML rows are sized by the property, the SVG nodes by rowY — same
    // pitch, or a row's text detaches from its own node.
    expect(scrollerStyle(h).getPropertyValue("--graph-row-h")).toBe("84px");
    expect(nodeCircles(h).map((n) => n.cy)).toEqual([142, 226, 310, 394]);
    // The graph grows to match: PAD_TOP + 4*rowH + PAD_BOTTOM.
    expect(
      parseFloat(h.querySelector<HTMLElement>(".content")!.style.height),
    ).toBe(PAD_TOP + 4 * 84 + 56);
  });

  it("laneW moves the lane pitch and nothing else", () => {
    registerRemoteGraphThemePack({
      id: "geom-lanew-test",
      name: "Geom LaneW Test",
      geometry: { laneW: 60 },
    });
    const h = render({ commits, refs, graphTheme: "geom-lanew-test" });
    const nodes = nodeCircles(h);
    expect(Math.abs(nodes[0].cx - nodes[2].cx)).toBe(60);
    // Row pitch untouched — the two knobs are independent.
    expect(rowTops(h)).toEqual([100, 156, 212, 268]);
    expect(scrollerStyle(h).getPropertyValue("--graph-row-h")).toBe("");
  });

  it("spriteScale multiplies every drawn sprite size", () => {
    registerRemoteGraphThemePack({
      id: "geom-sprite-test",
      name: "Geom Sprite Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
      head: { url: "data:image/png;base64,x", width: 24, height: 24 },
      node: {
        normal: { url: "data:image/png;base64,y", width: 28, height: 28 },
      },
      edges: {
        vertical: { url: "data:image/png;base64,v", width: 10, height: 32 },
        horizontal: { url: "data:image/png;base64,h", width: 32, height: 10 },
      },
    });
    const h = render({ commits, refs, graphTheme: "geom-sprite-test" });

    // HEAD crown: an <img>, drawn at 2x its authored 24x24.
    const crownImg = h.querySelector<HTMLImageElement>(".crown img")!;
    expect(crownImg.getAttribute("width")).toBe("48");
    expect(crownImg.getAttribute("height")).toBe("48");

    // Commit nodes: 28x28 authored → 56x56 drawn, still centred on the node.
    const nodeImg = h.querySelector("g.nodes image")!;
    expect(nodeImg.getAttribute("width")).toBe("56");
    expect(nodeImg.getAttribute("height")).toBe("56");
    const cy = parseFloat(nodeImg.getAttribute("y")!) + 28;
    expect(cy).toBe(100 + 84 / 2); // rowY(0) at the theme's own pitch

    // Run tiles: the tile is drawn at the scaled size, so the rail thickness
    // and the repeat pitch along the run both double.
    const vRun = h.querySelector<SVGSVGElement>("g.edges > svg.edge-run")!;
    expect(parseFloat(vRun.getAttribute("width")!)).toBe(20);
    const vTiles = [...vRun.querySelectorAll("image")];
    expect(vTiles.length).toBeGreaterThan(0);
    for (const t of vTiles) {
      expect(t.getAttribute("width")).toBe("20");
      expect(t.getAttribute("height")).toBe("64");
    }
    // …and the pitch IS that scaled height: consecutive tiles sit 64 apart.
    expect(vTiles.map((t) => parseFloat(t.getAttribute("y")!))).toEqual(
      vTiles.map((_, i) => i * 64),
    );
  });

  it("a tintable sprite scales by transform, since its size is baked in", () => {
    // `GraphAsset.svg` is a self-sizing fragment centred on the origin (see
    // themes/svgMarker.js), so handing it a different width/height cannot
    // resize it — the group it sits in has to carry a scale().
    registerRemoteGraphThemePack({
      id: "geom-tint-test",
      name: "Geom Tint Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
      node: {
        normal: {
          url: "data:image/svg+xml;utf8,<svg/>",
          svg: '<circle r="11" fill="currentColor"></circle>',
          width: 22,
          height: 22,
        },
      },
    });
    const h = render({ commits, refs, graphTheme: "geom-tint-test" });
    const g = [...h.querySelectorAll("g.nodes g")].find((el) =>
      el.querySelector("circle"),
    )!;
    expect(g.getAttribute("transform")).toMatch(/ scale\(2\)$/);
  });

  it("an unscaled theme emits the same transform markup it always did", () => {
    registerRemoteGraphThemePack({
      id: "geom-tint-1x-test",
      name: "Geom Tint 1x Test",
      node: {
        normal: {
          url: "data:image/svg+xml;utf8,<svg/>",
          svg: '<circle r="11" fill="currentColor"></circle>',
          width: 22,
          height: 22,
        },
      },
    });
    const h = render({ commits, refs, graphTheme: "geom-tint-1x-test" });
    const g = [...h.querySelectorAll("g.nodes g")].find((el) =>
      el.querySelector("circle"),
    )!;
    expect(g.getAttribute("transform")).not.toContain("scale");
  });

  it("the default stroked marks scale too, with fixed-weight rims", () => {
    registerRemoteGraphThemePack({
      id: "geom-stroked-test",
      name: "Geom Stroked Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
    });
    const h = render({ commits, refs, graphTheme: "geom-stroked-test" });
    expect(nodeCircles(h).map((n) => n.r)).toEqual([24, 24, 24, 24]);
    // The white backing circle stays NODE_R + 3: a rim is an absolute number
    // of pixels, not a proportion of the mark it outlines.
    const backing = h.querySelector("g.nodes circle:not(.node)")!;
    expect(parseFloat(backing.getAttribute("r")!)).toBe(27);
    // The app crown scales with them even though the theme ships no head art.
    const crown = h.querySelector("svg.crown-glyph")!;
    expect(crown.getAttribute("width")).toBe("48");
    // ...but its viewBox does NOT, or the scale would cancel itself out.
    expect(crown.getAttribute("viewBox")).toBe("0 0 24 20");
  });

  it("the HEAD crown clears its own node at 2x, and the + clears the crown", () => {
    registerRemoteGraphThemePack({
      id: "geom-crown-test",
      name: "Geom Crown Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
    });
    const h = render({ commits, refs, graphTheme: "geom-crown-test" });
    const rowY0 = 100 + 84 / 2;
    // `.crown` is translate(-50%,-50%)-centred on its inline top: NODE_R (24)
    // + the scaled 13px gap above HEAD's node centre.
    const crownCy = parseFloat(
      h.querySelector<HTMLElement>(".crown")!.style.top,
    );
    expect(crownCy).toBe(rowY0 - 24 - 26);
    // Its lower edge (half of the scaled 40px glyph height below that) still
    // sits above the node's own top edge, exactly as at 1x.
    expect(crownCy + 20).toBeLessThan(rowY0 - 24);
    // The "+" parks a scaled 60px above row 0, clear of the taller crown.
    const plusTop = parseFloat(
      h.querySelector<HTMLElement>(".new-commit")!.style.top,
    );
    expect(plusTop).toBe(rowY0 - 120);
    expect(plusTop).toBeLessThan(crownCy - 24);
  });

  it("fx-tiled renders at its declared 2x geometry end to end", () => {
    const h = render({ commits, refs, graphTheme: "fx-tiled" });
    expect(scrollerStyle(h).getPropertyValue("--graph-row-h")).toBe("84px");
    expect(rowTops(h)).toEqual([100, 184, 268, 352]);
    const nodeImg = h.querySelector("g.nodes image")!;
    // commit.png is authored at 28x28 → 56x56 drawn.
    expect(nodeImg.getAttribute("width")).toBe("56");
    // head.png is authored at 24x24 → 48x48 drawn. The source art is 64x64,
    // so that is a downscale and stays sharp.
    expect(h.querySelector(".crown img")!.getAttribute("width")).toBe("48");
  });
});

/**
 * The INTERACTIVE hit areas, which are the half of the geometry seam that
 * silently rotted: the sprites followed `spriteScale` and the CSS boxes over
 * them did not, so fx-tiled's 56px node sat inside a 30px `.node-handle` and every
 * node was ringed with exposed `.row`. `.row` carries the SAME drop key as the
 * handle, so a drag crossing that ring cleared and refilled the hover twice per
 * node — see `leaveTarget`.
 *
 * The rule each case below pins is "marks scale, pads do not": a hit area is
 * `<the mark it covers> + <a fixed pointer-tolerance pad>`, so it follows the
 * mark exactly and the pad stays put.
 */
describe("MetroGraph hit areas follow the geometry", () => {
  it("a theme with no geometry and no node art sets no hit property at all", () => {
    const s = scrollerStyle(render({ commits, refs, graphTheme: "default" }));
    // Nothing can have moved the mark, so the rule's own 30px fallback carries
    // it — byte-identical markup to before this seam existed.
    expect(s.getPropertyValue("--graph-node-hit")).toBe("");
  });

  it("fx-draft's handle follows its node art even at 1x", () => {
    // Node art is a mark: it sets the handle's size whether or not a sprite
    // scale is in play. A fixture's biggest node variant is its 30x30
    // dropTarget — drawn exactly when a drag is hovering it, i.e. exactly
    // when the handle has to cover it — so the old flat 30px box left it no
    // pad at all.
    const s = scrollerStyle(render({ commits, refs, graphTheme: "fx-draft" }));
    expect(s.getPropertyValue("--graph-node-hit")).toBe("36px");
  });

  it("the node handle grows with spriteScale, keeping its fixed pad", () => {
    registerRemoteGraphThemePack({
      id: "hit-stroked-test",
      name: "Hit Stroked Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
    });
    const h = render({ commits, refs, graphTheme: "hit-stroked-test" });
    // No node art, so the mark is the plain 2 * NODE_R circle: 48 at 2x.
    // The handle is that plus the 6px pad it always carried (30 over 24).
    expect(scrollerStyle(h).getPropertyValue("--graph-node-hit")).toBe("54px");
    // The pad is FIXED, not proportional: 54 - 48 is the same 6px as 30 - 24.
    const r = parseFloat(
      h.querySelector("g.nodes circle.node")!.getAttribute("r")!,
    );
    expect(54 - 2 * r).toBe(6);
  });

  it("the node handle covers a themed node sprite, not just the circle", () => {
    // fx-tiled's node art is 28x28 authored → 56x56 drawn, which is BIGGER than
    // the 48px stroked circle the same scale would give. The handle has to
    // track whichever mark is actually drawn.
    const h = render({ commits, refs, graphTheme: "fx-tiled" });
    const sprite = parseFloat(
      h.querySelector("g.nodes image")!.getAttribute("width")!,
    );
    expect(sprite).toBe(56);
    expect(scrollerStyle(h).getPropertyValue("--graph-node-hit")).toBe("62px");
  });

  it("the handle tracks the LARGEST node variant, so a selected node is still grabbable", () => {
    // GraphRails swaps the asset per state; one CSS box has to serve all of
    // them, so it is sized from the biggest.
    registerRemoteGraphThemePack({
      id: "hit-variants-test",
      name: "Hit Variants Test",
      node: {
        normal: { url: "data:image/png;base64,n", width: 20, height: 20 },
        selected: { url: "data:image/png;base64,s", width: 34, height: 34 },
      },
    });
    const h = render({ commits, refs, graphTheme: "hit-variants-test" });
    expect(scrollerStyle(h).getPropertyValue("--graph-node-hit")).toBe("40px");
  });

  it("the merge affordance dot does NOT scale: it is app chrome, not art", () => {
    // Same category as the "+": the dot says "you can drag from here", which
    // is a fact about the app, not about the theme's sprites. So there is no
    // `--graph-merge-hit` at any scale — `.merge-handle`'s flat 26px is the
    // grown (1.5x) 12px dot plus its 8px pointer pad, forever.
    registerRemoteGraphThemePack({
      id: "hit-merge-1x-test",
      name: "Hit Merge 1x Test",
    });
    registerRemoteGraphThemePack({
      id: "hit-merge-2x-test",
      name: "Hit Merge 2x Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
    });
    const at = (id: string) => {
      const h = render({ commits, refs, graphTheme: id });
      expect(scrollerStyle(h).getPropertyValue("--graph-merge-hit")).toBe("");
      return mergeDotSize(h, "m");
    };
    // "m" is the branch head, so it is the one row that grows a merge dot.
    const one = at("hit-merge-1x-test");
    const two = at("hit-merge-2x-test");
    expect(one).toEqual({ width: "12px", height: "12px" });
    expect(two).toEqual(one);
  });

  it("the + hit area does NOT scale: the glyph under it is fixed-size chrome", () => {
    // `plusGlyph` in GraphRails draws r="11" at every sprite scale, so a
    // scaled box would only detach the hit area from what it covers.
    registerRemoteGraphThemePack({
      id: "hit-plus-test",
      name: "Hit Plus Test",
      geometry: { spriteScale: 2, rowH: 84, laneW: 60 },
    });
    const h = render({ commits, refs, graphTheme: "hit-plus-test" });
    expect(h.querySelector(".new-commit")).not.toBeNull();
    // No custom property exists for it at all — the rule's 26px is the size.
    expect(scrollerStyle(h).getPropertyValue("--graph-plus-hit")).toBe("");
    const plus = [...h.querySelectorAll("svg circle")].find(
      (c) => c.getAttribute("r") === "11",
    );
    expect(plus).toBeDefined();
  });
});

/**
 * `GraphThemePack.backgroundFit` → how `.scroller`'s background is sized,
 * moved and filtered.
 *
 * The regression bar is the first test here: a theme that sets none of the
 * new fields must emit exactly the declarations it emitted before the field
 * existed — no `background-size`, no `background-position-y`, no filtering
 * class — which is what keeps `default`/`fx-draft`/`fx-neon` untouched.
 *
 * `backgroundFit` is ADDED alongside `float` rather than replacing it: the
 * Rust mirror parses with `deny_unknown_fields`, so a renamed field would make
 * an older client reject the whole downloaded pack, and a downloaded pack is
 * cached rather than re-fetched.
 */
describe("MetroGraph themed background fit", () => {
  /** Mount a one-off remote pack and hand back its `.scroller`. */
  function scrollerFor(id: string, pack: Partial<GraphThemePack>): HTMLElement {
    registerRemoteGraphThemePack({ id, name: id, ...pack } as GraphThemePack);
    return render({ commits, refs, graphTheme: id }).querySelector<HTMLElement>(
      ".scroller",
    )!;
  }

  it.each(["default", "fx-draft", "fx-neon"])(
    "%s sets none of the new fields and renders exactly as before",
    (id) => {
      expect(resolveGraphThemePack(id).backgroundFit).toBeUndefined();
      const s = render({
        commits,
        refs,
        graphTheme: id,
      }).querySelector<HTMLElement>(".scroller")!;
      // No declaration at all — not "the default value", none.
      expect(s.style.backgroundSize).toBe("");
      expect(s.style.backgroundPositionY).toBe("");
      expect(s.classList.contains("bg-pixelated")).toBe(false);
      expect(s.style.getPropertyValue("--graph-bg-y")).toBe("");
    },
  );

  it("a float-only pack keeps its old attachment and gains nothing else", () => {
    // The compatibility case: a pack authored before `backgroundFit`.
    const pinned = scrollerFor("fit-float-pin", {
      background: "#222222",
      float: true,
    });
    expect(pinned.style.backgroundAttachment).toBe("scroll");
    expect(pinned.style.backgroundSize).toBe("");
    expect(pinned.style.backgroundPositionY).toBe("");

    const scrolls = scrollerFor("fit-float-local", { background: "#222222" });
    expect(scrolls.style.backgroundAttachment).toBe("local");
  });

  it.each([
    ["content", "local"],
    ["pin", "scroll"],
    // Strip positions a percentage down the art's OWN overflow, which only
    // resolves against the visible pane under `scroll`; `local` would make the
    // positioning area the whole scrollable content instead.
    ["strip", "scroll"],
  ] as const)("scroll: %s uses background-attachment: %s", (mode, attach) => {
    const s = scrollerFor(`fit-scroll-${mode}`, {
      background: "#222222",
      backgroundFit: { scroll: mode },
    });
    expect(s.style.backgroundAttachment).toBe(attach);
  });

  it("backgroundFit.scroll wins over float when both are present", () => {
    // fx-tiled ships both: `float: true` for old clients, `scroll: "strip"` for
    // new ones. A new client must not be pinned by the compatibility flag.
    const s = scrollerFor("fit-both", {
      background: "#222222",
      float: true,
      backgroundFit: { scroll: "content" },
    });
    expect(s.style.backgroundAttachment).toBe("local");
  });

  it("only strip mode reads its position from --graph-bg-y", () => {
    const strip = scrollerFor("fit-posy-strip", {
      background: "#222222",
      backgroundFit: { scroll: "strip" },
    });
    expect(strip.style.backgroundPositionY).toBe("var(--graph-bg-y)");
    const pinned = scrollerFor("fit-posy-pin", {
      background: "#222222",
      backgroundFit: { scroll: "pin" },
    });
    expect(pinned.style.backgroundPositionY).toBe("");
  });

  it("size: width fits the art across the pane; natural/absent does not", () => {
    expect(
      scrollerFor("fit-size-width", {
        background: "#222222",
        backgroundFit: { size: "width" },
      }).style.backgroundSize,
    ).toBe("100% auto");
    expect(
      scrollerFor("fit-size-natural", {
        background: "#222222",
        backgroundFit: { size: "natural" },
      }).style.backgroundSize,
    ).toBe("");
    expect(
      scrollerFor("fit-size-absent", {
        background: "#222222",
        backgroundFit: { pixelated: true },
      }).style.backgroundSize,
    ).toBe("");
  });

  it("pixelated toggles the background-only filtering class", () => {
    expect(
      scrollerFor("fit-px-on", {
        background: "#222222",
        backgroundFit: { pixelated: true },
      }).classList.contains("bg-pixelated"),
    ).toBe(true);
    expect(
      scrollerFor("fit-px-off", {
        background: "#222222",
        backgroundFit: { pixelated: false },
      }).classList.contains("bg-pixelated"),
    ).toBe(false);
    // No background to filter -> no class, however the flag is set.
    expect(
      scrollerFor("fit-px-nobg", {
        backgroundFit: { pixelated: true },
      }).classList.contains("bg-pixelated"),
    ).toBe(false);
  });

  it("pixelated filtering is reset on the graph's own sprites", () => {
    // `image-rendering` INHERITS, so pixelating the surface would otherwise
    // reach every sprite inside it — and fx-tiled's sprites are DOWNSCALED, where
    // nearest-neighbour is wrong. The reset lives in the component's scoped
    // stylesheet, which jsdom does not resolve, so assert on the source.
    const css = readFileSync(path.join(__dirname, "MetroGraph.svelte"), "utf8");
    expect(css).toMatch(
      /\.scroller\.bg-pixelated\s*\{[^}]*image-rendering:\s*pixelated/,
    );
    expect(css).toMatch(
      /\.scroller\.bg-pixelated\s*>\s*:global\(\*\)\s*\{[^}]*image-rendering:\s*auto/,
    );
  });

  it("scrolling a strip-mode graph writes --graph-bg-y and nothing else", () => {
    const s = scrollerFor("fit-strip-live", {
      background: "#222222",
      backgroundFit: { scroll: "strip" },
    });
    // jsdom lays nothing out, so `clientHeight` is 0 and the scroll range is
    // the graph's full content height; the mapping itself is unit-tested in
    // `lib/graphTheme.test.ts`. What matters here is that the listener runs
    // and that the value it writes lands on the element.
    s.dispatchEvent(new Event("scroll"));
    expect(s.style.getPropertyValue("--graph-bg-y")).toBe("0%");

    Object.defineProperty(s, "scrollTop", { value: 1e6, configurable: true });
    s.dispatchEvent(new Event("scroll"));
    expect(s.style.getPropertyValue("--graph-bg-y")).toBe("100%");
  });

  it("a non-strip theme's scroll listener writes nothing at all", () => {
    const s = scrollerFor("fit-nostrip-live", {
      background: "#222222",
      backgroundFit: { scroll: "pin" },
    });
    Object.defineProperty(s, "scrollTop", { value: 500, configurable: true });
    s.dispatchEvent(new Event("scroll"));
    expect(s.style.getPropertyValue("--graph-bg-y")).toBe("");
  });
});
