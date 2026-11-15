/**
 * A pile beside the room's line: the head's, under the age, for the messages
 * from the first to the last in view, or the foot's, over the conversation's
 * foot, for those below the view.
 *
 * It draws nothing. The page places it only while its part stands, and the
 * model's piles, typed by `pile.ts`, are always `null` yet.
 */

import type { ReactNode } from "react";
import type { RoomPageActions, RoomPageModel } from "../lib/roomPage";

/** Which pile: the head's or the foot's. */
export type PileEnd = "head" | "foot";

/** Props of `Pile`. */
export interface PileProps {
  readonly piles: NonNullable<RoomPageModel["piles"]>;
  /** Which of the two piles this one is. */
  readonly end: PileEnd;
  readonly actions: RoomPageActions;
}

/** One of the two piles. */
export const Pile: (props: PileProps) => ReactNode = () => null;
