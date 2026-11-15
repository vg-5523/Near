/**
 * A broken line: where the dashes or dots of a dashed or dotted line stand,
 * straight or round a turned corner, as rectangles from the line's or the
 * box's top left.
 *
 * The mockup draws these lines with Chromium's own `dashed` and `dotted`
 * borders, so the spacing copies what Chromium does with them, on an open
 * line, at the lengths `BROKEN_LINE` gives:
 *
 * - Dashes, as Chromium's painting code for a dashed stroke sets them: a line
 *   no longer than two dashes is one solid piece; one no longer than two
 *   dashes and a gap is exactly two dashes, dash and gap scaled to fit;
 *   otherwise a dash at each end and the gaps between all equal, as many dashes
 *   as bring that gap nearest the pattern's own (the more dashes when two
 *   counts are as near). At Chromium's lengths for a pixel ratio of 1 this
 *   gives what its pixels showed for lines 17, 27, 62, 200 and 301 long.
 * - Dots, as Chromium's pixels showed for dotted lines 200, 300 and 301 long:
 *   a dot at each end, and between them as many dots as fit at the pattern's
 *   own pitch, never stretched, in a block centred on the line, so that the
 *   space left over is shared by the two gaps beside the end dots. A line no
 *   longer than a dot and a gap is one dot at its start.
 *
 * Round a turned corner the pattern runs on along the line's middle as one
 * line, and the corner's share is drawn as small squares stepped along the
 * curve; Chromium draws a rounded dashed border the same way, as one path.
 * That is the app's own way of drawing it with rectangles.
 *
 * Owns: where the pieces of a broken line stand.
 */

import { BROKEN_LINE } from "../theme/tokens";
import type { Rect } from "./rect";

/** How a broken line is cut: pieces `on` long with gaps near `off`, `width` thick. */
export interface BrokenPattern {
  readonly kind: "dashes" | "dots";
  readonly width: number;
  readonly on: number;
  readonly off: number;
}

/** The dashes of a line `width` wide, by the rule of `BROKEN_LINE`. */
export function dashesOf(width: number): BrokenPattern {
  return {
    kind: "dashes",
    width,
    on: BROKEN_LINE.dash * width,
    off: BROKEN_LINE.gap * width,
  };
}

/** The dots of a line `width` wide: each as long as the line is wide, with gaps by the rule of `BROKEN_LINE`. */
export function dotsOf(width: number): BrokenPattern {
  return { kind: "dots", width, on: width, off: BROKEN_LINE.gap * width };
}

/** One piece of a broken line, along it from its start. */
export interface Run {
  readonly start: number;
  readonly length: number;
}

/** How far apart, along the curve, the small squares stand that draw a broken line round a corner. The app's own. */
const CURVE_STEP = 1;

/** The dashes of a line `length` long, by Chromium's rule for a dashed stroke. */
function dashRuns(length: number, on: number, off: number): readonly Run[] {
  if (length <= on + on) return [{ start: 0, length }];
  if (length <= on + on + off) {
    const scale = length / (on + on + off);
    return [
      { start: 0, length: on * scale },
      { start: (on + off) * scale, length: on * scale },
    ];
  }
  const fewer = Math.floor((length + off) / (on + off));
  const more = fewer + 1;
  const fewerGap = (length - fewer * on) / (fewer - 1);
  const moreGap = (length - more * on) / (more - 1);
  const isFewer =
    moreGap <= 0 || Math.abs(fewerGap - off) < Math.abs(moreGap - off);
  const count = isFewer ? fewer : more;
  const gap = isFewer ? fewerGap : moreGap;
  return Array.from({ length: count }, (_, i) => ({
    start: i * (on + gap),
    length: on,
  }));
}

/** The dots of a line `length` long: one at each end, those between at their own pitch in a centred block. */
function dotRuns(length: number, on: number, off: number): readonly Run[] {
  if (length <= on + off) return [{ start: 0, length: Math.min(on, length) }];
  const between = length - on - on;
  const count = Math.ceil((between + off) / (on + off)) - 1;
  const block = count * on + Math.max(0, count - 1) * off;
  const first = on + (between - block) / 2;
  return [
    { start: 0, length: on },
    ...Array.from({ length: count }, (_, i) => ({
      start: first + i * (on + off),
      length: on,
    })),
    { start: length - on, length: on },
  ];
}

/** The pieces of a broken line `length` long, in order along it; none for a line of no length. */
export function brokenRuns(
  length: number,
  pattern: BrokenPattern,
): readonly Run[] {
  if (!(length > 0)) return [];
  return pattern.kind === "dashes"
    ? dashRuns(length, pattern.on, pattern.off)
    : dotRuns(length, pattern.on, pattern.off);
}

/** The pieces of a straight broken line, upright or across, from its start. */
export function straightPieces(
  length: number,
  direction: "upright" | "across",
  pattern: BrokenPattern,
): readonly Rect[] {
  return brokenRuns(length, pattern).map((run) =>
    direction === "upright"
      ? { left: 0, top: run.start, width: pattern.width, height: run.length }
      : { left: run.start, top: 0, width: run.length, height: pattern.width },
  );
}

/** A turned corner in a box: its outer radius, the box's size, and the line's width. */
interface Corner {
  readonly radius: number;
  readonly box: { readonly width: number; readonly height: number };
  readonly width: number;
}

/** `value` held between `low` and `high`. */
function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), high);
}

/**
 * The small squares that draw the part of a curve whose middles run from
 * `from` to `to`, as distances along the turn's middle line counted from
 * where the curve starts, each as wide as the line and centred on its middle,
 * but never reaching outside the box: where the side or the foot is shorter
 * than half the line's width, a square at the curve's end is moved in.
 *
 * Squares of the line's own width sweep a band as wide as the line where the
 * curve runs upright or across and a little wider at its middle, which is how
 * a browser's 2-wide curve reads once laid on whole pixels; smaller squares
 * there are laid on single pixels and the curve reads thin and broken.
 */
function curvePieces(
  from: number,
  to: number,
  corner: Corner,
): readonly Rect[] {
  const { radius, box, width } = corner;
  const middle = radius - width / 2;
  const centreY = box.height - radius;
  const pieces: Rect[] = [];
  for (let d = from; ; d = Math.min(d + CURVE_STEP, to)) {
    const angle = Math.PI - d / middle;
    pieces.push({
      left: clamp(
        radius + middle * Math.cos(angle) - width / 2,
        0,
        box.width - width,
      ),
      top: clamp(
        centreY + middle * Math.sin(angle) - width / 2,
        0,
        box.height - width,
      ),
      width,
      height: width,
    });
    if (d >= to) break;
  }
  return pieces;
}

/**
 * Where the middles of a curve's squares run for the part of one piece that
 * lies on the curve, from `from` to `to`: half a square in from an end where
 * the piece itself ends, so that no square reaches into the gap beyond it, and
 * right to the end where the piece runs on beside the curve. A part too short
 * for that is one square at its middle.
 */
function curveMiddles(
  from: number,
  to: number,
  run: { readonly start: number; readonly end: number },
  width: number,
): { readonly from: number; readonly to: number } {
  const first = from === run.start ? from + width / 2 : from;
  const last = to === run.end ? to - width / 2 : to;
  if (first <= last) return { from: first, to: last };
  const middle = (from + to) / 2;
  return { from: middle, to: middle };
}

/**
 * The pieces of a broken turn in `box`: its side down the box's left edge, the
 * corner turned by `radius`, and its foot along the box's bottom edge, with the
 * pattern laid along all three as one line. None when the box is narrower or
 * shorter than `radius`, where the corner would not fit inside it.
 */
export function turnPieces(
  box: { readonly width: number; readonly height: number },
  radius: number,
  pattern: BrokenPattern,
): readonly Rect[] {
  if (!(box.width >= radius && box.height >= radius)) return [];
  const width = pattern.width;
  const corner: Corner = { radius, box, width };
  const side = box.height - radius;
  const curve = ((radius - width / 2) * Math.PI) / 2;
  const foot = box.width - radius;
  const pieces: Rect[] = [];
  for (const run of brokenRuns(side + curve + foot, pattern)) {
    const end = run.start + run.length;
    if (run.start < side) {
      pieces.push({
        left: 0,
        top: run.start,
        width,
        height: Math.min(end, side) - run.start,
      });
    }
    const curveFrom = Math.max(run.start, side);
    const curveTo = Math.min(end, side + curve);
    if (curveFrom < curveTo) {
      const middles = curveMiddles(
        curveFrom,
        curveTo,
        { start: run.start, end },
        width,
      );
      pieces.push(
        ...curvePieces(middles.from - side, middles.to - side, corner),
      );
    }
    const footFrom = Math.max(run.start, side + curve);
    if (footFrom < end) {
      pieces.push({
        left: radius + footFrom - side - curve,
        top: box.height - width,
        width: end - footFrom,
        height: width,
      });
    }
  }
  return pieces;
}
