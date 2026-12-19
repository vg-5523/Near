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
import { BRICK_FIXED } from "../../theme/tokens";

const styles = StyleSheet.create({
  tile: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
  wide: { width: "100%" },
  square: { position: "absolute", justifyContent: "flex-end" },
  outline: { borderWidth: 1, borderColor: BRICK_FIXED.whiteKeyEdge },
  shade: { height: "33.4%" },
});

/** The squares of one figure, `size` a side. */
function Squares({
  squares,
  size,
  main,
  shade,
  isOutline = false,
}: {
  readonly squares: readonly LookSquare[];
  readonly size: number;
  readonly main: string;
  /** The lower edge of the main squares; `null` for none. */
  readonly shade: string | null;
  readonly isOutline?: boolean;
}) {
  const unit = size / LOOK_UNITS;
  const side = PixelRatio.roundToNearestPixel(LOOK_SQUARE * unit);
  return (
    <View style={{ width: size, height: size }}>
      {squares.map(({ left, top, isWhite }, i) => (
        <View
          key={i}
          style={[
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
          ]}
        >
          {isWhite || isOutline || shade === null ? null : (
            <View style={[styles.shade, { backgroundColor: shade }]} />
          )}
        </View>
      ))}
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
}

function PersonTileView({
  figure,
  isReader,
  isAway = false,
  size,
  isWide = false,
  figureSize = size * FIGURE_SHARE,
}: PersonTileProps) {
  const pair = pairOf(figure, isReader);
  return (
    <View
      style={[
        styles.tile,
        isWide ? styles.wide : { width: size },
        { height: size },
        isAway ? null : { backgroundColor: pair.deep },
      ]}
    >
      <Squares
        squares={personLook(figure).squares}
        size={figureSize}
        main={pair.face}
        shade={size <= TILE.small ? null : pair.shade}
        isOutline={isAway}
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
