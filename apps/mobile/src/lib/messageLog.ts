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
 * (`WRONG_ROOM`, `NO_ROOM`). Those are carried to the head of the new log,
 * each still holding the room it was sent to, as every line of the reader's
 * own does, so the page can tell a line written for another room. A
 * waiting one is marked by its answer as in any room, except that acceptance
 * removes it, since the message went to a conversation the app no longer
 * shows. Leaving a room drops every carried line, whatever its state;
 * leaving the page with no room drops none. So a line lives at most from the
 * room it was sent in, through no room, to the end of the next room, and
 * nothing is sent again by itself: only the reader's press of Try again sends
 * a line again. A delivered message whose room id is not the current
 * one is dropped, a carried line's own copy included.
 *
 * A room action that keeps the room id marks every line refused as
 * `WRONG_ROOM` or `NO_ROOM` as carried, so that one whose change of room never
 * came goes at the next change instead of heading a later conversation. That
 * is safe only while no room action for the room left comes between such a
 * refusal and its change. The screen dispatches only when its room id, its
 * reader or its lineage (`mergedFrom`) changes, so a reply naming the room it
 * already shows marks nothing.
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
 * A merge is not a change of room (spec 002 rule 10). A room action whose id
 * differs from the log's continues the conversation exactly when the log's id
 * is in the action's `mergedFrom`: every line stays as it was, the lines
 * refused because the room had changed are marked as carried as at a room
 * action that keeps the room, and one marker line is added after them. A line
 * carried from an earlier room stays carried, since a merge is not the change
 * of room it waits for. The marker says the reader's room joined an older
 * one, and whether the reader's nickname changed in the merge, which the log
 * knows by the nickname it stored from the room action before. Each room the
 * action's `joined` names adds a marker of its own, once per room, unless it
 * is a room the reader was merged out of, or fewer than
 * `MIN_JOINED_SHOWN` came. A marker is a line like any other: it counts
 * toward `MAX_LOG_ENTRIES` and goes at a real change of room.
 *
 * A poll that opens in the reader's room adds a marker of its own,
 * `poll:<poll id>`, the first time a polls state of the log's room names it:
 * the polls already open when the reader comes in included. Each poll id is
 * told once for as long as the log stays in the room, through a merge, even
 * after its marker is cut from the front, so a later polls state never adds
 * it again. The marker keeps the question as the member wrote it; the row
 * draws it through the reader's cuss filter. A poll's marker stays when the
 * poll closes.
 *
 * The log counts in `droppedBefore` every line it has dropped from the front
 * to keep `MAX_LOG_ENTRIES` that is not a marker: delivered messages, the
 * reader's own lines in any state (pending, sent, refused, not delivered),
 * and lines carried from the room left. A marker line is not counted. So a
 * line's number in the conversation is `droppedBefore` plus its rank among
 * the kept lines that are not markers, plus 1. A line of the reader's own
 * that is dropped and whose copy is delivered later is counted twice, once
 * dropped and once delivered. The count is kept at a room action that keeps
 * the room and through a merge, and is 0 at a change of room.
 *
 * A line of the reader's own that was not delivered, or refused for a reason
 * a second try could cure (`mayTryAgain`), can be sent again by the reader,
 * as a new message: the line goes from where it stood and a pending line with
 * its text and a new token is added at the foot, as any send is, to the room
 * the send names. Nothing is sent again by itself. Since one line goes and one
 * comes, nothing is cut from the front, `droppedBefore` stays, and every line
 * after the one tried moves up one, as at the reader's own delivery. The old
 * token is no longer carried; it stays among the tokens waiting for their
 * delivery, so a copy the server did deliver after all still shows as the
 * reader's own.
 *
 * A voice memo (`docs/specs/009-voice-memos.md`) is a line from the moment
 * the room is told of it, the reader's own included: a recording on its way
 * is not in the log. Its line is gone, and can never be played again, once
 * the page says so (its time is over, or the server has it no more) and at a
 * merge, since its room ended. It goes with the rest at a change of room.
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
 * Owns: the room's lines, the count of messages dropped before them, the
 * reader's member key and nickname, the rooms the reader was merged out of,
 * the tokens waiting for their delivery and the tokens of the lines carried
 * from the room left.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type {
  EventPayload,
  JoinedRoom,
  LightState,
  PollsState,
  RequestReply,
  RoomState,
  VoiceMemo,
  HeardShout,
} from "@proximity/shared/protocol";
import type { LightStage } from "./light";
import type { HeardWave, Waver } from "./waves";

/** How many lines the log keeps; older ones are dropped. */
export const MAX_LOG_ENTRIES = 300;

/** The fewest members a room that joined the reader's must bring for a line to say so: one is a straggler of a room already told. */
export const MIN_JOINED_SHOWN = 2;

/** What a marker line says about a merge. */
export type MergeMarker =
  | {
      /** The reader's room joined an older one; `isRenamed` when the reader's nickname changed in it. */
      readonly code: "joinedOlder";
      readonly isRenamed: boolean;
    }
  | {
      /** A room of `count` members joined the reader's. */
      readonly code: "roomJoined";
      readonly count: number;
    };

/** What a marker line says about a poll that opened in the reader's room. */
export interface PollMarker {
  readonly code: "pollOpened";
  readonly pollId: string;
  /** The question as the member wrote it; drawn through the reader's cuss filter. */
  readonly question: string;
  /** The member key of the member who asked. */
  readonly creator: string;
}

/** What a marker line says about a shout the reader heard. */
export interface ShoutMarker {
  readonly code: "shout";
  /** The text as it was shouted; drawn through the reader's cuss filter. */
  readonly text: string;
  readonly sentAtMs: number;
  /** Who shouted, with the nickname they had; `null` for a shout from another room. */
  readonly from: HeardShout["from"];
}

/** What a marker line says about the waves that came one after another: who waved, once each, in order. */
export interface WavesMarker {
  readonly code: "waves";
  readonly wavers: readonly Waver[];
}

/** What a marker line says about a light the room was asked for. */
export interface LightMarker {
  readonly code: "light";
  readonly lightId: string;
  /** Who asked, with the nickname they had. */
  readonly from: Waver;
  readonly stage: LightStage;
  /** The most who were lit at once, as far as the app was told; 0 for none. */
  readonly most: number;
}

/** What a marker line says. */
export type LogMarker =
  MergeMarker | PollMarker | ShoutMarker | WavesMarker | LightMarker;

/** A delivered message, as the server sends it. */
export type DeliveredMessage = EventPayload<"message:delivered">;

/** A refusal code of `message:send`, the common ones included. */
export type SendRefusalCode = Extract<
  RequestReply<"message:send">,
  { ok: false }
>["code"];

/** What a line of the reader's own not yet delivered holds, whatever its state. */
export interface OwnLine {
  readonly token: string;
  /** The text as the reader wrote it. */
  readonly text: string;
  /** The room the line was sent to, the one it was written for; it stays when the line is carried into another room. */
  readonly roomId: string;
}

/** One line of the log. */
export type LogEntry =
  | {
      readonly kind: "delivered";
      readonly message: DeliveredMessage;
      readonly isOwn: boolean;
    }
  | ({ readonly kind: "pending" } & OwnLine)
  | ({ readonly kind: "sent" } & OwnLine)
  | ({
      readonly kind: "refused";
      readonly code: SendRefusalCode;
    } & OwnLine)
  | ({ readonly kind: "notDelivered" } & OwnLine)
  | {
      /** A voice memo the room was told of. */
      readonly kind: "voice";
      readonly memo: VoiceMemo;
      readonly isOwn: boolean;
      /** Whether it can no longer be played. */
      readonly isGone: boolean;
    }
  | {
      /** A line that marks a merge, `merged:<room id entered>` or `joined:<room id that joined>`, a poll that opened, `poll:<poll id>`, a shout, `shout:<shout id>`, waves, `waves:<the first one's id>`, or a light, `light:<light id>`. */
      readonly kind: "marker";
      readonly key: string;
      readonly marker: LogMarker;
    };

/** A line of the reader's own not yet delivered, in any state. */
export type OwnEntry = Extract<LogEntry, OwnLine>;

/** Whether `entry` is a line of the reader's own not yet delivered. */
export function isOwnLine(entry: LogEntry): entry is OwnEntry {
  return "token" in entry;
}

/** A line of the reader's own that may be sent again: not delivered, or refused for a reason a second try could cure. */
export type FailedEntry = Extract<
  LogEntry,
  { kind: "refused" | "notDelivered" }
>;

/**
 * Whether a second send of the same text could cure each refusal: the room
 * changed or was not known (`WRONG_ROOM`, `NO_ROOM`, sent to the room the
 * reader is in now), the sender was too fast (`TOO_FAST`, spec 007, once the
 * wait is over) or the server failed (`INTERNAL`). An empty or too long text,
 * a malformed request and another version of the server are refused again.
 * A new code fails to compile here until it is decided.
 */
const IS_CURABLE: Readonly<Record<SendRefusalCode, boolean>> = {
  NO_ROOM: true,
  WRONG_ROOM: true,
  EMPTY: false,
  TOO_LONG: false,
  TOO_FAST: true,
  INVALID_PAYLOAD: false,
  INTERNAL: true,
  UNKNOWN_REQUEST: false,
};

/** Whether `entry` is a line of the reader's own that may be sent again: not delivered, or refused for a reason a second try could cure. */
export function mayTryAgain(entry: LogEntry): entry is FailedEntry {
  return (
    entry.kind === "notDelivered" ||
    (entry.kind === "refused" && IS_CURABLE[entry.code])
  );
}

/** The log of one room. */
export interface MessageLog {
  /** The room the log belongs to; `null` when the app has no room. */
  readonly roomId: string | null;
  /** The reader's member key, from the newest room state; `null` before any, and then nothing is the user's own. */
  readonly you: string | null;
  readonly entries: readonly LogEntry[];
  /** How many lines that are not markers were dropped from the front of `entries` to keep `MAX_LOG_ENTRIES`: delivered messages, the reader's own lines in any state and carried lines all count; a marker does not. */
  readonly droppedBefore: number;
  /** The tokens of the messages this app sent in this room whose own delivery has not arrived. */
  readonly ownTokens: ReadonlySet<string>;
  /** The tokens of the app's own lines carried from the room left, which go at the next change of room. */
  readonly carriedTokens: ReadonlySet<string>;
  /** The `mergedFrom` of the newest room action. */
  readonly mergedFrom: readonly string[];
  /** The reader's nickname in the newest room action; `null` with no room or before any. */
  readonly nickname: string | null;
  /** The polls this log has added a marker for in its room, by poll id. */
  readonly toldPolls: ReadonlySet<string>;
}

/** What changes the log. */
export type MessageLogAction =
  | {
      readonly type: "room";
      readonly roomId: string | null;
      readonly you: string | null;
      /** The reader's nickname in the room; `null` with no room. */
      readonly nickname: string | null;
      /** The rooms the reader was merged out of, oldest first. */
      readonly mergedFrom: readonly string[];
      /** The rooms that joined the reader's by a merge at this calculation; empty unless the action is a pushed `members` state. */
      readonly joined: readonly JoinedRoom[];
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
  | { readonly type: "notDelivered"; readonly token: string }
  | {
      /** Sends again the reader's own line `token`, which `mayTryAgain` allows, as a new pending line `newToken` to the room `roomId`; nothing when there is no such line. */
      readonly type: "tryAgain";
      readonly token: string;
      readonly newToken: string;
      readonly roomId: string;
    }
  | { readonly type: "polls"; readonly state: PollsState }
  | { readonly type: "shout"; readonly shout: HeardShout }
  | { readonly type: "wave"; readonly wave: HeardWave }
  | { readonly type: "light"; readonly state: LightState }
  | { readonly type: "voice"; readonly memo: VoiceMemo }
  | { readonly type: "voiceGone"; readonly memoId: string };

/** The action that tells the log its room and its reader. */
export type RoomAction = Extract<MessageLogAction, { type: "room" }>;

/** The log before any room. */
export const EMPTY_MESSAGE_LOG: MessageLog = {
  roomId: null,
  you: null,
  entries: [],
  droppedBefore: 0,
  ownTokens: new Set(),
  carriedTokens: new Set(),
  mergedFrom: [],
  nickname: null,
  toldPolls: new Set(),
};

/**
 * The one action that tells the log which room it is in and who reads it,
 * from a room state, or from `null` before any room state.
 *
 * Every place the log follows the room from dispatches this, so the room id
 * and the reader's key always arrive together.
 */
export function roomAction(state: RoomState | null): RoomAction {
  const you = state?.you ?? null;
  return {
    type: "room",
    roomId: state?.room?.id ?? null,
    you,
    nickname:
      state?.room?.members.find((member) => member.memberKey === you)
        ?.nickname ?? null,
    mergedFrom: state?.mergedFrom ?? [],
    joined: state?.joined ?? [],
  };
}

/**
 * The room action the screen dispatches for the room state it holds: as
 * `roomAction`, with `joined` empty. A `joined` belongs to the one pushed
 * state that carried it, which the push listener has already dispatched, so
 * the screen's later action for the same state must not tell it again.
 */
export function screenRoomAction(state: RoomState | null): RoomAction {
  return { ...roomAction(state), joined: [] };
}

/** Whether a cut that removes `entry` adds it to `droppedBefore`: every line but a marker. */
export function isCountedMessage(entry: LogEntry): boolean {
  return entry.kind !== "marker";
}

/** The newest `MAX_LOG_ENTRIES` of `entries`, as the lines of `log`, with the messages cut from the front added to its `droppedBefore`. */
function newest(
  log: MessageLog,
  entries: readonly LogEntry[],
): Pick<MessageLog, "entries" | "droppedBefore"> {
  if (entries.length <= MAX_LOG_ENTRIES) {
    return { entries, droppedBefore: log.droppedBefore };
  }
  const cut = entries.length - MAX_LOG_ENTRIES;
  return {
    entries: entries.slice(cut),
    droppedBefore:
      log.droppedBefore + entries.slice(0, cut).filter(isCountedMessage).length,
  };
}

/** Replaces the app's own message with this token, while it is pending. */
function replacePending(
  log: MessageLog,
  token: string,
  replace: (line: OwnLine) => LogEntry,
): MessageLog {
  return {
    ...log,
    entries: log.entries.map((entry) =>
      entry.kind === "pending" && entry.token === token
        ? replace({ token, text: entry.text, roomId: entry.roomId })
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
  if (!isOwnLine(entry)) {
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
    ...log,
    roomId,
    you,
    entries: carried,
    droppedBefore: 0,
    ownTokens: new Set(),
    carriedTokens: new Set(carried.map((entry) => entry.token)),
    toldPolls: new Set(),
  };
}

/** The log after a room action that keeps the room id: `you` stored, and every line refused because the room had changed marked as carried. */
function sameRoom(log: MessageLog, you: string | null): MessageLog {
  const stale = log.entries.filter(
    (entry): entry is OwnEntry =>
      isRoomRefusal(entry) &&
      isOwnLine(entry) &&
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
    return replacePending(log, token, (line) => ({ ...line, kind: "sent" }));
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
    return { ...log, ...newest(log, [...log.entries, entry]) };
  }
  const ownTokens = new Set(log.ownTokens);
  ownTokens.delete(message.token);
  const entries = log.entries.filter(
    (line) => !isOwnLine(line) || line.token !== message.token,
  );
  return { ...log, ownTokens, ...newest(log, [...entries, entry]) };
}

/** `entry`, gone when it is a voice memo. */
function goneVoice(entry: LogEntry): LogEntry {
  return entry.kind === "voice" && !entry.isGone
    ? { ...entry, isGone: true }
    : entry;
}

/** `log` with the voice memo `memo` at its foot, when it was sent to the log's room and is not there already. */
function withVoice(log: MessageLog, memo: VoiceMemo): MessageLog {
  const isKnown = log.entries.some(
    (entry) => entry.kind === "voice" && entry.memo.memoId === memo.memoId,
  );
  if (memo.roomId !== log.roomId || isKnown) {
    return log;
  }
  const isOwn = memo.memberKey === log.you;
  const line: LogEntry = { kind: "voice", memo, isOwn, isGone: false };
  return { ...log, ...newest(log, [...log.entries, line]) };
}

/** The log of the merged room `action` names, continuing `log`'s conversation with one marker after it. */
function mergedRoom(
  log: MessageLog,
  action: RoomAction,
  roomId: string,
): MessageLog {
  const marked = sameRoom(log, action.you);
  const isRenamed =
    log.nickname !== null &&
    action.nickname !== null &&
    log.nickname !== action.nickname;
  const marker: LogEntry = {
    kind: "marker",
    key: `merged:${roomId}`,
    marker: { code: "joinedOlder", isRenamed },
  };
  return {
    ...marked,
    roomId,
    ...newest(marked, [...marked.entries.map(goneVoice), marker]),
  };
}

/** `log` with the reader's nickname and lineage of `action` stored; `log` itself when both are as stored. */
function stored(log: MessageLog, action: RoomAction): MessageLog {
  const isSameLineage =
    log.mergedFrom.length === action.mergedFrom.length &&
    log.mergedFrom.every((roomId, i) => roomId === action.mergedFrom[i]);
  if (isSameLineage && log.nickname === action.nickname) {
    return log;
  }
  return { ...log, mergedFrom: action.mergedFrom, nickname: action.nickname };
}

/** `log` with a marker for each room of `joined` that has none yet, is not one the reader was merged out of, and brought at least `MIN_JOINED_SHOWN`. */
function withJoined(
  log: MessageLog,
  joined: readonly JoinedRoom[],
): MessageLog {
  const markers: LogEntry[] = [];
  for (const { fromRoomId, count } of joined) {
    const key = `joined:${fromRoomId}`;
    const isKnown = log.entries.some(
      (entry) => entry.kind === "marker" && entry.key === key,
    );
    if (
      !isKnown &&
      !log.mergedFrom.includes(fromRoomId) &&
      count >= MIN_JOINED_SHOWN
    ) {
      markers.push({
        kind: "marker",
        key,
        marker: { code: "roomJoined", count },
      });
    }
  }
  return markers.length === 0
    ? log
    : { ...log, ...newest(log, [...log.entries, ...markers]) };
}

/** The log after a room action: a change of room, a merge, or the same room. */
function followRoom(log: MessageLog, action: RoomAction): MessageLog {
  let next: MessageLog;
  if (action.roomId === log.roomId) {
    next = sameRoom(log, action.you);
  } else if (
    log.roomId !== null &&
    action.roomId !== null &&
    action.mergedFrom.includes(log.roomId)
  ) {
    next = mergedRoom(log, action, action.roomId);
  } else {
    next = changedRoom(log, action.roomId, action.you);
  }
  return withJoined(stored(next, action), action.joined);
}

/** `log` with a marker for each poll of `state` not told yet, when `state` is of the log's room; `log` itself when none is new. */
function withPolls(log: MessageLog, state: PollsState): MessageLog {
  if (state.roomId !== log.roomId) {
    return log;
  }
  const fresh = state.polls.filter((poll) => !log.toldPolls.has(poll.pollId));
  if (fresh.length === 0) {
    return log;
  }
  const markers: LogEntry[] = fresh.map((poll) => ({
    kind: "marker",
    key: `poll:${poll.pollId}`,
    marker: {
      code: "pollOpened",
      pollId: poll.pollId,
      question: poll.question,
      creator: poll.creator,
    },
  }));
  return {
    ...log,
    toldPolls: new Set([...log.toldPolls, ...fresh.map((poll) => poll.pollId)]),
    ...newest(log, [...log.entries, ...markers]),
  };
}

/** `log` with a line for `shout`, when it was told in the log's room and has no line yet; `log` itself otherwise. */
function withShout(
  log: MessageLog,
  { id, roomId, text, sentAtMs, from }: HeardShout,
): MessageLog {
  const key = `shout:${id}`;
  const isTold = log.entries.some(
    (entry) => entry.kind === "marker" && entry.key === key,
  );
  if (roomId !== log.roomId || isTold) {
    return log;
  }
  const line: LogEntry = {
    kind: "marker",
    key,
    marker: { code: "shout", text, sentAtMs, from },
  };
  return { ...log, ...newest(log, [...log.entries, line]) };
}

/**
 * `log` with `wave` told in it: in its last line when that is of waves and
 * this member's is not among them, and otherwise in a line of its own. A wave
 * of another room is left out.
 */
function withWave(
  log: MessageLog,
  { id, roomId, memberKey, nickname }: HeardWave,
): MessageLog {
  if (roomId !== log.roomId) {
    return log;
  }
  const waver: Waver = { memberKey, nickname };
  const last = log.entries.at(-1);
  if (
    last?.kind === "marker" &&
    last.marker.code === "waves" &&
    !last.marker.wavers.some((each) => each.memberKey === memberKey)
  ) {
    const wavers = [...last.marker.wavers, waver];
    return {
      ...log,
      entries: [
        ...log.entries.slice(0, -1),
        { ...last, marker: { code: "waves", wavers } },
      ],
    };
  }
  const line: LogEntry = {
    kind: "marker",
    key: `waves:${id}`,
    marker: { code: "waves", wavers: [waver] },
  };
  return { ...log, ...newest(log, [...log.entries, line]) };
}

/**
 * `log` with the line of the room's light as it stands: a new line when the
 * light has none, and the line it has, where it is, when its stage or its
 * count is another. A light that is over ends the line it has and adds none.
 */
function withLight(
  log: MessageLog,
  { roomId, light, last }: LightState,
): MessageLog {
  const lightId = light?.id ?? last?.id;
  if (roomId !== log.roomId || lightId === undefined) {
    return log;
  }
  const key = `light:${lightId}`;
  const known = log.entries.find(
    (entry) => entry.kind === "marker" && entry.key === key,
  );
  const was =
    known?.kind === "marker" && known.marker.code === "light"
      ? known.marker
      : null;
  if (light === null) {
    const most = last?.most ?? 0;
    return was === null || (was.stage === "over" && was.most === most)
      ? log
      : withMarker(log, key, { ...was, stage: "over", most });
  }
  const stage: LightStage = light.isLit ? "lit" : "asking";
  const most = light.isLit ? Math.max(was?.most ?? 0, light.count) : 0;
  if (was === null) {
    const line: LogEntry = {
      kind: "marker",
      key,
      marker: { code: "light", lightId, from: light.from, stage, most },
    };
    return { ...log, ...newest(log, [...log.entries, line]) };
  }
  return was.stage === stage && was.most === most
    ? log
    : withMarker(log, key, { ...was, stage, most });
}

/** `log` with the marker of the line `key` replaced, where it is. */
function withMarker(
  log: MessageLog,
  key: string,
  marker: LogMarker,
): MessageLog {
  return {
    ...log,
    entries: log.entries.map((entry) =>
      entry.kind === "marker" && entry.key === key
        ? { ...entry, marker }
        : entry,
    ),
  };
}

/** The log with the app's own message `token` added at the foot as pending: a carried line when it names a room other than the log's. */
function sent(
  log: MessageLog,
  send: {
    readonly roomId: string;
    readonly token: string;
    readonly text: string;
  },
): MessageLog {
  const line: LogEntry = {
    kind: "pending",
    token: send.token,
    text: send.text,
    roomId: send.roomId,
  };
  if (send.roomId !== log.roomId) {
    const carriedTokens = new Set(log.carriedTokens);
    carriedTokens.add(send.token);
    return { ...log, carriedTokens, ...newest(log, [...log.entries, line]) };
  }
  const ownTokens = new Set(log.ownTokens);
  ownTokens.add(send.token);
  return { ...log, ownTokens, ...newest(log, [...log.entries, line]) };
}

/** The log with the line `action.token` sent again: the line gone, and a pending one with its text at the foot; `log` itself when no line of that token may be tried again. */
function triedAgain(
  log: MessageLog,
  action: Extract<MessageLogAction, { type: "tryAgain" }>,
): MessageLog {
  const line = log.entries.find(
    (entry): entry is FailedEntry =>
      mayTryAgain(entry) && entry.token === action.token,
  );
  if (line === undefined) {
    return log;
  }
  const carriedTokens = new Set(log.carriedTokens);
  carriedTokens.delete(line.token);
  return sent(
    {
      ...log,
      carriedTokens,
      entries: log.entries.filter((entry) => entry !== line),
    },
    { roomId: action.roomId, token: action.newToken, text: line.text },
  );
}

/** The log after `action`. */
export function messageLogReducer(
  log: MessageLog,
  action: MessageLogAction,
): MessageLog {
  switch (action.type) {
    case "room":
      return followRoom(log, action);
    case "delivered":
      return delivered(log, action.message);
    case "sent":
      return sent(log, action);
    case "tryAgain":
      return triedAgain(log, action);
    case "accepted":
      return accepted(log, action.token);
    case "refused":
      return replacePending(log, action.token, (line) => ({
        ...line,
        kind: "refused",
        code: action.code,
      }));
    case "notDelivered":
      return replacePending(log, action.token, (line) => ({
        ...line,
        kind: "notDelivered",
      }));
    case "polls":
      return withPolls(log, action.state);
    case "shout":
      return withShout(log, action.shout);
    case "wave":
      return withWave(log, action.wave);
    case "light":
      return withLight(log, action.state);
    case "voice":
      return withVoice(log, action.memo);
    case "voiceGone":
      return {
        ...log,
        entries: log.entries.map((entry) =>
          entry.kind === "voice" && entry.memo.memoId === action.memoId
            ? goneVoice(entry)
            : entry,
        ),
      };
  }
}
