/**
 * A state line (`.e-status`): a state square and its sentence beside it,
 * under the reader's own line not yet delivered and under the key for
 * another name.
 *
 * Its words are grey while what it tells of is on its way or was sent, and
 * bold ink once it may not have arrived or was refused, as the square says
 * the same by how far it is filled. It draws the line alone; its parent
 * places it.
 *
 * Delegates: the square to `StateSquare`.
 */

import { memo } from "react";
import { Text, View } from "react-native";
import type { StateSquareKind } from "../lib/transcriptRows";
import { STATE_LINE } from "../theme/parts/drawn";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { TYPE } from "../theme/tokens";
import { StateSquare } from "./StateSquare";

/** Props of `StateLine`. */
export interface StateLineProps {
  readonly state: StateSquareKind;
  /** The sentence beside the square, as the reader is shown it. */
  readonly sentence: string;
  readonly testID?: string;
}

const useStyles = themedStyles((theme) => ({
  line: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: STATE_LINE.gap,
    paddingTop: STATE_LINE.padTop,
    paddingBottom: STATE_LINE.padBottom,
  },
  // On Android a text in a row keeps the width of its words: it shrinks.
  calm: {
    ...typeStyle(TYPE.status, theme),
    color: theme.palette.grey,
    flexShrink: 1,
  },
  failed: {
    ...typeStyle(TYPE.statusFailed, theme),
    color: theme.palette.ink,
    flexShrink: 1,
  },
}));

/** Whether a state is one that failed, or may have: its words are bold ink. */
function isFailedState(state: StateSquareKind): boolean {
  switch (state) {
    case "pending":
    case "sent":
      return false;
    case "notDelivered":
    case "refused":
      return true;
  }
}

function StateLineView({ state, sentence, testID }: StateLineProps) {
  const styles = useStyles();
  return (
    <View style={styles.line} testID={testID}>
      <StateSquare kind={state} />
      <Text style={isFailedState(state) ? styles.failed : styles.calm}>
        {sentence}
      </Text>
    </View>
  );
}

/** A state square with its sentence, drawn again only when either changes. */
export const StateLine = memo(StateLineView);
