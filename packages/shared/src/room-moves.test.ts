/**
 * Tests of `roomMoves` on step states made by hand: which users moved and
 * between which rooms, which rooms ended, and where their last members went,
 * each in its order.
 */

import { describe, expect, it } from "vitest";
import { roomMoves } from "./room-moves.ts";
import {
  initialRoomState,
  type RoomRecord,
  type RoomStepState,
} from "./room-step.ts";

const START = "1000";

/** A room with this counter and these members. */
function room(counter: number, memberIds: readonly string[]): RoomRecord {
  return {
    id: `${START}-${String(counter)}`,
    counter,
    beganAtMs: 0,
    memberIds,
  };
}

/** A step state holding exactly `rooms`, in the order given. */
function stateOf(rooms: readonly RoomRecord[]): RoomStepState {
  return { ...initialRoomState(), rooms };
}

const id = (counter: number) => `${START}-${String(counter)}`;

describe("roomMoves", () => {
  it("lists each user whose room differs, once, with both ends, and no one else", () => {
    const before = stateOf([room(1, ["a", "b", "c"]), room(2, ["d"])]);
    const after = stateOf([room(1, ["a", "d"]), room(3, ["e"])]);
    expect(roomMoves(before, after).moves).toEqual([
      { userId: "b", from: id(1), to: null },
      { userId: "c", from: id(1), to: null },
      { userId: "d", from: id(2), to: id(1) },
      { userId: "e", from: null, to: id(3) },
    ]);
  });

  it("orders the moves by user id, not by room or arrival", () => {
    const before = stateOf([room(1, ["z", "y"]), room(2, ["b", "a"])]);
    const after = stateOf([]);
    expect(roomMoves(before, after).moves.map((move) => move.userId)).toEqual([
      "a",
      "b",
      "y",
      "z",
    ]);
  });

  it("has no move and no ended room when nobody's room changed", () => {
    const state = stateOf([room(1, ["a", "b"])]);
    const changedRecord = stateOf([room(1, ["a", "b"])]);
    expect(roomMoves(state, changedRecord)).toEqual({ moves: [], ended: [] });
  });

  it("lists ended rooms by counter as a number, so room 10 comes after room 9", () => {
    const before = stateOf([room(10, ["a"]), room(9, ["b"]), room(11, ["c"])]);
    const after = stateOf([room(11, ["c"])]);
    expect(roomMoves(before, after).ended.map((ended) => ended.roomId)).toEqual(
      [id(9), id(10)],
    );
  });

  it("puts the room that took most of an ended room's members first", () => {
    const before = stateOf([room(1, ["a", "b", "c", "d"])]);
    const after = stateOf([room(9, ["a"]), room(10, ["b", "c"])]);
    expect(roomMoves(before, after).ended).toEqual([
      { roomId: id(1), into: [id(10), id(9)] },
    ]);
  });

  it("breaks a tie in `into` by counter as a number", () => {
    const before = stateOf([room(1, ["a", "b"])]);
    const after = stateOf([room(10, ["a"]), room(9, ["b"])]);
    expect(roomMoves(before, after).ended).toEqual([
      { roomId: id(1), into: [id(9), id(10)] },
    ]);
  });

  it("has an empty `into` for a room whose members all went to no room", () => {
    const before = stateOf([room(1, ["a", "b"])]);
    expect(roomMoves(before, stateOf([])).ended).toEqual([
      { roomId: id(1), into: [] },
    ]);
  });

  it("counts in `into` only the members who leave at this calculation", () => {
    const before = stateOf([room(1, ["a"]), room(2, ["b", "x"])]);
    const after = stateOf([room(2, ["a", "b", "x"])]);
    expect(roomMoves(before, after).ended).toEqual([
      { roomId: id(1), into: [id(2)] },
    ]);
  });

  it("freezes what it returns, so listeners sharing it cannot change it", () => {
    const result = roomMoves(stateOf([room(1, ["a"])]), stateOf([]));
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.moves)).toBe(true);
    expect(Object.isFrozen(result.moves[0])).toBe(true);
    expect(Object.isFrozen(result.ended[0]?.into)).toBe(true);
  });
});
