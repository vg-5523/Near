/**
 * The messages of the room the app is in, as a reducer: delivered messages,
 * and the app's own messages while they are pending, sent, refused or not
 * delivered (`docs/specs/002-core-loop.md`, rules 10 to 14 and case 26).
 *
 * The log follows the room through one action, made from a room state by
 * `roomAction`, which carries the room id and the reader's member key
 * together. A room id other than the one held is a different room: the log is
 * emptied. A delivered message whose room id is not the current one is
 * dropped.
 *
 * A delivered message is the user's own exactly when its member key is the
 * reader's, which the server says; while no room state has named the reader,
 * nothing is. A token only matches the user's own delivered message to the
 * line it replaces: the app's own message shows at once as pending, as sent
 * once the server accepts it, and is replaced by its delivered copy. Another
 * member's message never touches the user's lines or waiting tokens, whatever
 * token it carries, since any member can read a token and send it again. Only
 * the newest `MAX_LOG_ENTRIES` are kept.
 *
 * Owns: the room's lines, the reader's member key and the tokens waiting for
 * their delivery.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type {
  EventPayload,
  RequestReply,
  RoomState,
} from "@proximity/shared/protocol";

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
  /** The reader's member key, from the newest room state; `null` before any, and then nothing is the user's own. */
  readonly you: string | null;
  readonly entries: readonly LogEntry[];
  /** The tokens of the messages this app sent in this room whose own delivery has not arrived. */
  readonly ownTokens: ReadonlySet<string>;
}

/** What changes the log. */
export type MessageLogAction =
  | {
      readonly type: "room";
      readonly roomId: string | null;
      readonly you: string | null;
    }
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

/** The action that tells the log its room and its reader. */
export type RoomAction = Extract<MessageLogAction, { type: "room" }>;

/** The log before any room. */
export const EMPTY_MESSAGE_LOG: MessageLog = {
  roomId: null,
  you: null,
  entries: [],
  ownTokens: new Set(),
};

/**
 * The one action that tells the log which room it is in and who reads it,
 * from a room state, or from `null` before any room state.
 *
 * Every place the log follows the room from dispatches this, so the room id
 * and the reader's key always arrive together.
 */
export function roomAction(state: RoomState | null): RoomAction {
  return {
    type: "room",
    roomId: state?.room?.id ?? null,
    you: state?.you ?? null,
  };
}

/** The newest `MAX_LOG_ENTRIES` of `entries`. */
function newest(entries: readonly LogEntry[]): readonly LogEntry[] {
  return entries.length > MAX_LOG_ENTRIES
    ? entries.slice(entries.length - MAX_LOG_ENTRIES)
    : entries;
}

/** Replaces the app's own message with this token, while it is pending. */
function replacePending(
  log: MessageLog,
  token: string,
  replace: (text: string) => LogEntry,
): MessageLog {
  return {
    ...log,
    entries: log.entries.map((entry) =>
      entry.kind === "pending" && entry.token === token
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
  const isOwn = message.memberKey === log.you;
  const entry: LogEntry = { kind: "delivered", message, isOwn };
  if (!isOwn || !log.ownTokens.has(message.token)) {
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
      if (action.roomId !== log.roomId) {
        return {
          roomId: action.roomId,
          you: action.you,
          entries: [],
          ownTokens: new Set(),
        };
      }
      return action.you === log.you ? log : { ...log, you: action.you };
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
      return replacePending(log, action.token, (text) => ({
        kind: "sent",
        token: action.token,
        text,
      }));
    case "refused":
      return replacePending(log, action.token, (text) => ({
        kind: "refused",
        token: action.token,
        text,
        code: action.code,
      }));
    case "notDelivered":
      return replacePending(log, action.token, (text) => ({
        kind: "notDelivered",
        token: action.token,
        text,
      }));
  }
}
