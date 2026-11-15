/**
 * Tests of the recording trial's readout figures (DIAG(audio-trial)).
 */

import { describe, expect, it } from "vitest";
import {
  bytesPerSecond,
  bytesPerSecondAt,
  extensionOf,
  failureText,
} from "./audioTrialReadout";

describe("bytesPerSecondAt", () => {
  it("turns a bit rate into bytes per second", () => {
    expect(bytesPerSecondAt(128_000)).toBe(16_000);
    expect(bytesPerSecondAt(12)).toBe(2);
  });
});

describe("failureText", () => {
  it("gives an error's code before its message", () => {
    const error = Object.assign(new Error("Recording not allowed"), {
      code: "ERR_RECORDING_DISABLED",
    });
    expect(failureText(error)).toBe(
      "ERR_RECORDING_DISABLED: Recording not allowed",
    );
  });

  it("gives an error's message alone when it has no code", () => {
    expect(
      failureText(new Error("Cannot find native module 'ExpoAudio'")),
    ).toBe("Cannot find native module 'ExpoAudio'");
  });

  it("gives a value that is not an error as it is", () => {
    expect(failureText("no input")).toBe("no input");
  });
});

describe("extensionOf", () => {
  it("reads the extension of a file address", () => {
    expect(
      extensionOf(
        "file:///data/user/0/host.exp.exponent/cache/Audio/audio-trial.m4a",
      ),
    ).toBe(".m4a");
  });

  it("reads past a query and ignores dots in folder names", () => {
    expect(extensionOf("file:///a.b/c/clip.caf?x=1")).toBe(".caf");
    expect(extensionOf("file:///a.b/c/clip")).toBeNull();
  });

  it("finds none in a name that only starts with a dot", () => {
    expect(extensionOf("file:///c/.hidden")).toBeNull();
  });
});

describe("bytesPerSecond", () => {
  it("divides the size by the length in seconds", () => {
    expect(bytesPerSecond(160_000, 10_000)).toBe(16_000);
  });

  it("is unknown without a size or a length above zero", () => {
    expect(bytesPerSecond(null, 10_000)).toBeNull();
    expect(bytesPerSecond(160_000, null)).toBeNull();
    expect(bytesPerSecond(0, 10_000)).toBeNull();
    expect(bytesPerSecond(160_000, 0)).toBeNull();
  });
});
