/**
 * The key in the top bar that opens the room's polls, with how many are open.
 *
 * Drawn as a placeholder of a key's size.
 */

import type { ReactNode } from "react";
import type { PollsKeyPart, RoomPageActions } from "../lib/roomPage";
import { PLACEHOLDER } from "../theme/parts/page";
import { PRESS_MIN } from "../theme/tokens";
import { Placeholder } from "./Placeholder";

/** Props of `PollsKey`. */
export interface PollsKeyProps {
  readonly pollsKey: PollsKeyPart;
  readonly actions: RoomPageActions;
}

/** The polls key. */
export const PollsKey: (props: PollsKeyProps) => ReactNode = () => (
  <Placeholder
    name="PollsKey"
    size={{ height: PRESS_MIN, width: PLACEHOLDER.pollsKeyWidth }}
  />
);
