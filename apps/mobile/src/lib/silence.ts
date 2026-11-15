/**
 * A silence on the room's line: how long the room was quiet between two lines.
 *
 * The line runs dashed, with one tick for each doubling of the quiet from
 * `SILENCE.fromMs`, up to `SILENCE.mostTicks`. A gap is the difference of two
 * `sentAtMs`, the server's epoch milliseconds, so it holds across midnight and
 * past a day. `silenceTicks` says what is drawn; `silenceHeight` and
 * `silenceRects` say where, in layout units, from the row's top left.
 *
 * Owns: the rule from a gap to a silence's ticks.
 */

import { PAGE, SILENCE, STROKE } from "../theme/tokens";
import type { Rect } from "./rect";

/** The quiet between a line sent at `earlierSentAtMs` and the next, sent at `laterSentAtMs`. */
export function silenceGapMs(
  earlierSentAtMs: number,
  laterSentAtMs: number,
): number {
  return laterSentAtMs - earlierSentAtMs;
}

/**
 * How many ticks a silence of `gapMs` draws: 0, no silence, under
 * `SILENCE.fromMs` or for a gap that is not a number.
 *
 * The doubling is counted as `log(gap / from) / LN2`, so that an exact
 * doubling rounds to the same whole number the mockup's does.
 */
export function silenceTicks(gapMs: number): number {
  if (!(gapMs >= SILENCE.fromMs)) return 0;
  return Math.min(
    SILENCE.mostTicks,
    Math.floor(Math.log(gapMs / SILENCE.fromMs) / Math.LN2) + 1,
  );
}

/**
 * The ticks drawn for `ticks`, held to `SILENCE.mostTicks`, or null when
 * `ticks` is not a whole number above 0 and no silence is drawn.
 */
function drawnTicks(ticks: number): number | null {
  if (!Number.isInteger(ticks) || ticks <= 0) return null;
  return Math.min(SILENCE.mostTicks, ticks);
}

/**
 * The height of a silence's row with `ticks` ticks, held to
 * `SILENCE.mostTicks`, or null when `ticks` is not a whole number above 0 and
 * no silence is drawn.
 */
export function silenceHeight(ticks: number): number | null {
  const drawn = drawnTicks(ticks);
  if (drawn === null) return null;
  return SILENCE.baseHeight + SILENCE.tickPitch * drawn;
}

/** Where a silence's dashed line and ticks are drawn in its row. */
export interface SilenceRects {
  readonly height: number;
  /** The dashed line down the row; its width is the dash's thickness. */
  readonly line: Rect;
  readonly ticks: readonly Rect[];
}

/**
 * Where a silence of `ticks` ticks is drawn, held to `SILENCE.mostTicks`, or
 * null when `ticks` is not a whole number above 0 and no silence is drawn.
 */
export function silenceRects(ticks: number): SilenceRects | null {
  const drawn = drawnTicks(ticks);
  const height = silenceHeight(ticks);
  if (drawn === null || height === null) return null;
  const tickRects: Rect[] = [];
  for (let i = 0; i < drawn; i++) {
    tickRects.push({
      left: PAGE.lineX + SILENCE.tickFromLineCentre,
      top: SILENCE.firstTickTop + i * SILENCE.tickPitch,
      width: SILENCE.tickWidth,
      height: SILENCE.tickHeight,
    });
  }
  return {
    height,
    line: {
      left: PAGE.lineX - STROKE.line / 2,
      top: 0,
      width: STROKE.line,
      height,
    },
    ticks: tickRects,
  };
}
