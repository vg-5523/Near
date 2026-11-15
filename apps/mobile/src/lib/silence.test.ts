/**
 * Tests of a silence on the room's line: every silence the mockup drew inside
 * a day, against `silenceTicks`, `silenceHeight` and `silenceRects`; and, by
 * hand, the gaps the mockup cannot draw: across midnight, over a day, and at
 * the cap.
 */

import { describe, expect, it } from "vitest";
import { SILENCE_VECTORS } from "./lineageVectors";
import {
  silenceGapMs,
  silenceHeight,
  silenceRects,
  silenceTicks,
} from "./silence";
import type { Rect } from "./rect";

/** `rect` as the table writes one: left, top, width, height. */
function tuple(rect: Rect): readonly number[] {
  return [rect.left, rect.top, rect.width, rect.height];
}

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;

describe("silenceTicks and silenceRects, against the mockup's silences", () => {
  it("has silences to compare", () => {
    expect(SILENCE_VECTORS.length).toBeGreaterThan(0);
  });

  for (const drawn of SILENCE_VECTORS) {
    it(`draws a gap of ${String(drawn.gapMs)} ms as the mockup did`, () => {
      const ticks = silenceTicks(drawn.gapMs);
      expect(ticks).toBe(drawn.ticks);
      expect(silenceHeight(ticks)).toBe(drawn.height);
      const rects = silenceRects(ticks);
      expect(
        rects === null
          ? null
          : {
              left: rects.line.left,
              top: rects.line.top,
              height: rects.line.height,
              borderLeftWidth: rects.line.width,
            },
      ).toEqual(drawn.line);
      expect(rects?.ticks.map(tuple) ?? []).toEqual(drawn.tickRects);
    });
  }
});

describe("silenceTicks and silenceHeight, by hand", () => {
  const cases: readonly (readonly [string, number, number, number | null])[] = [
    ["89 s", 89 * SECOND_MS, 0, null],
    ["90 s", 90 * SECOND_MS, 1, 17],
    ["9 min", 9 * MINUTE_MS, 3, 27],
    ["30 min", 30 * MINUTE_MS, 5, 37],
    ["1 h", HOUR_MS, 6, 42],
    ["8 h", 8 * HOUR_MS, 9, 57],
    ["12.8 h", 12.8 * HOUR_MS, 10, 62],
  ];
  for (const [name, gapMs, ticks, height] of cases) {
    it(`draws ${name} as ${String(ticks)} ticks`, () => {
      expect(silenceTicks(gapMs)).toBe(ticks);
      expect(silenceHeight(silenceTicks(gapMs))).toBe(height);
    });
  }

  it("draws no silence for a gap that runs backwards or is not a number", () => {
    expect(silenceTicks(-HOUR_MS)).toBe(0);
    expect(silenceTicks(Number.NaN)).toBe(0);
  });
});

describe("a silence across midnight and over a day, by hand", () => {
  it("draws a line at 23:59:00 and the next at 00:10:00 the day after as 3 ticks, 27 high", () => {
    const gapMs = silenceGapMs(
      Date.UTC(2026, 10, 14, 23, 59, 0),
      Date.UTC(2026, 10, 15, 0, 10, 0),
    );
    expect(gapMs).toBe(11 * MINUTE_MS);
    expect(silenceTicks(gapMs)).toBe(3);
    expect(silenceHeight(silenceTicks(gapMs))).toBe(27);
  });

  it("draws a gap of 25 hours as 10 ticks, 62 high", () => {
    const gapMs = silenceGapMs(
      Date.UTC(2026, 10, 14, 9, 0, 0),
      Date.UTC(2026, 10, 15, 10, 0, 0),
    );
    expect(gapMs).toBe(25 * HOUR_MS);
    expect(silenceTicks(gapMs)).toBe(10);
    expect(silenceHeight(silenceTicks(gapMs))).toBe(62);
  });
});

describe("a silence at its cap, by hand", () => {
  it("draws a gap of 92,160 s as 10 ticks, 62 high", () => {
    expect(silenceTicks(92_160 * SECOND_MS)).toBe(10);
    expect(silenceHeight(silenceTicks(92_160 * SECOND_MS))).toBe(62);
  });

  it("draws a gap of 200,000 s as 10 ticks, 62 high", () => {
    expect(silenceTicks(200_000 * SECOND_MS)).toBe(10);
    expect(silenceHeight(silenceTicks(200_000 * SECOND_MS))).toBe(62);
  });

  it("draws ten ticks 7 to 52 from the row's top, 24 from its left", () => {
    expect(silenceRects(10)?.ticks.map(tuple)).toEqual(
      [7, 12, 17, 22, 27, 32, 37, 42, 47, 52].map((top) => [24, top, 8, 2]),
    );
  });
});

describe("silenceHeight and silenceRects, for ticks that are not a whole number above 0", () => {
  const notDrawn: readonly (readonly [string, number])[] = [
    ["0", 0],
    ["-1", -1],
    ["1.5", 1.5],
    ["NaN", Number.NaN],
    ["Infinity", Number.POSITIVE_INFINITY],
  ];
  for (const [name, ticks] of notDrawn) {
    it(`draws no silence for ${name} ticks`, () => {
      expect(silenceHeight(ticks)).toBeNull();
      expect(silenceRects(ticks)).toBeNull();
    });
  }

  it("draws 11 ticks and more as the cap's 10, 62 high", () => {
    for (const ticks of [11, 12, 1000]) {
      expect(silenceHeight(ticks)).toBe(62);
      expect(silenceRects(ticks)?.height).toBe(62);
      expect(silenceRects(ticks)?.ticks).toHaveLength(10);
    }
  });
});
