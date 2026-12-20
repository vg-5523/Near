/**
 * The marker line of a merge or of a poll that opened, drawn as a quiet row of the room's life
 * (`.e-life`): an empty gutter, over which the still line runs on, an empty
 * figure column, and the marker's sentence in grey, centred against the
 * gutter's least height, in a body that wraps as the mockup's `.e-life-body`
 * does.
 *
 * It draws the sentence alone: the room's line coming in or curving away at
 * the merge is not drawn here.
 *
 * A shout's line says who shouted, when it was somebody in the room, and the
 * text. A poll's line is a button: pressing it runs `openPolls`, which opens the
 * polls sheet. The row carries `marker-row` and its sentence `marker-text`.
 */

import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import type { MarkerRow as MarkerLine } from "../lib/transcriptRows";
import { MARKER_ROW } from "../theme/parts/transcript";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, TYPE } from "../theme/tokens";
import { say } from "../wording";

/** Props of `MarkerRow`. */
export interface MarkerRowProps {
  readonly row: MarkerLine;
  /** Opens the polls sheet; run when a poll's line is pressed. */
  readonly openPolls: () => void;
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

/** The marker's sentence, with its count, or its asker and question, where it has them. */
export function sentenceOf(row: MarkerLine): string {
  switch (row.sentence) {
    case "chat.merge.roomJoined":
      return say(row.sentence, { count: row.count });
    case "chat.shout":
      return say(row.sentence, { nickname: row.nickname, text: row.text });
    case "chat.waves":
      return say(row.sentence, row);
    case "chat.light":
      return say(row.sentence, row);
    case "chat.pollOpened":
      return say(row.sentence, {
        nickname: row.nickname,
        question: row.question,
      });
    default:
      return say(row.sentence);
  }
}

function MarkerRowView({ row, openPolls }: MarkerRowProps) {
  const styles = useStyles();
  const sentence = sentenceOf(row);
  const parts = (
    <>
      <View style={styles.gutter} />
      <View style={styles.figureColumn} />
      <View style={styles.body}>
        <Text style={styles.text} testID="marker-text">
          {sentence}
        </Text>
      </View>
    </>
  );
  return row.sentence === "chat.pollOpened" ? (
    <Pressable
      style={styles.row}
      testID="marker-row"
      accessibilityRole="button"
      accessibilityLabel={sentence}
      onPress={openPolls}
    >
      {parts}
    </Pressable>
  ) : (
    <View style={styles.row} testID="marker-row">
      {parts}
    </View>
  );
}

/** A marker line, drawn again only when its row or its action changes. */
export const MarkerRow = memo(MarkerRowView);
