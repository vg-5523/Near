/**
 * Tests of the page's memory of who is together: the rooms it hands the
 * calculation, and how a room's number follows most of its members.
 */

import { describe, expect, it } from "vitest";
import type { GroupsResult } from "@proximity/shared";
import { NO_MEMORY, remember, roomsToHand } from "./room-memory.ts";

function resultOf(groups: readonly (readonly string[])[]): GroupsResult {
  return {
    groups: groups.map((ids) => ({
      formationDistanceM: 50,
      members: ids.map((userId) => ({
        userId,
        isFoundingMember: true,
        joinDistanceM: null,
      })),
    })),
    unplacedUserIds: [],
    outForWidthUserIds: [],
  };
}

describe("room memory", () => {
  it("numbers the first groups as new rooms, in the result's order", () => {
    const { memory, groupNumbers } = remember(
      NO_MEMORY,
      resultOf([
        ["a", "b"],
        ["c", "d"],
      ]),
      ["a", "b", "c", "d"],
    );
    expect(groupNumbers).toEqual([1, 2]);
    expect(memory.nextNumber).toBe(3);
  });

  it("keeps a room's number with the group that holds more than half of it", () => {
    const first = remember(
      NO_MEMORY,
      resultOf([
        ["a", "b", "c"],
        ["x", "y"],
      ]),
      ["a", "b", "c", "x", "y"],
    ).memory;
    // One of room 1 is dragged over to room 2's people: room 1 keeps its number.
    const next = remember(
      first,
      resultOf([
        ["x", "y", "c"],
        ["a", "b"],
      ]),
      ["a", "b", "c", "x", "y"],
    );
    expect(next.groupNumbers).toEqual([2, 1]);
  });

  it("gives a group holding half or less of every room a new number", () => {
    const first = remember(NO_MEMORY, resultOf([["a", "b", "c", "d"]]), [
      "a",
      "b",
      "c",
      "d",
    ]).memory;
    const next = remember(
      first,
      resultOf([
        ["a", "b"],
        ["c", "d"],
      ]),
      ["a", "b", "c", "d"],
    );
    expect(next.groupNumbers).toEqual([2, 3]);
  });

  it("takes the older number when a group holds more than half of two rooms", () => {
    const first = remember(
      NO_MEMORY,
      resultOf([
        ["a", "b"],
        ["c", "d"],
      ]),
      ["a", "b", "c", "d"],
    ).memory;
    const next = remember(first, resultOf([["c", "d", "a", "b"]]), [
      "a",
      "b",
      "c",
      "d",
    ]);
    expect(next.groupNumbers).toEqual([1]);
  });

  it("counts only the members of a room still on the page", () => {
    const first = remember(NO_MEMORY, resultOf([["a", "b", "c", "d"]]), [
      "a",
      "b",
      "c",
      "d",
    ]).memory;
    // c and d are removed. With b still on the page, a is half of what is left
    // of room 1; without b, a is all of it.
    const next = remember(first, resultOf([["a", "e"]]), ["a", "b", "e"]);
    expect(next.groupNumbers).toEqual([2]);
    const nextB = remember(first, resultOf([["a", "e"]]), ["a", "e"]);
    expect(nextB.groupNumbers).toEqual([1]);
  });

  it("hands in each room by its rank, every dot live and nobody held", () => {
    const { memory } = remember(
      NO_MEMORY,
      resultOf([
        ["a", "b"],
        ["c", "d"],
      ]),
      ["a", "b", "c", "d"],
    );
    const rooms = roomsToHand(memory, ["a", "b", "c", "d", "e"]);
    expect([...rooms.roomRankOf]).toEqual([
      ["a", 0],
      ["b", 0],
      ["c", 1],
      ["d", 1],
    ]);
    expect([...rooms.liveIds]).toEqual(["a", "b", "c", "d", "e"]);
    expect(rooms.heldForWidthIds.size).toBe(0);
    expect(rooms.heldIds.size).toBe(0);
    expect(rooms.drawScoreOf).toBeUndefined();
  });
});
