/**
 * Whether a message is refused, and with which code (`docs/specs/002-core-loop.md`,
 * rules 11 and 12).
 */

import { countCodePoints } from "@proximity/shared";
import type { MessageRefusalCode } from "@proximity/shared/protocol";

/**
 * The first refusal that applies to a message, in the spec's order: `NO_ROOM`,
 * `WRONG_ROOM`, `EMPTY`, `TOO_LONG`. Returns `null` when none applies and the
 * message is delivered.
 */
export function messageRefusal(message: {
  /** The id of the sender's room, or `null` when they have none. */
  readonly senderRoomId: string | null;
  /** The room id the message was sent with. */
  readonly roomId: string;
  readonly text: string;
  /** `MAX_MESSAGE_LENGTH`, in code points. */
  readonly maxLength: number;
}): MessageRefusalCode | null {
  if (message.senderRoomId === null) {
    return "NO_ROOM";
  }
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
  return null;
}
