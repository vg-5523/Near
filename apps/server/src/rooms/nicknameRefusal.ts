/**
 * Whether a member's request for another nickname is refused, and with which
 * code (the room names spec, rule 3).
 */

import type { NicknameRefusalCode } from "@proximity/shared/protocol";

/**
 * The first refusal that applies to a request for another nickname, in this
 * order: `NO_ROOM`, `WRONG_ROOM`, `NO_MORE`. Returns `null` when none applies
 * and the member is given another.
 */
export function nicknameRefusal(request: {
  /** The id of the asker's room; `null` when they have none. */
  readonly askerRoomId: string | null;
  /** The room id the request was sent with. */
  readonly roomId: string;
  /** How many times the asker has changed their nickname in their room. */
  readonly changesMade: number;
  /** `NICKNAME_CHANGES_PER_ROOM`. */
  readonly changesAllowed: number;
}): NicknameRefusalCode | null {
  if (request.askerRoomId === null) {
    return "NO_ROOM";
  }
  if (request.roomId !== request.askerRoomId) {
    return "WRONG_ROOM";
  }
  if (request.changesMade >= request.changesAllowed) {
    return "NO_MORE";
  }
  return null;
}
