/**
 * Whether a text the user wrote may go to their room, and as what. The chat
 * screen asks it to turn Send on or off, and the messages hook asks it before
 * sending, so the two cannot disagree. The room page's composer reads its
 * look from the same answer (`composerLook.ts`).
 *
 * While the connection is down, Send works for the first `OFFLINE_AFTER_MS`,
 * while the app says it is connecting: a message written then waits in the
 * socket's buffer and goes when the connection returns. From then on, while
 * the app says there is no connection, nothing is taken: the words stay in
 * the field. A message taken in those first seconds whose connection does not
 * return in time is still marked "may or may not have been delivered", though
 * it was never sent. A line's Try again key stands by the same rule
 * (`canSendOver`), so it is offered exactly while Send could take a message.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { countCodePoints } from "@proximity/shared";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import type { ConnectionState } from "./socketClient";

/**
 * What becomes of a text.
 *
 * `unavailable`: nothing can be sent, because the app has no server, the
 * connection is offline, replaced or stopped, or the user has no room.
 * `empty`: there is nothing to send. `tooLong`: it is marked too long without
 * being sent, since over the protocol's transport bound the server could only
 * refuse it as malformed. `send`: it goes to the server.
 */
export type SendChoice = "unavailable" | "empty" | "tooLong" | "send";

/** Whether nothing can be sent over a connection in `state`: offline, busy, replaced or stopped. A reconnecting connection takes a message, which goes when it returns. */
function isSendingOff(state: ConnectionState): boolean {
  switch (state) {
    case "connected":
    case "reconnecting":
      return false;
    case "offline":
    case "busy":
    case "replaced":
    case "stopped":
      return true;
  }
}

/** Whether a message can go over a connection in `connectionState`: connected, or reconnecting, when it goes as the connection returns. `null` is the app with no server, which sends nothing. */
export function canSendOver(connectionState: ConnectionState | null): boolean {
  return connectionState !== null && !isSendingOff(connectionState);
}

/** What becomes of `text`, written in the room `roomId` over a connection in `connectionState`. */
export function chooseSend(message: {
  readonly text: string;
  /** The user's room id; `null` when they have none. */
  readonly roomId: string | null;
  /** The connection's state; `null` when the app has no server. */
  readonly connectionState: ConnectionState | null;
}): SendChoice {
  if (!canSendOver(message.connectionState) || message.roomId === null) {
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
