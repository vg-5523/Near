/**
 * Tests of the composer's height: a line as the phone draws it, at the
 * phone's own text scales and with the gallery's override over them; the
 * height, the field's space above its text and whether it scrolls, for a
 * draft of one, three and many lines and for a reason that wraps; where the
 * field and the line end beside Send; and the turn of the line, which stands
 * as high as the composer less the line's place above its foot.
 *
 * Every expected number is worked out by hand from the stylesheet's: a
 * composer of 56, a field 6 below its top with 15 under its text, a draft's
 * line of 22, a reason's of 18, 6 more once the text wraps, five lines at
 * most.
 */

import { describe, expect, it } from "vitest";
import { COMPOSER } from "../theme/parts/composer";
import { COMPOSER_TURN } from "../theme/parts/drawn";
import { makeTheme, type Theme } from "../theme/theme";
import { TYPE } from "../theme/tokens";
import { besideSend, composerHeight, drawnLineHeight } from "./composerHeight";

/** The theme on a phone whose own text scale is `phone`, with the gallery's override `override` over it or none. */
function themeAt(phone: number, override?: number): Theme {
  return makeTheme({
    systemAppearance: "light",
    systemFontScale: phone,
    fontStatus: "loaded",
    overrides: override === undefined ? {} : { fontScale: override },
  });
}

describe("a line as the phone draws it", () => {
  it("is the role's own line at a phone scale of 1", () => {
    expect(drawnLineHeight(TYPE.draft, themeAt(1))).toBe(22);
    expect(drawnLineHeight(TYPE.hintWhy, themeAt(1))).toBe(18);
  });

  it("grows with the phone's own scale, which the platform applies to text", () => {
    expect(drawnLineHeight(TYPE.draft, themeAt(1.3))).toBeCloseTo(28.6, 6);
    expect(drawnLineHeight(TYPE.draft, themeAt(2))).toBe(44);
    expect(drawnLineHeight(TYPE.hintWhy, themeAt(2))).toBe(36);
  });

  it("follows the gallery's override, in a browser and on a phone of another scale", () => {
    expect(drawnLineHeight(TYPE.draft, themeAt(1, 1.3))).toBeCloseTo(28.6, 6);
    expect(drawnLineHeight(TYPE.draft, themeAt(1.3, 2))).toBe(44);
    expect(drawnLineHeight(TYPE.draft, themeAt(2, 1.3))).toBeCloseTo(28.6, 6);
  });
});

describe("the composer's height at a scale of 1", () => {
  it("stands at 56 for one line of draft, 13 above it", () => {
    expect(composerHeight({ textHeight: 22, lineHeight: 22 })).toEqual({
      height: 56,
      grow: 0,
      padTop: 13,
      isScrolling: false,
    });
  });

  it("stands at 56 before the text is laid out", () => {
    expect(composerHeight({ textHeight: 0, lineHeight: 22 }).height).toBe(56);
  });

  it("grows a line at a time and 6 more once the draft wraps", () => {
    expect(composerHeight({ textHeight: 66, lineHeight: 22 })).toEqual({
      height: 106,
      grow: 50,
      padTop: 19,
      isScrolling: false,
    });
  });

  it("holds at five lines and scrolls past them", () => {
    expect(composerHeight({ textHeight: 154, lineHeight: 22 })).toEqual({
      height: 150,
      grow: 94,
      padTop: 19,
      isScrolling: true,
    });
    expect(
      composerHeight({ textHeight: 110, lineHeight: 22 }).isScrolling,
    ).toBe(false);
  });

  it("stands at 56 for one line of a reason, 17 above it", () => {
    expect(composerHeight({ textHeight: 18, lineHeight: 18 })).toEqual({
      height: 56,
      grow: 0,
      padTop: 17,
      isScrolling: false,
    });
  });
});

describe("the composer's height at a larger text scale", () => {
  it("counts two lines of draft at a phone scale of 1.3 as two", () => {
    const line = drawnLineHeight(TYPE.draft, themeAt(1.3));
    const result = composerHeight({ textHeight: 57.2, lineHeight: line });
    expect(result.height).toBeCloseTo(97.2, 6);
    expect(result.padTop).toBeCloseTo(19, 6);
  });

  it("grows for one line of draft at a phone scale of 1.3, so it is not cut", () => {
    const line = drawnLineHeight(TYPE.draft, themeAt(1.3));
    const result = composerHeight({ textHeight: 28.6, lineHeight: line });
    expect(result.height).toBeCloseTo(62.6, 6);
    expect(result.padTop).toBeCloseTo(13, 6);
  });

  it("counts one line of draft at a phone scale of 2 as one", () => {
    const line = drawnLineHeight(TYPE.draft, themeAt(2));
    expect(composerHeight({ textHeight: 44, lineHeight: line })).toEqual({
      height: 78,
      grow: 22,
      padTop: 13,
      isScrolling: false,
    });
  });

  it("counts one line of draft at the override's 2 on a phone at 1.3 as one", () => {
    const line = drawnLineHeight(TYPE.draft, themeAt(1.3, 2));
    expect(composerHeight({ textHeight: 44, lineHeight: line }).height).toBe(
      78,
    );
  });

  it("counts one line of draft at the override's 2 in a browser as one", () => {
    const line = drawnLineHeight(TYPE.draft, themeAt(1, 2));
    expect(composerHeight({ textHeight: 44, lineHeight: line }).height).toBe(
      78,
    );
  });

  it("grows for a reason that wraps to two lines at a phone scale of 2", () => {
    const line = drawnLineHeight(TYPE.hintWhy, themeAt(2));
    expect(composerHeight({ textHeight: 72, lineHeight: line })).toEqual({
      height: 112,
      grow: 56,
      padTop: 19,
      isScrolling: false,
    });
  });
});

describe("the field and the line beside Send", () => {
  it("end at 76 and 72 from the right beside a Send of 56", () => {
    expect(besideSend(56)).toEqual({ fieldRight: 76, lineRight: 72 });
  });

  it("follow a Send a larger text widened", () => {
    expect(besideSend(90)).toEqual({ fieldRight: 110, lineRight: 106 });
  });
});

describe("the turn of the line", () => {
  it("stands as high as the composer less the line's place above its foot", () => {
    expect(COMPOSER_TURN.height).toBe(46);
    expect(COMPOSER.height - COMPOSER.lineBottom).toBe(COMPOSER_TURN.height);
  });
});
