/**
 * Tests of the room view's reach: a room of 200 worked out without sockets,
 * and a member with no calculated position.
 */

import { describe, expect, it } from "vitest";
import {
  initialRoomState,
  positionAt,
  roomReachM,
  type Position,
  type RoomStepState,
  type UserRoomChange,
} from "@proximity/shared";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import { createWalkRandom } from "../testing/testRandom.ts";
import { RoomStore } from "./roomStore.ts";
import { RoomViewError, createRoomView } from "./roomView.ts";

const HERE: Position = { lat: 48.8566, lng: 2.3522 };

/** How a store here names members: the test server's deterministic walk, a source of its own for each store. */
function naming() {
  return { random: createWalkRandom(), tries: 20 };
}

/** The changes of a calculation at which every member of `state`'s rooms entered them, so the store names each. */
function everyoneEntered(state: RoomStepState): UserRoomChange[] {
  return state.rooms.flatMap((room) =>
    room.memberIds.map((userId) => ({
      userId,
      change: { kind: "entered" as const, roomId: room.id },
    })),
  );
}

/** A state with one room of `memberIds`, all eligible and live. */
function oneRoom(memberIds: readonly string[]): RoomStepState {
  return {
    ...initialRoomState(),
    rooms: [{ id: "1-1", counter: 1, beganAtMs: 1, memberIds }],
    eligibleIds: new Set(memberIds),
    liveIds: new Set(memberIds),
  };
}

describe("the room view's reach", () => {
  it("spec 003 case 2: a room of 200 tells each member their own reach and 200 members", () => {
    const store = new RoomStore(1, naming());
    const ids = Array.from({ length: 200 }, (_, i) => `u-${String(i)}`);
    const positions = new Map(
      ids.map((id, i) => [id, positionAt(HERE, 3 * i, (i * 53) % 360)]),
    );
    for (const id of ids) {
      store.setReport(id, positions.get(id) ?? HERE, 10);
    }
    const state = oneRoom(ids);
    store.setStepState(state, everyoneEntered(state), 0);
    const room = state.rooms[0] ?? null;
    const view = createRoomView(store, state, STARTING_ROOM_CONFIG);

    const told = new Set<number | null>();
    for (const id of ids) {
      const roomState = view.plainRoomState(id, room, "reply");
      const others = ids
        .filter((other) => other !== id)
        .map((other) => positions.get(other) ?? HERE);
      expect(roomState.room?.members).toHaveLength(200);
      expect(roomState.reachM).toBe(
        roomReachM(positions.get(id) ?? HERE, others, STARTING_ROOM_CONFIG),
      );
      told.add(roomState.reachM);
    }
    // The number is each reader's own: a room-wide one would be one value.
    expect(told.size).toBeGreaterThan(2);
  });

  it("throws for a room member with no calculated position, never skips them", () => {
    /** A store that has named every member but kept no position for u-beta. */
    class StoreWithoutBetaPosition extends RoomStore {
      override calculatedPositionOf(userId: string): Position | null {
        return userId === "u-beta" ? null : super.calculatedPositionOf(userId);
      }
    }
    const store = new StoreWithoutBetaPosition(1, naming());
    store.setReport("u-alpha", HERE, 10);
    store.setReport("u-beta", positionAt(HERE, 500, 0), 10);
    const state = oneRoom(["u-alpha", "u-beta"]);
    store.setStepState(state, everyoneEntered(state), 0);
    const view = createRoomView(store, state, STARTING_ROOM_CONFIG);
    expect(() =>
      view.plainRoomState("u-alpha", state.rooms[0] ?? null, "reply"),
    ).toThrow(new RoomViewError("A room member has no calculated position."));
  });

  it("leaves the reader out of their own room's list", () => {
    // The reader stands near the top of their 250 m square, and the other
    // member just across it: the reader's own square centre is farther from
    // them than the other's, so counting the reader would tell 200 m.
    const store = new RoomStore(1, naming());
    const reader = positionAt(HERE, 98, 0);
    const other = positionAt(reader, 3, 0);
    const settings = { ...STARTING_ROOM_CONFIG, privacyCellM: 250 };
    store.setReport("u-alpha", reader, 10);
    store.setReport("u-beta", other, 10);
    const state = oneRoom(["u-alpha", "u-beta"]);
    store.setStepState(state, everyoneEntered(state), 0);
    const view = createRoomView(store, state, settings);
    // The layout tells a reader who counted themselves something else.
    expect(roomReachM(reader, [reader, other], settings)).toBe(200);
    expect(
      view.plainRoomState("u-alpha", state.rooms[0] ?? null, "reply").reachM,
    ).toBe(150);
  });

  it("tells no reach with no room", () => {
    const store = new RoomStore(1, naming());
    store.setReport("u-alpha", HERE, 10);
    const state = oneRoom(["u-alpha"]);
    store.setStepState(state, everyoneEntered(state), 0);
    const view = createRoomView(store, state, STARTING_ROOM_CONFIG);
    expect(view.plainRoomState("u-alpha", null, "reply").reachM).toBeNull();
    expect(
      view.plainRoomState("u-alpha", state.rooms[0] ?? null, "reply").reachM,
    ).toBeNull();
  });
});

describe("the room view's lookups for the rooms offer", () => {
  /** A view of rooms 1 and 2, with u-a and u-b in room 1 and u-c in room 2, and u-d reported but in none. */
  function twoRooms() {
    const store = new RoomStore(1, naming());
    for (const id of ["u-b", "u-a", "u-c", "u-d"]) {
      store.setReport(id, HERE, 10);
    }
    const state: RoomStepState = {
      ...initialRoomState(),
      rooms: [
        { id: "1-1", counter: 1, beganAtMs: 1, memberIds: ["u-a", "u-b"] },
        { id: "1-2", counter: 2, beganAtMs: 1, memberIds: ["u-c"] },
      ],
      eligibleIds: new Set(["u-a", "u-b", "u-c", "u-d"]),
      liveIds: new Set(["u-a", "u-b", "u-c", "u-d"]),
    };
    store.setStepState(state, everyoneEntered(state), 0);
    return { store, view: createRoomView(store, state, STARTING_ROOM_CONFIG) };
  }

  it("finds a room by id, as its members are told it, and the same object each time", () => {
    const { view } = twoRooms();
    const room = view.room("1-1");
    expect(room?.members.map((member) => member.memberKey)).toEqual([
      "m1",
      "m2",
    ]);
    expect(view.room("1-1")).toBe(room);
    expect(view.room("1-9")).toBeNull();
  });

  it("freezes a built room, which every reader shares", () => {
    const room = twoRooms().view.room("1-1");
    expect(Object.isFrozen(room)).toBe(true);
    expect(Object.isFrozen(room?.members)).toBe(true);
    expect(Object.isFrozen(room?.members[0])).toBe(true);
  });

  it("finds a user's room id, and none for a user in no room", () => {
    const { view } = twoRooms();
    expect(view.roomIdOf("u-c")).toBe("1-2");
    expect(view.roomIdOf("u-d")).toBeNull();
    expect(view.roomIdOf("u-nobody")).toBeNull();
  });

  it("finds a room's member ids, and none for no such room", () => {
    const { view } = twoRooms();
    expect(view.memberIdsOf("1-1")).toEqual(["u-a", "u-b"]);
    expect(view.memberIdsOf("1-9")).toBeNull();
  });

  it("finds the user id behind a member key in the store, and none for a key given to nobody", () => {
    const { store } = twoRooms();
    expect(store.userIdOf("m1")).toBe("u-b");
    expect(store.userIdOf("m4")).toBe("u-d");
    expect(store.userIdOf("m5")).toBeNull();
  });
});
