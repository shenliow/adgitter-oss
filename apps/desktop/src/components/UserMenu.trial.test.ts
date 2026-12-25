/** The account popover's plan line while on a free trial. */
import { describe, it, expect, vi, afterEach } from "vitest";
import { mount, unmount, flushSync } from "svelte";

const lic = vi.hoisted(() => ({ ends: null as number | null }));
vi.mock("../lib/license.svelte", () => ({
  getPlan: () => "advance",
  onTrial: () => lic.ends !== null,
  trialEndsMs: () => lic.ends,
  refreshEntitlement: async () => {},
}));
vi.mock("../lib/trialAvailable", () => ({ trialUiAvailable: () => true }));

import UserMenu from "./UserMenu.svelte";

let host: HTMLDivElement;
let app: ReturnType<typeof mount> | undefined;

afterEach(() => {
  if (app) unmount(app);
  host?.remove();
  app = undefined;
});

function render(ends: number | null) {
  lic.ends = ends;
  host = document.createElement("div");
  document.body.appendChild(host);
  app = mount(UserMenu, { target: host, props: { status: "signed-in" } });
  flushSync();
  return host;
}

describe("UserMenu free trial", () => {
  it("shows the days left", () => {
    const h = render(Date.now() + 4.5 * 86_400_000);
    const line = "Current plan: Advance (trial · 5 days left)";
    expect(h.querySelector(".trial-plan")?.textContent).toBe(line);
    expect(h.querySelector(".star")?.getAttribute("title")).toBe(line);
  });

  it("adds no line for a bought plan", () => {
    const h = render(null);
    expect(h.querySelector(".trial-plan")).toBeNull();
    expect(h.querySelector(".star")?.getAttribute("title")).toBe(
      "Current plan: Advance",
    );
  });
});
