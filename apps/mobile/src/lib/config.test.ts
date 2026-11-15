/**
 * Tests of the app's settings that are not read from the environment, with
 * Expo's constants and React Native's platform replaced by fakes.
 */

import { describe, expect, it, vi } from "vitest";

vi.mock("expo-constants", () => ({ default: {} }));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));

const { appConfig } = await import("./config");

describe("appConfig", () => {
  it("spec 008 Settings: MAX_POSITION_ERROR starts at 500 m", () => {
    expect(appConfig.maxPositionErrorM).toBe(500);
  });
});
