/**
 * Tests of the age gauge: every age the mockup drew, against `gaugeOf` and
 * `gaugeRects`; and four ages worked out by hand.
 */

import { describe, expect, it } from "vitest";
import { gaugeOf, gaugeRects, type GaugeUnitName } from "./ageGauge";
import { GAUGE_VECTORS } from "./lineageVectors";
import type { Rect } from "./rect";

/** `rect` as the table writes one: left, top, width, height. */
function tuple(rect: Rect): readonly number[] {
  return [rect.left, rect.top, rect.width, rect.height];
}

/** A unit's name as the mockup's script spells it. */
const MOCKUP_UNIT: Readonly<Record<GaugeUnitName, string>> = {
  week: "week",
  day: "day",
  sixHours: "quarter",
  hour: "hour",
  tenMinutes: "ten",
};

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

describe("gaugeOf and gaugeRects, against the mockup's gauges", () => {
  it("has gauges to compare", () => {
    expect(GAUGE_VECTORS.length).toBeGreaterThan(0);
  });

  for (const drawn of GAUGE_VECTORS) {
    it(`draws a room ${String(drawn.ageMs)} ms old as the mockup did`, () => {
      const gauge = gaugeOf(drawn.ageMs);
      const rects = gaugeRects(gauge);
      expect({
        unit: gauge.unit === null ? null : MOCKUP_UNIT[gauge.unit],
        count: gauge.count,
        line: rects.line,
        cap: tuple(rects.cap),
        pieces: rects.pieces.map((p) => ({
          unit: MOCKUP_UNIT[p.unit],
          rect: tuple(p.rect),
          stamps: p.marks.map(tuple),
        })),
        squares: rects.squares.map(tuple),
      }).toEqual({
        unit: drawn.unit,
        count: drawn.count,
        line: {
          left: drawn.line.left,
          top: drawn.line.top,
          width: drawn.line.width,
        },
        cap: drawn.cap,
        pieces: drawn.pieces,
        squares: drawn.squares,
      });
    });
  }
});

describe("gaugeOf, by hand", () => {
  it("draws 9 minutes as the cap alone, 12 wide", () => {
    expect(gaugeOf(9 * MINUTE_MS)).toEqual({
      unit: null,
      count: null,
      pieces: [],
      capWidth: 12,
      countSquares: 0,
    });
  });

  it("draws 38 minutes as the ten-minute piece and 2 squares, cap 12", () => {
    expect(gaugeOf(38 * MINUTE_MS)).toEqual({
      unit: "tenMinutes",
      count: 3,
      pieces: ["tenMinutes"],
      capWidth: 12,
      countSquares: 2,
    });
  });

  it("draws 8 h 30 as the six-hours, hour and ten-minute pieces, no square, cap 22", () => {
    expect(gaugeOf(8 * HOUR_MS + 30 * MINUTE_MS)).toEqual({
      unit: "sixHours",
      count: 1,
      pieces: ["sixHours", "hour", "tenMinutes"],
      capWidth: 22,
      countSquares: 0,
    });
  });

  it("draws 3 days 4 h as the day, six-hours, hour and ten-minute pieces and 2 squares, cap 24", () => {
    expect(gaugeOf(3 * DAY_MS + 4 * HOUR_MS)).toEqual({
      unit: "day",
      count: 3,
      pieces: ["day", "sixHours", "hour", "tenMinutes"],
      capWidth: 24,
      countSquares: 2,
    });
  });

  it("counts whole minutes, so ten minutes less one millisecond has no ten-minute piece", () => {
    expect(gaugeOf(10 * MINUTE_MS - 1).unit).toBeNull();
    expect(gaugeOf(10 * MINUTE_MS).unit).toBe("tenMinutes");
  });

  it("draws at most six squares", () => {
    expect(gaugeOf(59 * MINUTE_MS).countSquares).toBe(4);
    expect(gaugeOf(200 * DAY_MS).countSquares).toBe(6);
  });
});

describe("gaugeRects, by hand", () => {
  it("hangs 38 minutes' piece under the cap and its squares 3 under it, either side of the line", () => {
    const rects = gaugeRects(gaugeOf(38 * MINUTE_MS));
    expect(tuple(rects.cap)).toEqual([14, 4, 12, 3]);
    expect(rects.pieces.map((p) => tuple(p.rect))).toEqual([[16, 9, 8, 2]]);
    expect(rects.squares.map(tuple)).toEqual([
      [13, 14, 3, 3],
      [23, 14, 3, 3],
    ]);
  });
});
