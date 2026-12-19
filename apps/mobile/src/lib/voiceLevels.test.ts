import { VOICE_BARS, VOICE_BAR_MAX } from "@proximity/shared/protocol";
import { describe, expect, it } from "vitest";
import { barsOf, levelOf, playedBars, pressedMs } from "./voiceLevels";

describe("a voice memo's waveform", () => {
  it("draws a quiet room as nothing, a close voice as the tallest bar, and no reading as nothing", () => {
    expect([-160, -50, -29, -8, 0, undefined, Number.NaN].map(levelOf)).toEqual(
      [0, 0, 8, VOICE_BAR_MAX, VOICE_BAR_MAX, 0, 0],
    );
  });

  it("has its bars whatever the length, each as loud as the loudest of its part", () => {
    const long = Array.from({ length: 10 * VOICE_BARS }, (_, i) =>
      i % 10 === 4 ? Math.floor(i / 10) % 16 : 0,
    );
    expect(barsOf(long)).toEqual(
      Array.from({ length: VOICE_BARS }, (_, bar) => bar % 16),
    );
    expect(barsOf([3, 9])).toEqual([
      ...Array.from({ length: VOICE_BARS / 2 }, () => 3),
      ...Array.from({ length: VOICE_BARS / 2 }, () => 9),
    ]);
    expect(barsOf([])).toEqual(Array.from({ length: VOICE_BARS }, () => 0));
  });

  it("is played up to where the sound is, never past its end", () => {
    expect(
      [0, 6_000, 12_000, 12_400].map((atMs) => playedBars(atMs, 12_000)),
    ).toEqual([0, VOICE_BARS / 2, VOICE_BARS, VOICE_BARS]);
  });

  it("is pressed at the part of the memo drawn there, and at its end a little before it", () => {
    expect(
      [-3, 0, 50, 150, 199, 200, 230].map((x) => pressedMs(x, 200, 12_000)),
    ).toEqual([0, 0, 3_000, 9_000, 11_750, 11_750, 11_750]);
    expect(pressedMs(200, 200, 200)).toBe(0);
    expect(pressedMs(10, 0, 12_000)).toBe(0);
  });
});
