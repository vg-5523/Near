/**
 * A member's request to silence another member of their room, or to hear them
 * again (`docs/specs/010-silence-a-person.md`), handled for the rooms feature
 * with its store.
 *
 * From the check to the reply it runs without an `await`. The asker alone is
 * told, by their own room state, before the reply; nobody else learns of it.
 *
 * Invariants: it logs the refusal's code only, never who silenced whom.
 */

import { roomOfUser } from "@proximity/shared";
import type {
  Reply,
  SchemaOutput,
  SilenceRefusalCode,
  memberSilence,
} from "@proximity/shared/protocol";
import type { RequestContext } from "../feature.ts";
import type { RoomStore } from "./roomStore.ts";
import type { RoomView } from "./roomView.ts";

/** What a request to silence a member is handled with. */
export interface SilenceRequest {
  readonly context: RequestContext;
  readonly store: RoomStore;
  /** The feature's view as it is now. */
  readonly view: RoomView;
  readonly payload: SchemaOutput<(typeof memberSilence)["payload"]>;
}

/** Silences the member, or hears them again, and tells the asker, or refuses with the first code that applies. */
export function silenceMember({
  context,
  store,
  view,
  payload: { roomId, memberKey, isSilenced },
}: SilenceRequest): Reply<Record<string, never>, SilenceRefusalCode> {
  const { userId, log } = context;
  const refuse = (code: SilenceRefusalCode) => {
    log.debug("silence refused", { code });
    return { ok: false, code } as const;
  };
  const room = roomOfUser(store.stepState(), userId);
  if (room?.id !== roomId) {
    return refuse("WRONG_ROOM");
  }
  const otherId = store.userIdOf(memberKey);
  if (
    otherId === null ||
    otherId === userId ||
    !room.memberIds.includes(otherId)
  ) {
    return refuse("NOT_HERE");
  }
  if (!isSilenced) {
    store.silences.hear(userId, memberKey);
  } else if (!store.silences.silence(userId, memberKey)) {
    return refuse("TOO_MANY");
  }
  context.sendToUser(
    userId,
    "room:state",
    view.plainRoomState(userId, room, "members"),
  );
  return { ok: true, data: {} };
}
