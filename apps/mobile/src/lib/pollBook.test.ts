import type { ClosedPoll, OpenPoll } from "@proximity/shared/protocol";
import { describe, expect, it } from "vitest";
import {
  NO_POLL_MEMORY,
  noteLooked,
  noteVotes,
  outcomeOf,
  pollBook,
  pollIn,
  readyToAsk,
  type PollBookInputs,
} from "./pollBook";

const ROOM = "1-1";
const LIMITS = {
  maxOptions: 4,
  maxOpenPolls: 3,
  questionMax: 120,
  answerMax: 40,
  pollLengthMs: 300_000,
};

function open(pollId: string, more: Partial<OpenPoll> = {}): OpenPoll {
  return {
    pollId,
    question: "Where do we sit?",
    answers: [
      { text: "Steps", count: 2 },
      { text: "Lawn", count: 1 },
    ],
    creator: "wombat",
    closesAtMs: 1_000,
    yourAnswer: null,
    ...more,
  };
}

function closed(pollId: string, more: Partial<ClosedPoll> = {}): ClosedPoll {
  const { question, answers, creator } = open(pollId);
  return {
    roomId: ROOM,
    pollId,
    question,
    answers,
    creator,
    closedAtMs: 2_000,
    ...more,
  };
}

function book(more: Partial<PollBookInputs> & { polls?: readonly OpenPoll[] }) {
  const { polls = [], ...rest } = more;
  return pollBook({
    state: { roomId: ROOM, polls, limits: LIMITS },
    closings: [],
    memory: NO_POLL_MEMORY,
    roomId: ROOM,
    you: "you",
    seen: {
      roomId: ROOM,
      roomIds: new Set([ROOM]),
      byKey: new Map([["wombat", "Plucky Wombat"]]),
    },
    hide: (text) => text,
    ...rest,
  });
}

/** What is remembered once the reader has answered `pollId` with its first answer. */
const voted = (pollId: string) =>
  noteVotes(NO_POLL_MEMORY, {
    roomId: ROOM,
    polls: [open(pollId, { yourAnswer: 0 })],
    limits: LIMITS,
  });

describe("the Polls key", () => {
  it("does not stand with no polls, or before the server has told them", () => {
    expect(book({}).call).toBeNull();
    expect(book({ state: null }).call).toBeNull();
  });

  it("counts the open polls the reader has not voted in", () => {
    const polls = [open("a"), open("b"), open("c", { yourAnswer: 1 })];
    expect(book({ polls }).call).toEqual({ kind: "vote", count: 2 });
  });

  it("goes once they have voted in all of them", () => {
    expect(book({ polls: [open("a", { yourAnswer: 0 })] }).call).toBeNull();
  });

  it("does not call the reader to a poll they asked", () => {
    expect(book({ polls: [open("a", { creator: "you" })] }).call).toBeNull();
  });

  it("comes back with the results of a poll they voted in, until they look", () => {
    const closings = [closed("a")];
    const memory = voted("a");
    const before = book({ closings, memory });
    expect(before.call).toEqual({ kind: "results" });
    expect(before.results.map((poll) => poll.yourAnswer)).toEqual([0]);
    const after = book({ closings, memory: noteLooked(memory, closings) });
    expect(after.call).toBeNull();
    expect(after.results).toEqual([]);
    expect(after.past).toHaveLength(1);
  });

  it("comes back with the results of a poll they asked", () => {
    const closings = [closed("a", { creator: "you" })];
    expect(book({ closings }).call).toEqual({ kind: "results" });
  });

  it("says nothing of a closed poll they had no part in", () => {
    const { call, past } = book({ closings: [closed("a")] });
    expect(call).toBeNull();
    expect(past).toHaveLength(1);
  });

  it("calls for a vote before it tells results", () => {
    const now = book({
      polls: [open("b")],
      closings: [closed("a")],
      memory: voted("a"),
    });
    expect(now.call).toEqual({ kind: "vote", count: 1 });
  });

  it("leaves out polls that closed in another room", () => {
    const closings = [closed("a", { roomId: "2-1" })];
    const now = book({ closings, memory: voted("a") });
    expect([now.call, now.results, now.past]).toEqual([null, [], []]);
  });
});

describe("a poll as it is shown", () => {
  it("names who asked, totals its votes, and goes through the reader's filter", () => {
    const now = book({ polls: [open("a")], hide: (t) => t.toUpperCase() });
    const poll = pollIn(now, "a");
    expect(poll).toMatchObject({
      question: "WHERE DO WE SIT?",
      total: 3,
      asker: { name: "Plucky Wombat", isReader: false },
    });
    expect(pollIn(now, "z")).toBeUndefined();
  });

  it("says which answer won, a tie, or that nobody voted", () => {
    const outcome = (...counts: readonly number[]) => {
      const answers = counts.map((count, i) => ({
        text: `a${String(i)}`,
        count,
      }));
      const [poll] = book({ closings: [closed("a", { answers })] }).past;
      return poll === undefined ? null : outcomeOf(poll);
    };
    expect(outcome(2, 5, 1)).toEqual({ kind: "won", text: "a1", count: 5 });
    expect(outcome(3, 3)).toEqual({ kind: "tie" });
    expect(outcome(0, 0)).toEqual({ kind: "none" });
  });
});

describe("what is remembered of polls", () => {
  it("is the same object while nothing in it changes", () => {
    const memory = voted("a");
    const state = {
      roomId: ROOM,
      polls: [open("a", { yourAnswer: 0 }), open("b")],
      limits: LIMITS,
    };
    expect(noteVotes(memory, state)).toBe(memory);
    const looked = noteLooked(memory, [closed("a")]);
    expect(noteLooked(looked, [closed("a")])).toBe(looked);
  });

  it("keeps the last answer when a vote moves", () => {
    const moved = noteVotes(voted("a"), {
      roomId: ROOM,
      polls: [open("a", { yourAnswer: 1 })],
      limits: LIMITS,
    });
    expect(moved.votes.get("a")).toBe(1);
  });
});

describe("a poll being written", () => {
  it("is ready with a question and answers that are written and different", () => {
    expect(readyToAsk("Where?", ["Steps", "Lawn"])).toBe(true);
    expect(readyToAsk(" ", ["Steps", "Lawn"])).toBe(false);
    expect(readyToAsk("Where?", ["Steps", " "])).toBe(false);
    expect(readyToAsk("Where?", ["Steps", "Steps "])).toBe(false);
  });
});
