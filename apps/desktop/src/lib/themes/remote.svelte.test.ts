/**
 * Launch behaviour for a persisted theme that is not bundled (someone upgrading
 * from a build that shipped it): try the network; on failure render the default
 * WITHOUT touching the saved choice; retry after a catalogue refresh / sign-in.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

const ipc = vi.hoisted(() => ({
  themeCatalog: vi.fn(),
  themePack: vi.fn(),
  themePackUpdate: vi.fn(),
}));
vi.mock("../ipc", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../ipc")>();
  return { ...actual, ...ipc };
});

import {
  restorePersistedTheme,
  retryUnresolvedThemes,
  loadCatalog,
  updateThemePack,
  ThemeLoadError,
  __resetRemoteCatalog,
} from "./remote.svelte";
import {
  resolveGraphThemePack,
  __resetRemoteGraphThemePacks,
} from "../graphTheme";
import { resolveThemePack, __resetRemoteThemePacks, THEMES } from "../theme";
import { DEFAULT_SETTINGS, type PersonalizeSettings } from "../settings";

const graphPayload = (background = "#123456") => ({
  id: "fx-late",
  kind: "graph" as const,
  name: "Late",
  checksum: "sha256:late",
  pack: { background },
});
const offline = { code: "THEME_UNAVAILABLE", message: "offline" };

beforeEach(() => {
  ipc.themeCatalog.mockReset().mockResolvedValue({ version: "", themes: [] });
  ipc.themePack.mockReset();
  ipc.themePackUpdate.mockReset();
  __resetRemoteCatalog();
  __resetRemoteGraphThemePacks();
  __resetRemoteThemePacks();
});

describe("restorePersistedTheme (launch)", () => {
  it("never touches the network for a built-in", async () => {
    await restorePersistedTheme("default", "app");
    await restorePersistedTheme("dark", "app");
    await restorePersistedTheme("midnight", "graph");
    expect(ipc.themePack).not.toHaveBeenCalled();
  });

  it("downloads a persisted non-built-in theme with no cached pack and registers it", async () => {
    ipc.themePack.mockResolvedValue(graphPayload());
    expect(resolveGraphThemePack("fx-late").id).toBe("default");

    await restorePersistedTheme("fx-late", "graph");

    expect(ipc.themePack).toHaveBeenCalledWith("fx-late");
    expect(resolveGraphThemePack("fx-late").background).toBe("#123456");
  });

  it("offline: renders the default and leaves the saved choice untouched", async () => {
    ipc.themePack.mockRejectedValue(offline);
    const saved: PersonalizeSettings = {
      ...DEFAULT_SETTINGS.personalize,
      theme: "fx-late-app",
      graphTheme: "fx-late",
    };
    const before = structuredClone(saved);

    await restorePersistedTheme(saved.graphTheme, "graph");
    await restorePersistedTheme(saved.theme, "app");

    // Rendering falls back…
    expect(resolveGraphThemePack(saved.graphTheme).id).toBe("default");
    expect(resolveThemePack(saved.theme)).toBe(THEMES[0]);
    // …and nothing rewrote the persisted selection.
    expect(saved).toEqual(before);
  });

  it("retries after the next catalogue refresh and then applies the saved theme", async () => {
    ipc.themePack.mockRejectedValueOnce(offline);
    await restorePersistedTheme("fx-late", "graph");
    expect(resolveGraphThemePack("fx-late").id).toBe("default");

    ipc.themePack.mockResolvedValue(graphPayload());
    await loadCatalog(true);
    // loadCatalog fires the retry without awaiting it.
    await vi.waitFor(() =>
      expect(resolveGraphThemePack("fx-late").background).toBe("#123456"),
    );
  });

  it("retries on demand (sign-in) and stops retrying once resolved", async () => {
    ipc.themePack.mockRejectedValueOnce({
      code: "NOT_SIGNED_IN",
      message: "x",
    });
    await restorePersistedTheme("fx-late", "graph");
    ipc.themePack.mockResolvedValue(graphPayload());

    await retryUnresolvedThemes();
    expect(resolveGraphThemePack("fx-late").background).toBe("#123456");

    ipc.themePack.mockClear();
    await retryUnresolvedThemes();
    expect(ipc.themePack).not.toHaveBeenCalled();
  });

  it("does not start a second download while one is in flight", async () => {
    let resolve!: (v: unknown) => void;
    ipc.themePack.mockReturnValue(new Promise((r) => (resolve = r)));
    const a = restorePersistedTheme("fx-late", "graph");
    const b = restorePersistedTheme("fx-late", "graph");
    resolve(graphPayload());
    await Promise.all([a, b]);
    expect(ipc.themePack).toHaveBeenCalledTimes(1);
  });
});

describe("updateThemePack", () => {
  it("replaces the registered pack on success", async () => {
    ipc.themePack.mockResolvedValue(graphPayload("#111111"));
    await restorePersistedTheme("fx-late", "graph");
    ipc.themePackUpdate.mockResolvedValue(graphPayload("#222222"));

    await updateThemePack("fx-late");

    expect(resolveGraphThemePack("fx-late").background).toBe("#222222");
  });

  it("on failure keeps the registered pack and throws a typed error", async () => {
    ipc.themePack.mockResolvedValue(graphPayload("#111111"));
    await restorePersistedTheme("fx-late", "graph");
    ipc.themePackUpdate.mockRejectedValue({
      code: "THEME_REJECTED",
      message: "bad",
    });

    const err = await updateThemePack("fx-late").catch((e) => e);

    expect(err).toBeInstanceOf(ThemeLoadError);
    expect(err.messageKey).toBe("themeStore.error.rejected");
    expect(resolveGraphThemePack("fx-late").background).toBe("#111111");
  });
});
