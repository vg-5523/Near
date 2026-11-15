/**
 * The last nickname the app saw for each member of the reader's conversation,
 * kept across room states for the chat screen. The rule is `memberList.ts`'s
 * `rememberNicknames`; this only keeps its answer from one render to the next,
 * and remembers again whenever the state's room is another object.
 *
 * In the web build what was seen is kept in the tab after each change and
 * given back after a reload, at the first room state, when it names the same
 * room and reader (`keptConversation.ts`), so a restored line of a member who
 * has left keeps its name; on a phone nothing is kept.
 */

import { useEffect, useState } from "react";
import type { Room, RoomState } from "@proximity/shared/protocol";
import {
  keptSeenWrite,
  readKeptSeen,
  restoredSeen,
  type KeptSeen,
} from "../lib/keptConversation";
import {
  NO_NICKNAMES_SEEN,
  rememberNicknames,
  type SeenNicknames,
} from "../lib/memberList";
import { TAB_KEEPS, TAB_KEYS, readTab, writeTab } from "../lib/tabStore";

interface Kept {
  readonly room: Room | null;
  /** The reader's member key in the newest room state; `null` before any. */
  readonly you: string | null;
  readonly seen: SeenNicknames;
  /** Whether the first room state has not come yet. */
  readonly isAwaiting: boolean;
  /** What the tab kept, until the first room state. */
  readonly restored: KeptSeen | null;
}

/** What has been seen of the members' nicknames, up to and including the room of `roomState`. */
export function useSeenNicknames(roomState: RoomState | null): SeenNicknames {
  const room = roomState?.room ?? null;
  const [kept, setKept] = useState<Kept>(() => ({
    room: null,
    you: null,
    seen: NO_NICKNAMES_SEEN,
    isAwaiting: true,
    restored: readKeptSeen(readTab(TAB_KEYS.seenNicknames)),
  }));
  const isFirstState = kept.isAwaiting && roomState !== null;

  useEffect(() => {
    const write = keptSeenWrite(
      kept.seen,
      kept.you,
      kept.isAwaiting,
      TAB_KEEPS,
    );
    if (write !== null) {
      writeTab(TAB_KEYS.seenNicknames, write.text);
    }
  }, [kept]);

  if (kept.room === room && !isFirstState) {
    return kept.seen;
  }
  const base = isFirstState
    ? (restoredSeen(kept.restored, roomState) ?? kept.seen)
    : kept.seen;
  const next: Kept = {
    room,
    you: roomState?.you ?? null,
    seen: rememberNicknames(base, room, roomState?.mergedFrom ?? []),
    isAwaiting: kept.isAwaiting && roomState === null,
    restored: isFirstState ? null : kept.restored,
  };
  setKept(next);
  return next.seen;
}
