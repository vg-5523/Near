/**
 * The head of the reader's thread with nothing on it yet, drawn: a grey cap
 * where a room's age would hang, and an empty pile of six outlined bricks
 * where its messages would go (`.e-empty-head-fig`, the script's
 * `emptyHead`).
 *
 * It places itself as its class does, at `EMPTY_HEAD.top` from the top of the
 * gutter it stands in, across the gutter's width; the thread under it is its
 * parent's. It draws nothing pressable, and carries `empty-head`, its cap
 * `empty-head-cap` and each brick `ghost-brick`.
 */

import { memo } from "react";
import { View } from "react-native";
import { EMPTY_HEAD } from "../theme/parts/beforeRoom";
import { themedStyles } from "../theme/themedStyles";
import { PAGE } from "../theme/tokens";

const useStyles = themedStyles((theme) => ({
  head: {
    position: "absolute",
    left: 0,
    top: EMPTY_HEAD.top,
    width: PAGE.gutter,
    height: EMPTY_HEAD.height,
  },
  cap: {
    position: "absolute",
    left: EMPTY_HEAD.cap.left,
    top: EMPTY_HEAD.cap.top,
    width: EMPTY_HEAD.cap.width,
    height: EMPTY_HEAD.cap.height,
    backgroundColor: theme.palette.faint,
  },
  brick: {
    position: "absolute",
    width: EMPTY_HEAD.brick.width,
    height: EMPTY_HEAD.brick.height,
    borderWidth: EMPTY_HEAD.brick.outline,
    borderColor: theme.palette.faint,
  },
}));

function EmptyHeadView() {
  const styles = useStyles();
  return (
    <View style={styles.head} testID="empty-head">
      <View style={styles.cap} testID="empty-head-cap" />
      {EMPTY_HEAD.bricks.map((place, i) => (
        <View
          // A brick's place in the pile is its identity.
          key={i}
          style={[styles.brick, place]}
          testID="ghost-brick"
        />
      ))}
    </View>
  );
}

/** The empty head at the top of the reader's thread; it has no props, so it is drawn again only when the theme changes. */
export const EmptyHead = memo(EmptyHeadView);
