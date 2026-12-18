import { describe, it, expect, vi, beforeEach } from "vitest";

const files = new Map<string, Map<string, unknown>>();
vi.mock("@tauri-apps/plugin-store", () => ({
  load: vi.fn(async (file: string) => ({
    get: vi.fn(async (k: string) => files.get(file)?.get(k)),
    set: vi.fn(async (k: string, v: unknown) => {
      if (!files.has(file)) files.set(file, new Map());
      files.get(file)!.set(k, v);
    }),
    delete: vi.fn(async (k: string) => files.get(file)?.delete(k) ?? false),
    onKeyChange: vi.fn(async () => () => {}),
  })),
}));

const kc = new Map<string, string>();
let kcBroken = false;
vi.mock("./ipc", () => ({
  gitPatGet: vi.fn(async (p: string | null) => {
    if (kcBroken) throw { code: "KEYCHAIN_UNAVAILABLE", message: "no backend" };
    return kc.get(p ?? "global") ?? null;
  }),
  gitPatSet: vi.fn(async (p: string | null, t: string) => {
    if (kcBroken) throw { code: "KEYCHAIN_UNAVAILABLE", message: "no backend" };
    if (t) kc.set(p ?? "global", t);
    else kc.delete(p ?? "global");
  }),
}));

import { gitPatSet } from "./ipc";
import { loadRepoAccessToken, setRepoAccessToken } from "./repoSecrets";
import { loadSettings, saveSettings, DEFAULT_SETTINGS } from "./settings";
import { resetKeychainFallbackWarning } from "./keychainFallback";

const REPO = "/work/repo";
const secrets = () => files.get("repo-secrets.json");
const stored = () =>
  files.get("settings.json")?.get("settings") as
    | { general: { accessToken: string } }
    | undefined;

beforeEach(() => {
  files.clear();
  kc.clear();
  kcBroken = false;
  resetKeychainFallbackWarning();
  vi.mocked(gitPatSet).mockClear();
});

describe("repo token", () => {
  it("migrates a plaintext entry to the keychain and deletes it", async () => {
    files.set("repo-secrets.json", new Map([[REPO, { accessToken: "old" }]]));
    expect(await loadRepoAccessToken(REPO)).toBe("old");
    expect(kc.get(REPO)).toBe("old");
    expect(secrets()?.has(REPO)).toBe(false);
  });

  it("keeps the plaintext copy and works from it when the keychain fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    kcBroken = true;
    files.set("repo-secrets.json", new Map([[REPO, { accessToken: "old" }]]));
    expect(await loadRepoAccessToken(REPO)).toBe("old");
    expect(await loadRepoAccessToken(REPO)).toBe("old");
    expect(secrets()?.get(REPO)).toEqual({ accessToken: "old" });
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("save goes to the keychain, not the store; empty clears", async () => {
    await setRepoAccessToken(REPO, "new");
    expect(kc.get(REPO)).toBe("new");
    expect(secrets()?.has(REPO) ?? false).toBe(false);
    expect(await loadRepoAccessToken(REPO)).toBe("new");
    await setRepoAccessToken(REPO, "");
    expect(kc.has(REPO)).toBe(false);
    expect(await loadRepoAccessToken(REPO)).toBe("");
  });

  it("save falls back to plaintext when the keychain fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    kcBroken = true;
    await setRepoAccessToken(REPO, "new");
    expect(secrets()?.get(REPO)).toEqual({ accessToken: "new" });
    expect(await loadRepoAccessToken(REPO)).toBe("new");
  });
});

describe("global token", () => {
  it("migrates settings.json plaintext to the keychain and rewrites without it", async () => {
    files.set(
      "settings.json",
      new Map([
        [
          "settings",
          {
            ...DEFAULT_SETTINGS,
            general: { ...DEFAULT_SETTINGS.general, accessToken: "glob" },
          },
        ],
      ]),
    );
    const s = await loadSettings();
    expect(s.general.accessToken).toBe("glob");
    expect(kc.get("global")).toBe("glob");
    expect(stored()?.general.accessToken).toBe("");
  });

  it("loads the token from the keychain", async () => {
    kc.set("global", "from-kc");
    expect((await loadSettings()).general.accessToken).toBe("from-kc");
  });

  it("keeps plaintext when the keychain write fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    kcBroken = true;
    files.set(
      "settings.json",
      new Map([
        [
          "settings",
          {
            ...DEFAULT_SETTINGS,
            general: { ...DEFAULT_SETTINGS.general, accessToken: "glob" },
          },
        ],
      ]),
    );
    const s = await loadSettings();
    expect(s.general.accessToken).toBe("glob");
    expect(stored()?.general.accessToken).toBe("glob");
  });

  it("saveSettings writes the token to the keychain and never to settings.json", async () => {
    const s = {
      ...DEFAULT_SETTINGS,
      general: { ...DEFAULT_SETTINGS.general, accessToken: "secret" },
    };
    await saveSettings(s);
    expect(kc.get("global")).toBe("secret");
    expect(JSON.stringify(stored())).not.toContain("secret");
    expect(stored()?.general.accessToken).toBe("");
  });
});
