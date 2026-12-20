/**
 * Tests of following the pushes into the message log: a pushed room state
 * reaches the log at once, before a refusal or a message right behind it.
 */

import { describe, expect, it } from "vitest";
import {
  roomStateOf,
  type EventName,
  type EventPayload,
  type RoomState,
} from "@proximity/shared/protocol";
import {
  EMPTY_MESSAGE_LOG,
  messageLogReducer,
  roomAction,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";
import { followRoomPushes } from "./roomPushes";

/** A stand-in for the client's `on`, which pushes an event to its listeners when the test says. */
function fakePushes() {
  const listeners = new Map<string, Set<(payload: unknown) => void>>();
  return {
    client: {
      on<N extends EventName>(
        name: N,
        listener: (payload: EventPayload<N>) => void,
      ): () => void {
        const set = listeners.get(name) ?? new Set();
        // The test pushes only payloads of this event's own type.
        const each = listener as (payload: unknown) => void;
        set.add(each);
        listeners.set(name, set);
        return () => set.delete(each);
      },
    },
    push<N extends EventName>(name: N, payload: EventPayload<N>): void {
      for (const listener of listeners.get(name) ?? []) {
        listener(payload);
      }
    },
  };
}

/** A room state naming `m1` as the reader, in `roomId`, or in none. */
function roomState(roomId: string | null): RoomState {
  return roomStateOf({
    reason: roomId === null ? "left" : "entered",
    you: "m1",
    room:
      roomId === null
        ? null
        : {
            id: roomId,
            callSign: "Kilo 7",
            beganAtMs: 1,
            members: [
              { memberKey: "m1", nickname: "Quiet Otter", isLive: true },
              { memberKey: "m2", nickname: "Kind Owl", isLive: true },
            ],
          },
    reachM: roomId === null ? null : 150,
  });
}

/** A log the pushes and the test both dispatch to, as the hook's reducer. */
function followedLog() {
  const pushes = fakePushes();
  let log: MessageLog = EMPTY_MESSAGE_LOG;
  const dispatch = (action: MessageLogAction): void => {
    log = messageLogReducer(log, action);
  };
  const stop = followRoomPushes(pushes.client, dispatch);
  dispatch(roomAction(roomState("1-7")));
  dispatch({ type: "sent", roomId: "1-7", token: "mine", text: "hi" });
  return { pushes, dispatch, stop, log: () => log };
}

describe("followRoomPushes", () => {
  it.each([
    ["another room", "1-9", "WRONG_ROOM"],
    ["no room", null, "NO_ROOM"],
  ] as const)(
    "moves the log to %s from the push itself, before the refusal right behind it",
    (_, roomId, code) => {
      const { pushes, dispatch, log } = followedLog();
      pushes.push("room:state", roomState(roomId));
      expect(log().roomId).toBe(roomId);
      expect(log().carriedTokens).toEqual(new Set(["mine"]));
      dispatch({ type: "refused", token: "mine", code });
      expect(log().entries).toEqual([
        { kind: "refused", token: "mine", text: "hi", code, roomId: "1-7" },
      ]);
    },
  );

  it("keeps a message for the new room pushed right behind its room state", () => {
    const { pushes, log } = followedLog();
    const message = {
      id: "1-1",
      sentAtMs: 5,
      roomId: "1-9",
      memberKey: "m2",
      nickname: "Kind Owl",
      text: "welcome",
      token: "theirToken",
    };
    pushes.push("room:state", roomState("1-9"));
    pushes.push("message:delivered", message);
    expect(log().entries).toEqual([
      { kind: "pending", token: "mine", text: "hi", roomId: "1-7" },
      { kind: "delivered", message, isOwn: false },
    ]);
  });

  it("keeps a shout told in the new room right behind its room state", () => {
    const { pushes, log } = followedLog();
    pushes.push("room:state", roomState("1-9"));
    pushes.push("shout:heard", {
      id: "1-1",
      sentAtMs: 5,
      roomId: "1-9",
      text: "free pizza",
      from: null,
    });
    expect(log().entries.at(-1)).toMatchObject({
      kind: "marker",
      key: "shout:1-1",
    });
  });

  it("dispatches nothing once stopped, neither a room state nor a message", () => {
    const { pushes, stop, log } = followedLog();
    const before = log();
    stop();
    pushes.push("room:state", roomState("1-9"));
    pushes.push("message:delivered", {
      id: "1-1",
      sentAtMs: 5,
      roomId: "1-7",
      memberKey: "m2",
      nickname: "Kind Owl",
      text: "too late",
      token: "theirToken",
    });
    expect(log()).toBe(before);
  });
});
