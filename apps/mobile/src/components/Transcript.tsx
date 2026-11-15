/**
 * The conversation: the room's still line the height of the conversation,
 * and over it the list of rows, ending in an inset as tall as the stack over
 * the conversation's foot.
 *
 * Drawn as a placeholder filling the space the page gives it, its foot
 * clear of the stack.
 */

import { View } from "react-native";
import type { RoomPageActions, TranscriptPart } from "../lib/roomPage";
import { themedStyles } from "../theme/themedStyles";
import { Placeholder } from "./Placeholder";

/** Props of `Transcript`. */
export interface TranscriptProps {
  readonly transcript: TranscriptPart;
  readonly actions: RoomPageActions;
  /** The height of the stack over the conversation's foot, which the list ends clear of. */
  readonly footInset: number;
}

const useStyles = themedStyles(() => ({ area: { flex: 1 } }));

/** The conversation. */
export function Transcript({ footInset }: TranscriptProps) {
  const styles = useStyles();
  return (
    <View style={[styles.area, { paddingBottom: footInset }]}>
      <Placeholder name="Transcript" size={{ isFilling: true }} />
    </View>
  );
}
