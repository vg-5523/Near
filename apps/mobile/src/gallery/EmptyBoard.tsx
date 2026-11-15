/**
 * What a board shows before anything is drawn on it.
 */

import { AppText } from "../components/AppText";

/** Says the board has nothing on it yet. */
export function EmptyBoard() {
  return <AppText variant="caption">Nothing is drawn on this board.</AppText>;
}
