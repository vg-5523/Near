/**
 * Room polls (`docs/specs/005-room-polls.md`): a member asks their room a
 * question with a few answers, members vote and can change their vote, and
 * every member is told the counts as they change, until the poll closes.
 *
 * Only counts travel. A poll names its creator by member key, and each
 * reader's state names that reader's own answer; nothing names who else voted
 * for what.
 *
 * The room id is any short string, as in `message:send`, so that a wrong one
 * is refused with its code and not as malformed. A poll id is any short
 * string too, so that a poll that has closed is refused `CLOSED`. The texts'
 * schemas are transport bounds only: the server's own limits are settings,
 * sent to the app in every state, and a text over them is refused with its
 * code.
 */

import { z } from "zod";
import { defineEvent, defineRequest, timeMsSchema } from "./common.ts";
import { MAX_SENT_ROOM_ID_LENGTH } from "./messages.ts";
import { memberKeySchema, roomIdSchema } from "./rooms.ts";

/** The most code points a question or an answer may have on the wire; the server's own limits are below it. */
export const MAX_POLL_TEXT_TRANSPORT_LENGTH = 500;

/** The most answers a poll may be sent with on the wire; the server's own limit is below it. */
export const MAX_POLL_ANSWERS_TRANSPORT = 20;

/** The fewest answers a poll has (spec 005, rule 1). It is not a setting, so the app and the server agree on it. */
export const MIN_POLL_ANSWERS = 2;

/** A poll's id:the server's start time and a rising counter, `<startMs>-<counter>`. */
export const pollIdSchema = roomIdSchema;

const pollTextSchema = z.string().max(MAX_POLL_TEXT_TRANSPORT_LENGTH);
const sentRoomIdSchema = z.string().max(MAX_SENT_ROOM_ID_LENGTH);
const sentPollIdSchema = z.string().max(MAX_SENT_ROOM_ID_LENGTH);
const countSchema = z.number().int().min(0);

/** One answer of a poll and how many members of the room have it as their vote now. */
export const pollAnswerSchema = z
  .object({ text: pollTextSchema, count: countSchema })
  .readonly();

/** One answer of a poll with its count. */
export type PollAnswer = z.output<typeof pollAnswerSchema>;

/**
 * An open poll as one reader is told it: its question, its answers with their
 * counts, its creator's member key, when it closes, and the reader's own
 * answer as an index into `answers` (`null` when they have not voted).
 */
export const openPollSchema = z
  .object({
    pollId: pollIdSchema,
    question: pollTextSchema,
    answers: z.array(pollAnswerSchema).readonly(),
    creator: memberKeySchema,
    closesAtMs: timeMsSchema,
    yourAnswer: countSchema.nullable(),
  })
  .readonly();

/** An open poll, as one reader is told it. */
export type OpenPoll = z.output<typeof openPollSchema>;

/** The server's poll settings, as the app needs them to say which limit stopped a member. */
export const pollLimitsSchema = z
  .object({
    maxOptions: countSchema,
    maxOpenPolls: countSchema,
    questionMax: countSchema,
    answerMax: countSchema,
    pollLengthMs: countSchema,
  })
  .readonly();

/** The server's poll settings, as the app is told them. */
export type PollLimits = z.output<typeof pollLimitsSchema>;

/** A room's polls, whole, as one reader is told them: every open poll in the room, oldest first. */
export const pollsStateSchema = z
  .object({
    roomId: roomIdSchema,
    polls: z.array(openPollSchema).readonly(),
    limits: pollLimitsSchema,
  })
  .readonly();

/** A room's open polls, whole, as one reader is told them. */
export type PollsState = z.output<typeof pollsStateSchema>;

/**
 * Sent to each connected member of a room, each with their own answer, when
 * its polls change: at once when a poll opens, closes or arrives with a
 * merge; within the count delay when counts change. Sent to a member as they
 * enter a room, right behind their room state.
 */
export const pollChangedEvent = defineEvent({
  name: "poll:changed",
  payload: pollsStateSchema,
});

/** Sent once to every connected member of the room a poll closed in, at that moment, with its final count. */
export const pollClosedEvent = defineEvent({
  name: "poll:closed",
  payload: z
    .object({
      roomId: roomIdSchema,
      pollId: pollIdSchema,
      question: pollTextSchema,
      answers: z.array(pollAnswerSchema).readonly(),
      creator: memberKeySchema,
      closedAtMs: timeMsSchema,
    })
    .readonly(),
});

/** A poll's final count, as the room was told it when it closed. */
export type ClosedPoll = z.output<typeof pollClosedEvent.payload>;

/**
 * Opens a poll in the room the member believes they are in.
 *
 * Refused, with the first that applies (spec 005, rules 1, 2, 10 and 11, and
 * default k): `WRONG_ROOM` (the member has no room, or it is not this one),
 * `ALREADY_OPEN` (a poll of theirs is open in this room), `ROOM_FULL` (the
 * room has the most open polls allowed), `QUESTION_EMPTY`,
 * `QUESTION_TOO_LONG`, `TOO_FEW_ANSWERS`, `TOO_MANY_ANSWERS`, `ANSWER_EMPTY`,
 * `ANSWER_TOO_LONG`, `ANSWERS_REPEATED`.
 */
export const pollCreate = defineRequest({
  name: "poll:create",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      question: pollTextSchema,
      answers: z
        .array(pollTextSchema)
        .max(MAX_POLL_ANSWERS_TRANSPORT)
        .readonly(),
    })
    .readonly(),
  data: z.object({ pollId: pollIdSchema }).readonly(),
  codes: [
    "WRONG_ROOM",
    "ALREADY_OPEN",
    "ROOM_FULL",
    "QUESTION_EMPTY",
    "QUESTION_TOO_LONG",
    "TOO_FEW_ANSWERS",
    "TOO_MANY_ANSWERS",
    "ANSWER_EMPTY",
    "ANSWER_TOO_LONG",
    "ANSWERS_REPEATED",
  ],
});

/** A refusal code of `poll:create`. */
export type PollCreateRefusalCode = (typeof pollCreate.codes)[number];

/**
 * Votes for an answer, by its index, or moves the member's vote to it.
 *
 * Refused, with the first that applies: `WRONG_ROOM`, `CLOSED` (no poll with
 * this id is open in the room: it has closed, or never was), `NO_SUCH_ANSWER`.
 */
export const pollVote = defineRequest({
  name: "poll:vote",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      pollId: sentPollIdSchema,
      answer: z.number().int().min(0).max(MAX_POLL_ANSWERS_TRANSPORT),
    })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["WRONG_ROOM", "CLOSED", "NO_SUCH_ANSWER"],
});

/** A refusal code of `poll:vote`. */
export type PollVoteRefusalCode = (typeof pollVote.codes)[number];

/**
 * Closes a poll its creator opened.
 *
 * Refused, with the first that applies: `WRONG_ROOM`, `CLOSED`, `NOT_YOURS`.
 */
export const pollClose = defineRequest({
  name: "poll:close",
  payload: z
    .object({ roomId: sentRoomIdSchema, pollId: sentPollIdSchema })
    .readonly(),
  data: z.object({}).readonly(),
  codes: ["WRONG_ROOM", "CLOSED", "NOT_YOURS"],
});

/** A refusal code of `poll:close`. */
export type PollCloseRefusalCode = (typeof pollClose.codes)[number];

/** Asks for the room's polls as the asker is told them. Refused `WRONG_ROOM`. */
export const pollState = defineRequest({
  name: "poll:state",
  payload: z.object({ roomId: sentRoomIdSchema }).readonly(),
  data: pollsStateSchema,
  codes: ["WRONG_ROOM"],
});
