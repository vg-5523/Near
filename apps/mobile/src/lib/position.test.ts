/**
 * Tests of the position store's own reading of the location library
 * (`docs/specs/008-rough-positions.md`): the figure it takes from a reading and
 * the precision it takes from the permission; and whether the location
 * question is still ahead, as the store reads it when it loads. Through
 * `loadPositionStore` with the library, React Native's platform and the
 * storage replaced by fakes.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

/** What the fake library answers, set by each test. */
const library = vi.hoisted(() => ({
  permission: {
    status: "granted",
    granted: true,
    canAskAgain: true,
    expires: "never",
    android: { accuracy: "fine" },
  },
  accuracy: 30,
  /** How often the permission has been read without asking. */
  permissionReads: 0,
  /** What the fake storage holds, by key. */
  stored: new Map<string, string>(),
}));

vi.mock("expo-location", () => ({
  Accuracy: {
    Lowest: 1,
    Low: 2,
    Balanced: 3,
    High: 4,
    Highest: 5,
    BestForNavigation: 6,
  },
  getForegroundPermissionsAsync: () => {
    library.permissionReads += 1;
    return Promise.resolve(library.permission);
  },
  requestForegroundPermissionsAsync: () => Promise.resolve(library.permission),
  getCurrentPositionAsync: () =>
    Promise.resolve({
      coords: {
        latitude: 48.8566,
        longitude: 2.3522,
        accuracy: library.accuracy,
      },
      timestamp: Date.now(),
    }),
  getProviderStatusAsync: () => Promise.resolve({}),
  hasServicesEnabledAsync: () => Promise.resolve(true),
  getLastKnownPositionAsync: () => Promise.resolve(null),
}));

vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: (key: string) => Promise.resolve(library.stored.get(key) ?? null),
    setItem: () => Promise.resolve(),
    removeItem: () => Promise.resolve(),
  },
}));

const { loadPositionStore } = await import("./position");
const { STORAGE_KEYS } = await import("./storage");
const { DEVICE_PERMISSION } = await import("./devicePermission.native");

const NO_ADDRESS = { userId: null, position: null, ignored: [] };

describe("loadPositionStore reading the location library", () => {
  beforeEach(() => {
    library.permission = {
      status: "granted",
      granted: true,
      canAskAgain: true,
      expires: "never",
      android: { accuracy: "fine" },
    };
    library.accuracy = 30;
  });

  it("spec 008 cases 1 and 2: takes the reading's own figure from the library", async () => {
    const store = await loadPositionStore(NO_ADDRESS, 500, DEVICE_PERMISSION);
    await expect(store.choose()).resolves.toMatchObject({
      kind: "position",
      source: "device",
    });
    library.accuracy = 800;
    await expect(store.choose()).resolves.toEqual({ kind: "tooRough" });
    await expect(store.chooseWithoutAsking()).resolves.toEqual({
      kind: "tooRough",
    });
  });

  it("spec 008 case 11: takes the permission's precision from the library", async () => {
    library.permission = {
      ...library.permission,
      android: { accuracy: "coarse" },
    };
    library.accuracy = 2_000;
    const store = await loadPositionStore(NO_ADDRESS, 500, DEVICE_PERMISSION);
    await expect(store.choose()).resolves.toEqual({ kind: "needsPrecise" });
    await expect(store.chooseWithoutAsking()).resolves.toEqual({
      kind: "needsPrecise",
    });
  });

  it("judges by the limit it is handed", async () => {
    library.accuracy = 800;
    const store = await loadPositionStore(NO_ADDRESS, 1_000, DEVICE_PERMISSION);
    await expect(store.choose()).resolves.toMatchObject({ kind: "position" });
  });
});

describe("loadPositionStore and the location question ahead", () => {
  beforeEach(() => {
    library.permission = {
      status: "undetermined",
      granted: false,
      canAskAgain: true,
      expires: "never",
      android: { accuracy: "none" },
    };
    library.permissionReads = 0;
    library.stored.clear();
  });

  it("reads the question as ahead when the permission was never asked, until the first choice, which asks", async () => {
    const store = await loadPositionStore(NO_ADDRESS, 500, DEVICE_PERMISSION);
    expect(store.isQuestionAhead()).toBe(true);
    await store.chooseWithoutAsking();
    expect(store.isQuestionAhead()).toBe(true);
    await store.choose();
    expect(store.isQuestionAhead()).toBe(false);
  });

  it("reads no question ahead once the permission is granted, or refused for good", async () => {
    library.permission = {
      ...library.permission,
      status: "granted",
      granted: true,
    };
    expect(
      (
        await loadPositionStore(NO_ADDRESS, 500, DEVICE_PERMISSION)
      ).isQuestionAhead(),
    ).toBe(false);
    library.permission = {
      ...library.permission,
      status: "denied",
      granted: false,
      canAskAgain: false,
    };
    expect(
      (
        await loadPositionStore(NO_ADDRESS, 500, DEVICE_PERMISSION)
      ).isQuestionAhead(),
    ).toBe(false);
  });

  it("reads nothing, and no question ahead, with the address's made-up position", async () => {
    const store = await loadPositionStore(
      { ...NO_ADDRESS, position: { lat: 48.8566, lng: 2.3522 } },
      500,
      DEVICE_PERMISSION,
    );
    expect(store.isQuestionAhead()).toBe(false);
    expect(library.permissionReads).toBe(0);
  });

  it("reads nothing, and no question ahead, with a made-up position saved on this device", async () => {
    library.stored.set(
      STORAGE_KEYS.savedPosition,
      JSON.stringify({ lat: 48.8566, lng: 2.3522 }),
    );
    const store = await loadPositionStore(NO_ADDRESS, 500, DEVICE_PERMISSION);
    expect(store.saved()).not.toBeNull();
    expect(store.isQuestionAhead()).toBe(false);
    expect(library.permissionReads).toBe(0);
  });
});
