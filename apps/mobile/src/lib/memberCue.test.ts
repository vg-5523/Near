/**
 * Tests of the number a member's figure is drawn from, against hashes and
 * numbers worked out by hand: the mockup has no such number, so no table
 * holds it.
 */

import { describe, expect, it } from "vitest";
import { FIGURE_FORMS, figureOf, type Figure } from "./figure";
import { fnv1a32, memberCue } from "./memberCue";

/** The squares of `figure` as (row, column) pairs. */
function squaresOf(figure: Figure): readonly (readonly [number, number])[] {
  return figure.cells.map((c) => [c.row, c.column] as const);
}

describe("fnv1a32", () => {
  it("gives the offset basis for the empty text", () => {
    expect(fnv1a32("")).toBe(2166136261);
  });

  it("gives the published value for a", () => {
    expect(fnv1a32("a")).toBe(3826002220);
  });

  it("gives the hand-worked values for a room and a member", () => {
    expect(fnv1a32("1794387600000-12|m7")).toBe(4057533930);
    expect(fnv1a32("1794387600000-12|m8")).toBe(3839424883);
    expect(fnv1a32("1794387600000-13|m7")).toBe(2559762163);
  });
});

describe("memberCue", () => {
  it("counts 930 forms", () => {
    expect(FIGURE_FORMS).toBe(930);
  });

  it("gives member m7 of room 1794387600000-12 number 660: figure 40, no bar, colour 0", () => {
    const number = memberCue("1794387600000-12", "m7");
    expect(number).toBe(660);
    const figure = figureOf(number);
    expect(squaresOf(figure)).toEqual([
      [0, 1],
      [0, 2],
      [1, 1],
      [2, 0],
      [2, 1],
    ]);
    expect(figure.isOnBar).toBe(false);
    expect(figure.colour).toBe(0);
  });

  it("gives member m8 of the same room number 793: figure 18, on a bar, colour 1", () => {
    const number = memberCue("1794387600000-12", "m8");
    expect(number).toBe(793);
    const figure = figureOf(number);
    expect(squaresOf(figure)).toEqual([
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 0],
    ]);
    expect(figure.isOnBar).toBe(true);
    expect(figure.colour).toBe(1);
  });

  it("gives member m7 a new number in room 1794387600000-13: 403, figure 93, no bar, colour 1", () => {
    const number = memberCue("1794387600000-13", "m7");
    expect(number).toBe(403);
    const figure = figureOf(number);
    expect(squaresOf(figure)).toEqual([
      [0, 2],
      [1, 0],
      [1, 1],
      [1, 2],
      [2, 1],
      [2, 2],
    ]);
    expect(figure.isOnBar).toBe(false);
    expect(figure.colour).toBe(1);
  });
});
