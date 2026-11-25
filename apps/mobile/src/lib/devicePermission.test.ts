/**
 * Tests of the two twins of the location permission, each imported by its
 * exact name: the same names on both, Try again only in a browser, a phone
 * asking through the system as before, and the browser asking by its own
 * call whatever the Permissions API says.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

const library = vi.hoisted(() => ({
  requested: 0,
  read: 0,
  answer: { status: "denied", granted: false, canAskAgain: true },
}));

vi.mock("expo-location", () => ({
  requestForegroundPermissionsAsync: () => {
    library.requested += 1;
    return Promise.resolve(library.answer);
  },
  getForegroundPermissionsAsync: () => {
    library.read += 1;
    return Promise.resolve(library.answer);
  },
}));

const nativePermission = await import("./devicePermission.native");
const webPermission = await import("./devicePermission.web");

const noRecord = () => () => undefined;

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("devicePermission twins", () => {
  it("export the same names", () => {
    expect(Object.keys(webPermission).sort()).toEqual(
      Object.keys(nativePermission).sort(),
    );
  });

  it("offer Try again in a browser and not on a phone", () => {
    expect(webPermission.canAskLocationAgain).toBe(true);
    expect(nativePermission.canAskLocationAgain).toBe(false);
  });

  it("on a phone, ask and read through the system's permission, unchanged", async () => {
    await expect(
      nativePermission.DEVICE_PERMISSION.ask(noRecord),
    ).resolves.toEqual({ isGranted: false, precision: "unknown" });
    await nativePermission.DEVICE_PERMISSION.read(noRecord);
    expect(library).toMatchObject({ requested: 1, read: 1 });
  });

  it("in a browser, ask by the browser's own call when the Permissions API says denied, and record it", async () => {
    const getCurrentPosition = vi.fn(
      (success: (fix: unknown) => void): void => {
        success({
          coords: { latitude: 1, longitude: 2, accuracy: 10 },
          timestamp: 0,
        });
      },
    );
    vi.stubGlobal("navigator", {
      permissions: {
        query: () => Promise.resolve({ state: "denied" }),
      },
      geolocation: { getCurrentPosition },
    });
    const ended = vi.fn();
    const record = vi.fn(() => ended);
    await expect(webPermission.DEVICE_PERMISSION.ask(record)).resolves.toEqual({
      isGranted: true,
      precision: "unknown",
    });
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith("ask");
    expect(ended).toHaveBeenCalledWith(
      expect.objectContaining({
        answer: "granted",
        isBrowserCallMade: true,
        permissionsApi: { kind: "state", state: "denied" },
      }),
    );
    expect(library.requested).toBe(1);
  });
});
