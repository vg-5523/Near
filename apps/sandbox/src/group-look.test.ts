/**
 * Tests of group colours: stable for one id, apart from each other, and readable
 * as text on the white ground.
 */

import { beforeEach, describe, expect, it } from "vitest";
import {
  forgetGroupColours,
  groupColour,
  keepGroupColours,
} from "./group-look.ts";

/** A colour of the form `hsl(<hue> <saturation>% <lightness>%)`, read into numbers. */
function readHsl(colour: string): { hue: number; s: number; l: number } {
  const match = /^hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%\)$/u.exec(colour);
  if (match === null) {
    throw new Error(`not an hsl() colour: ${colour}`);
  }
  return {
    hue: Number(match[1]),
    s: Number(match[2]) / 100,
    l: Number(match[3]) / 100,
  };
}

/** HSL to sRGB channels in [0, 1], by the CSS Color 4 formula. */
function toRgb(colour: string): [number, number, number] {
  const { hue, s, l } = readHsl(colour);
  const channel = (n: number): number => {
    const k = (n + hue / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
}

/** WCAG 2 relative luminance of an sRGB colour. */
function luminance([r, g, b]: [number, number, number]): number {
  const linear = (c: number): number =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** WCAG 2 contrast ratio of a colour against white, whose luminance is 1. */
function contrastWithWhite(colour: string): number {
  return 1.05 / (luminance(toRgb(colour)) + 0.05);
}

function hueGap(a: number, b: number): number {
  const gap = Math.abs(a - b) % 360;
  return Math.min(gap, 360 - gap);
}

const TWELVE_IDS = Array.from({ length: 12 }, (_, i) => `u${String(i + 1)}`);

/** Asserts that the colours of `ids` differ pairwise by 20 degrees of hue or by a lightness step. */
function expectPairwiseApart(ids: readonly string[]): void {
  const colours = ids.map((id) => readHsl(groupColour(id)));
  for (let i = 0; i < colours.length; i++) {
    for (let j = i + 1; j < colours.length; j++) {
      const a = colours[i];
      const b = colours[j];
      if (a === undefined || b === undefined) {
        throw new Error("unreachable: both indices are in range");
      }
      const isApart = hueGap(a.hue, b.hue) >= 20 || a.l !== b.l;
      expect(isApart, `${String(ids[i])} and ${String(ids[j])}`).toBe(true);
    }
  }
}

beforeEach(() => {
  forgetGroupColours();
});

describe("groupColour", () => {
  it("gives the same id the same colour each time it is asked", () => {
    const first = groupColour("u7");
    groupColour("u8");
    expect(groupColour("u7")).toBe(first);
  });

  it("gives the first twelve ids colours at least 20 degrees of hue or a lightness step apart", () => {
    expectPairwiseApart(TWELVE_IDS);
  });

  it("keeps the colours of the groups alive apart after many ids have come and gone", () => {
    // Forty rounds: one id that leads a group throughout, beside a window of
    // eleven that slides by five each round, 206 ids in all and never more than
    // twelve leading a group at once. The long-lived id holds number 0, so a
    // sequence that never reuses numbers soon gives a sliding id number 34, the
    // same lightness as 0 and under 5 degrees of hue from it.
    for (let round = 0; round < 40; round++) {
      const alive = [
        "keeper",
        ...Array.from({ length: 11 }, (_, k) => `u${String(round * 5 + k)}`),
      ];
      keepGroupColours(alive);
      expectPairwiseApart(alive);
    }
  });

  it("gives every colour a group can hold at least 3 to 1 against the white ground", () => {
    // 34 groups on screen at once is as many as the hues keep 20 degrees apart,
    // and holds the numbers 0 to 33.
    const ids = Array.from({ length: 34 }, (_, i) => `u${String(i)}`);
    keepGroupColours(ids);
    for (const id of ids) {
      const colour = groupColour(id);
      expect(contrastWithWhite(colour), colour).toBeGreaterThanOrEqual(3);
    }
  });

  it("works out contrast as the standard formula gives it", () => {
    // Black on white is 21 to 1. Mid grey hsl(0 0% 50%) has each channel at 0.5,
    // linear ((0.5 + 0.055) / 1.055) ^ 2.4 = 0.2140, so 1.05 / 0.2640 = 3.98 to 1.
    expect(contrastWithWhite("hsl(0 0% 0%)")).toBeCloseTo(21, 6);
    expect(contrastWithWhite("hsl(0 0% 50%)")).toBeCloseTo(3.98, 2);
  });
});
