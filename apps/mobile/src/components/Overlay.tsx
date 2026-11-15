/**
 * The stack over the conversation's foot: three places, the foot's pile, the
 * key to the newest messages and a card, each holding an element or none,
 * and the stack's height told to the page, so the conversation's list ends
 * clear of it.
 *
 * With every place empty it draws nothing and its height is 0.
 */

import type { ReactElement } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import type { OverlayPart, RoomPageActions } from "../lib/roomPage";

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

/** The stack over the conversation's foot. */
export function Overlay({ pile, newMessages, card, onHeight }: OverlayProps) {
  return (
    <View
      onLayout={(event: LayoutChangeEvent) => {
        onHeight(event.nativeEvent.layout.height);
      }}
      pointerEvents="box-none"
    >
      {pile}
      {newMessages}
      {card}
    </View>
  );
}
