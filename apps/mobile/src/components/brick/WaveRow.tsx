/** The line of the waves that came one after another, with a key to wave back (`docs/specs/016-wave.md`, rules 4 and 5). */

import { memo, use } from "react";
import { StyleSheet, View } from "react-native";
import type { MarkerRow } from "../../lib/transcriptRows";
import { BRICK_PAGE, TILE, WAVE_ROW } from "../../theme/parts/brick";
import { pairOf } from "../../lib/personLook";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { LifeContext } from "./lifeContext";
import { Move } from "./Move";
import { PixelIcon } from "./PixelIcon";
import { useGround } from "./useGround";

/** Props of `WaveRow`. */
export interface WaveRowProps {
  readonly row: Extract<MarkerRow, { readonly sentence: "chat.waves" }>;
  /** Whether it came a moment ago. */
  readonly isNew: boolean;
  /** Whether no later line of waves stands, so that this one is waved back to. */
  readonly isLast: boolean;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: WAVE_ROW.gap,
    paddingTop: BRICK_PAGE.runTop,
  },
  said: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: WAVE_ROW.gap,
  },
  tile: {
    width: TILE.message,
    height: TILE.message,
    alignItems: "center",
    justifyContent: "center",
  },
  words: { flexShrink: 1 },
});

function WaveRowView({ row, isNew, isLast }: WaveRowProps) {
  const { text } = useGround();
  const {
    life: { canWave, wave },
  } = use(LifeContext);
  const isReaderOnly = row.isReaderIn && row.count === 1;
  const pair = pairOf(row.figure, isReaderOnly);
  return (
    <Move way="fall" isNew={isNew} style={styles.row} testID="marker-row">
      <View style={styles.said}>
        <View style={[styles.tile, { backgroundColor: pair.deep }]}>
          <PixelIcon name="wave" height={WAVE_ROW.sign} color={pair.face} />
        </View>
        <View style={styles.words}>
          <BrickText role="strong" color={text} testID="marker-text">
            {say(row.sentence, row)}
          </BrickText>
        </View>
      </View>
      {canWave && isLast && !row.isReaderIn ? (
        <BrickKey
          look="white"
          size="small"
          word={say("wave.back")}
          onPress={wave}
          testID="wave-back"
        />
      ) : null}
    </Move>
  );
}

/** Who waved. */
export const WaveRow = memo(WaveRowView);
