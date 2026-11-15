/**
 * The room's conversation as this tab holds it, kept across a reload of the
 * page: the message log and the nicknames seen in the room, each turned into
 * text to keep and read back, and the rule for when a kept one is used again.
 *
 * A browser reloads a page by itself after time in the background, which
 * empties the page's memory while the server still holds the reader in the
 * same room. What the tab kept is used again exactly when the first room
 * state after the page loads names the same room and the same reader; any
 * other first room state, a room state with no room included, discards it.
 * Nothing kept is sent anywhere, and the reader gets back only what this tab
 * was sent while it was in the room: lines delivered while the page was away
 * are not recovered.
 *
 * The reader's own lines still waiting for their answer at the reload get
 * none now, so they come back as not delivered, the log's state for a line
 * with no answer in time; they are not sent again. Every other line comes
 * back as it was, with the tokens still waiting for a delivered copy and the
 * polls already told, so the log's own rules keep a later copy of a kept
 * line, or a poll already told, from adding a second line.
 *
 * What is kept carries `KEPT_VERSION` and is read through a schema: anything
 * that does not parse, or is of another version, is discarded.
 *
 * Owns: the kept form of the log and of the nicknames seen, its version, and
 * when a kept one is restored.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import { z } from "zod";
import {
  COMMON_CODES,
  messageDelivered,
  messageSend,
  type Room,
} from "@proximity/shared/protocol";
import type { SeenNicknames } from "./memberList";
import {
  messageLogReducer,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";

/** The version of what is kept; a kept text of any other is discarded. */
export const KEPT_VERSION = 1;

const tokenLine = { token: z.string(), text: z.string() };

const markerSchema = z.discriminatedUnion("code", [
  z.object({ code: z.literal("joinedOlder"), isRenamed: z.boolean() }),
  z.object({ code: z.literal("roomJoined"), count: z.number().int().min(0) }),
  z.object({
    code: z.literal("pollOpened"),
    pollId: z.string(),
    question: z.string(),
    creator: z.string(),
  }),
]);

const entrySchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("delivered"),
    message: messageDelivered.payload,
    isOwn: z.boolean(),
  }),
  z.object({ kind: z.literal("pending"), ...tokenLine }),
  z.object({ kind: z.literal("sent"), ...tokenLine }),
  z.object({
    kind: z.literal("refused"),
    ...tokenLine,
    code: z.enum([...messageSend.codes, ...COMMON_CODES]),
  }),
  z.object({ kind: z.literal("notDelivered"), ...tokenLine }),
  z.object({
    kind: z.literal("marker"),
    key: z.string(),
    marker: markerSchema,
  }),
]);

const keptLogSchema = z.object({
  v: z.literal(KEPT_VERSION),
  roomId: z.string(),
  you: z.string(),
  entries: z.array(entrySchema),
  droppedBefore: z.number().int().min(0),
  ownTokens: z.array(z.string()),
  carriedTokens: z.array(z.string()),
  mergedFrom: z.array(z.string()),
  nickname: z.string().nullable(),
  toldPolls: z.array(z.string()),
});

const keptSeenSchema = z.object({
  v: z.literal(KEPT_VERSION),
  roomId: z.string(),
  roomIds: z.array(z.string()),
  byKey: z.array(z.tuple([z.string(), z.string()])),
});

/** `text` parsed as JSON; `undefined` when it is not JSON. */
function parsedJson(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

/** The text to keep for `log`; `null` when it has no room or no reader, and nothing is to be kept. */
export function keptLogText(log: MessageLog): string | null {
  if (log.roomId === null || log.you === null) {
    return null;
  }
  return JSON.stringify({
    v: KEPT_VERSION,
    roomId: log.roomId,
    you: log.you,
    entries: log.entries,
    droppedBefore: log.droppedBefore,
    ownTokens: [...log.ownTokens],
    carriedTokens: [...log.carriedTokens],
    mergedFrom: log.mergedFrom,
    nickname: log.nickname,
    toldPolls: [...log.toldPolls],
  });
}

/** The log kept as `text`, as it was kept; `null` when there is none, or it does not parse or is of another version. */
export function readKeptLog(text: string | null): MessageLog | null {
  if (text === null) {
    return null;
  }
  const result = keptLogSchema.safeParse(parsedJson(text));
  if (!result.success) {
    return null;
  }
  const kept = result.data;
  return {
    roomId: kept.roomId,
    you: kept.you,
    entries: kept.entries,
    droppedBefore: kept.droppedBefore,
    ownTokens: new Set(kept.ownTokens),
    carriedTokens: new Set(kept.carriedTokens),
    mergedFrom: kept.mergedFrom,
    nickname: kept.nickname,
    toldPolls: new Set(kept.toldPolls),
  };
}

/** `log` after a reload: each of the reader's own lines still waiting for its answer is not delivered, since no answer will come. */
export function revivedLog(log: MessageLog): MessageLog {
  if (!log.entries.some((entry) => entry.kind === "pending")) {
    return log;
  }
  return {
    ...log,
    entries: log.entries.map((entry) =>
      entry.kind === "pending"
        ? { kind: "notDelivered", token: entry.token, text: entry.text }
        : entry,
    ),
  };
}

/** The message log with a kept log waiting for the first room state after the page loaded. */
export interface RestoringLog {
  readonly log: MessageLog;
  /** The kept log, until the first room state; `null` once it has come, or when nothing was kept. */
  readonly kept: MessageLog | null;
}

/**
 * The message log reducer, with the kept log restored at the first room
 * state: when that state names the kept log's room and reader, the room
 * action is applied to the kept log, revived; otherwise to the log as it is,
 * and the kept log is discarded. A room action with no reader is not a room
 * state (`roomAction(null)`, before any) and does not decide.
 */
export function restoringLogReducer(
  state: RestoringLog,
  action: MessageLogAction,
): RestoringLog {
  if (state.kept === null || action.type !== "room" || action.you === null) {
    const log = messageLogReducer(state.log, action);
    return log === state.log ? state : { log, kept: state.kept };
  }
  const isSame =
    action.roomId !== null &&
    action.roomId === state.kept.roomId &&
    action.you === state.kept.you;
  const base = isSame ? revivedLog(state.kept) : state.log;
  return { log: messageLogReducer(base, action), kept: null };
}

/** The text to keep for `seen`; `null` when it has no room, and nothing is to be kept. */
export function keptSeenText(seen: SeenNicknames): string | null {
  if (seen.roomId === null) {
    return null;
  }
  return JSON.stringify({
    v: KEPT_VERSION,
    roomId: seen.roomId,
    roomIds: [...seen.roomIds],
    byKey: [...seen.byKey],
  });
}

/** The nicknames seen kept as `text`; `null` when there are none, or they do not parse or are of another version. */
export function readKeptSeen(text: string | null): SeenNicknames | null {
  if (text === null) {
    return null;
  }
  const result = keptSeenSchema.safeParse(parsedJson(text));
  if (!result.success) {
    return null;
  }
  const kept = result.data;
  return {
    roomId: kept.roomId,
    roomIds: new Set(kept.roomIds),
    byKey: new Map(kept.byKey),
  };
}

/** The kept nicknames seen, when the first room state's room is theirs; `null` otherwise, and they are discarded. */
export function restoredSeen(
  kept: SeenNicknames | null,
  room: Room | null,
): SeenNicknames | null {
  return kept !== null && room !== null && kept.roomId === room.id
    ? kept
    : null;
}
