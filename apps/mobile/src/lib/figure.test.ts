/**
 * Tests of a member's figure: every figure the mockup drew, at every width it
 * drew, against `figureOf` and `figureRects`; and the deal of the masks and
 * five figures worked out by hand.
 */

import { describe, expect, it } from "vitest";
import { FIGURE_SIZES, type FigureWidth } from "../theme/tokens";
import { FIGURE_MASKS, figureOf, figureRects, type Figure } from "./figure";
import { FIGURE_TABLES } from "./lineageVectors";
import type { Rect } from "./rect";

/** Whether `width` is one a figure is drawn at. */
function isFigureWidth(width: number): width is FigureWidth {
  return Object.keys(FIGURE_SIZES).includes(String(width));
}

/** `rect` as the table writes one: left, top, width, height. */
function tuple(rect: Rect): readonly number[] {
  return [rect.left, rect.top, rect.width, rect.height];
}

/** The squares of `figure` as (row, column) pairs, and which of them wear its colour. */
function cellsOf(figure: Figure): {
  squares: readonly (readonly [number, number])[];
  coloured: readonly boolean[];
} {
  return {
    squares: figure.cells.map((c) => [c.row, c.column] as const),
    coloured: figure.cells.map((c) => c.isColoured),
  };
}

/** How many squares `mask` holds. */
function squaresIn(mask: number): number {
  return mask
    .toString(2)
    .split("")
    .filter((b) => b === "1").length;
}

describe("figureRects of figureOf, against the mockup's figures", () => {
  it("has a table for every width a figure is drawn at", () => {
    expect(FIGURE_TABLES.map((t) => t.width).sort((a, b) => a - b)).toEqual([
      14, 17, 20, 23, 64,
    ]);
  });

  it("has every number from 0 to 929 at the conversation's width", () => {
    const at23 = FIGURE_TABLES.find((t) => t.width === 23);
    expect(at23?.figures.map((f) => f.number)).toEqual(
      Array.from({ length: 930 }, (_, i) => i),
    );
  });

  for (const table of FIGURE_TABLES) {
    it(`draws every figure ${String(table.width)} wide as the mockup did`, () => {
      const { width } = table;
      if (!isFigureWidth(width)) {
        throw new Error(`no figure size ${String(width)} wide`);
      }
      expect(table.figures.length).toBeGreaterThan(0);
      for (const drawn of table.figures) {
        const figure = figureOf(drawn.number);
        const rects = figureRects(figure, width);
        expect(
          {
            side: rects.side,
            colour: figure.colour,
            squareOutline: rects.squareOutline,
            squares: rects.squares.map((s) => [...tuple(s), s.isColoured]),
            bar: rects.bar === null ? null : tuple(rects.bar),
            barOutline: rects.barOutline,
          },
          `figure ${String(drawn.number)}`,
        ).toEqual({
          side: drawn.side,
          colour: drawn.colour,
          squareOutline: drawn.squareBorderWidth,
          squares: drawn.squares,
          bar: drawn.bar,
          barOutline: drawn.barBorderWidth,
        });
      }
    });
  }
});

describe("FIGURE_MASKS, by hand", () => {
  it("deals 155 masks", () => {
    expect(FIGURE_MASKS).toHaveLength(155);
  });

  it("deals them in the mockup's order", () => {
    expect(FIGURE_MASKS.slice(0, 22)).toEqual([
      56, 57, 182, 63, 176, 58, 376, 500, 27, 484, 423, 30, 94, 318, 316, 125,
      122, 126, 124, 187, 186, 189,
    ]);
    expect(FIGURE_MASKS.slice(-5)).toEqual([472, 200, 480, 496, 416]);
  });

  it("takes the sizes in turn for the first 22", () => {
    expect(FIGURE_MASKS.slice(0, 22).map(squaresIn)).toEqual([
      3, 4, 5, 6, 3, 4, 5, 6, 4, 5, 6, 4, 5, 6, 5, 6, 5, 6, 5, 6, 5, 6,
    ]);
  });
});

describe("figureOf, by hand", () => {
  it("draws number 0 as a row of three, the last coloured, colour 0, no bar", () => {
    const figure = figureOf(0);
    expect(cellsOf(figure)).toEqual({
      squares: [
        [1, 0],
        [1, 1],
        [1, 2],
      ],
      coloured: [false, false, true],
    });
    expect(figure.colour).toBe(0);
    expect(figure.isOnBar).toBe(false);
  });

  it("draws number 1 with four squares, the last two coloured, colour 1", () => {
    const figure = figureOf(1);
    expect(cellsOf(figure)).toEqual({
      squares: [
        [0, 0],
        [1, 0],
        [1, 1],
        [1, 2],
      ],
      coloured: [false, false, true, true],
    });
    expect(figure.colour).toBe(1);
    expect(figure.isOnBar).toBe(false);
  });

  it("draws number 6 with five squares, the last two coloured, colour 0", () => {
    const figure = figureOf(6);
    expect(cellsOf(figure)).toEqual({
      squares: [
        [1, 0],
        [1, 1],
        [1, 2],
        [2, 0],
        [2, 2],
      ],
      coloured: [false, false, false, true, true],
    });
    expect(figure.colour).toBe(0);
  });

  it("draws number 3 with six squares, the last three coloured", () => {
    expect(cellsOf(figureOf(3)).coloured).toEqual([
      false,
      false,
      false,
      true,
      true,
      true,
    ]);
  });

  it("draws number 155 as number 0 on a bar, colour 2", () => {
    const figure = figureOf(155);
    expect(cellsOf(figure)).toEqual(cellsOf(figureOf(0)));
    expect(figure.colour).toBe(2);
    expect(figure.isOnBar).toBe(true);
  });

  it("draws number 310 as number 0 with no bar, colour 1", () => {
    const figure = figureOf(310);
    expect(cellsOf(figure)).toEqual(cellsOf(figureOf(0)));
    expect(figure.colour).toBe(1);
    expect(figure.isOnBar).toBe(false);
  });

  it("refuses a number that is not a whole number from 0", () => {
    expect(() => figureOf(-1)).toThrow(RangeError);
    expect(() => figureOf(1.5)).toThrow(RangeError);
    expect(() => figureOf(Number.NaN)).toThrow(RangeError);
  });
});

describe("figureRects, by hand", () => {
  it("squeezes number 155 at 23 wide onto a bar, dividing last", () => {
    // side 23, square 7, shrink round(3.5) + 1 = 5; squeeze 17 / 23.
    const rects = figureRects(figureOf(155), 23);
    expect(rects.side).toBe(23);
    expect(rects.squares.map(tuple)).toEqual([
      [0, 5.913043478260869, 7, 5.173913043478261],
      [8, 5.913043478260869, 7, 5.173913043478261],
      [16, 5.913043478260869, 7, 5.173913043478261],
    ]);
    expect(rects.bar === null ? null : tuple(rects.bar)).toEqual([
      0, 19, 23, 4,
    ]);
  });

  it("squeezes number 155 at 17 wide onto a bar, multiplying before dividing", () => {
    // side 17, square 5, shrink round(2.5) + 1 = 4; squeeze 12 / 17.
    // 5 * 12 / 17 is 3.5294117647058822; 5 * (12 / 17) is 3.5294117647058827.
    const rects = figureRects(figureOf(155), 17);
    expect(rects.side).toBe(17);
    expect(rects.squares.map(tuple)).toEqual([
      [0, 4.235294117647059, 5, 3.5294117647058822],
      [6, 4.235294117647059, 5, 3.5294117647058822],
      [12, 4.235294117647059, 5, 3.5294117647058822],
    ]);
    expect(rects.bar === null ? null : tuple(rects.bar)).toEqual([
      0, 14, 17, 3,
    ]);
    expect(rects.barOutline).toBe(1);
  });

  it("draws number 0 at 64 wide on its own grid, with no bar", () => {
    const rects = figureRects(figureOf(0), 64);
    expect(rects.side).toBe(64);
    expect(rects.squares.map(tuple)).toEqual([
      [0, 22, 20, 20],
      [22, 22, 20, 20],
      [44, 22, 20, 20],
    ]);
    expect(rects.bar).toBeNull();
    expect(rects.squareOutline).toBe(3);
    expect(rects.barOutline).toBeNull();
  });
});
