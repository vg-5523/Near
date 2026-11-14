/**
 * Tests of the protocol of room polls: what a request takes so that a wrong
 * room or a closed poll is refused by code, the transport bounds, and what a
 * poll id and a pushed state may hold.
 */

import { describe, expect, it } from "vitest";
import { findEvent, findRequest } from "./lookup.ts";
import { MAX_SENT_ROOM_ID_LENGTH } from "./messages.ts";
import {
  MAX_POLL_ANSWERS_TRANSPORT,
  MAX_POLL_ANSWER_TRANSPORT_LENGTH,
  MAX_POLL_QUESTION_TRANSPORT_LENGTH,
  pollChangedEvent,
  pollCreate,
  pollIdSchema,
  pollVote,
} from "./polls.ts";

const create = (change: object = {}) =>
  pollCreate.payload.safeParse({
    roomId: "1-1",
    question: "Where?",
    answers: ["here", "there"],
    ...change,
  }).success;

describe("poll:create", () => {
  it("is found by its name, and takes any short room id, so a wrong one is refused by code", () => {
    expect(findRequest("poll:create")).toBe(pollCreate);
    expect(create({ roomId: "not a room" })).toBe(true);
    expect(create({ roomId: "a".repeat(MAX_SENT_ROOM_ID_LENGTH + 1) })).toBe(
      false,
    );
  });

  it("takes texts up to the transport bounds and not past them", () => {
    expect(
      create({ question: "q".repeat(MAX_POLL_QUESTION_TRANSPORT_LENGTH) }),
    ).toBe(true);
    expect(
      create({ question: "q".repeat(MAX_POLL_QUESTION_TRANSPORT_LENGTH + 1) }),
    ).toBe(false);
    expect(
      create({ answers: ["a".repeat(MAX_POLL_ANSWER_TRANSPORT_LENGTH), "b"] }),
    ).toBe(true);
    expect(
      create({
        answers: ["a".repeat(MAX_POLL_ANSWER_TRANSPORT_LENGTH + 1), "b"],
      }),
    ).toBe(false);
    const many = (n: number) =>
      Array.from({ length: n }, (_, i) => `a${String(i)}`);
    expect(create({ answers: many(MAX_POLL_ANSWERS_TRANSPORT) })).toBe(true);
    expect(create({ answers: many(MAX_POLL_ANSWERS_TRANSPORT + 1) })).toBe(
      false,
    );
  });

  it("takes a blank question and too few answers, so the server refuses them by code", () => {
    expect(create({ question: "", answers: ["one"] })).toBe(true);
  });
});

describe("poll:vote", () => {
  it("takes any short poll id, so one that is not open is refused CLOSED", () => {
    expect(
      pollVote.payload.safeParse({ roomId: "1-1", pollId: "gone", answer: 0 })
        .success,
    ).toBe(true);
    expect(
      pollVote.payload.safeParse({ roomId: "1-1", pollId: "1-1.1", answer: -1 })
        .success,
    ).toBe(false);
    expect(
      pollVote.payload.safeParse({
        roomId: "1-1",
        pollId: "1-1.1",
        answer: 0.5,
      }).success,
    ).toBe(false);
  });
});

describe("a poll id and a pushed state", () => {
  it("is a room id and that room's count of polls", () => {
    expect(pollIdSchema.safeParse("1767225600000-4.2").success).toBe(true);
    expect(pollIdSchema.safeParse("1767225600000-4").success).toBe(false);
    expect(pollIdSchema.safeParse("m1").success).toBe(false);
  });

  it("drops a field the state does not declare, so no list of voters can ride along", () => {
    expect(findEvent("poll:changed")).toBe(pollChangedEvent);
    const sent = {
      roomId: "1-1",
      polls: [
        {
          pollId: "1-1.1",
          question: "Where?",
          answers: [{ text: "here", count: 1, voters: ["m2"] }],
          creator: "m1",
          closesAtMs: 0,
          yourAnswer: null,
          votes: { m2: 0 },
        },
      ],
      limits: {
        maxOptions: 4,
        maxOpenPolls: 3,
        questionMax: 120,
        answerMax: 40,
        pollLengthMs: 1,
      },
    };
    expect(JSON.stringify(pollChangedEvent.payload.parse(sent))).not.toContain(
      "m2",
    );
  });
});
