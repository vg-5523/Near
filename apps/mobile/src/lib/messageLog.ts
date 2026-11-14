/**
 * The messages of the room the app is in, as a reducer: delivered messages,
 * and the app's own messages while they are pending, sent, refused or not
 * delivered (`docs/specs/002-core-loop.md`, rules 10 to 14 and case 26).
 *
 * The log follows the room through one action, made from a room state by
 * `roomAction`, which carries the room id and the reader's member key
 * together. A room id other than the one held is a different room: the log is
 * emptied, except for the app's own lines of the room left that are still
 * waiting for their answer or were refused because the room had changed
 * (`WRONG_ROOM`, `NO_ROOM`). Those are carried to the head of the new log. A
 * waiting one is marked by its answer as in any room, except that acceptance
 * removes it, since the message went to a conversation the app no longer
 * shows. Leaving a room drops every carried line, whatever its state;
 * leaving the page with no room drops none. So a line lives at most from the
 * room it was sent in, through no room, to the end of the next room, and
 * nothing is sent again. A delivered message whose room id is not the current
 * one is dropped, a carried line's own copy included.
 *
 * A room action that keeps the room id marks every line refused as
 * `WRONG_ROOM` or `NO_ROOM` as carried, so that one whose change of room never
 * came goes at the next change instead of heading a later conversation. That
 * is safe only while no room action for the room left comes between such a
 * refusal and its change. The screen dispatches only when its room id or
 * reader changes, so a reply naming the room it already shows marks nothing.
 * The server can push a room state for that room after the refusal when it
 * puts the user back into it (spec 002 case 11, or a bounce). Alone that is
 * harmless: the line is marked and stays for the rest of that stay. In one
 * window it loses the line: a reply's room has been rendered but the
 * screen's effect has not yet dispatched it, the push marks the line, and the
 * waiting effect then moves the log away and back, dropping it. The root is
 * that effect, which dispatches a room learnt from a reply a render late
 * (`docs/zones/rooms.md`).
 *
 * Both kinds come from orders the log cannot choose. A refusal for the room
 * left can arrive after the room state that left it (the server's order when
 * it moves a user it can reach) or before it (after a reconnection, when the
 * message written offline goes before the report that tells the app its room).
 * A send can also name a room other than the log's: the log follows a pushed
 * room state before the screen that calls `send` does. Such a send is added as
 * a carried line, so its answer has a line to mark.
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
 * Owns: the room's lines, the reader's member key, the tokens waiting for
 * their delivery and the tokens of the lines carried from the room left.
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

type OwnEntry = Exclude<LogEntry, { kind: "delivered" }>;

/** The log of one room. */
export interface MessageLog {
  /** The room the log belongs to; `null` when the app has no room. */
  readonly roomId: string | null;
  /** The reader's member key, from the newest room state; `null` before any, and then nothing is the user's own. */
  readonly you: string | null;
  readonly entries: readonly LogEntry[];
  /** The tokens of the messages this app sent in this room whose own delivery has not arrived. */
  readonly ownTokens: ReadonlySet<string>;
  /** The tokens of the app's own lines carried from the room left, which go at the next change of room. */
  readonly carriedTokens: ReadonlySet<string>;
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
  carriedTokens: new Set(),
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

/** Whether `entry` is a line refused because the room had changed. */
function isRoomRefusal(entry: LogEntry): boolean {
  return (
    entry.kind === "refused" &&
    (entry.code === "WRONG_ROOM" || entry.code === "NO_ROOM")
  );
}

/**
 * Whether `entry` is carried at a change of room: the app's own, waiting or
 * refused because the room had changed, and not carried already; or carried
 * already, when the change leaves the page with no room.
 */
function isCarried(log: MessageLog, entry: LogEntry): entry is OwnEntry {
  if (entry.kind === "delivered") {
    return false;
  }
  if (log.carriedTokens.has(entry.token)) {
    return log.roomId === null;
  }
  return entry.kind === "pending" || isRoomRefusal(entry);
}

/** The log of the room `roomId`, read by `you`, holding only the lines of the room left that `isCarried` keeps. */
function changedRoom(
  log: MessageLog,
  roomId: string | null,
  you: string | null,
): MessageLog {
  const carried = log.entries.filter((entry) => isCarried(log, entry));
  return {
    roomId,
    you,
    entries: carried,
    ownTokens: new Set(),
    carriedTokens: new Set(carried.map((entry) => entry.token)),
  };
}

/** The log after a room action that keeps the room id: `you` stored, and every line refused because the room had changed marked as carried. */
function sameRoom(log: MessageLog, you: string | null): MessageLog {
  const stale = log.entries.filter(
    (entry): entry is OwnEntry =>
      isRoomRefusal(entry) &&
      entry.kind !== "delivered" &&
      !log.carriedTokens.has(entry.token),
  );
  if (stale.length === 0) {
    return you === log.you ? log : { ...log, you };
  }
  return {
    ...log,
    you,
    carriedTokens: new Set([
      ...log.carriedTokens,
      ...stale.map((entry) => entry.token),
    ]),
  };
}

/** Accepts the app's own pending message with this token: removed when it was carried from the room left, shown as sent otherwise. */
function accepted(log: MessageLog, token: string): MessageLog {
  if (!log.carriedTokens.has(token)) {
    return replacePending(log, token, (text) => ({
      kind: "sent",
      token,
      text,
    }));
  }
  return {
    ...log,
    entries: log.entries.filter(
      (entry) => entry.kind !== "pending" || entry.token !== token,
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
        return changedRoom(log, action.roomId, action.you);
      }
      return sameRoom(log, action.you);
    case "delivered":
      return delivered(log, action.message);
    case "sent": {
      if (action.roomId !== log.roomId) {
        const carriedTokens = new Set(log.carriedTokens);
        carriedTokens.add(action.token);
        return {
          ...log,
          carriedTokens,
          entries: newest([
            ...log.entries,
            { kind: "pending", token: action.token, text: action.text },
          ]),
        };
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
      return accepted(log, action.token);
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
