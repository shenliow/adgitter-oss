/** The account popover while on a free trial. */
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
import { setLocale } from "../lib/i18n/index.svelte";

let host: HTMLDivElement;
let app: ReturnType<typeof mount> | undefined;

afterEach(() => {
  if (app) unmount(app);
  host?.remove();
  app = undefined;
});

function render(ends: number | null, onOpenPlans = () => {}) {
  lic.ends = ends;
  host = document.createElement("div");
  document.body.appendChild(host);
  setLocale("en");
  app = mount(UserMenu, {
    target: host,
    props: { status: "signed-in", onOpenPlans },
  });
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

  // A trial user has bought nothing, so there is no subscription to manage.
  it("reads Upgrade and opens the plan page", () => {
    const onOpenPlans = vi.fn();
    const h = render(Date.now() + 86_400_000, onOpenPlans);
    const btn = h.querySelector<HTMLButtonElement>(
      ".actions .btn:not(.ghost)",
    )!;
    expect(btn.textContent).toContain("Upgrade");
    expect(btn.classList.contains("manage")).toBe(false);
    btn.click();
    expect(onOpenPlans).toHaveBeenCalledOnce();
  });

  it("adds no line for a bought plan", () => {
    const h = render(null);
    expect(h.querySelector(".trial-plan")).toBeNull();
    expect(h.querySelector(".star")?.getAttribute("title")).toBe(
      "Current plan: Advance",
    );
  });
});
