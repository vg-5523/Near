/**
 * The card over the conversation's foot that tells a change of room.
 *
 * It draws nothing. The page places it only while its part stands, and the
 * card has no form in the model yet.
 */

import type { ReactNode } from "react";
import type { OverlayPart, RoomPageActions } from "../lib/roomPage";

/** Props of `ChangeCard`. */
export interface ChangeCardProps {
  readonly card: NonNullable<OverlayPart["card"]>;
  readonly actions: RoomPageActions;
}

/** The card that tells a change of room. */
export const ChangeCard: (props: ChangeCardProps) => ReactNode = () => null;
