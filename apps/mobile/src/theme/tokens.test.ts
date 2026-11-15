/**
 * Tests of Lineage's tokens against its mockup: every colour in both
 * appearances, every type role, the contrast of each pair of colours a reader
 * must tell apart, the few numbers of the page and the drawings named below,
 * and the limits on a press's size and on motion.
 *
 * Every expected value is typed in here from the mockup (the folder
 * `docs/DECISIONS.md` names under "The look is Lineage"): the ratios are the
 * numbers of its notes' "Contrast of the figure colours" and of the text and
 * mark pairs, the roles and colours are its stylesheet's. Only the ratio of the
 * palette's colours is computed. A changed colour, role or named number fails
 * here; the other numbers of the page and the drawings are held by nothing.
 *
 * A colour is held as its channel numbers, never as a colour string, which the
 * app's colour rule refuses outside `tokens.ts`.
 */

import { describe, expect, it } from "vitest";
import {
  BROKEN_LINE,
  FIGURE_SIZES,
  KNOT,
  MOTION,
  PAGE,
  PALETTES,
  PILE,
  PRESS_MIN,
  ROOM_LINE_LEFT,
  SILENCE,
  TYPE,
  type Palette,
  type TypeFace,
  type TypeRoleName,
  type TypeWeight,
} from "./tokens";

/** Every name a palette holds: the type check refuses this object if one is missing or extra. */
const PALETTE_KEYS: Readonly<Record<keyof Palette, true>> = {
  paper: true,
  raised: true,
  ink: true,
  grey: true,
  faint: true,
  rule: true,
  line: true,
  person0: true,
  person1: true,
  person2: true,
  dim: true,
  shadow: true,
};

/** A colour as its red, green and blue channels, 0 to 255, and its opacity, 0 to 1. */
type Channels = readonly [number, number, number, number];

/** Each palette colour's channels in light and in dark, from `--e-<name>` and the sheet's `box-shadow`. */
const COLOURS: Readonly<
  Record<keyof Palette, { readonly light: Channels; readonly dark: Channels }>
> = {
  paper: { light: [246, 246, 246, 1], dark: [23, 23, 23, 1] },
  raised: { light: [255, 255, 255, 1], dark: [34, 34, 34, 1] },
  ink: { light: [21, 21, 21, 1], dark: [235, 235, 235, 1] },
  grey: { light: [92, 92, 92, 1], dark: [166, 166, 166, 1] },
  faint: { light: [138, 138, 138, 1], dark: [116, 116, 116, 1] },
  rule: { light: [220, 220, 220, 1], dark: [44, 44, 44, 1] },
  line: { light: [138, 101, 20, 1], dark: [210, 166, 78, 1] },
  person0: { light: [45, 157, 129, 1], dark: [50, 149, 125, 1] },
  person1: { light: [179, 52, 86, 1], dark: [195, 56, 93, 1] },
  person2: { light: [60, 120, 199, 1], dark: [68, 122, 193, 1] },
  dim: { light: [21, 21, 21, 0.42], dark: [0, 0, 0, 0.6] },
  shadow: { light: [0, 0, 0, 0.18], dark: [0, 0, 0, 0.18] },
};

/** The channels of a `#RRGGBB` or `rgba(r, g, b, a)` colour. */
function channelsOf(colour: string): Channels {
  const hex = /^#([0-9A-F]{2})([0-9A-F]{2})([0-9A-F]{2})$/u.exec(colour);
  if (hex !== null) {
    const [, r = "", g = "", b = ""] = hex;
    return [
      Number.parseInt(r, 16),
      Number.parseInt(g, 16),
      Number.parseInt(b, 16),
      1,
    ];
  }
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/u.exec(colour);
  expect(rgba, colour).not.toBeNull();
  const [, r = "", g = "", b = "", a = ""] = rgba ?? [];
  return [Number(r), Number(g), Number(b), Number(a)];
}

/** The WCAG relative luminance of an opaque colour. */
function luminance(colour: string): number {
  const [r, g, b, a] = channelsOf(colour);
  expect(a, colour).toBe(1);
  const linear = (value: number): number => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

/** The WCAG contrast ratio of two opaque colours, rounded to two places. */
function ratio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  const exact = ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
  return Math.round(exact * 100) / 100;
}

/** A name of a palette colour that is opaque. */
type SolidName = Exclude<keyof Palette, "dim" | "shadow">;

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

/** Every type role as the stylesheet sets it: face, size, line height, weight. */
const ROLES: Readonly<
  Record<TypeRoleName, readonly [TypeFace, number, number, TypeWeight]>
> = {
  message: ["read", 16, 22, 400], // .e-text
  messageDense: ["read", 15, 20, 400], // .e-text-dense
  sender: ["fact", 14, 19, 700], // .e-sender
  senderInline: ["fact", 14, 20, 700], // .e-inline-name
  time: ["fact", 12.5, 19, 500], // .e-time
  status: ["fact", 12.5, 17, 500], // .e-status-text
  statusFailed: ["fact", 12.5, 17, 700], // .e-status-notDelivered .e-status-text
  roomName: ["fact", 16, 20, 800], // .e-room-name
  roomAge: ["fact", 13, 15, 600], // .e-age
  reach: ["fact", 12.5, 16, 500], // .e-facts
  asking: ["fact", 12, 15, 500], // .e-asking
  keySentence: ["fact", 13.5, 17, 400], // .e-you-are
  keySentenceName: ["fact", 13.5, 17, 700], // .e-you-are .e-own-name
  keyName: ["fact", 14, 17, 700], // .e-name-alone
  keyCount: ["fact", 13, 15, 700], // .e-counts .e-here
  keyCountAway: ["fact", 13, 15, 500], // .e-counts .e-away
  quietRow: ["fact", 13, 17, 500], // .e-change-text
  card: ["fact", 14, 19, 500], // .e-card-text
  strip: ["fact", 13, 18, 500], // .e-strip-text
  stripStrong: ["fact", 13, 18, 700], // .e-strip-warning .e-strip-text
  keyPrimary: ["fact", 15, 18, 700], // .e-btn1-label, .e-send-label
  keySecondary: ["fact", 14, 18, 700], // .e-btn2-label
  newMessages: ["fact", 14, 18, 700], // .e-below-label
  draft: ["read", 16, 22, 400], // .e-draft, .e-hint
  hintWhy: ["fact", 13, 18, 500], // .e-hint-why
  noMessages: ["fact", 14, 20, 400], // .e-none-text
  lifeName: ["fact", 14, 18, 700], // .e-life-new
  struck: ["fact", 14, 18, 500], // .e-struck
  struckRoom: ["fact", 14, 18, 700], // .e-struck-room
  swapName: ["fact", 15, 18, 700], // .e-swap-name
  swapRoomName: ["fact", 15, 18, 800], // .e-card .e-room-name
  stateHeadline: ["fact", 24, 30, 700], // .e-empty-head
  stateSub: ["fact", 15, 21, 500], // .e-empty-sub
  stubRoom: ["fact", 15, 20, 700], // .e-stub-room
  stubName: ["fact", 14, 18, 600], // .e-stub-name
  nearestText: ["fact", 15, 21, 500], // .e-nearest-text
  introHeadline: ["fact", 32, 38, 700], // .e-intro-what
  introSentence: ["read", 17, 25, 400], // .e-intro-where
  introPromise: ["read", 17, 25, 700], // .e-intro-item-key .e-intro-where
  sheetTitle: ["fact", 20, 26, 700], // .e-sheet-title
  sheetSub: ["fact", 13, 18, 500], // .e-sheet-sub
  memberName: ["fact", 15, 20, 600], // .e-row-name
  memberNameAway: ["fact", 15, 20, 500], // .e-row-away .e-row-name
  nameLarge: ["fact", 22, 28, 400], // .e-name-big-text
  nameLargeName: ["fact", 22, 28, 700], // .e-name-big-text .e-own-name
  changesLeft: ["fact", 16, 18, 700], // .e-slots-count
};

describe("the palettes", () => {
  for (const appearance of ["light", "dark"] as const) {
    it(`hold exactly the palette's names in ${appearance}`, () => {
      expect(Object.keys(PALETTES[appearance]).sort()).toEqual(
        Object.keys(PALETTE_KEYS).sort(),
      );
    });

    it(`hold the stylesheet's colours in ${appearance}`, () => {
      for (const [name, expected] of Object.entries(COLOURS)) {
        const colour = PALETTES[appearance][name as keyof Palette];
        expect(channelsOf(colour), name).toEqual(expected[appearance]);
      }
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

describe("the type roles", () => {
  it("are exactly the roles the stylesheet sets", () => {
    expect(Object.keys(TYPE).sort()).toEqual(Object.keys(ROLES).sort());
  });

  it("each set in the stylesheet's face, size, line height and weight", () => {
    for (const [name, [face, size, line, weight]] of Object.entries(ROLES)) {
      const role = TYPE[name as TypeRoleName];
      expect(
        {
          face: role.face,
          size: role.size,
          line: role.line,
          weight: role.weight,
        },
        name,
      ).toEqual({ face, size, line, weight });
    }
  });

  it("space the letters of the room's name only, at 0.01 em (`.e-room-name`)", () => {
    const tracked = Object.entries(TYPE).flatMap(([name, role]) =>
      "trackingEm" in role ? [[name, role.trackingEm]] : [],
    );
    expect(tracked).toEqual([
      ["roomName", 0.01],
      ["swapRoomName", 0.01],
    ]);
  });

  it("give every role a line at least its size", () => {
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

  it("hold the first screen's headline at 40 / 46 at a large text size", () => {
    expect(TYPE.introHeadline.largest).toEqual({ size: 40, line: 46 });
  });
});

describe("the sizes", () => {
  it("make every press at least 48 on a side", () => {
    expect(PRESS_MIN).toBeGreaterThanOrEqual(48);
  });

  it("draw each figure as wide as three squares and two gaps", () => {
    for (const [width, size] of Object.entries(FIGURE_SIZES)) {
      expect(size.square * 3 + size.gap * 2, width).toBe(Number(width));
    }
  });

  it("keep the stylesheet's side margins (`.e-bar-row`, `.e-roomline`, `.e-send`, `.e-overlay`)", () => {
    expect({
      keysLeft: PAGE.keysLeft,
      rowRight: PAGE.rowRight,
      inset: PAGE.inset,
      sheetSide: PAGE.sheetSide,
    }).toEqual({ keysLeft: 32, rowRight: 12, inset: 8, sheetSide: 24 });
  });
});

describe("the drawings", () => {
  it("put the pile in a box 14 wide at x 2 to 16, outlined 1 (`.e-pile`, `.e-slab`, `.e-brick-dropped`)", () => {
    expect(PILE.left).toBe(2);
    expect(PILE.left + PILE.width).toBe(16);
    expect(PILE.outline).toBe(1);
  });

  it("space the pile 2 above, 1 under the upper pieces and 1 at the bottom, with slabs three to a row", () => {
    expect(PILE.space).toEqual({ top: 2, underUpper: 1, bottom: 1 });
    expect(PILE.slab.perRow).toBe(3);
  });

  it("draw the knot as an 8 by 8 square with no rim (`.e-knot`)", () => {
    expect(KNOT).toEqual({ size: 8 });
  });

  it("stop the ticks above a join at x 29, 2 short of the older room's brass at 31", () => {
    expect(
      PAGE.lineX + SILENCE.tickFromLineCentre + SILENCE.tickWidthBeforeJoin,
    ).toBe(29);
    expect(PAGE.olderLineLeft).toBe(31);
  });

  it("put the room's 2-wide line at x 19 to 21 in a gutter, centred on 20 (`.e-mainline`)", () => {
    expect(ROOM_LINE_LEFT).toBe(19);
  });

  it("cut a broken line in dashes twice its width with gaps as wide, the mockup's dash on a phone (the lead's choice)", () => {
    expect(BROKEN_LINE).toEqual({ dash: 2, gap: 1 });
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
