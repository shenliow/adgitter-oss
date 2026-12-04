import { describe, it, expect, vi, afterEach } from "vitest";
import { mount, unmount, flushSync } from "svelte";

// A free build: the paid partition is absent, so `pro` is null.
vi.mock("../lib/pro", () => ({ pro: null }));

import Toolbar from "./Toolbar.svelte";

let host: HTMLDivElement;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let app: any;
afterEach(() => {
  if (app) unmount(app);
  host?.remove();
});

describe("Toolbar without the paid partition", () => {
  it("keeps the plain Log Anytime button even when told background is available", () => {
    host = document.createElement("div");
    document.body.appendChild(host);
    const onToggleLogAnytime = vi.fn();
    app = mount(Toolbar, {
      target: host,
      props: { logBackgroundAvailable: true, onToggleLogAnytime },
    });
    flushSync();
    const btn = host.querySelector<HTMLButtonElement>(
      'button[title="Log Anytime"]',
    )!;
    expect(btn.classList.contains("round")).toBe(true);
    expect(host.querySelectorAll(".split")).toHaveLength(1); // Push only
    btn.click();
    expect(onToggleLogAnytime).toHaveBeenCalledOnce();
  });
});
