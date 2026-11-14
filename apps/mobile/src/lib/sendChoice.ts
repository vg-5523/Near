/**
 * Whether a text the user wrote may go to their room, and as what. The chat
 * screen asks it to turn Send on or off, and the messages hook asks it before
 * sending, so the two cannot disagree.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { countCodePoints } from "@proximity/shared";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { isConnectionStopped, type ConnectionState } from "./socketClient";

/**
 * What becomes of a text.
 *
 * `unavailable`: nothing can be sent, because the app has no server, the
 * connection is replaced or stopped, or the user has no room. `empty`: there
 * is nothing to send. `tooLong`: it is marked too long without being sent,
 * since over the protocol's transport bound the server could only refuse it as
 * malformed. `send`: it goes to the server.
 */
export type SendChoice = "unavailable" | "empty" | "tooLong" | "send";

/** What becomes of `text`, written in the room `roomId` over a connection in `connectionState`. */
export function chooseSend(message: {
  readonly text: string;
  /** The user's room id; `null` when they have none. */
  readonly roomId: string | null;
  /** The connection's state; `null` when the app has no server. */
  readonly connectionState: ConnectionState | null;
}): SendChoice {
  if (
    message.connectionState === null ||
    isConnectionStopped(message.connectionState) ||
    message.roomId === null
  ) {
    return "unavailable";
  }
  const length = countCodePoints(message.text);
  if (length === 0) {
    return "empty";
  }
  return length > MAX_TEXT_TRANSPORT_LENGTH ? "tooLong" : "send";
}

/** Whether Send may be pressed for a text with this choice: to send it, or to mark it too long. */
export function canPressSend(choice: SendChoice): boolean {
  return choice === "send" || choice === "tooLong";
}
