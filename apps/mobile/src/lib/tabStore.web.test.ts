/**
 * Tests of the tab's own storage in a browser: what is kept is read back and
 * removed, and a missing or throwing storage gives `null` and does nothing,
 * warning once for reads and once for writes, never with the value.
 *
 * Each test loads the module afresh, so its warnings start unsaid.
 */

import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type MockInstance,
} from "vitest";

type TabStore = typeof import("./tabStore.web");

async function freshStore(storage: unknown): Promise<TabStore> {
  vi.stubGlobal("window", { sessionStorage: storage });
  vi.resetModules();
  return import("./tabStore.web");
}

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => {
      values.clear();
    },
    key: (index) => [...values.keys()][index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
  };
}

function blockedStorage(): Storage {
  const blocked = () => {
    throw new Error("SecurityError: blocked");
  };
  return {
    length: 0,
    clear: blocked,
    key: blocked,
    getItem: blocked,
    setItem: blocked,
    removeItem: blocked,
  };
}

let warn: MockInstance<typeof console.warn>;

beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the tab's storage in a browser", () => {
  it("keeps, reads back and removes a text", async () => {
    const tab = await freshStore(memoryStorage());
    expect(tab.TAB_KEEPS).toBe(true);
    expect(tab.readTab(tab.TAB_KEYS.messageLog)).toBeNull();
    tab.writeTab(tab.TAB_KEYS.messageLog, "kept");
    expect(tab.readTab(tab.TAB_KEYS.messageLog)).toBe("kept");
    expect(tab.readTabChecked(tab.TAB_KEYS.messageLog)).toEqual({
      text: "kept",
      isFailed: false,
    });
    tab.writeTab(tab.TAB_KEYS.messageLog, null);
    expect(tab.readTab(tab.TAB_KEYS.messageLog)).toBeNull();
    expect(warn).not.toHaveBeenCalled();
  });

  it("gives null and does nothing when the storage throws, warning once for reads and once for writes", async () => {
    const tab = await freshStore(blockedStorage());
    for (let i = 0; i < 3; i += 1) {
      expect(tab.readTab(tab.TAB_KEYS.messageLog)).toBeNull();
      expect(() => {
        tab.writeTab(tab.TAB_KEYS.seenNicknames, "secret text");
      }).not.toThrow();
      expect(() => {
        tab.writeTab(tab.TAB_KEYS.seenNicknames, null);
      }).not.toThrow();
    }
    expect(tab.readTabChecked(tab.TAB_KEYS.messageLog)).toEqual({
      text: null,
      isFailed: true,
    });
    const messages = warn.mock.calls.map((call) => call[0] as unknown);
    expect(messages).toEqual([
      "tab storage read failed",
      "tab storage write failed",
    ]);
    expect(JSON.stringify(warn.mock.calls)).not.toContain("secret text");
  });

  it("gives null and does nothing with no storage at all", async () => {
    const tab = await freshStore(undefined);
    expect(tab.readTab(tab.TAB_KEYS.messageLog)).toBeNull();
    expect(() => {
      tab.writeTab(tab.TAB_KEYS.messageLog, "kept");
    }).not.toThrow();
  });
});
