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
import { sentRoomIdSchema } from "./messages.ts";
import { memberKeySchema, roomIdSchema } from "./rooms.ts";

/*
 * The transport bounds are chosen so that the largest `poll:create` the schema
 * accepts fits the server's transport limit, `MAX_MESSAGE_BYTES` in
 * `apps/server/src/transport.ts`, 16,384 bytes, as `message:send`'s are. A
 * code point costs at most 6 bytes in the frame. The question is at most
 * 500 × 6 = 3,000 bytes and the answers 10 × 200 × 6 = 12,000, which leaves
 * 1,384 bytes for the rest: a room id of at most 64 code points (384 bytes),
 * the field names, the answers' quotes and commas, the event name and
 * socket.io's framing. `apps/server/src/handlers/polls.limits.test.ts` sends
 * that largest request. Raising a bound means doing the sum again.
 */

/** The most code points a question may have on the wire; the server's own limit is below it. */
export const MAX_POLL_QUESTION_TRANSPORT_LENGTH = 500;

/** The most code points an answer may have on the wire; the server's own limit is below it. */
export const MAX_POLL_ANSWER_TRANSPORT_LENGTH = 200;

/** The most answers a poll may be sent with on the wire; the server's own limit is below it. */
export const MAX_POLL_ANSWERS_TRANSPORT = 10;

/** The fewest answers a poll has (spec 005, rule 1). It is not a setting, so the app and the server agree on it. */
export const MIN_POLL_ANSWERS = 2;

/**
 * A poll's id: the id of the room it was opened in and that room's own rising
 * count of polls, `<roomId>.<count>`, so a phone learns nothing of polls in
 * other rooms. It keeps its id when a merge carries it into another room.
 */
export const pollIdSchema = z
  .string()
  .regex(/^[0-9]{1,16}-[0-9]{1,15}\.[0-9]{1,15}$/u);

const questionSchema = z.string().max(MAX_POLL_QUESTION_TRANSPORT_LENGTH);
const answerTextSchema = z.string().max(MAX_POLL_ANSWER_TRANSPORT_LENGTH);
/** A poll id as an app sends it: any short string, so that one that is not open is refused `CLOSED`. */
const sentPollIdSchema = z.string().max(64);
const countSchema = z.number().int().min(0);

/** One answer of a poll and how many members of the room have it as their vote now. */
const pollAnswerSchema = z
  .object({ text: answerTextSchema, count: countSchema })
  .readonly();

/** One answer of a poll with its count. */
export type PollAnswer = z.output<typeof pollAnswerSchema>;

/**
 * An open poll as one reader is told it: its question, its answers with their
 * counts, its creator's member key, when it closes, and the reader's own
 * answer as an index into `answers` (`null` when they have not voted).
 */
const openPollSchema = z
  .object({
    pollId: pollIdSchema,
    question: questionSchema,
    answers: z.array(pollAnswerSchema).readonly(),
    creator: memberKeySchema,
    closesAtMs: timeMsSchema,
    yourAnswer: countSchema.nullable(),
  })
  .readonly();

/** An open poll, as one reader is told it. */
export type OpenPoll = z.output<typeof openPollSchema>;

/** The server's poll settings, as the app needs them to say which limit stopped a member. */
const pollLimitsSchema = z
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
const pollsStateSchema = z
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
      question: questionSchema,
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
 * `QUESTION_TOO_LONG`, `QUESTION_UNSHOWN_CHARACTER`, `TOO_FEW_ANSWERS`,
 * `TOO_MANY_ANSWERS`, `ANSWER_EMPTY`, `ANSWER_TOO_LONG`,
 * `ANSWER_UNSHOWN_CHARACTER`, `ANSWERS_REPEATED`. An unshown character is one
 * a nickname may not hold either (`holdsUnshownCharacter` in the shared
 * package): a control character, a line or paragraph separator, or one that
 * sets the direction of the text.
 */
export const pollCreate = defineRequest({
  name: "poll:create",
  payload: z
    .object({
      roomId: sentRoomIdSchema,
      question: questionSchema,
      answers: z
        .array(answerTextSchema)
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
    "QUESTION_UNSHOWN_CHARACTER",
    "TOO_FEW_ANSWERS",
    "TOO_MANY_ANSWERS",
    "ANSWER_EMPTY",
    "ANSWER_TOO_LONG",
    "ANSWER_UNSHOWN_CHARACTER",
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
