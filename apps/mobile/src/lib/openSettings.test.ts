/**
 * Tests of opening the phone's settings: the phone's file through a stand-in
 * for React Native's `Linking`, and the web build's twin, which must export
 * the same names and never offer the key.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

const linking = vi.hoisted(() => ({
  openSettings: vi.fn<() => Promise<void>>(),
}));

vi.mock("react-native", () => ({ Linking: linking }));

const warned = vi.hoisted(() => [] as string[]);

vi.mock("./log", () => {
  const logger = {
    child: () => logger,
    error: () => undefined,
    warn: (message: string) => {
      warned.push(message);
    },
    info: () => undefined,
    debug: () => undefined,
  };
  return { log: logger };
});

const nativeSettings = await import("./openSettings.native");
const webSettings = await import("./openSettings.web");

beforeEach(() => {
  linking.openSettings.mockReset();
  warned.length = 0;
});

describe("openSettings on a phone", () => {
  it("offers the key", () => {
    expect(nativeSettings.canOpenSettings).toBe(true);
  });

  it("opens the system's settings page for the app, once a press", () => {
    linking.openSettings.mockResolvedValue(undefined);
    nativeSettings.openSettings();
    expect(linking.openSettings).toHaveBeenCalledTimes(1);
    expect(warned).toEqual([]);
  });

  it("logs a failure to open it and lets nothing escape", async () => {
    linking.openSettings.mockRejectedValue(new Error("no activity"));
    nativeSettings.openSettings();
    await vi.waitFor(() => {
      expect(warned).toEqual(["settings could not be opened"]);
    });
  });

  it("logs a native module that is missing, which throws at once, and lets nothing escape", () => {
    linking.openSettings.mockImplementation(() => {
      throw new Error("Got unexpected null");
    });
    expect(() => {
      nativeSettings.openSettings();
    }).not.toThrow();
    expect(warned).toEqual(["settings could not be opened"]);
  });
});

describe("openSettings in the web build", () => {
  it("exports the same names as its twin for phones", () => {
    expect(Object.keys(webSettings).sort()).toEqual(
      Object.keys(nativeSettings).sort(),
    );
  });

  it("offers no key, and opening does nothing", () => {
    expect(webSettings.canOpenSettings).toBe(false);
    webSettings.openSettings();
    expect(linking.openSettings).not.toHaveBeenCalled();
  });
});
