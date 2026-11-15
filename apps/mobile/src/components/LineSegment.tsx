/**
 * A piece of the room's line, drawn: `LineSegment` a straight run, upright or
 * across, and `LineTurn` the turn where an upright side meets a foot in one
 * corner turned by `TURN.block`, as the line turns into the line a person
 * writes on.
 *
 * Five kinds: the room's own line, solid brass (`.e-vline-room`); dashed brass,
 * as through a silence or while the connection is down (`.e-vline-dashed`);
 * dotted faint, the thread where there is no room (`.e-vline-dotted`); a former
 * room's line, solid faint (`.e-vline-old`); and that line dashed
 * (`.e-vline-old-dashed`). Every kind is `STROKE.line` thick.
 *
 * A broken kind is drawn as pieces, never as one view's dashed border: Android
 * draws a dashed border with longer dashes than a browser, and a dashed border
 * with a turned corner solid. The pieces follow the browser's own rule for its
 * dashed and dotted borders, so the line looks the same in both: a dash or dot
 * at each end, and the gaps stretched or shrunk evenly to fit. Round a turned
 * corner the pattern runs on unbroken, the corner's share drawn as small
 * squares along the curve. A solid turn is one view's two borders and one
 * radius, which looks alike in both.
 *
 * Its length is a number, or `"fill"`: as long as the box it is placed in. A
 * broken line that fills measures its box once laid out and draws its pieces
 * then.
 *
 * Owns: where the pieces of a broken line stand.
 */

import { memo, useCallback, useMemo, useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import type { Rect } from "../lib/rect";
import { BROKEN_LINE } from "../theme/parts/drawn";
import { themedStyles } from "../theme/themedStyles";
import { STROKE, TURN } from "../theme/tokens";

/** A kind of line: the room's, dashed, dotted, a former room's, and a former room's dashed. */
export type LineKind = "room" | "dashed" | "dotted" | "former" | "formerDashed";

/** How a broken line is cut: a piece `on` long, then a gap near `off`. */
interface Pattern {
  readonly on: number;
  readonly off: number;
}

const DASHES: Pattern = { on: BROKEN_LINE.dash, off: BROKEN_LINE.dashGap };
const DOTS: Pattern = { on: BROKEN_LINE.dot, off: BROKEN_LINE.dotGap };

/** Each kind's colour, and its pattern, or null for a solid line. */
const KINDS: Readonly<
  Record<
    LineKind,
    { readonly tone: "line" | "faint"; readonly pattern: Pattern | null }
  >
> = {
  room: { tone: "line", pattern: null },
  dashed: { tone: "line", pattern: DASHES },
  dotted: { tone: "faint", pattern: DOTS },
  former: { tone: "faint", pattern: null },
  formerDashed: { tone: "faint", pattern: DASHES },
};

/** One piece of a broken line, along it from its start. */
interface Run {
  readonly start: number;
  readonly length: number;
}

/**
 * The pieces of a broken line `length` long: a piece at each end and the
 * gaps between them all equal, as many pieces as bring the gap nearest the
 * pattern's own. A line no longer than two pieces is one solid piece, and a
 * line of no length has none.
 */
function brokenRuns(length: number, pattern: Pattern): readonly Run[] {
  if (!(length > 0)) return [];
  if (length <= pattern.on + pattern.on) return [{ start: 0, length }];
  const fewer = Math.floor((length + pattern.off) / (pattern.on + pattern.off));
  const more = fewer + 1;
  const fewerGap =
    fewer > 1 ? (length - fewer * pattern.on) / (fewer - 1) : Infinity;
  const moreGap = (length - more * pattern.on) / (more - 1);
  const isFewer =
    moreGap <= 0 ||
    Math.abs(fewerGap - pattern.off) < Math.abs(moreGap - pattern.off);
  const count = isFewer ? fewer : more;
  const gap = isFewer ? fewerGap : moreGap;
  return Array.from({ length: count }, (_, i) => ({
    start: i * (pattern.on + gap),
    length: pattern.on,
  }));
}

/** The pieces of a straight broken line, upright or across, from its start. */
function straightPieces(
  length: number,
  isUpright: boolean,
  pattern: Pattern,
): readonly Rect[] {
  return brokenRuns(length, pattern).map((run) =>
    isUpright
      ? { left: 0, top: run.start, width: STROKE.line, height: run.length }
      : { left: run.start, top: 0, width: run.length, height: STROKE.line },
  );
}

/**
 * The small squares that draw the part of a curve whose middles run from
 * `from` to `to`, as distances along the turn's middle line, each
 * `STROKE.line` square and centred on that line.
 *
 * Squares of the line's own width sweep a band as wide as the line where the
 * curve runs upright or across and a little wider at its middle, which is how
 * a browser's 2-wide curve reads once laid on whole pixels; smaller squares
 * there are laid on single pixels and the curve reads thin and broken.
 */
function curvePieces(
  from: number,
  to: number,
  curveStart: number,
  box: { readonly height: number },
): readonly Rect[] {
  const radius = TURN.block - STROKE.line / 2;
  const centreX = TURN.block;
  const centreY = box.height - TURN.block;
  const pieces: Rect[] = [];
  for (let d = from; ; d = Math.min(d + BROKEN_LINE.arcStep, to)) {
    const angle = Math.PI - (d - curveStart) / radius;
    pieces.push({
      left: centreX + radius * Math.cos(angle) - STROKE.line / 2,
      top: centreY + radius * Math.sin(angle) - STROKE.line / 2,
      width: STROKE.line,
      height: STROKE.line,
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
): { readonly from: number; readonly to: number } {
  const first = from === run.start ? from + STROKE.line / 2 : from;
  const last = to === run.end ? to - STROKE.line / 2 : to;
  if (first <= last) return { from: first, to: last };
  const middle = (from + to) / 2;
  return { from: middle, to: middle };
}

/**
 * The pieces of a broken turn in a box `width` by `height`: its side down the
 * box's left edge, the corner turned by `TURN.block`, and its foot along the
 * box's bottom edge, with the pattern laid along all three as one line.
 */
function turnPieces(
  width: number,
  height: number,
  pattern: Pattern,
): readonly Rect[] {
  const side = Math.max(0, height - TURN.block);
  const curve = ((TURN.block - STROKE.line / 2) * Math.PI) / 2;
  const foot = Math.max(0, width - TURN.block);
  const pieces: Rect[] = [];
  for (const run of brokenRuns(side + curve + foot, pattern)) {
    const end = run.start + run.length;
    if (run.start < side) {
      pieces.push({
        left: 0,
        top: run.start,
        width: STROKE.line,
        height: Math.min(end, side) - run.start,
      });
    }
    const curveFrom = Math.max(run.start, side);
    const curveTo = Math.min(end, side + curve);
    if (curveFrom < curveTo) {
      const middles = curveMiddles(curveFrom, curveTo, {
        start: run.start,
        end,
      });
      pieces.push(...curvePieces(middles.from, middles.to, side, { height }));
    }
    const footFrom = Math.max(run.start, side + curve);
    if (footFrom < end) {
      pieces.push({
        left: TURN.block + footFrom - side - curve,
        top: height - STROKE.line,
        width: end - footFrom,
        height: STROKE.line,
      });
    }
  }
  return pieces;
}

const useStyles = themedStyles((theme) => ({
  upright: { width: STROKE.line },
  across: { height: STROKE.line },
  uprightFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: STROKE.line,
  },
  acrossFill: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: STROKE.line,
  },
  turnFill: { position: "absolute", left: 0, top: 0 },
  piece: { position: "absolute" },
  fill_line: { backgroundColor: theme.palette.line },
  fill_faint: { backgroundColor: theme.palette.faint },
  solidTurn: {
    borderLeftWidth: STROKE.line,
    borderBottomWidth: STROKE.line,
    borderBottomLeftRadius: TURN.block,
  },
  outline_line: { borderColor: theme.palette.line },
  outline_faint: { borderColor: theme.palette.faint },
}));

/** A box's size once laid out, or null before. */
interface Size {
  readonly width: number;
  readonly height: number;
}

/** The size the box was laid out at, and the handler that learns it; a box of known size has no handler. */
function useLaidOutSize(isNeeded: boolean): {
  readonly laidOut: Size | null;
  readonly onLayout: ((event: LayoutChangeEvent) => void) | undefined;
} {
  const [laidOut, setLaidOut] = useState<Size | null>(null);
  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setLaidOut((was) =>
      was !== null && was.width === width && was.height === height
        ? was
        : { width, height },
    );
  }, []);
  return { laidOut, onLayout: isNeeded ? onLayout : undefined };
}

/** Props of `LineSegment`. */
export interface LineSegmentProps {
  readonly kind: LineKind;
  readonly direction: "upright" | "across";
  /** Its length; `"fill"` for as long as the box it is placed in, from that box's left (across) or top (upright) edge. */
  readonly length: number | "fill";
  readonly testID?: string;
}

function LineSegmentView({
  kind,
  direction,
  length,
  testID,
}: LineSegmentProps) {
  const styles = useStyles();
  const { tone, pattern } = KINDS[kind];
  const isUpright = direction === "upright";
  const isFill = length === "fill";
  const { laidOut, onLayout } = useLaidOutSize(isFill && pattern !== null);
  const drawnLength = isFill
    ? ((isUpright ? laidOut?.height : laidOut?.width) ?? 0)
    : length;
  const pieces = useMemo(
    () =>
      pattern === null ? [] : straightPieces(drawnLength, isUpright, pattern),
    [drawnLength, isUpright, pattern],
  );
  const box: ViewStyle | undefined = isFill
    ? undefined
    : isUpright
      ? { height: length }
      : { width: length };
  return (
    <View
      style={[
        isFill
          ? isUpright
            ? styles.uprightFill
            : styles.acrossFill
          : isUpright
            ? styles.upright
            : styles.across,
        box,
        pattern === null ? styles[`fill_${tone}`] : undefined,
      ]}
      onLayout={onLayout}
      testID={testID}
    >
      {pieces.map((piece, i) => (
        <View
          // A piece's place along the line is its identity.
          key={i}
          style={[styles.piece, styles[`fill_${tone}`], piece]}
        />
      ))}
    </View>
  );
}

/** A straight piece of the room's line, drawn again only when its props change. */
export const LineSegment = memo(LineSegmentView);

/** Props of `LineTurn`. */
export interface LineTurnProps {
  readonly kind: LineKind;
  /** The box's width, the foot's end; `"fill"` for the width of the box it is placed in. */
  readonly width: number | "fill";
  /** The box's height, the side's top; `"fill"` for the height of the box it is placed in. */
  readonly height: number | "fill";
  readonly testID?: string;
}

function LineTurnView({ kind, width, height, testID }: LineTurnProps) {
  const styles = useStyles();
  const { tone, pattern } = KINDS[kind];
  const isFill = width === "fill" || height === "fill";
  const { laidOut, onLayout } = useLaidOutSize(isFill && pattern !== null);
  const drawnWidth = width === "fill" ? (laidOut?.width ?? 0) : width;
  const drawnHeight = height === "fill" ? (laidOut?.height ?? 0) : height;
  const pieces = useMemo(
    () =>
      pattern === null ? [] : turnPieces(drawnWidth, drawnHeight, pattern),
    [drawnWidth, drawnHeight, pattern],
  );
  const box: ViewStyle = {
    ...(width === "fill" ? { right: 0 } : { width }),
    ...(height === "fill" ? { bottom: 0 } : { height }),
  };
  return (
    <View
      style={[
        isFill ? styles.turnFill : undefined,
        box,
        pattern === null
          ? [styles.solidTurn, styles[`outline_${tone}`]]
          : undefined,
      ]}
      onLayout={onLayout}
      testID={testID}
    >
      {pieces.map((piece, i) => (
        <View
          // A piece's place along the turn is its identity.
          key={i}
          style={[styles.piece, styles[`fill_${tone}`], piece]}
        />
      ))}
    </View>
  );
}

/** The turn of the room's line into a foot, drawn again only when its props change. */
export const LineTurn = memo(LineTurnView);
