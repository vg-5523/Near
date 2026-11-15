/**
 * Tests of what the top bar drops at a larger text size: against every row
 * the mockup's script drew without the reach row, and by hand.
 */

import { describe, expect, it } from "vitest";
import { barShedding } from "./barShedding";
import { BAR_VECTORS } from "./lineageVectors";

const ROWS = BAR_VECTORS.filter((row) => !row.reach);

describe("barShedding, against the mockup's bar without the reach row", () => {
  it("has rows to compare, every one without a reach row", () => {
    expect(ROWS.length).toBeGreaterThan(0);
    expect(ROWS.every((row) => !row.hasReachRow)).toBe(true);
  });

  for (const drawn of ROWS) {
    it(`sheds as the mockup did at a text scale of ${String(drawn.textScale)}`, () => {
      const bar = barShedding(drawn.textScale);
      expect({
        height: bar.height,
        nameRowHeight: bar.nameRowHeight,
        ageRowHeight: bar.ageRowHeight,
        keysTop: bar.keysTop,
        keysHeight: bar.keysHeight,
        isNameAlone: bar.isNameAlone,
        showsMemberFigures: bar.showsMemberFigures,
      }).toEqual({
        height: drawn.height,
        nameRowHeight: drawn.nameRowHeight,
        ageRowHeight: drawn.ageRowHeight,
        keysTop: drawn.keysTop,
        keysHeight: drawn.keysHeight,
        isNameAlone: drawn.isNameAlone,
        showsMemberFigures: drawn.membersKeyFigures > 0,
      });
    });
  }
});

describe("barShedding, by hand", () => {
  it.each([
    [1, 68],
    [1.3, 85],
    [1.6, 127],
    [2, 154],
  ])("is %s: %s under the inset", (textScale, height) => {
    expect(barShedding(textScale).height).toBe(height);
  });

  it("shows the sentence and the figures below 1.3, and the name alone from it", () => {
    expect(barShedding(1.29)).toMatchObject({
      isNameAlone: false,
      showsMemberFigures: true,
    });
    expect(barShedding(1.3)).toMatchObject({
      isNameAlone: true,
      showsMemberFigures: false,
    });
  });

  it("gives the age a row of its own only above 1.5", () => {
    expect(barShedding(1.5).ageRowHeight).toBeNull();
    expect(barShedding(1.51).ageRowHeight).toBe(25);
  });

  it("keeps the bar at its height at a text scale below 1", () => {
    expect(barShedding(0.85)).toMatchObject({
      height: 68,
      keysTop: 20,
      keysHeight: 48,
    });
  });
});
