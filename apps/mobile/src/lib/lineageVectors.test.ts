/**
 * Tests of the generated table of what the Lineage mockup draws, against
 * numbers worked out by hand from the mockup's script: the figure masks and
 * their order, figures 0, 1, 6, 155 and 310, the stand-in cue's three
 * numbers, the silences, the gauges, and the top bar's rows. A wrong
 * generator would write a table these fail on; a table made again from a
 * changed mockup fails them only where the change reached.
 */

import { describe, expect, it } from "vitest";
import {
  BAR_VECTORS,
  FIGURE_TABLES,
  GAUGE_VECTORS,
  SILENCE_VECTORS,
  type BarVector,
  type FigureVector,
} from "./lineageVectors";

/** The figures drawn at `width`. */
function figuresAt(width: number): readonly FigureVector[] {
  const table = FIGURE_TABLES.find((t) => t.width === width);
  if (table === undefined) {
    throw new Error(`no figures were drawn ${String(width)} wide`);
  }
  return table.figures;
}

/** The figure drawn for `number` at the conversation's size, 23 wide. */
function figure(number: number): FigureVector {
  const found = figuresAt(23).find((f) => f.number === number);
  if (found === undefined) {
    throw new Error(`no figure ${String(number)}`);
  }
  return found;
}

/** The bar's row at `textScale`, with or without the reach row asked for. */
function bar(textScale: number, reach: boolean): BarVector {
  const found = BAR_VECTORS.find(
    (b) => b.textScale === textScale && b.reach === reach,
  );
  if (found === undefined) {
    throw new Error(`no bar at ${String(textScale)}`);
  }
  return found;
}

/** At the conversation's size a square is 7 wide and the next starts 8 further on. */
const SQUARE = 7;
const PITCH = 8;

/**
 * The squares' places, (row, column), from their drawn edges. A figure on a
 * bar has its tops and heights squeezed by one factor, which its squares'
 * drawn height gives.
 */
function places(f: FigureVector): readonly (readonly [number, number])[] {
  return f.squares.map(
    ([left, top, , height]) =>
      [Math.round(top / ((PITCH * height) / SQUARE)), left / PITCH] as const,
  );
}

function mask(f: FigureVector): number {
  return places(f).reduce(
    (m, [row, column]) => m | (1 << (row * 3 + column)),
    0,
  );
}

function colouredCount(f: FigureVector): number {
  return f.squares.filter((s) => s[4]).length;
}

describe("the table, against numbers worked out by hand from the script", () => {
  it("holds every figure 0 to 929 at the conversation's size, and the same handful at every other", () => {
    expect(FIGURE_TABLES.map((t) => t.width)).toEqual([23, 20, 17, 14, 64]);
    expect(figuresAt(23).map((f) => f.number)).toEqual(
      Array.from({ length: 930 }, (_, n) => n),
    );
    const handful = [0, 1, 2, 6, 154, 155, 156, 309, 310, 403, 660, 793, 929];
    for (const width of [20, 17, 14, 64]) {
      expect(figuresAt(width).map((f) => f.number)).toEqual(handful);
      for (const f of figuresAt(width)) {
        expect(f.side).toBe(width);
      }
    }
  });

  it("deals the 155 masks in the worked order, by the worked sizes", () => {
    const masks = Array.from({ length: 155 }, (_, n) => mask(figure(n)));
    expect(masks.slice(0, 22)).toEqual([
      56, 57, 182, 63, 176, 58, 376, 500, 27, 484, 423, 30, 94, 318, 316, 125,
      122, 126, 124, 187, 186, 189,
    ]);
    expect(masks.slice(-5)).toEqual([472, 200, 480, 496, 416]);
    expect(
      Array.from({ length: 22 }, (_, n) => figure(n).squares.length),
    ).toEqual([
      3, 4, 5, 6, 3, 4, 5, 6, 4, 5, 6, 4, 5, 6, 5, 6, 5, 6, 5, 6, 5, 6,
    ]);
    expect(new Set(masks).size).toBe(155);
  });

  it("draws numbers 0, 1 and 6 as worked", () => {
    expect(places(figure(0))).toEqual([
      [1, 0],
      [1, 1],
      [1, 2],
    ]);
    expect(colouredCount(figure(0))).toBe(1);
    expect(figure(0).squares.at(-1)?.[4]).toBe(true);
    expect(figure(0).colour).toBe(0);
    expect(figure(0).bar).toBeNull();

    expect(places(figure(1))).toEqual([
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 2],
    ]);
    expect(figure(1).squares.map((s) => s[4])).toEqual([
      false,
      false,
      true,
      true,
    ]);
    expect(figure(1).colour).toBe(1);

    expect(places(figure(6))).toEqual([
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
      [2, 2],
    ]);
    expect(figure(6).squares.map((s) => s[4])).toEqual([
      false,
      false,
      false,
      true,
      true,
    ]);
    expect(figure(6).colour).toBe(0);
  });

  it("draws 155 as 0 on a bar in colour 2, and 310 as 0 with no bar in colour 1", () => {
    expect(places(figure(155))).toEqual(places(figure(0)));
    expect(figure(155).bar).not.toBeNull();
    expect(figure(155).colour).toBe(2);
    expect(figure(310).squares).toEqual(figure(0).squares);
    expect(figure(310).bar).toBeNull();
    expect(figure(310).colour).toBe(1);
  });

  it("draws the stand-in cue's three worked numbers as figures 40, 18 and 93", () => {
    expect(figure(660).squares).toEqual(figure(40).squares);
    expect(figure(660).bar).toBeNull();
    expect(figure(660).colour).toBe(0);
    expect(mask(figure(793))).toBe(mask(figure(18)));
    expect(figure(793).bar).not.toBeNull();
    expect(figure(793).colour).toBe(1);
    expect(figure(403).squares).toEqual(figure(93).squares);
    expect(figure(403).bar).toBeNull();
    expect(figure(403).colour).toBe(1);
  });

  it("draws the worked silences, by ticks and height", () => {
    const silence = (seconds: number) =>
      SILENCE_VECTORS.find((s) => s.gapMs === seconds * 1000);
    expect(silence(89)).toMatchObject({ ticks: 0, height: null });
    const expected: readonly (readonly [number, number, number])[] = [
      [90, 1, 17],
      [9 * 60, 3, 27],
      [30 * 60, 5, 37],
      [3600, 6, 42],
      [8 * 3600, 9, 57],
      [46_080, 10, 62],
      [50_000, 10, 62],
      [86_399, 10, 62],
    ];
    for (const [seconds, ticks, height] of expected) {
      expect(silence(seconds)).toMatchObject({ ticks, height });
      expect(silence(seconds)?.tickRects).toHaveLength(ticks);
    }
  });

  it("draws the worked gauges, by pieces, squares and cap", () => {
    const gauge = (minutes: number) =>
      GAUGE_VECTORS.find((g) => g.ageMs === minutes * 60_000);
    const units = (minutes: number) =>
      gauge(minutes)?.pieces.map((p) => p.unit);
    expect(units(9)).toEqual([]);
    expect(gauge(9)?.squares).toEqual([]);
    expect(gauge(9)?.cap[2]).toBe(12);
    expect(units(38)).toEqual(["ten"]);
    expect(gauge(38)?.squares).toHaveLength(2);
    expect(gauge(38)?.cap[2]).toBe(12);
    expect(units(8 * 60 + 30)).toEqual(["quarter", "hour", "ten"]);
    expect(gauge(8 * 60 + 30)?.squares).toEqual([]);
    expect(gauge(8 * 60 + 30)?.cap[2]).toBe(22);
    expect(units(3 * 1440 + 4 * 60)).toEqual(["day", "quarter", "hour", "ten"]);
    expect(gauge(3 * 1440 + 4 * 60)?.squares).toHaveLength(2);
    expect(gauge(3 * 1440 + 4 * 60)?.cap[2]).toBe(24);
  });

  it("draws the worked bar heights under the inset", () => {
    const height = (textScale: number) => bar(textScale, false).height;
    expect([1, 1.3, 1.6, 2].map(height)).toEqual([68, 85, 127, 154]);
  });

  it("drops the reach row above a text scale of 1.15", () => {
    expect(bar(1.15, true)).toEqual({
      textScale: 1.15,
      reach: true,
      height: 93,
      nameRowHeight: 23,
      ageRowHeight: null,
      hasReachRow: true,
      keysTop: 39,
      keysHeight: 54,
      membersKeyFigures: 2,
      isNameAlone: false,
    });
    expect(bar(1.2, true)).toEqual({
      textScale: 1.2,
      reach: true,
      height: 79,
      nameRowHeight: 24,
      ageRowHeight: null,
      hasReachRow: false,
      keysTop: 24,
      keysHeight: 55,
      membersKeyFigures: 2,
      isNameAlone: false,
    });
  });

  it("drops the members key's figures and the name key's sentence from 1.3", () => {
    expect(bar(1.2, false)).toEqual({
      textScale: 1.2,
      reach: false,
      height: 79,
      nameRowHeight: 24,
      ageRowHeight: null,
      hasReachRow: false,
      keysTop: 24,
      keysHeight: 55,
      membersKeyFigures: 2,
      isNameAlone: false,
    });
    expect(bar(1.3, false)).toEqual({
      textScale: 1.3,
      reach: false,
      height: 85,
      nameRowHeight: 26,
      ageRowHeight: null,
      hasReachRow: false,
      keysTop: 26,
      keysHeight: 59,
      membersKeyFigures: 0,
      isNameAlone: true,
    });
  });

  it("gives the age a row of its own above 1.5", () => {
    expect(bar(1.5, false)).toEqual({
      textScale: 1.5,
      reach: false,
      height: 95,
      nameRowHeight: 30,
      ageRowHeight: null,
      hasReachRow: false,
      keysTop: 30,
      keysHeight: 65,
      membersKeyFigures: 0,
      isNameAlone: true,
    });
    expect(bar(1.6, false)).toEqual({
      textScale: 1.6,
      reach: false,
      height: 127,
      nameRowHeight: 32,
      ageRowHeight: 26,
      hasReachRow: false,
      keysTop: 58,
      keysHeight: 69,
      membersKeyFigures: 0,
      isNameAlone: true,
    });
  });
});
