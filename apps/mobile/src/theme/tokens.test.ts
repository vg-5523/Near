/**
 * Tests of Lineage's tokens: that both palettes are whole, that each pair of
 * colours a reader must tell apart has the contrast the mockup's notes give
 * for it, and that the sizes and times keep the brief's limits.
 *
 * The expected ratios are the notes' own numbers ("Round 3", "Contrast of the
 * figure colours" and the text pairs the plan lists), typed in here; only the
 * ratio of the palette's colours is computed. A changed colour moves its ratio
 * off the number written here, and the test fails.
 */

import { describe, expect, it } from "vitest";
import {
  FIGURE_SIZES,
  KNOT,
  MOTION,
  PAGE,
  PALETTES,
  PILE,
  PRESS_MIN,
  SILENCE,
  TYPE,
  type Palette,
} from "./tokens";

/** Every name a palette holds. */
const PALETTE_NAMES = [
  "paper",
  "raised",
  "ink",
  "grey",
  "faint",
  "rule",
  "line",
  "person0",
  "person1",
  "person2",
  "dim",
  "shadow",
] as const satisfies readonly (keyof Palette)[];

/** True only when `PALETTE_NAMES` names every key of `Palette`, so the list cannot fall behind the type. */
const namesEveryKey: [
  Exclude<keyof Palette, (typeof PALETTE_NAMES)[number]>,
] extends [never]
  ? true
  : false = true;

/** A name of a palette colour that is a solid `#RRGGBB`. */
type SolidName = Exclude<keyof Palette, "dim" | "shadow">;

/** The WCAG relative luminance of a `#RRGGBB` colour. */
function luminance(hex: string): number {
  expect(hex).toMatch(/^#[0-9A-F]{6}$/u);
  const channel = (at: number): number => {
    const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** The WCAG contrast ratio of two `#RRGGBB` colours, rounded to two places. */
function ratio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  const exact = ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
  return Math.round(exact * 100) / 100;
}

/** One pair of colours, the least ratio it must meet, and the notes' number for it in each appearance. */
interface ContrastPair {
  readonly front: SolidName;
  readonly back: SolidName;
  readonly least: number;
  readonly light: number;
  readonly dark: number;
}

const CONTRAST: readonly ContrastPair[] = [
  // Text, at 4.5.
  { front: "ink", back: "paper", least: 4.5, light: 16.9, dark: 15.04 },
  { front: "grey", back: "paper", least: 4.5, light: 6.19, dark: 7.36 },
  { front: "line", back: "paper", least: 4.5, light: 4.92, dark: 7.94 },
  // Marks, at 3.
  { front: "faint", back: "paper", least: 3, light: 3.19, dark: 3.84 },
  { front: "person0", back: "paper", least: 3, light: 3.11, dark: 4.89 },
  { front: "person0", back: "raised", least: 3, light: 3.36, dark: 4.34 },
  { front: "person0", back: "ink", least: 3, light: 5.44, dark: 3.07 },
  { front: "person1", back: "paper", least: 3, light: 5.49, dark: 3.45 },
  { front: "person1", back: "raised", least: 3, light: 5.93, dark: 3.06 },
  { front: "person1", back: "ink", least: 3, light: 3.08, dark: 4.36 },
  { front: "person2", back: "paper", least: 3, light: 4.13, dark: 4.1 },
  { front: "person2", back: "raised", least: 3, light: 4.46, dark: 3.64 },
  { front: "person2", back: "ink", least: 3, light: 4.09, dark: 3.67 },
];

describe("the palettes", () => {
  it("name every key of the palette type", () => {
    expect(namesEveryKey).toBe(true);
  });

  for (const appearance of ["light", "dark"] as const) {
    it(`hold exactly the palette's names in ${appearance}`, () => {
      expect(Object.keys(PALETTES[appearance]).sort()).toEqual(
        [...PALETTE_NAMES].sort(),
      );
    });

    for (const pair of CONTRAST) {
      it(`give ${pair.front} on ${pair.back} the notes' ratio in ${appearance}`, () => {
        const palette = PALETTES[appearance];
        const measured = ratio(palette[pair.front], palette[pair.back]);
        expect(measured).toBe(pair[appearance]);
        expect(measured).toBeGreaterThanOrEqual(pair.least);
      });
    }
  }
});

describe("the sizes", () => {
  it("make every press at least 48 on a side", () => {
    expect(PRESS_MIN).toBeGreaterThanOrEqual(48);
  });

  it("give every type role a line at least its size", () => {
    for (const [name, role] of Object.entries(TYPE)) {
      expect(role.line, name).toBeGreaterThanOrEqual(role.size);
      if ("largest" in role) {
        expect(role.largest.size, name).toBeGreaterThanOrEqual(role.size);
        expect(role.largest.line, name).toBeGreaterThanOrEqual(
          role.largest.size,
        );
      }
    }
  });

  it("draw each figure as wide as three squares and two gaps", () => {
    for (const [width, size] of Object.entries(FIGURE_SIZES)) {
      expect(size.square * 3 + size.gap * 2, width).toBe(Number(width));
    }
  });
});

describe("the drawings", () => {
  it("put the pile in a box 14 wide at x 2 to 16, outlined 1 (`.e-pile`, `.e-slab`, `.e-brick-dropped`)", () => {
    expect(PILE.left).toBe(2);
    expect(PILE.left + PILE.width).toBe(16);
    expect(PILE.outline).toBe(1);
  });

  it("draw the knot as an 8 by 8 square with no rim (`.e-knot`)", () => {
    expect(KNOT).toEqual({ size: 8 });
  });

  it("stop the ticks above a join at x 29, 2 short of the older room's brass at 31", () => {
    expect(
      PAGE.lineX + SILENCE.tickFromLineCentre + SILENCE.tickWidthBeforeJoin,
    ).toBe(29);
  });

  it("hold the first screen's headline at 40 / 46 at a large text size", () => {
    expect(TYPE.introHeadline.largest).toEqual({ size: 40, line: 46 });
  });
});

describe("the motion", () => {
  it("takes no movement over 300 ms", () => {
    for (const [name, ms] of Object.entries(MOTION)) {
      expect(ms, name).toBeLessThanOrEqual(300);
    }
  });

  it("answers a press and moves a single brick within 150 ms", () => {
    expect(MOTION.press).toBeLessThanOrEqual(150);
    expect(MOTION.brickIn).toBeLessThanOrEqual(150);
    expect(MOTION.brickUp).toBeLessThanOrEqual(150);
  });
});
