/**
 * The key over the conversation's foot that says how many messages arrived
 * below the view and goes to the newest.
 *
 * It draws nothing. The page places it only while its part stands, and the
 * count below has no form in the model yet.
 */

import type { ReactNode } from "react";
import type { OverlayPart, RoomPageActions } from "../lib/roomPage";

/** Props of `NewMessagesKey`. */
export interface NewMessagesKeyProps {
  readonly newBelow: NonNullable<OverlayPart["newBelow"]>;
  readonly actions: RoomPageActions;
}

/** The key to the newest messages. */
export const NewMessagesKey: (props: NewMessagesKeyProps) => ReactNode = () =>
  null;
