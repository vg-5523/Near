/**
 * The marker line of a merge, drawn as a quiet row of the room's life
 * (`.e-life`): an empty gutter, over which the still line runs on, an empty
 * figure column, and the marker's sentence in grey, centred against the
 * gutter's least height, in a body that wraps as the mockup's `.e-life-body`
 * does.
 *
 * It draws the sentence alone: the room's line coming in or curving away at
 * the merge is not drawn here.
 *
 * The row carries `marker-row` and its sentence `marker-text`.
 */

import { memo } from "react";
import { Text, View } from "react-native";
import type { MarkerRow as MarkerLine } from "../lib/transcriptRows";
import { MARKER_ROW } from "../theme/parts/transcript";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, TYPE } from "../theme/tokens";
import { say } from "../wording";

/** Props of `MarkerRow`. */
export interface MarkerRowProps {
  readonly row: MarkerLine;
}

const useStyles = themedStyles((theme) => ({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: MARKER_ROW.padTop,
    paddingBottom: MARKER_ROW.padBottom,
    paddingRight: PAGE.textRight,
  },
  gutter: {
    width: PAGE.gutter,
    alignSelf: "stretch",
    minHeight: MARKER_ROW.gutterMinHeight,
  },
  figureColumn: { width: PAGE.figureColumn },
  body: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  text: {
    ...typeStyle(TYPE.quietRow, theme),
    color: theme.palette.grey,
    flexShrink: 1,
  },
}));

/** The marker's sentence, with its count where it has one. */
function sentenceOf(row: MarkerLine): string {
  return row.sentence === "chat.merge.roomJoined"
    ? say(row.sentence, { count: row.count })
    : say(row.sentence);
}

function MarkerRowView({ row }: MarkerRowProps) {
  const styles = useStyles();
  return (
    <View style={styles.row} testID="marker-row">
      <View style={styles.gutter} />
      <View style={styles.figureColumn} />
      <View style={styles.body}>
        <Text style={styles.text} testID="marker-text">
          {sentenceOf(row)}
        </Text>
      </View>
    </View>
  );
}

/** A merge's marker line, drawn again only when its row changes. */
export const MarkerRow = memo(MarkerRowView);
