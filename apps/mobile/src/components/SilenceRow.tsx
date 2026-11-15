/**
 * A silence on the room's line, or a stretch the phone did not hear, drawn as
 * one row of the conversation, between two lines or at its foot.
 *
 * Each covers the still line under it with paper (`.e-silence
 * .e-gutter-cover`) and draws its own piece of the line in its place. A
 * silence runs the line dashed in brass with its ticks in faint, where
 * `silenceRects` puts them, as tall as its ticks make it. A not-heard stretch
 * runs the line dotted in faint, with no ticks, as tall as a silence of one
 * tick: it claims no length and no quiet.
 *
 * The row carries `silence-<ticks>` or `not-heard`, its line
 * `silence-line`, and each tick `silence-tick`, as the mockup marks a
 * silence (`.e-silence[data-silence-ticks]`, its `.e-vline-dashed` and each
 * `.e-hbar-tick`).
 *
 * Delegates: where the dashes stand to `LineSegment`, where a silence's line
 * and ticks stand to `silenceRects`.
 */

import { memo, useMemo } from "react";
import { View } from "react-native";
import { silenceRects } from "../lib/silence";
import type { TranscriptTail } from "../lib/transcriptRows";
import { NOT_HEARD_ROW, QUIET_COVER } from "../theme/parts/transcript";
import { themedStyles } from "../theme/themedStyles";
import { ROOM_LINE_LEFT } from "../theme/tokens";
import { LineSegment } from "./LineSegment";

/** Props of `SilenceRow`. */
export interface SilenceRowProps {
  /** A silence with its ticks, or a stretch not heard. */
  readonly quiet: TranscriptTail;
}

const useStyles = themedStyles((theme) => ({
  notHeard: { height: NOT_HEARD_ROW.height },
  cover: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: QUIET_COVER.left,
    width: QUIET_COVER.width,
    backgroundColor: theme.palette.paper,
  },
  notHeardLine: { position: "absolute", top: 0, left: ROOM_LINE_LEFT },
  place: { position: "absolute" },
  tick: { position: "absolute", backgroundColor: theme.palette.faint },
}));

function NotHeard() {
  const styles = useStyles();
  return (
    <View style={styles.notHeard} testID="not-heard">
      <View style={styles.cover} />
      <View style={styles.notHeardLine}>
        <LineSegment
          kind="dotted"
          direction="upright"
          length={NOT_HEARD_ROW.height}
          testID="silence-line"
        />
      </View>
    </View>
  );
}

function Silence({ ticks }: { readonly ticks: number }) {
  const styles = useStyles();
  const rects = useMemo(() => silenceRects(ticks), [ticks]);
  if (rects === null) {
    return null;
  }
  return (
    <View style={{ height: rects.height }} testID={`silence-${String(ticks)}`}>
      <View style={styles.cover} />
      <View
        style={[styles.place, { left: rects.line.left, top: rects.line.top }]}
      >
        <LineSegment
          kind="dashed"
          direction="upright"
          length={rects.line.height}
          testID="silence-line"
        />
      </View>
      {rects.ticks.map((tick, i) => (
        <View
          // A tick's place down the silence is its identity.
          key={i}
          style={[styles.tick, tick]}
          testID="silence-tick"
        />
      ))}
    </View>
  );
}

function SilenceRowView({ quiet }: SilenceRowProps) {
  return quiet.kind === "notHeard" ? (
    <NotHeard />
  ) : (
    <Silence ticks={quiet.ticks} />
  );
}

/** A silence or a not-heard stretch, drawn again only when its row changes. */
export const SilenceRow = memo(SilenceRowView);
