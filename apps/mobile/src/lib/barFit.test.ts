/**
 * Tests of whether the top bar's members key draws its figures, by the room
 * its keys' row has.
 *
 * The expected widths are worked by hand. The keys' row runs from 32 to 8
 * from the right; a key's surface takes 3 + 8 on its left, 10 + 1.5 on its
 * right and a gap of 8 after its first child, 30.5 in all; the members'
 * figures are 14 + 4 + 14 = 32; with counts 57.5 wide the members key is
 * 120. So the name key's words get the bar's width less 40, less 8 between
 * the keys, less 120, less 30.5 and 17 for the reader's figure, less a third
 * key and its gap of 8 when one stands.
 */

import { describe, expect, it } from "vitest";
import { nameWordsWidth, showsMemberFigures, type BarFitInput } from "./barFit";

/** The counts' width the tests measure at: a half, so the sums are exact. */
const COUNTS = 57.5;

/** A third key 72 wide, the polls key's placeholder. */
const THIRD = { width: 72 };

function input(
  barWidth: number | null,
  textScale: number,
  thirdKey: BarFitInput["thirdKey"],
  widestCountsWidth: number | null = COUNTS,
): BarFitInput {
  return { barWidth, textScale, thirdKey, widestCountsWidth };
}

describe("nameWordsWidth", () => {
  it("leaves the name key's words the row less the members key, the third key and the name key's own surface", () => {
    expect(nameWordsWidth(input(412, 1, null))).toBe(196.5);
    expect(nameWordsWidth(input(412, 1, THIRD))).toBe(116.5);
    expect(nameWordsWidth(input(320, 1, null))).toBe(104.5);
    expect(nameWordsWidth(input(320, 1, THIRD))).toBe(24.5);
  });

  it("is unknown until the bar, the counts and a standing third key are measured", () => {
    expect(nameWordsWidth(input(null, 1, null))).toBeNull();
    expect(nameWordsWidth(input(412, 1, null, null))).toBeNull();
    expect(nameWordsWidth(input(412, 1, { width: null }))).toBeNull();
  });
});

describe("showsMemberFigures", () => {
  it.each([
    [412, 1, null, true],
    [412, 1, THIRD, false],
    [320, 1, null, false],
    [320, 1, THIRD, false],
    [412, 1.6, null, false],
    [412, 1.6, THIRD, false],
    [320, 1.6, null, false],
    [320, 1.6, THIRD, false],
  ] as const)(
    "at %s wide and a text scale of %s, with the third key %o, is %s",
    (barWidth, textScale, thirdKey, shows) => {
      expect(showsMemberFigures(input(barWidth, textScale, thirdKey))).toBe(
        shows,
      );
    },
  );

  it("keeps the figures while the words get the least, and drops them below it", () => {
    // 347.5 - 40 - 8 - 120 - 47.5 = 132, the least at a scale of 1.
    expect(showsMemberFigures(input(347.5, 1, null))).toBe(true);
    expect(showsMemberFigures(input(347, 1, null))).toBe(false);
  });

  it("asks the words for more room as the text grows", () => {
    // 370 leaves 154.5: over 132 at a scale of 1, under 132 * 1.2 = 158.4.
    expect(showsMemberFigures(input(370, 1, null))).toBe(true);
    expect(showsMemberFigures(input(370, 1.2, null))).toBe(false);
  });

  it("draws the figures until what it needs is measured", () => {
    expect(showsMemberFigures(input(null, 1, null))).toBe(true);
    expect(showsMemberFigures(input(320, 1, null, null))).toBe(true);
    expect(showsMemberFigures(input(320, 1, { width: null }))).toBe(true);
  });

  it("drops the figures from the scale at which the bar sheds them, measured or not", () => {
    expect(showsMemberFigures(input(null, 1.3, null))).toBe(false);
    expect(showsMemberFigures(input(2000, 1.3, null))).toBe(false);
  });
});
