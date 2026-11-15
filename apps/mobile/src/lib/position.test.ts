/**
 * Tests of the position store's own reading of the location library
 * (`docs/specs/008-rough-positions.md`): the figure it takes from a reading and
 * the precision it takes from the permission, through `loadPositionStore` with
 * the library, React Native's platform and the storage replaced by fakes.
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
  getForegroundPermissionsAsync: () => Promise.resolve(library.permission),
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
    getItem: () => Promise.resolve(null),
    setItem: () => Promise.resolve(),
    removeItem: () => Promise.resolve(),
  },
}));

const { loadPositionStore } = await import("./position");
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
