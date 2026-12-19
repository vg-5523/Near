/**
 * A voice memo's waveform: a row of bars, each as high as the voice was loud,
 * with a dot for silence. `Waveform` fills the width it is given with a
 * finished memo's bars, those not yet played in grey while it plays;
 * `LiveWaveform` is a recording's, growing from the right, with the oldest
 * bars cut at the left once it is full.
 */

import { VOICE_BAR_MAX } from "@proximity/shared/protocol";
import { memo } from "react";
import { View } from "react-native";
import { WAVE } from "../theme/parts/voice";
import { themedStyles } from "../theme/themedStyles";

/** Props of `Waveform`. */
export interface WaveformProps {
  readonly bars: readonly number[];
  /** What it stands on: the bars are in the other colour. */
  readonly on: "ink" | "paper";
  /** How many bars have been played; every bar is in full colour when absent. */
  readonly played?: number;
}

const useStyles = themedStyles((theme) => ({
  wave: {
    flex: 1,
    height: WAVE.height,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  whole: { justifyContent: "space-between", gap: WAVE.leastGap },
  live: { justifyContent: "flex-end", gap: WAVE.gap },
  bar: { width: WAVE.barWidth, borderRadius: WAVE.barRadius },
  // A narrow pill takes the width from the bars, and keeps every bar.
  fitted: { flexShrink: 1 },
  paper: { backgroundColor: theme.palette.ink },
  ink: { backgroundColor: theme.palette.paper },
  unplayed: { backgroundColor: theme.palette.grey },
}));

function barHeight(level: number): number {
  return WAVE.barMin + (level / VOICE_BAR_MAX) * (WAVE.height - WAVE.barMin);
}

function WaveformView({ bars, on, played }: WaveformProps) {
  const styles = useStyles();
  return (
    <View style={[styles.wave, styles.whole]} testID="waveform" aria-hidden>
      {bars.map((level, i) => (
        <View
          key={i}
          style={[
            styles.bar,
            styles.fitted,
            styles[on],
            played !== undefined && i >= played && styles.unplayed,
            { height: barHeight(level) },
          ]}
        />
      ))}
    </View>
  );
}

/** A finished memo's waveform, drawn again only when a bar more has been played. */
export const Waveform = memo(WaveformView);

/** A recording's waveform so far. */
export function LiveWaveform({
  levels,
  on,
}: {
  readonly levels: readonly number[];
  readonly on: "ink" | "paper";
}) {
  const styles = useStyles();
  const first = Math.max(0, levels.length - WAVE.liveBars);
  return (
    <View style={[styles.wave, styles.live]} testID="waveform" aria-hidden>
      {levels.slice(first).map((level, i) => (
        <View
          key={first + i}
          style={[styles.bar, styles[on], { height: barHeight(level) }]}
        />
      ))}
    </View>
  );
}
