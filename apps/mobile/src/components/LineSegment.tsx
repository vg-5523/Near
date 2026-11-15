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
 * with a turned corner solid. Where the pieces stand is `brokenLine.ts`'s
 * rule, at the lengths of `BROKEN_LINE`. A solid turn is one view's two
 * borders and one radius, which looks alike in both.
 *
 * Its length is a number, or `"fill"`: as long as the box it is placed in. A
 * line that fills learns its box's size once laid out, whatever its kind, so
 * that one drawn solid and then dashed has its size; a broken line that fills
 * draws no pieces until then. A broken turn in a box narrower or shorter than
 * `TURN.block` draws none.
 */

import { memo, useCallback, useMemo, useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";
import {
  dashesOf,
  dotsOf,
  straightPieces,
  turnPieces,
  type BrokenPattern,
} from "../lib/brokenLine";
import { themedStyles } from "../theme/themedStyles";
import { STROKE, TURN } from "../theme/tokens";

/** A kind of line: the room's, dashed, dotted, a former room's, and a former room's dashed. */
export type LineKind = "room" | "dashed" | "dotted" | "former" | "formerDashed";

const DASHES = dashesOf(STROKE.line);
const DOTS = dotsOf(STROKE.line);

/** Each kind's colour, and its pattern, or null for a solid line. */
const KINDS: Readonly<
  Record<
    LineKind,
    {
      readonly tone: "line" | "faint";
      readonly pattern: BrokenPattern | null;
    }
  >
> = {
  room: { tone: "line", pattern: null },
  dashed: { tone: "line", pattern: DASHES },
  dotted: { tone: "faint", pattern: DOTS },
  former: { tone: "faint", pattern: null },
  formerDashed: { tone: "faint", pattern: DASHES },
};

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

/** A box's size once laid out. */
interface Size {
  readonly width: number;
  readonly height: number;
}

/**
 * The size the box was laid out at, or null before, and the handler that
 * learns it; a box whose size is given has no handler.
 *
 * Whether there is a handler follows only whether the box fills, never the
 * line's kind: Android sends no layout event to a handler added after the
 * view was laid out, and the web build decides once, when the view first
 * appears.
 */
function useLaidOutSize(isFill: boolean): {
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
  return { laidOut, onLayout: isFill ? onLayout : undefined };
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
  const { laidOut, onLayout } = useLaidOutSize(isFill);
  const drawnLength = isFill
    ? laidOut === null
      ? null
      : isUpright
        ? laidOut.height
        : laidOut.width
    : length;
  const pieces = useMemo(
    () =>
      pattern === null || drawnLength === null
        ? []
        : straightPieces(drawnLength, direction, pattern),
    [drawnLength, direction, pattern],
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
  const { laidOut, onLayout } = useLaidOutSize(isFill);
  const drawn: Size | null = isFill
    ? laidOut === null
      ? null
      : {
          width: width === "fill" ? laidOut.width : width,
          height: height === "fill" ? laidOut.height : height,
        }
    : { width, height };
  const drawnWidth = drawn?.width ?? null;
  const drawnHeight = drawn?.height ?? null;
  const pieces = useMemo(
    () =>
      pattern === null || drawnWidth === null || drawnHeight === null
        ? []
        : turnPieces(
            { width: drawnWidth, height: drawnHeight },
            TURN.block,
            pattern,
          ),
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
