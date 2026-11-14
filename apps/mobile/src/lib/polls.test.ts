/**
 * Tests of room polls on the app (spec 005): how long until a refused poll
 * could be asked and what the member is told (rule 11, cases 5, 12 and 13,
 * default e), the server's clock from the welcome, which final counts are
 * shown (default d), and the state source's catch-up.
 */

import { describe, expect, it } from "vitest";
import type {
  ClosedPoll,
  OpenPoll,
  PollsState,
} from "@proximity/shared/protocol";
import { say } from "../wording";
import {
  POLLS_SOURCE,
  closeNotice,
  createNotice,
  keepClosing,
  placeFreeInMs,
  serverNowMs,
  shownClosings,
  voteNotice,
} from "./polls";

const MINUTE = 60_000;
const NOW = 1_000_000_000;

function poll(creator: string, closesInMs: number): OpenPoll {
  return {
    pollId: `1-${creator}`,
    question: "Where?",
    answers: [
      { text: "here", count: 0 },
      { text: "there", count: 0 },
    ],
    creator,
    closesAtMs: NOW + closesInMs,
    yourAnswer: null,
  };
}

function stateOf(polls: readonly OpenPoll[]): PollsState {
  return {
    roomId: "1-1",
    polls,
    limits: {
      maxOptions: 4,
      maxOpenPolls: 3,
      questionMax: 120,
      answerMax: 40,
      pollLengthMs: 5 * MINUTE,
    },
  };
}

function refused(code: string) {
  return { isDelivered: true, reply: { ok: false, code } } as const;
}

/** The sentence a member is told for a refusal of `poll:create`, holding `polls` as `you`. */
function toldFor(code: string, polls: readonly OpenPoll[], you = "m9"): string {
  // The codes are this request's own.
  const outcome = refused(code) as Parameters<typeof createNotice>[0];
  const notice = createNotice(outcome, { state: stateOf(polls), you }, NOW, 2);
  return notice === null ? "" : say("polls.notice", notice);
}

describe("placeFreeInMs", () => {
  it("counts to the first close in a full room (case 5)", () => {
    const three = [
      poll("m1", 2 * MINUTE),
      poll("m2", 5 * MINUTE),
      poll("m3", 5 * MINUTE),
    ];
    expect(placeFreeInMs(three, 3, NOW)).toBe(2 * MINUTE);
  });

  it("counts to the second close when a merge left one over the limit (default e)", () => {
    const four = [
      poll("m4", 4 * MINUTE),
      poll("m1", 1 * MINUTE),
      poll("m2", 3 * MINUTE),
      poll("m3", 5 * MINUTE),
    ];
    expect(placeFreeInMs(four, 3, NOW)).toBe(3 * MINUTE);
  });

  it("is 0 below the limit", () => {
    expect(placeFreeInMs([poll("m1", MINUTE)], 3, NOW)).toBe(0);
  });
});

describe("what a member is told when a poll is refused (rule 11)", () => {
  it("case 5: the room is full of polls, and a place is free in 2 minutes", () => {
    const three = [
      poll("m1", 2 * MINUTE),
      poll("m2", 5 * MINUTE),
      poll("m3", 5 * MINUTE),
    ];
    expect(toldFor("ROOM_FULL", three)).toBe(
      "Not asked: this room is full of polls (3 open is the most). A place is free in 2 minutes.",
    );
  });

  it("case 12: Ana has one open, and it closes in 3 minutes", () => {
    expect(
      toldFor(
        "ALREADY_OPEN",
        [poll("m2", MINUTE), poll("m1", 3 * MINUTE)],
        "m1",
      ),
    ).toBe(
      "Not asked: you already have a poll open in this room. It closes in 3 minutes.",
    );
  });

  it("case 13: the question is too long and the limit is 120; two answers are the same", () => {
    expect(toldFor("QUESTION_TOO_LONG", [])).toBe(
      "Not asked: the question is too long. The limit is 120 characters.",
    );
    expect(toldFor("ANSWERS_REPEATED", [])).toBe(
      "Not asked: two answers are the same.",
    );
  });

  it("names the limit for every code about one", () => {
    expect(toldFor("ANSWER_TOO_LONG", [])).toContain(
      "The limit is 40 characters.",
    );
    expect(toldFor("TOO_MANY_ANSWERS", [])).toContain("at most 4 answers");
    expect(toldFor("TOO_FEW_ANSWERS", [])).toContain("at least 2 answers");
    expect(toldFor("QUESTION_EMPTY", [])).toContain("blank");
    expect(toldFor("ANSWER_EMPTY", [])).toContain("blank");
  });

  it("writes a wait under a minute in seconds", () => {
    expect(toldFor("ALREADY_OPEN", [poll("m1", 1_500)], "m1")).toContain(
      "It closes in 2 seconds.",
    );
  });

  it("says nothing for a poll that opened, and that a request with no answer may have been done", () => {
    const opened = {
      isDelivered: true,
      reply: { ok: true, data: { pollId: "1-2" } },
    } as const;
    expect(createNotice(opened, { state: null, you: null }, NOW, 2)).toBeNull();
    const lost = createNotice(
      { isDelivered: false },
      { state: null, you: null },
      NOW,
      2,
    );
    expect(lost === null ? "" : say("polls.notice", lost)).toContain(
      "may or may not",
    );
  });
});

describe("the notices of a vote and a close", () => {
  it("say a closed poll has closed, and only its creator can close one", () => {
    const vote = voteNotice(
      refused("CLOSED") as Parameters<typeof voteNotice>[0],
    );
    const close = closeNotice(
      refused("NOT_YOURS") as Parameters<typeof closeNotice>[0],
    );
    expect(vote === null ? "" : say("polls.notice", vote)).toBe(
      "Not counted: the poll has closed.",
    );
    expect(close === null ? "" : say("polls.notice", close)).toContain(
      "only the member who asked",
    );
    expect(
      voteNotice({ isDelivered: true, reply: { ok: true, data: {} } }),
    ).toBeNull();
  });
});

describe("serverNowMs", () => {
  it("counts from the welcome's server time, not the phone's clock", () => {
    const welcome = { serverTimeMs: 5_000, receivedAtMs: 100_000 };
    expect(serverNowMs(welcome, 103_000)).toBe(8_000);
    expect(serverNowMs(null, 103_000)).toBe(103_000);
  });
});

describe("shownClosings (default d)", () => {
  const closed = (roomId: string, pollId: string): ClosedPoll => ({
    roomId,
    pollId,
    question: "Where?",
    answers: [{ text: "here", count: 1 }],
    creator: "m1",
    closedAtMs: NOW,
  });

  it("shows a final count in its own room for the poll length, and then no longer", () => {
    const kept = keepClosing(
      keepClosing([], closed("1-1", "1-5"), NOW),
      closed("1-2", "1-6"),
      NOW,
    );
    expect(
      shownClosings(kept, "1-1", NOW + 5 * MINUTE - 1, 5 * MINUTE).map(
        (p) => p.pollId,
      ),
    ).toEqual(["1-5"]);
    expect(shownClosings(kept, "1-1", NOW + 5 * MINUTE, 5 * MINUTE)).toEqual(
      [],
    );
    expect(shownClosings(kept, null, NOW, 5 * MINUTE)).toEqual([]);
  });
});

describe("POLLS_SOURCE", () => {
  it("gives the state when answered, and null when refused or not delivered", async () => {
    const state = stateOf([]);
    const answering = (outcome: unknown) => ({
      request: () => Promise.resolve(outcome),
    });
    // A stand-in client: only `request` is used.
    const ask = (outcome: unknown) =>
      POLLS_SOURCE.ask(
        answering(outcome) as Parameters<typeof POLLS_SOURCE.ask>[0],
        "1-1",
      );
    expect(
      await ask({ isDelivered: true, reply: { ok: true, data: state } }),
    ).toBe(state);
    expect(await ask(refused("WRONG_ROOM"))).toBeNull();
    expect(await ask({ isDelivered: false })).toBeNull();
  });
});
