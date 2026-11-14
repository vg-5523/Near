/**
 * The messages of the room the app is in, as a reducer: delivered messages,
 * and the app's own messages while they are pending, refused or not delivered
 * (`docs/specs/002-core-loop.md`, rules 10 to 14).
 *
 * A room id other than the one held is a different room: the log is emptied.
 * A delivered message whose room id is not the current one is dropped. The
 * app's own message shows at once as pending and is replaced by its delivered
 * copy, matched by its token.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { EventPayload, RequestReply } from "@proximity/shared/protocol";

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
  /** The tokens of the messages this app sent in this room. */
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
    case "delivered": {
      const { message } = action;
      if (message.roomId !== log.roomId) {
        return log;
      }
      const isDuplicate = log.entries.some(
        (entry) =>
          entry.kind === "delivered" && entry.message.id === message.id,
      );
      if (isDuplicate) {
        return log;
      }
      const isOwn = log.ownTokens.has(message.token);
      const delivered: LogEntry = { kind: "delivered", message, isOwn };
      const ownIndex = isOwn
        ? log.entries.findIndex(
            (entry) =>
              entry.kind !== "delivered" && entry.token === message.token,
          )
        : -1;
      if (ownIndex === -1) {
        return { ...log, entries: [...log.entries, delivered] };
      }
      const entries = [...log.entries];
      entries.splice(ownIndex, 1);
      return { ...log, entries: [...entries, delivered] };
    }
    case "sent": {
      if (action.roomId !== log.roomId) {
        return log;
      }
      const ownTokens = new Set(log.ownTokens);
      ownTokens.add(action.token);
      return {
        ...log,
        ownTokens,
        entries: [
          ...log.entries,
          { kind: "pending", token: action.token, text: action.text },
        ],
      };
    }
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
