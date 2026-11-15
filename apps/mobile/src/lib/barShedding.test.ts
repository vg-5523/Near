/**
 * Tests of what the top bar drops at a larger text size: against every row
 * the mockup's script drew without the reach row, where every room has a
 * name, and by hand, with a room name and with none.
 */

import { describe, expect, it } from "vitest";
import { barShedding, isNameAloneAt } from "./barShedding";
import { BAR_VECTORS } from "./lineageVectors";

const ROWS = BAR_VECTORS.filter((row) => !row.reach);

describe("barShedding, against the mockup's bar without the reach row", () => {
  it("has rows to compare, every one without a reach row", () => {
    expect(ROWS.length).toBeGreaterThan(0);
    expect(ROWS.every((row) => !row.hasReachRow)).toBe(true);
  });

  for (const drawn of ROWS) {
    it(`sheds as the mockup did at a text scale of ${String(drawn.textScale)}`, () => {
      const bar = barShedding(drawn.textScale, true);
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
    expect(barShedding(textScale, true).height).toBe(height);
  });

  it.each([
    [1, 68],
    [1.3, 85],
    [1.6, 101],
    [2, 122],
  ])(
    "is %s with no room name: %s under the inset, with no age's row",
    (textScale, height) => {
      expect(barShedding(textScale, false)).toMatchObject({
        height,
        ageRowHeight: null,
      });
    },
  );

  it("shows the sentence and the figures below 1.3, and the name alone from it", () => {
    expect(barShedding(1.29, true)).toMatchObject({
      isNameAlone: false,
      showsMemberFigures: true,
    });
    expect(barShedding(1.3, true)).toMatchObject({
      isNameAlone: true,
      showsMemberFigures: false,
    });
  });

  it("gives the age a row of its own only above 1.5", () => {
    expect(barShedding(1.5, true).ageRowHeight).toBeNull();
    expect(barShedding(1.51, true).ageRowHeight).toBe(25);
  });

  it("gives the age no row of its own with no room name, the keys under the name row", () => {
    expect(barShedding(1.51, false)).toMatchObject({
      ageRowHeight: null,
      nameRowHeight: 31,
      keysTop: 31,
    });
  });

  it("keeps the bar at its height at a text scale below 1", () => {
    expect(barShedding(0.85, true)).toMatchObject({
      height: 68,
      keysTop: 20,
      keysHeight: 48,
    });
  });
});

describe("isNameAloneAt", () => {
  it("is the scale from which the name stands alone", () => {
    expect(isNameAloneAt(1.29)).toBe(false);
    expect(isNameAloneAt(1.3)).toBe(true);
  });
});
