/**
 * The room page when the reader has no room: looking, no position, refused
 * or nobody near, each with its mark on the reader's thread, its sentences,
 * the connection's line and its key.
 *
 * Drawn as a placeholder filling the space the page gives it.
 */

import type { ReactNode } from "react";
import type { BeforeRoomPart } from "../lib/beforeRoomPage";
import type { RoomPageActions } from "../lib/roomPage";
import { Placeholder } from "./Placeholder";

/** Props of `BeforeRoomPage`. */
export interface BeforeRoomPageProps {
  readonly beforeRoom: BeforeRoomPart;
  readonly actions: RoomPageActions;
}

/** The page with no room. */
export const BeforeRoomPage: (props: BeforeRoomPageProps) => ReactNode = () => (
  <Placeholder name="BeforeRoomPage" size={{ isFilling: true }} />
);
