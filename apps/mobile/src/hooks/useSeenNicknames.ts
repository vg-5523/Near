/**
 * The last nickname the app saw for each member of the reader's conversation,
 * kept across room states for the chat screen. The rule is `memberList.ts`'s
 * `rememberNicknames`; this only keeps its answer from one render to the next,
 * and remembers again whenever the state's room is another object.
 */

import { useState } from "react";
import type { Room, RoomState } from "@proximity/shared/protocol";
import {
  NO_NICKNAMES_SEEN,
  rememberNicknames,
  type SeenNicknames,
} from "../lib/memberList";

/** What has been seen of the members' nicknames, up to and including the room of `roomState`. */
export function useSeenNicknames(roomState: RoomState | null): SeenNicknames {
  const room = roomState?.room ?? null;
  const [kept, setKept] = useState<{
    readonly room: Room | null;
    readonly seen: SeenNicknames;
  }>({ room: null, seen: NO_NICKNAMES_SEEN });
  if (kept.room === room) {
    return kept.seen;
  }
  const next = {
    room,
    seen: rememberNicknames(kept.seen, room, roomState?.mergedFrom ?? []),
  };
  setKept(next);
  return next.seen;
}
