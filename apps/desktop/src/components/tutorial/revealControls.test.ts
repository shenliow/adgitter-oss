import { afterEach, describe, expect, it } from "vitest";
import { REVEAL_ATTR, revealHost, syncReveal } from "./revealControls";

afterEach(() => {
  document.body.innerHTML = "";
});

function row() {
  document.body.innerHTML = `
    <div class="file"><span class="acts"><button id="stage">+</button></span></div>
    <button id="plain">plain</button>
    <div style="opacity:0"><button id="faded">faded</button></div>
    <button id="hidden" style="opacity:0">hidden</button>`;
  const $ = (id: string) => document.getElementById(id)!;
  return {
    stage: $("stage"),
    plain: $("plain"),
    faded: $("faded"),
    hidden: $("hidden"),
  };
}

describe("revealHost", () => {
  it("is the hover-only .acts container of a row action", () => {
    const { stage } = row();
    expect(revealHost(stage)).toBe(stage.parentElement);
  });

  it("is the control itself when it is invisible, and null when it is shown", () => {
    const { plain, hidden } = row();
    expect(revealHost(plain)).toBeNull();
    expect(revealHost(hidden)).toBe(hidden);
  });
});

describe("syncReveal", () => {
  it("marks the hosts of the controls and unmarks them when they stop being controls", () => {
    const { stage, plain, hidden } = row();
    const marked = new Set<Element>();

    syncReveal([stage, plain, hidden], marked);
    expect(stage.parentElement!.hasAttribute(REVEAL_ATTR)).toBe(true);
    expect(hidden.hasAttribute(REVEAL_ATTR)).toBe(true);
    // an already visible control needs no help
    expect(plain.hasAttribute(REVEAL_ATTR)).toBe(false);

    // the next step points at something else
    syncReveal([hidden], marked);
    expect(stage.parentElement!.hasAttribute(REVEAL_ATTR)).toBe(false);
    expect(hidden.hasAttribute(REVEAL_ATTR)).toBe(true);

    syncReveal([], marked);
    expect(hidden.hasAttribute(REVEAL_ATTR)).toBe(false);
    expect(marked.size).toBe(0);
  });

  it("is idempotent across frames", () => {
    const { stage } = row();
    const marked = new Set<Element>();
    syncReveal([stage], marked);
    syncReveal([stage], marked);
    expect(marked.size).toBe(1);
  });
});
