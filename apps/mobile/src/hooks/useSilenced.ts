/**
 * Whom the reader has silenced, as their newest room state says: the same set
 * until it changes, so what is drawn without them is not drawn again at every
 * room state.
 */

import { useMemo } from "react";
import type { RoomState } from "@proximity/shared/protocol";
import { NOBODY_SILENCED } from "../lib/silencedMembers";

/** The member keys the reader has silenced. */
export function useSilenced(roomState: RoomState | null): ReadonlySet<string> {
  const keys = roomState?.silenced.join(" ") ?? "";
  return useMemo(
    () => (keys === "" ? NOBODY_SILENCED : new Set(keys.split(" "))),
    [keys],
  );
}
