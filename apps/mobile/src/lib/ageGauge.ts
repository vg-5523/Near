/**
 * The age gauge at the head of the room's line: how long the room has lasted.
 *
 * Each unit of age the room has reached adds one piece, and a piece never
 * goes. The pieces hang under the birth cap, the largest unit's first; the
 * cap is as wide as the largest piece and a little more. How many of the
 * largest unit have passed is told by small squares under the pieces, one
 * fewer than the count, up to `GAUGE.count.most`. `gaugeOf` says what is drawn and
 * `gaugeRects` says where, in layout units, with y from the top of the bar
 * and x across the gutter.
 *
 * Owns: the rule from an age to the gauge's pieces.
 */

import { GAUGE, PAGE, STROKE } from "../theme/tokens";
import type { Rect } from "./rect";

/** One unit of age the gauge draws a piece for. */
type GaugeUnitEntry = (typeof GAUGE.units)[number];

/** The name of a unit of age the gauge draws a piece for. */
export type GaugeUnitName = GaugeUnitEntry["name"];

/** Each unit by its name; the type holds each entry to the unit it names. */
const UNIT_BY_NAME: {
  readonly [N in GaugeUnitName]: Extract<GaugeUnitEntry, { name: N }>;
} = {
  week: GAUGE.units[0],
  day: GAUGE.units[1],
  sixHours: GAUGE.units[2],
  hour: GAUGE.units[3],
  tenMinutes: GAUGE.units[4],
};

/** What the gauge draws for one age of the room. */
export interface Gauge {
  /** The largest unit reached, or null before the smallest. */
  readonly unit: GaugeUnitName | null;
  /** How many of that unit have passed, or null before the smallest. */
  readonly count: number | null;
  /** One piece for every unit reached, the largest first. */
  readonly pieces: readonly GaugeUnitName[];
  /** The birth cap's width. */
  readonly capWidth: number;
  /** How many small squares count the largest unit. */
  readonly countSquares: number;
}

/** The milliseconds in a minute: the gauge counts whole minutes of age. */
const MINUTE_MS = 60_000;

/** The gauge for a room `ageMs` old. */
export function gaugeOf(ageMs: number): Gauge {
  const minutes = Math.floor(ageMs / MINUTE_MS);
  const top = GAUGE.units.findIndex((u) => minutes >= u.minutes);
  const largest = top >= 0 ? GAUGE.units[top] : undefined;
  if (largest === undefined) {
    return {
      unit: null,
      count: null,
      pieces: [],
      capWidth: GAUGE.cap.widthBeforeTenMinutes,
      countSquares: 0,
    };
  }
  const count = Math.floor(minutes / largest.minutes);
  return {
    unit: largest.name,
    count,
    pieces: GAUGE.units.slice(top).map((u) => u.name),
    capWidth: largest.width + GAUGE.cap.widerThanLargest,
    countSquares: Math.min(GAUGE.count.most, count - 1),
  };
}

/** One piece of the gauge and the paper marks inside it, from the piece's top left. */
export interface GaugePieceRect {
  readonly unit: GaugeUnitName;
  readonly rect: Rect;
  readonly marks: readonly Rect[];
}

/** Where the gauge's parts are drawn. */
export interface GaugeRects {
  /** The room's line, from `top` down to the foot of the gauge's box. */
  readonly line: {
    readonly left: number;
    readonly top: number;
    readonly width: number;
  };
  readonly cap: Rect;
  /** The largest unit's piece first. */
  readonly pieces: readonly GaugePieceRect[];
  /** The squares that count the largest unit, alternating left and right of the line. */
  readonly squares: readonly Rect[];
}

/** Where the paper mark of `unit` is drawn inside its piece: a stamp, a slot, or none. */
function marksOf(unit: GaugeUnitEntry): readonly Rect[] {
  if (unit.mark === "stamp") {
    return [
      {
        left: unit.width / 2 - GAUGE.stamp.width / 2,
        top: GAUGE.stamp.top,
        width: GAUGE.stamp.width,
        height: unit.height - GAUGE.stamp.shorterBy,
      },
    ];
  }
  if (unit.mark === "slot") {
    return [
      {
        left: GAUGE.slot.inset,
        top: GAUGE.slot.top,
        width: unit.width - GAUGE.slot.inset * 2,
        height: GAUGE.slot.height,
      },
    ];
  }
  return [];
}

/** Where `gauge`'s line, cap, pieces and squares are drawn. */
export function gaugeRects(gauge: Gauge): GaugeRects {
  const pieces: GaugePieceRect[] = [];
  let y = GAUGE.firstPieceTop;
  let lastBottom = y;
  for (const name of gauge.pieces) {
    const unit = UNIT_BY_NAME[name];
    pieces.push({
      unit: name,
      rect: {
        left: PAGE.lineX - unit.width / 2,
        top: y,
        width: unit.width,
        height: unit.height,
      },
      marks: marksOf(unit),
    });
    lastBottom = y + unit.height;
    y = lastBottom + GAUGE.pieceGap;
  }
  const squares: Rect[] = [];
  for (let i = 0; i < gauge.countSquares; i++) {
    squares.push({
      left: i % 2 === 0 ? GAUGE.count.leftX : GAUGE.count.rightX,
      top:
        lastBottom +
        GAUGE.count.belowLastPiece +
        Math.floor(i / 2) * GAUGE.count.rowPitch,
      width: GAUGE.count.size,
      height: GAUGE.count.size,
    });
  }
  return {
    line: {
      left: PAGE.lineX - STROKE.line / 2,
      top: GAUGE.lineTop,
      width: STROKE.line,
    },
    cap: {
      left: PAGE.lineX - gauge.capWidth / 2,
      top: GAUGE.cap.top,
      width: gauge.capWidth,
      height: GAUGE.cap.height,
    },
    pieces,
    squares,
  };
}
