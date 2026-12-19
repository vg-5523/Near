/**
 * How the room page's composer looks: the kind of line the reader writes on,
 * Send's look, and the hint in an empty field.
 *
 * Send and the line follow `chooseSend` and nothing else, so the composer
 * cannot disagree with what a press would do: off, with the line dashed,
 * whenever nothing can be sent in a room (no server, offline, replaced,
 * stopped); ready when a press sends the draft or marks it too long; quiet
 * when there is nothing to send, or then the Record key, where a voice memo
 * can be recorded. With no room the line is the reader's own
 * dotted thread. A reconnecting connection takes a message, so its line is
 * the room's and Send works.
 *
 * Owns: the composer's look.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { canPressSend, chooseSend } from "./sendChoice";
import { isConnectionStopped, type ConnectionState } from "./socketClient";

/** The line the reader writes on: the room's, dashed when nothing can be sent, or the dotted thread with no room. */
export type WritingLine = "room" | "dashed" | "dotted";

/** Send's look: filled in ink when a press does something, grey when there is nothing to send, outlined and dashed when nothing can be sent; or `record`, the Record key in its place, when there is nothing to send and a voice memo can be recorded. It can be pressed when it is `ready` or `record`. */
export type SendLook = "ready" | "quiet" | "off" | "record";

/** The code of the hint in an empty field: the field's label, `chat.composer`, or either of the others, which say why nothing can be written. */
export type ComposerHint =
  "chat.composer" | "composer.noRoom" | "composer.stopped";

/** The composer's look. */
export interface ComposerLook {
  readonly line: WritingLine;
  readonly send: SendLook;
  readonly hint: ComposerHint;
}

/** The composer's look for `draft`, in the room `roomId`, over a connection in `connectionState`. */
export function composerLook(input: {
  readonly draft: string;
  /** The reader's room id; `null` when they have none. */
  readonly roomId: string | null;
  /** The connection's state; `null` when the app has no server. */
  readonly connectionState: ConnectionState | null;
  /** Whether a voice memo can be recorded in this room. */
  readonly canRecord: boolean;
}): ComposerLook {
  const choice = chooseSend({
    text: input.draft,
    roomId: input.roomId,
    connectionState: input.connectionState,
  });
  const isStopped =
    input.connectionState === null ||
    isConnectionStopped(input.connectionState);
  const hint: ComposerHint = isStopped
    ? "composer.stopped"
    : input.roomId === null
      ? "composer.noRoom"
      : "chat.composer";
  return {
    line:
      input.roomId === null
        ? "dotted"
        : choice === "unavailable"
          ? "dashed"
          : "room",
    send:
      choice === "unavailable"
        ? "off"
        : canPressSend(choice)
          ? "ready"
          : input.canRecord
            ? "record"
            : "quiet",
    hint,
  };
}
