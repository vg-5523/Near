/**
 * The stack over the conversation's foot: three places, the foot's pile, the
 * key to the newest messages and a card, each holding an element or none,
 * and the stack's height told to the page, so the conversation's list ends
 * clear of it.
 *
 * The pile stands in a gutter as wide as a row's, the key beside it on one
 * row, foot to foot, and the card under that row, in from each side; the
 * rows are apart by `PAGE.inset`, and the stack has as much above and below
 * it. A part placed here draws only itself: its place sets where it stands.
 * With every place empty the stack drops its padding too, so it is 0 high and
 * tells the page so; what lies under it stays pressable, since the stack
 * takes no touch of its own.
 */

import type { ReactElement } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import type { OverlayPart, RoomPageActions } from "../lib/roomPage";
import { themedStyles } from "../theme/themedStyles";
import { PAGE } from "../theme/tokens";

/** Props of `Overlay`. */
export interface OverlayProps {
  readonly overlay: OverlayPart;
  readonly actions: RoomPageActions;
  /** The foot's pile, or `null` for none. */
  readonly pile: ReactElement | null;
  /** The key to the newest messages, or `null` for none. */
  readonly newMessages: ReactElement | null;
  /** The card that tells a change of room, or `null` for none. */
  readonly card: ReactElement | null;
  /** Called with the stack's height whenever it is laid out. */
  readonly onHeight: (height: number) => void;
}

const useStyles = themedStyles(() => ({
  stack: { gap: PAGE.inset },
  filled: { paddingVertical: PAGE.inset },
  row: { flexDirection: "row", alignItems: "flex-end" },
  gutter: {
    width: PAGE.gutter,
    alignSelf: "stretch",
    justifyContent: "flex-end",
  },
  // It may narrow, so the key's words wrap on a narrow screen at a large text.
  newMessages: { marginLeft: PAGE.inset, flexShrink: 1 },
  card: { marginHorizontal: PAGE.inset },
}));

/** The stack over the conversation's foot. */
export function Overlay({ pile, newMessages, card, onHeight }: OverlayProps) {
  const styles = useStyles();
  const hasRow = pile !== null || newMessages !== null;
  const isEmpty = !hasRow && card === null;
  return (
    <View
      style={[styles.stack, isEmpty ? undefined : styles.filled]}
      onLayout={(event: LayoutChangeEvent) => {
        onHeight(event.nativeEvent.layout.height);
      }}
      pointerEvents="box-none"
      testID="foot-stack"
    >
      {hasRow ? (
        <View style={styles.row} pointerEvents="box-none">
          <View style={styles.gutter} pointerEvents="box-none">
            {pile}
          </View>
          {newMessages === null ? null : (
            <View style={styles.newMessages} pointerEvents="box-none">
              {newMessages}
            </View>
          )}
        </View>
      ) : null}
      {card === null ? null : (
        <View style={styles.card} pointerEvents="box-none">
          {card}
        </View>
      )}
    </View>
  );
}
