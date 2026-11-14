/**
 * The messages of the room the app is in, as a reducer: delivered messages,
 * and the app's own messages while they are pending, sent, refused or not
 * delivered (`docs/specs/002-core-loop.md`, rules 10 to 14).
 *
 * A room id other than the one held is a different room: the log is emptied.
 * A delivered message whose room id is not the current one is dropped. The
 * app's own message shows at once as pending, as sent once the server accepts
 * it, and is replaced by its delivered copy, matched by its token. A token
 * stops counting as the app's own once its delivery has arrived, so another
 * member who sends a message reusing it is not shown as this user. Only the
 * newest `MAX_LOG_ENTRIES` are kept.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { EventPayload, RequestReply } from "@proximity/shared/protocol";

/** How many lines the log keeps; older ones are dropped. */
export const MAX_LOG_ENTRIES = 300;

/** A delivered message, as the server sends it. */
export type DeliveredMessage = EventPayload<"message:delivered">;

/** A refusal code of `message:send`, the common ones included. */
export type SendRefusalCode = Extract<
  RequestReply<"message:send">,
  { ok: false }
>["code"];

/** One line of the log. */
export type LogEntry =
  | {
      readonly kind: "delivered";
      readonly message: DeliveredMessage;
      readonly isOwn: boolean;
    }
  | { readonly kind: "pending"; readonly token: string; readonly text: string }
  | { readonly kind: "sent"; readonly token: string; readonly text: string }
  | {
      readonly kind: "refused";
      readonly token: string;
      readonly text: string;
      readonly code: SendRefusalCode;
    }
  | {
      readonly kind: "notDelivered";
      readonly token: string;
      readonly text: string;
    };

/** The log of one room. */
export interface MessageLog {
  /** The room the log belongs to; `null` when the app has no room. */
  readonly roomId: string | null;
  readonly entries: readonly LogEntry[];
  /** The tokens of the messages this app sent in this room whose delivery has not arrived. */
  readonly ownTokens: ReadonlySet<string>;
}

/** What changes the log. */
export type MessageLogAction =
  | { readonly type: "room"; readonly roomId: string | null }
  | { readonly type: "delivered"; readonly message: DeliveredMessage }
  | {
      readonly type: "sent";
      readonly roomId: string;
      readonly token: string;
      readonly text: string;
    }
  | { readonly type: "accepted"; readonly token: string }
  | {
      readonly type: "refused";
      readonly token: string;
      readonly code: SendRefusalCode;
    }
  | { readonly type: "notDelivered"; readonly token: string };

/** The log before any room. */
export const EMPTY_MESSAGE_LOG: MessageLog = {
  roomId: null,
  entries: [],
  ownTokens: new Set(),
};

/** The newest `MAX_LOG_ENTRIES` of `entries`. */
function newest(entries: readonly LogEntry[]): readonly LogEntry[] {
  return entries.length > MAX_LOG_ENTRIES
    ? entries.slice(entries.length - MAX_LOG_ENTRIES)
    : entries;
}

/** Replaces the app's own message with this token, while it is in one of `kinds`. */
function replaceOwn(
  log: MessageLog,
  token: string,
  kinds: readonly LogEntry["kind"][],
  replace: (text: string) => LogEntry,
): MessageLog {
  return {
    ...log,
    entries: log.entries.map((entry) =>
      entry.kind !== "delivered" &&
      entry.token === token &&
      kinds.includes(entry.kind)
        ? replace(entry.text)
        : entry,
    ),
  };
}

function delivered(log: MessageLog, message: DeliveredMessage): MessageLog {
  if (message.roomId !== log.roomId) {
    return log;
  }
  const isDuplicate = log.entries.some(
    (entry) => entry.kind === "delivered" && entry.message.id === message.id,
  );
  if (isDuplicate) {
    return log;
  }
  const isOwn = log.ownTokens.has(message.token);
  const entry: LogEntry = { kind: "delivered", message, isOwn };
  if (!isOwn) {
    return { ...log, entries: newest([...log.entries, entry]) };
  }
  const ownTokens = new Set(log.ownTokens);
  ownTokens.delete(message.token);
  const entries = log.entries.filter(
    (line) => line.kind === "delivered" || line.token !== message.token,
  );
  return { ...log, ownTokens, entries: newest([...entries, entry]) };
}

/** The log after `action`. */
export function messageLogReducer(
  log: MessageLog,
  action: MessageLogAction,
): MessageLog {
  switch (action.type) {
    case "room":
      return action.roomId === log.roomId
        ? log
        : { roomId: action.roomId, entries: [], ownTokens: new Set() };
    case "delivered":
      return delivered(log, action.message);
    case "sent": {
      if (action.roomId !== log.roomId) {
        return log;
      }
      const ownTokens = new Set(log.ownTokens);
      ownTokens.add(action.token);
      return {
        ...log,
        ownTokens,
        entries: newest([
          ...log.entries,
          { kind: "pending", token: action.token, text: action.text },
        ]),
      };
    }
    case "accepted":
      return replaceOwn(log, action.token, ["pending"], (text) => ({
        kind: "sent",
        token: action.token,
        text,
      }));
    case "refused":
      return replaceOwn(log, action.token, ["pending"], (text) => ({
        kind: "refused",
        token: action.token,
        text,
        code: action.code,
      }));
    case "notDelivered":
      return replaceOwn(log, action.token, ["pending"], (text) => ({
        kind: "notDelivered",
        token: action.token,
        text,
      }));
  }
}
