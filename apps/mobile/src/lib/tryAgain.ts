/**
 * Whether a press of a line's Try again key sends it again, and what it
 * sends: the decision made at the press, before any render.
 *
 * A press sends when the log's lines hold the reader's own line of that
 * token that `mayTryAgain` allows, the line has not been sent again already,
 * and Send's own rule (`chooseSend`) would send its text to the reader's room
 * now. It then records the token as tried, so a second press sends nothing,
 * even one that comes before the render that takes the line away and reads
 * the lines as they were. A press that sends nothing records nothing, so the
 * key still works once Send could take the line.
 *
 * Owns: the rule for a press, and the recording of a token tried.
 * Delegates: which lines may be sent again to `mayTryAgain` (`messageLog.ts`),
 * whether a text can go to `chooseSend` (`sendChoice.ts`).
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { mayTryAgain, type FailedEntry, type LogEntry } from "./messageLog";
import { chooseSend } from "./sendChoice";
import type { ConnectionState } from "./socketClient";

/** What a press of Try again sends: the line's text, as the reader wrote it, to the room. */
export interface TryAgainSend {
  readonly roomId: string;
  readonly text: string;
}

/**
 * Claims a press of Try again on the line `token`: the send it makes, with
 * the token added to `tried`; or `null`, with `tried` as it was, when the
 * lines hold no such line that may be sent again, `tried` already holds it,
 * or Send's rule would not send its text to `roomId` over a connection in
 * `connectionState`.
 */
export function claimTryAgain(
  tried: Set<string>,
  press: {
    /** The log's lines as last rendered. */
    readonly entries: readonly LogEntry[];
    readonly token: string;
    /** The reader's room now; `null` with none. */
    readonly roomId: string | null;
    /** The connection's state; `null` when the app has no server. */
    readonly connectionState: ConnectionState | null;
  },
): TryAgainSend | null {
  const { entries, token, roomId, connectionState } = press;
  if (tried.has(token) || roomId === null) {
    return null;
  }
  const line = entries.find(
    (entry): entry is FailedEntry =>
      mayTryAgain(entry) && entry.token === token,
  );
  if (
    line === undefined ||
    chooseSend({ text: line.text, roomId, connectionState }) !== "send"
  ) {
    return null;
  }
  tried.add(token);
  return { roomId, text: line.text };
}
