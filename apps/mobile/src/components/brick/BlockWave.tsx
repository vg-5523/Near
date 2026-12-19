/**
 * A voice note's sound as blocks: one column for each level, standing on a
 * grid of square blocks, the part already played drawn full and the rest
 * faint. The gaps between the blocks are lines in the colour behind them, so
 * a wave is a few views and not one for every block.
 */

import { VOICE_BAR_MAX } from "@proximity/shared/protocol";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import { VOICE, BLOCK_WAVE } from "../../theme/parts/brick";

/** Props of `BlockWave`. */
export interface BlockWaveProps {
  /** The levels, from 0 to `VOICE_BAR_MAX`. */
  readonly levels: readonly number[];
  /** How many columns stand: a level for each, faint ones for what is still to come. The last ones when there are more levels. */
  readonly columns?: number;
  /** How many columns from the left are drawn full; all of them when absent. */
  readonly played?: number | undefined;
  /** A block's side. */
  readonly block: number;
  readonly color: string;
  /** The colour behind the wave. */
  readonly behind: string;
}

const styles = StyleSheet.create({
  wave: { width: "100%", justifyContent: "center" },
  columns: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  column: { width: "2.6%" },
  faint: { opacity: BLOCK_WAVE.faintOpacity },
  line: { position: "absolute", left: 0, right: 0, height: VOICE.blockGap },
});

/** How many blocks high a level stands: an odd number, so every column is centred on the one grid. */
function blocksHigh(level: number): number {
  const half = (VOICE.high - 1) / 2;
  return 1 + 2 * Math.round((level / VOICE_BAR_MAX) * half);
}

/** A sound as blocks, as wide as its box. */
export const BlockWave = memo(function BlockWave({
  levels,
  columns = levels.length,
  played,
  block,
  color,
  behind,
}: BlockWaveProps) {
  const pitch = block + VOICE.blockGap;
  const height = VOICE.high * pitch - VOICE.blockGap;
  const shown = levels.slice(Math.max(0, levels.length - columns));
  const isFaint = (i: number) =>
    i >= shown.length || (played !== undefined && i >= played);
  return (
    <View style={[styles.wave, { height }]} testID="waveform" aria-hidden>
      <View style={styles.columns}>
        {Array.from({ length: columns }, (_, i) => (
          <View
            key={i}
            style={[
              styles.column,
              {
                height: blocksHigh(shown[i] ?? 0) * pitch - VOICE.blockGap,
                backgroundColor: color,
              },
              isFaint(i) ? styles.faint : null,
            ]}
          />
        ))}
      </View>
      {Array.from({ length: VOICE.high - 1 }, (_, i) => (
        <View
          key={i}
          style={[
            styles.line,
            { top: i * pitch + block, backgroundColor: behind },
          ]}
        />
      ))}
    </View>
  );
});
