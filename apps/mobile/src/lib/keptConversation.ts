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
 * that does not parse, or is of another version, is discarded. The schema
 * spells every kind of line and of marker the log has but a voice memo, which
 * is left out of what is kept: a reload loses it (spec 009, rule 9). A kind
 * the log gains and the schema lacks would discard every kept log holding
 * one, so `KeptEntry` must equal `LogEntry` less that kind, which the test's
 * type check holds.
 *
 * Nothing is written to the tab before the first room state has decided the
 * kept copy, since a write then would wipe a copy not yet read
 * (`keptLogWrite`, `keptSeenWrite`); and nothing is built where the tab
 * keeps nothing, as on a phone.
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
  type RoomState,
} from "@proximity/shared/protocol";
import type { SeenNicknames } from "./memberList";
import {
  EMPTY_MESSAGE_LOG,
  messageLogReducer,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";

/** The version of what is kept; a kept text of any other is discarded. */
export const KEPT_VERSION = 2;

const tokenLine = { token: z.string(), text: z.string(), roomId: z.string() };

/** Somebody, with the nickname they had. */
const personSchema = z.object({ memberKey: z.string(), nickname: z.string() });

const markerSchema = z.discriminatedUnion("code", [
  z.object({ code: z.literal("joinedOlder"), isRenamed: z.boolean() }),
  z.object({ code: z.literal("roomJoined"), count: z.number().int().min(0) }),
  z.object({
    code: z.literal("pollOpened"),
    pollId: z.string(),
    question: z.string(),
    creator: z.string(),
  }),
  z.object({
    code: z.literal("shout"),
    text: z.string(),
    sentAtMs: z.number(),
    from: personSchema.nullable(),
  }),
  z.object({
    code: z.literal("waves"),
    wavers: z.array(personSchema).readonly(),
  }),
  z.object({
    code: z.literal("light"),
    lightId: z.string(),
    from: personSchema,
    stage: z.enum(["asking", "lit", "over"]),
    most: z.number().int().min(0),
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

/** A line of the log as the schema reads it back; the test's type check holds it equal to `LogEntry` less a voice memo. */
export type KeptEntry = z.infer<typeof entrySchema>;

const keptSeenSchema = z.object({
  v: z.literal(KEPT_VERSION),
  you: z.string(),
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
    entries: log.entries.filter((entry) => entry.kind !== "voice"),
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
      entry.kind === "pending" ? { ...entry, kind: "notDelivered" } : entry,
    ),
  };
}

/** The message log with a kept log waiting for the first room state after the page loaded. */
export interface RestoringLog {
  readonly log: MessageLog;
  /** The kept log, until the first room state; `null` once it has come, or when nothing was kept. */
  readonly kept: MessageLog | null;
  /** DIAG(web-session): the lines the log held once the first room state restored the kept log; `null` while none has been restored. Read only by the session record. */
  readonly restoredLines: number | null;
}

/** An empty log, with `kept` waiting for the first room state. */
export function startRestoring(kept: MessageLog | null): RestoringLog {
  // DIAG(web-session): `restoredLines`
  return { log: EMPTY_MESSAGE_LOG, kept, restoredLines: null };
}

/**
 * What to write to the tab for `state`: `null` to write nothing, while the
 * tab keeps nothing (`isTabKept` false) or while the kept log waits for the
 * first room state, whose copy a write would wipe; otherwise the text to
 * keep, `null` within to remove what is kept.
 */
export function keptLogWrite(
  state: RestoringLog,
  isTabKept: boolean,
): { readonly text: string | null } | null {
  if (!isTabKept || state.kept !== null) {
    return null;
  }
  return { text: keptLogText(state.log) };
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
    return log === state.log ? state : { ...state, log };
  }
  const isSame =
    action.roomId !== null &&
    action.roomId === state.kept.roomId &&
    action.you === state.kept.you;
  const base = isSame ? revivedLog(state.kept) : state.log;
  const log = messageLogReducer(base, action);
  return {
    log,
    kept: null,
    // DIAG(web-session)
    restoredLines: isSame ? log.entries.length : null,
  };
}

/** The nicknames seen as the tab kept them, with the reader they were kept for. */
export interface KeptSeen {
  /** The reader's member key in the room they were seen in. */
  readonly you: string;
  readonly seen: SeenNicknames;
}

/** The text to keep for `seen`, seen by the reader `you`; `null` when it has no room or no reader, and nothing is to be kept. */
export function keptSeenText(
  seen: SeenNicknames,
  you: string | null,
): string | null {
  if (seen.roomId === null || you === null) {
    return null;
  }
  return JSON.stringify({
    v: KEPT_VERSION,
    you,
    roomId: seen.roomId,
    roomIds: [...seen.roomIds],
    byKey: [...seen.byKey],
  });
}

/** The nicknames seen kept as `text`, with their reader; `null` when there are none, or they do not parse or are of another version. */
export function readKeptSeen(text: string | null): KeptSeen | null {
  if (text === null) {
    return null;
  }
  const result = keptSeenSchema.safeParse(parsedJson(text));
  if (!result.success) {
    return null;
  }
  const kept = result.data;
  return {
    you: kept.you,
    seen: {
      roomId: kept.roomId,
      roomIds: new Set(kept.roomIds),
      byKey: new Map(kept.byKey),
    },
  };
}

/** The kept nicknames seen, when the first room state's room and reader are theirs; `null` otherwise, and they are discarded. */
export function restoredSeen(
  kept: KeptSeen | null,
  state: RoomState | null,
): SeenNicknames | null {
  return kept !== null &&
    state !== null &&
    state.room !== null &&
    kept.seen.roomId === state.room.id &&
    kept.you === state.you
    ? kept.seen
    : null;
}

/**
 * What to write to the tab for the nicknames `seen` by `you`: `null` to
 * write nothing, while the tab keeps nothing or the first room state has not
 * come (`isAwaiting`), whose kept copy a write would wipe; otherwise the text
 * to keep, `null` within to remove what is kept.
 */
export function keptSeenWrite(
  seen: SeenNicknames,
  you: string | null,
  isAwaiting: boolean,
  isTabKept: boolean,
): { readonly text: string | null } | null {
  if (!isTabKept || isAwaiting) {
    return null;
  }
  return { text: keptSeenText(seen, you) };
}
