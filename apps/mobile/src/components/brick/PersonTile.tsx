/**
 * A person's figure on its tile: the squares in the person's bright colour
 * with a darker lower edge, the rest white, on the same hue almost black.
 * Someone away is drawn in outline on no ground. `Voter` is the one figure
 * that stands for anyone who voted.
 */

import { memo } from "react";
import { PixelRatio, StyleSheet, View } from "react-native";
import {
  LOOK_SQUARE,
  LOOK_UNITS,
  VOTER_SQUARES,
  pairOf,
  personLook,
  type LookSquare,
} from "../../lib/personLook";
import { FIGURE_SHARE, TILE } from "../../theme/parts/brick";
import { MOTION_EVERY_MS } from "../../theme/parts/motion";
import { BRICK_FIXED } from "../../theme/tokens";
import { Move } from "./Move";

const styles = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
  wide: { width: "100%" },
  /** What falls is seen only within the tile. */
  building: { overflow: "hidden" },
  square: { position: "absolute", justifyContent: "flex-end" },
  outline: { borderWidth: 1, borderColor: BRICK_FIXED.whiteKeyEdge },
  shade: { height: "33.4%" },
});

/** How many of a figure's squares stand before `square` when it is built from the foot up, left to right. */
function squaresUnder(
  squares: readonly LookSquare[],
  square: LookSquare,
): number {
  return squares.filter(
    ({ top, left }) =>
      top > square.top || (top === square.top && left < square.left),
  ).length;
}

/** The squares of one figure, `size` a side. */
function Squares({
  squares,
  size,
  main,
  shade,
  isOutline = false,
  buildAfterMs = null,
}: {
  readonly squares: readonly LookSquare[];
  readonly size: number;
  readonly main: string;
  /** The lower edge of the main squares; `null` for none. */
  readonly shade: string | null;
  readonly isOutline?: boolean;
  /** When its squares start falling into place, the lowest first; `null` when they just stand there. */
  readonly buildAfterMs?: number | null;
}) {
  const unit = size / LOOK_UNITS;
  const side = PixelRatio.roundToNearestPixel(LOOK_SQUARE * unit);
  return (
    <View style={{ width: size, height: size }}>
      {squares.map((square, i) => {
        const { left, top, isWhite } = square;
        const style = [
          styles.square,
          {
            left: PixelRatio.roundToNearestPixel(left * unit),
            top: PixelRatio.roundToNearestPixel(top * unit),
            width: side,
            height: side,
          },
          isOutline
            ? styles.outline
            : { backgroundColor: isWhite ? BRICK_FIXED.white : main },
        ];
        const edge =
          isWhite || isOutline || shade === null ? null : (
            <View style={[styles.shade, { backgroundColor: shade }]} />
          );
        return buildAfterMs === null ? (
          <View key={i} style={style}>
            {edge}
          </View>
        ) : (
          <Move
            key={i}
            way="square"
            delayMs={
              buildAfterMs +
              squaresUnder(squares, square) * MOTION_EVERY_MS.square
            }
            style={style}
          >
            {edge}
          </Move>
        );
      })}
    </View>
  );
}

/** Props of `PersonTile`. */
export interface PersonTileProps {
  /** Their figure's number. */
  readonly figure: number;
  /** Whether it is the reader, who is always yellow on their own screen. */
  readonly isReader: boolean;
  readonly isAway?: boolean;
  /** The tile's height, and its width unless it `isWide`. */
  readonly size: number;
  /** Whether it fills the width of its box. */
  readonly isWide?: boolean;
  /** The figure's size, when it is not the usual share of the tile's. */
  readonly figureSize?: number;
  /** When its figure builds itself, square by square; left out when it just stands there. */
  readonly buildAfterMs?: number | null;
}

function PersonTileView({
  figure,
  isReader,
  isAway = false,
  size,
  isWide = false,
  figureSize = size * FIGURE_SHARE,
  buildAfterMs = null,
}: PersonTileProps) {
  const pair = pairOf(figure, isReader);
  return (
    <View
      style={[
        styles.tile,
        isWide ? styles.wide : { width: size },
        { height: size },
        isAway ? null : { backgroundColor: pair.deep },
        buildAfterMs === null ? null : styles.building,
      ]}
    >
      <Squares
        squares={personLook(figure).squares}
        size={figureSize}
        main={pair.face}
        shade={size <= TILE.small ? null : pair.shade}
        isOutline={isAway}
        buildAfterMs={buildAfterMs}
      />
    </View>
  );
}

/** A person's figure on its tile, drawn again only when a prop changes. */
export const PersonTile = memo(PersonTileView);

/** Somebody who voted, `size` a side, their body in `color`. */
export const Voter = memo(function Voter({
  size,
  color,
}: {
  readonly size: number;
  readonly color: string;
}) {
  return (
    <Squares squares={VOTER_SQUARES} size={size} main={color} shade={null} />
  );
});
