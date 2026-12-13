import type { Page } from "@playwright/test";
import { test, expect } from "./helpers";

test.describe("settings", () => {
  test("has no Webhooks or Hooks tab (both deferred features removed)", async ({
    page,
  }) => {
    await page.getByTitle("Settings").click();
    const modal = page.locator('.modal[role="dialog"]');
    await expect(modal).toBeVisible();

    // Sanity sentinel: the tab strip itself renders.
    await expect(
      modal.locator(".tabs button", { hasText: "General" }),
    ).toBeVisible();
    // 'Hooks' is a substring of 'Webhooks', so one count covers both removals.
    await expect(
      modal.locator(".tabs button", { hasText: "Hooks" }),
    ).toHaveCount(0);
  });

  test("General → hide ghosts removes the ghost commit's row from the graph", async ({
    page,
  }) => {
    const ghostRow = () => page.locator(".subject.ghost");
    await expect(ghostRow()).toBeVisible();

    await page.getByTitle("Settings").click();
    const modal = page.locator('.modal[role="dialog"]');
    await modal
      .locator(".field", { hasText: "Hide unreferenced commits" })
      .locator('input[type="checkbox"]')
      .check();
    await modal.getByRole("button", { name: "OK", exact: true }).click();
    await expect(modal).toBeHidden();

    await expect(ghostRow()).toHaveCount(0);
  });

  test("Personalize → applying the free Midnight theme recolours the graph", async ({
    page,
  }) => {
    const scroller = page.locator(".scroller");
    await page.getByTitle("Settings").click();
    const modal = page.locator('.modal[role="dialog"]');
    await modal.locator(".tabs button", { hasText: "Personalize" }).click();
    // Free themes are always owned → the row offers Apply, never Buy.
    await modal
      .locator(".gt-row", { hasText: "Midnight" })
      .getByRole("button", { name: "Apply" })
      .click();
    await modal.getByRole("button", { name: "OK", exact: true }).click();
    await expect(modal).toBeHidden();

    await expect(scroller).toHaveCSS("background-color", "rgb(17, 24, 39)");
  });

  // Paid themes are not bundled: the bridge's fake theme server
  // (`e2e/fixtures/themeServer.ts`) serves a SYNTHETIC one, `fx-graph`. The mock
  // store owns nothing until it is bought, and the pack is downloaded on the
  // first Apply — the same path a real purchase takes.
  const openPersonalize = async (page: Page) => {
    await page.getByTitle("Settings").click();
    const modal = page.locator('.modal[role="dialog"]');
    await modal.locator(".tabs button", { hasText: "Personalize" }).click();
    return modal;
  };
  const server = (page: Page, cmd: { publish?: string; offline?: boolean }) =>
    page.evaluate(
      (c) =>
        (
          window as unknown as {
            __E2E_INVOKE__: (k: string, a: object) => Promise<unknown>;
          }
        ).__E2E_INVOKE__("e2e_theme_server", c),
      cmd,
    );
  /** Buy (mock grant) + Apply + OK the synthetic paid theme. */
  const buyAndApply = async (page: Page) => {
    const modal = await openPersonalize(page);
    const row = modal.locator(".gt-row", { hasText: "Fixture Graph" });
    await row.getByRole("button", { name: "Buy" }).click();
    await row.getByRole("button", { name: "Apply" }).click();
    await modal.getByRole("button", { name: "OK", exact: true }).click();
    await expect(modal).toBeHidden();
  };

  test("Personalize → buying then applying a store theme downloads and themes the graph", async ({
    page,
  }) => {
    // Default theme draws plain <circle> nodes; a themed pack draws each node
    // as a currentColor-tinted <g> inside .nodes.
    const themedNodes = () => page.locator("svg.rails .nodes g");
    await expect(themedNodes()).toHaveCount(0);

    await buyAndApply(page);

    expect(await themedNodes().count()).toBeGreaterThan(0);
    await expect(page.locator(".scroller")).toHaveCSS(
      "background-color",
      "rgb(10, 20, 30)",
    );
  });

  test("Personalize → a theme changed server-side offers Update, which re-applies it live", async ({
    page,
  }) => {
    const scroller = page.locator(".scroller");
    await buyAndApply(page);
    await expect(scroller).toHaveCSS("background-color", "rgb(10, 20, 30)");

    // Nothing to update yet.
    let modal = await openPersonalize(page);
    const row = () => modal.locator(".gt-row", { hasText: "Fixture Graph" });
    await expect(row().locator("[data-gt-update]")).toHaveCount(0);
    await modal.getByRole("button", { name: "Cancel" }).click();

    // The server ships a new version; the catalogue is re-read on open.
    await server(page, { publish: "fx-graph" });
    modal = await openPersonalize(page);
    await expect(row().locator("[data-gt-update-badge]")).toHaveText(
      "Update available",
    );
    // No auto-update: the applied pack is still the old one.
    await expect(scroller).toHaveCSS("background-color", "rgb(10, 20, 30)");

    await row().getByRole("button", { name: "Update" }).click();
    // Live re-apply (the modal is still open) and the action is gone.
    await expect(scroller).toHaveCSS("background-color", "rgb(40, 50, 60)");
    await expect(row().locator("[data-gt-update]")).toHaveCount(0);
    await expect(row().locator("[data-gt-update-badge]")).toHaveCount(0);
  });

  test("Personalize → a failed Update says why and keeps the current theme", async ({
    page,
  }) => {
    const scroller = page.locator(".scroller");
    await buyAndApply(page);
    await server(page, { publish: "fx-graph" });
    await server(page, { offline: true });

    const modal = await openPersonalize(page);
    const row = modal.locator(".gt-row", { hasText: "Fixture Graph" });
    await row.getByRole("button", { name: "Update" }).click();

    await expect(row.locator("[data-gt-notice]")).toContainText(
      "Couldn't download this theme",
    );
    await expect(scroller).toHaveCSS("background-color", "rgb(10, 20, 30)");
    // Still offered: the cached pack is untouched, so a retry is possible.
    await expect(row.getByRole("button", { name: "Update" })).toBeVisible();

    // Back online: the retry succeeds.
    await server(page, { offline: false });
    await row.getByRole("button", { name: "Update" }).click();
    await expect(scroller).toHaveCSS("background-color", "rgb(40, 50, 60)");
  });

  test("main-screen Log Anytime toggle flips the Enable setting", async ({
    page,
  }) => {
    // The tutorial target id, not `.log-anytime`: in a paid build entitled to
    // background Log Anytime the plain button is replaced by a split button,
    // which keeps the id and aria-pressed but not that class.
    const btn = page.locator(
      '.toolbar button[data-tutorial="toolbar-log-anytime"]',
    );
    await expect(btn).toHaveAttribute("aria-pressed", "false");
    await btn.click();
    await expect(btn).toHaveAttribute("aria-pressed", "true");

    // The Log Anytime settings panel reflects the toolbar toggle.
    await page.getByTitle("Settings").click();
    const modal = page.locator('.modal[role="dialog"]');
    await modal.locator(".tabs button", { hasText: "Log Anytime" }).click();
    await expect(
      modal
        .locator("label.row", { hasText: "Enable Log Anytime" })
        .locator('input[type="checkbox"]'),
    ).toBeChecked();
  });

  // #3: at a short viewport the theme list used to shrink below its rows
  // (clipping them) and the outer .body scrolled too, so the list could not
  // be scrolled.
  test.describe("Personalize on a short viewport", () => {
    test.use({ viewport: { width: 1280, height: 470 } });

    test("theme list is never clipped and scrolls inside the panel", async ({
      page,
    }) => {
      const modal = await openPersonalize(page);
      const list = modal.locator(".gt-list");
      const rows = modal.locator(".gt-row");
      await expect(rows.first()).toBeVisible();

      // (a) no row is clipped by the list.
      const clipped = await rows.evaluateAll((els) => {
        const list = els[0].closest(".gt-list") as HTMLElement;
        const lb = list.getBoundingClientRect().bottom;
        return els.filter((e) => e.getBoundingClientRect().bottom > lb + 1)
          .length;
      });
      expect(clipped).toBe(0);
      expect(
        await list.evaluate((e) => e.scrollHeight - e.clientHeight),
      ).toBeLessThanOrEqual(1);

      // (b) scrolled to the end, the last row is fully inside .left.
      const left = modal.locator(".left");
      await left.evaluate((e) => {
        e.scrollTop = e.scrollHeight;
      });
      const inside = await page.evaluate(() => {
        const l = document
          .querySelector(".modal .left")!
          .getBoundingClientRect();
        const all = document.querySelectorAll(".modal .gt-row");
        const r = all[all.length - 1].getBoundingClientRect();
        return r.top >= l.top - 1 && r.bottom <= l.bottom + 1;
      });
      expect(inside).toBe(true);

      // (c) the outer body does not scroll.
      const bodyOverflow = await modal
        .locator(".body")
        .evaluate((e) => e.scrollHeight - e.clientHeight);
      expect(bodyOverflow).toBeLessThanOrEqual(1);

      // (d) the scope hint stays visible above the panel.
      await expect(modal.locator(".scope-hint")).toBeVisible();
    });
  });
});
