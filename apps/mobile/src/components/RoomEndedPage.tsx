/**
 * The room page of a room that ended.
 *
 * It draws nothing. The page places it only while its part stands, and the
 * page of a room that ended has no form in the model yet.
 */

import type { ReactNode } from "react";
import type { RoomPageActions, RoomPageModel } from "../lib/roomPage";

/** Props of `RoomEndedPage`. */
export interface RoomEndedPageProps {
  readonly roomEnded: NonNullable<RoomPageModel["roomEnded"]>;
  readonly actions: RoomPageActions;
}

/** The page of a room that ended. */
export const RoomEndedPage: (props: RoomEndedPageProps) => ReactNode = () =>
  null;
