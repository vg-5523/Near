/**
 * The sizes of the voice memo parts, in density-independent pixels. None is
 * in the mockups: they follow the shape voice messages have in other chat
 * apps (Vrishin, 2026-12-19), in this app's colours.
 *
 * It holds numbers only, never a colour: colours come through the theme.
 */

import { PRESS_MIN } from "../tokens";
import { COMPOSER } from "./composer";

/** The pill a memo is drawn in, and the one the recorder bar holds: as high as a press, round at both ends. */
export const VOICE_PILL = {
  height: PRESS_MIN,
  radius: PRESS_MIN / 2,
  maxWidth: 264,
  padX: 14,
  gap: 10,
  edge: 1,
  above: 4,
} as const;

/** A waveform: its tallest bar, the dot that stands for silence, and a bar's width and the gap after it. */
export const WAVE = {
  height: 26,
  barMin: 3,
  barWidth: 3,
  gap: 2,
  /** The least gap, where a pill is too narrow for every bar at its width. */
  leastGap: 1,
  barRadius: 1.5,
  /** The most bars drawn of a recording as it grows; what does not fit is cut at the left. */
  liveBars: 80,
} as const;

/** The bar that stands in the composer's place while there is a recording. */
export const RECORDER_BAR = {
  padX: 8,
  padY: 4,
  /** As high as the composer it stands in for, less its own padding. */
  height: COMPOSER.height - 2 * 4,
  gap: 4,
  /** The dot that says it records. */
  dot: 8,
  dotRadius: 4,
  keyRadius: PRESS_MIN / 2,
  sentenceGap: 4,
  wordsPadY: 8,
} as const;

/** The notice over the composer. */
export const VOICE_NOTICE = {
  padX: 12,
  padY: 8,
  gap: 10,
} as const;

/** The square every sign is drawn in. */
export const GLYPH_BOX = 20;

/** One piece of a sign: a filled block, or an outline of some of its sides. */
export interface GlyphPiece {
  readonly kind: "fill" | "outline";
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  /** The outline's sides, top, right, bottom, left; all of a fill. */
  readonly sides?: readonly [number, number, number, number];
  /** The corners' radii, top left, top right, bottom right, bottom left. */
  readonly corners?: readonly [number, number, number, number];
  readonly turnedDeg?: number;
}

/** The signs but the triangle, in pieces laid in `GLYPH_BOX`. */
export const GLYPHS = {
  mic: [
    {
      kind: "fill",
      left: 6.5,
      top: 0,
      width: 7,
      height: 12,
      corners: [3.5, 3.5, 3.5, 3.5],
    },
    {
      kind: "outline",
      left: 3,
      top: 6,
      width: 14,
      height: 9.5,
      sides: [0, 2, 2, 2],
      corners: [0, 0, 7, 7],
    },
    { kind: "fill", left: 9, top: 15, width: 2, height: 3 },
    {
      kind: "fill",
      left: 6,
      top: 18,
      width: 8,
      height: 2,
      corners: [1, 1, 1, 1],
    },
  ],
  bin: [
    {
      kind: "outline",
      left: 6.5,
      top: 0.5,
      width: 7,
      height: 4,
      sides: [2, 2, 0, 2],
      corners: [2, 2, 0, 0],
    },
    {
      kind: "fill",
      left: 2,
      top: 4,
      width: 16,
      height: 2,
      corners: [1, 1, 1, 1],
    },
    {
      kind: "outline",
      left: 4,
      top: 6,
      width: 12,
      height: 13.5,
      sides: [0, 2, 2, 2],
      corners: [0, 0, 3, 3],
    },
    { kind: "fill", left: 8, top: 9, width: 1.5, height: 6 },
    { kind: "fill", left: 10.5, top: 9, width: 1.5, height: 6 },
  ],
  send: [
    { kind: "fill", left: 9, top: 3, width: 2, height: 15 },
    {
      kind: "outline",
      left: 5.5,
      top: 3.9,
      width: 9,
      height: 9,
      sides: [2, 0, 0, 2],
      turnedDeg: 45,
    },
  ],
  pause: [
    {
      kind: "fill",
      left: 4,
      top: 2,
      width: 4.5,
      height: 16,
      corners: [1, 1, 1, 1],
    },
    {
      kind: "fill",
      left: 11.5,
      top: 2,
      width: 4.5,
      height: 16,
      corners: [1, 1, 1, 1],
    },
  ],
} as const satisfies Readonly<Record<string, readonly GlyphPiece[]>>;

/** The sign for playing: a triangle, drawn as the meeting of three borders. */
export const PLAY_GLYPH = { left: 4, top: 2, half: 8, width: 14 } as const;
