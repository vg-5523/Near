/**
 * Whether a message from a member of a room is refused, and with which code
 * (`docs/specs/002-core-loop.md`, rules 11 and 12, and
 * `docs/specs/007-send-limit.md`, rules 1 and 5).
 *
 * The first refusal of rule 12, `NO_ROOM`, is the handler's: this is asked
 * only about a sender who has a room.
 */

import { countCodePoints } from "@proximity/shared";
import type { MessageRefusalCode } from "@proximity/shared/protocol";

/** A refusal this function decides: every refusal of rule 12 but `NO_ROOM`. */
export type MemberRefusalCode = Exclude<MessageRefusalCode, "NO_ROOM">;

/**
 * The first refusal that applies to a member's message, in the spec's order:
 * `WRONG_ROOM`, `EMPTY`, `TOO_LONG`, `TOO_FAST`. Returns `null` when none
 * applies and the message is delivered.
 */
export function messageRefusal(message: {
  /** The id of the sender's room. */
  readonly senderRoomId: string;
  /** The room id the message was sent with. */
  readonly roomId: string;
  readonly text: string;
  /** `MAX_MESSAGE_LENGTH`, in code points. */
  readonly maxLength: number;
  /** Whether the sender has had `SEND_LIMIT` messages delivered within `SEND_WINDOW`. */
  readonly isTooFast: boolean;
}): MemberRefusalCode | null {
  if (message.roomId !== message.senderRoomId) {
    return "WRONG_ROOM";
  }
  const length = countCodePoints(message.text);
  if (length === 0) {
    return "EMPTY";
  }
  if (length > message.maxLength) {
    return "TOO_LONG";
  }
  if (message.isTooFast) {
    return "TOO_FAST";
  }
  return null;
}
