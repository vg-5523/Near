/**
 * Tests of a broken line's pieces: Chromium's own spacing at the lengths it
 * draws at a pixel ratio of 1, the same cases at a phone's lengths worked by
 * hand, the short lines, the dots, the patterns the tokens give, and a sweep
 * of lines and turn boxes that every piece lies inside its box.
 */

import { describe, expect, it } from "vitest";
import {
  brokenRuns,
  dashesOf,
  dotsOf,
  straightPieces,
  turnPieces,
  type BrokenPattern,
  type Run,
} from "./brokenLine";
import type { Rect } from "./rect";

/** Chromium's dashes for a 2-wide border at a pixel ratio of 1: a dash 6, a gap near 4. */
const CHROMIUM_AT_1X: BrokenPattern = {
  kind: "dashes",
  width: 2,
  on: 6,
  off: 4,
};

/** Dashes at a phone's lengths for the 2-wide line, typed by hand: a dash 4, a gap near 2. */
const PHONE_DASHES: BrokenPattern = {
  kind: "dashes",
  width: 2,
  on: 4,
  off: 2,
};

/** Dots for the 2-wide line, typed by hand: a dot 2, a gap 2. */
const DOTS: BrokenPattern = { kind: "dots", width: 2, on: 2, off: 2 };

/** A 1.5-wide outline's dashes, typed by hand: a dash 3, a gap near 1.5. */
const OUTLINE_DASHES: BrokenPattern = {
  kind: "dashes",
  width: 1.5,
  on: 3,
  off: 1.5,
};

/** `runs` as starts and lengths, rounded to 6 places. */
function plain(runs: readonly Run[]): readonly (readonly number[])[] {
  return runs.map((run) => [
    Number(run.start.toFixed(6)),
    Number(run.length.toFixed(6)),
  ]);
}

describe("brokenRuns at Chromium's lengths for a 2-wide border at a pixel ratio of 1", () => {
  it("draws 17 as 2 dashes with a gap of 5", () => {
    expect(plain(brokenRuns(17, CHROMIUM_AT_1X))).toEqual([
      [0, 6],
      [11, 6],
    ]);
  });

  it("draws 62 as 7 dashes with a gap of 3.33", () => {
    const runs = brokenRuns(62, CHROMIUM_AT_1X);
    expect(runs).toHaveLength(7);
    runs.forEach((run, i) => {
      expect(run.start).toBeCloseTo(i * (6 + 20 / 6), 9);
      expect(run.length).toBe(6);
    });
  });

  it("draws 14 as exactly two dashes scaled to fit, 5.25 with a gap of 3.5", () => {
    expect(plain(brokenRuns(14, CHROMIUM_AT_1X))).toEqual([
      [0, 5.25],
      [8.75, 5.25],
    ]);
  });

  it("draws 16 as two dashes of 6 with a gap of 4", () => {
    expect(plain(brokenRuns(16, CHROMIUM_AT_1X))).toEqual([
      [0, 6],
      [10, 6],
    ]);
  });

  it("draws 12 and less as one solid piece", () => {
    expect(plain(brokenRuns(12, CHROMIUM_AT_1X))).toEqual([[0, 12]]);
    expect(plain(brokenRuns(5, CHROMIUM_AT_1X))).toEqual([[0, 5]]);
  });

  it("draws nothing for no length", () => {
    expect(brokenRuns(0, CHROMIUM_AT_1X)).toEqual([]);
    expect(brokenRuns(-3, CHROMIUM_AT_1X)).toEqual([]);
  });
});

describe("brokenRuns at a phone's lengths for the 2-wide line, a dash 4 and a gap near 2", () => {
  it("draws 17 as 3 dashes with a gap of 2.5", () => {
    expect(plain(brokenRuns(17, PHONE_DASHES))).toEqual([
      [0, 4],
      [6.5, 4],
      [13, 4],
    ]);
  });

  it("draws 62 as 11 dashes with a gap of 1.8", () => {
    const runs = brokenRuns(62, PHONE_DASHES);
    expect(runs).toHaveLength(11);
    runs.forEach((run, i) => {
      expect(run.start).toBeCloseTo(i * 5.8, 9);
      expect(run.length).toBe(4);
    });
  });

  it("draws 9 as exactly two dashes scaled to fit, 3.6 with a gap of 1.8", () => {
    expect(plain(brokenRuns(9, PHONE_DASHES))).toEqual([
      [0, 3.6],
      [5.4, 3.6],
    ]);
  });

  it("draws 8 and less as one solid piece", () => {
    expect(plain(brokenRuns(8, PHONE_DASHES))).toEqual([[0, 8]]);
  });
});

describe("brokenRuns for dots, 2 long with a gap of 2", () => {
  it("draws 200 as a dot at each end and 49 between at a pitch of 4, 1 from each end dot", () => {
    const runs = plain(brokenRuns(200, DOTS));
    expect(runs).toHaveLength(51);
    expect(runs[0]).toEqual([0, 2]);
    expect(runs[50]).toEqual([198, 2]);
    for (let k = 0; k < 49; k++) expect(runs[k + 1]).toEqual([3 + 4 * k, 2]);
  });

  it("draws 300 as a dot at each end and 74 between, 1 from each end dot", () => {
    const runs = plain(brokenRuns(300, DOTS));
    expect(runs).toHaveLength(76);
    expect(runs[1]).toEqual([3, 2]);
    expect(runs[74]).toEqual([295, 2]);
    expect(runs[75]).toEqual([298, 2]);
  });

  it("draws 5 as two dots with a gap of 1", () => {
    expect(plain(brokenRuns(5, DOTS))).toEqual([
      [0, 2],
      [3, 2],
    ]);
  });

  it("draws 4 and less as one dot at the start, no longer than the line", () => {
    expect(plain(brokenRuns(4, DOTS))).toEqual([[0, 2]]);
    expect(plain(brokenRuns(1, DOTS))).toEqual([[0, 1]]);
  });
});

describe("the patterns from the tokens", () => {
  it("cut the 2-wide line in dashes of 4 with gaps near 2, and dots of 2 with gaps of 2", () => {
    expect(dashesOf(2)).toEqual(PHONE_DASHES);
    expect(dotsOf(2)).toEqual(DOTS);
  });

  it("cut a 1.5-wide outline in dashes of 3 with gaps near 1.5", () => {
    expect(dashesOf(1.5)).toEqual(OUTLINE_DASHES);
  });
});

const PATTERNS = [CHROMIUM_AT_1X, PHONE_DASHES, DOTS, OUTLINE_DASHES] as const;

/** A small give for arithmetic in the last digits. */
const EPSILON = 1e-9;

/** Why `piece` is not inside a box `width` by `height`, or null when it is. */
function outside(piece: Rect, width: number, height: number): string | null {
  if (!(piece.width > 0 && piece.height > 0)) return "has no size";
  if (piece.left < -EPSILON || piece.top < -EPSILON) return "starts outside";
  if (piece.left + piece.width > width + EPSILON) return "ends right of it";
  if (piece.top + piece.height > height + EPSILON) return "ends below it";
  return null;
}

describe("every piece lies inside its box", () => {
  it("for straight lines of every length to 120, in order and apart", () => {
    const failures: string[] = [];
    for (const pattern of PATTERNS) {
      for (let length = 0; length <= 120; length += 0.25) {
        const runs = brokenRuns(length, pattern);
        let end = -Infinity;
        for (const run of runs) {
          if (run.start < end - EPSILON)
            failures.push(
              `${pattern.kind} ${String(pattern.on)} at ${String(length)}: overlaps`,
            );
          end = run.start + run.length;
        }
        for (const piece of straightPieces(length, "upright", pattern)) {
          const why = outside(piece, pattern.width, length);
          if (why !== null)
            failures.push(
              `${pattern.kind} ${String(pattern.on)} upright ${String(length)}: ${why}`,
            );
        }
        for (const piece of straightPieces(length, "across", pattern)) {
          const why = outside(piece, length, pattern.width);
          if (why !== null)
            failures.push(
              `${pattern.kind} ${String(pattern.on)} across ${String(length)}: ${why}`,
            );
        }
      }
    }
    expect(failures.slice(0, 10)).toEqual([]);
  });

  it("for turns in every box to 60 by 80, a corner of 14 and of 10", () => {
    const failures: string[] = [];
    for (const radius of [14, 10]) {
      for (const pattern of PATTERNS) {
        for (let width = 0; width <= 60; width += 1.5) {
          for (let height = 0; height <= 80; height += 1.5) {
            for (const piece of turnPieces(
              { width, height },
              radius,
              pattern,
            )) {
              const why = outside(piece, width, height);
              if (why !== null)
                failures.push(
                  `${pattern.kind} ${String(pattern.on)} r${String(radius)} ${String(width)}x${String(height)}: ${why}`,
                );
            }
          }
        }
      }
    }
    expect(failures.slice(0, 10)).toEqual([]);
  });

  it("draws something for every turn whose box is at least its corner on each side", () => {
    for (const pattern of PATTERNS) {
      expect(
        turnPieces({ width: 14, height: 14 }, 14, pattern).length,
      ).toBeGreaterThan(0);
      expect(
        turnPieces({ width: 26, height: 46 }, 14, pattern).length,
      ).toBeGreaterThan(0);
    }
  });
});
