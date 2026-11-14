/**
 * Tests of the poll store: a poll is in one room at a time, a carried poll
 * keeps its votes and closes from its new room, a merged room lists its polls
 * oldest first, and a dropped room keeps nothing. A scene cannot hold the
 * drop: a poll in an ended room is unreachable whether or not it is dropped.
 */

import { describe, expect, it } from "vitest";
import {
  PollStore,
  countsOf,
  pollsForReaders,
  type Poll,
} from "./pollStore.ts";

function poll(
  pollId: string,
  order: number,
  votes: [string, number][] = [],
): Poll {
  return {
    pollId,
    order,
    question: "Where?",
    answers: ["here", "there"],
    creator: "m1",
    closesAtMs: 1_000,
    votes: new Map(votes),
  };
}

describe("PollStore", () => {
  it("carries a room's polls with their votes, oldest first, and closes one from its new room", () => {
    const store = new PollStore();
    store.open("A", poll("A.1", 2));
    store.open("B", poll("B.1", 1, [["m4", 0]]));
    expect(store.carry("B", "A")).toBe(true);
    expect(store.openIn("A").map((p) => p.pollId)).toEqual(["B.1", "A.1"]);
    expect(store.openIn("B")).toEqual([]);
    expect(countsOf(store.openIn("A")[0] ?? poll("none", 0))).toEqual([
      { text: "here", count: 1 },
      { text: "there", count: 0 },
    ]);
    expect(store.close("B.1")?.roomId).toBe("A");
    expect(store.openIn("A").map((p) => p.pollId)).toEqual(["A.1"]);
  });

  it("drops every poll of a room, so none can be found or closed after", () => {
    const store = new PollStore();
    store.open("B", poll("B.1", 1));
    store.open("B", poll("B.2", 2));
    expect(store.drop("B").map((p) => p.pollId)).toEqual(["B.1", "B.2"]);
    expect(store.openIn("B")).toEqual([]);
    expect(store.find("B", "B.1")).toBeNull();
    expect(store.close("B.2")).toBeNull();
  });

  it("removes a leaver's votes in their room only", () => {
    const store = new PollStore();
    store.open("A", poll("A.1", 1, [["m2", 0]]));
    store.open("B", poll("B.1", 2, [["m2", 1]]));
    expect(store.removeVotesOf("A", "m2")).toBe(true);
    expect(store.removeVotesOf("A", "m2")).toBe(false);
    expect(store.find("B", "B.1")?.votes.get("m2")).toBe(1);
  });
});

describe("pollsForReaders", () => {
  it("tells each reader the same counts and only their own answer", () => {
    const told = pollsForReaders([
      poll("A.1", 1, [
        ["m2", 0],
        ["m3", 1],
      ]),
    ]);
    expect(told("m2")[0]?.yourAnswer).toBe(0);
    expect(told("m3")[0]?.yourAnswer).toBe(1);
    expect(told("m9")[0]?.yourAnswer).toBeNull();
    expect(told("m9")[0]?.answers).toEqual([
      { text: "here", count: 1 },
      { text: "there", count: 1 },
    ]);
  });
});
