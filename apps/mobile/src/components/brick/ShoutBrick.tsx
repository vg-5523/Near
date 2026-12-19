/**
 * A shout in the conversation: what was shouted, in large words across the
 * page. One from the reader's room stands beside the tile of whoever shouted,
 * in their colour; one from another room has no name, so it stands beside a
 * tile with the sign of a shout, in the page's own colours turned over.
 */

import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { pairOf } from "../../lib/personLook";
import type { MarkerRow } from "../../lib/transcriptRows";
import { SHOUT_BRICK, TILE } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { MessageRun } from "./MessageRun";
import { Move } from "./Move";
import { PixelIcon } from "./PixelIcon";
import { useGround } from "./useGround";

/** A shout's row of the conversation. */
export type ShoutRow = Extract<MarkerRow, { readonly sentence: "chat.shout" }>;

/** Props of `ShoutBrick`. */
export interface ShoutBrickProps {
  readonly row: ShoutRow;
  /** Whether it came while the page was open, and drops into place. */
  readonly isNew: boolean;
}

const styles = StyleSheet.create({
  brick: {
    minHeight: TILE.message,
    paddingHorizontal: SHOUT_BRICK.padX,
    paddingTop: SHOUT_BRICK.padTop,
    paddingBottom: SHOUT_BRICK.padBottom,
    gap: SHOUT_BRICK.gap,
  },
  label: {
    flexDirection: "row",
    alignItems: "center",
    gap: SHOUT_BRICK.labelGap,
  },
  words: { flexShrink: 1 },
  tile: {
    width: TILE.message,
    height: TILE.message,
    alignItems: "center",
    justifyContent: "center",
  },
});

function ShoutBrickView({
  row: { nickname, text, figure, isOwn, sentAtMs },
  isNew,
}: ShoutBrickProps) {
  const { text: turned, ground } = useGround();
  const pair = figure === null ? null : pairOf(figure, isOwn);
  const face = pair?.face ?? turned;
  const labelColour = pair?.deep ?? ground;
  return (
    <MessageRun
      speaker={{ name: nickname, figure: figure ?? 0, isReader: isOwn }}
      tile={
        figure === null ? (
          <View style={[styles.tile, { backgroundColor: turned }]}>
            <PixelIcon name="shout" height={22} color={ground} />
          </View>
        ) : undefined
      }
      isHead
      isWide
      isNew={isNew}
      testID="marker-row"
    >
      <Move
        way={isOwn ? "rise" : "fall"}
        isNew={isNew}
        style={[styles.brick, { backgroundColor: face }]}
      >
        <View style={styles.label}>
          {figure === null ? null : (
            <PixelIcon name="shout" height={13} color={labelColour} />
          )}
          <View style={styles.words}>
            <BrickText role="sender" color={labelColour} testID="shout-from">
              {say("shout.from", { nickname, isReader: isOwn, sentAtMs })}
            </BrickText>
          </View>
        </View>
        <BrickText
          role="answer"
          color={pair === null ? ground : BRICK_FIXED.ink}
          isSelectable
          testID="marker-text"
        >
          {text}
        </BrickText>
      </Move>
    </MessageRun>
  );
}

/** A shout. */
export const ShoutBrick = memo(ShoutBrickView);
