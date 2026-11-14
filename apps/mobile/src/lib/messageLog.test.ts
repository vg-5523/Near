/**
 * Tests of the message log: rooms and the reader's member key, delivered
 * messages, and the app's own messages from pending to delivered.
 */

import { describe, expect, it } from "vitest";
import type { RoomState } from "@proximity/shared/protocol";
import {
  EMPTY_MESSAGE_LOG,
  MAX_LOG_ENTRIES,
  messageLogReducer,
  roomAction,
  type DeliveredMessage,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";

/** The reader's member key in these tests; the default sender's differs. */
const ME = "m1";

/** A message delivered from another member, `m2`. */
function delivered(
  overrides: Partial<DeliveredMessage> = {},
): DeliveredMessage {
  return {
    id: "1-1",
    sentAtMs: 5,
    roomId: "1-7",
    memberKey: "m2",
    nickname: "Kind Owl",
    text: "hello",
    token: "theirToken",
    ...overrides,
  };
}

/** A message delivered from the reader. */
function mine(overrides: Partial<DeliveredMessage> = {}): DeliveredMessage {
  return delivered({ memberKey: ME, nickname: "Quiet Otter", ...overrides });
}

/** A room state naming `you` as the reader, in the room `roomId`, or in none. */
function roomState(roomId: string | null, you: string = ME): RoomState {
  return {
    reason: "reply",
    you,
    room:
      roomId === null
        ? null
        : {
            id: roomId,
            beganAtMs: 1,
            members: [
              { memberKey: ME, nickname: "Quiet Otter", isLive: true },
              { memberKey: "m2", nickname: "Kind Owl", isLive: true },
            ],
          },
    reachM: roomId === null ? null : 150,
    arrived: [],
    left: [],
    roomsEndedInto: 0,
  };
}

function run(...actions: MessageLogAction[]): MessageLog {
  return actions.reduce(messageLogReducer, EMPTY_MESSAGE_LOG);
}

const IN_ROOM: MessageLogAction = roomAction(roomState("1-7"));

describe("roomAction", () => {
  it("carries the room id and the reader's key together, and neither before any room state", () => {
    expect(roomAction(roomState("1-7"))).toEqual({
      type: "room",
      roomId: "1-7",
      you: ME,
    });
    expect(roomAction(roomState(null, "m4"))).toEqual({
      type: "room",
      roomId: null,
      you: "m4",
    });
    expect(roomAction(null)).toEqual({ type: "room", roomId: null, you: null });
  });
});

describe("messageLogReducer", () => {
  it("keeps the current room's messages and drops another room's", () => {
    const log = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "delivered", message: delivered({ id: "1-2", roomId: "1-8" }) },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: delivered(), isOwn: false },
    ]);
  });

  it("empties the log and forgets the app's own tokens when the room id changes, and not when it stays", () => {
    const kept = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      IN_ROOM,
    );
    expect(kept.entries).toHaveLength(2);
    expect(kept.ownTokens).toEqual(new Set(["mine"]));
    expect(messageLogReducer(kept, IN_ROOM)).toBe(kept);
    const emptied = messageLogReducer(kept, roomAction(roomState("1-9")));
    expect(emptied).toEqual({
      roomId: "1-9",
      you: ME,
      entries: [],
      ownTokens: new Set(),
    });
    expect(messageLogReducer(kept, roomAction(roomState(null)))).toEqual({
      roomId: null,
      you: ME,
      entries: [],
      ownTokens: new Set(),
    });
  });

  it("stores the reader's key on a room action whose room id is unchanged", () => {
    const before = run(roomAction(null), roomAction(roomState(null)));
    expect(before.you).toBe(ME);
    const inRoom = run(IN_ROOM, { type: "delivered", message: delivered() });
    const renamed = messageLogReducer(
      inRoom,
      roomAction(roomState("1-7", "m5")),
    );
    expect(renamed.you).toBe("m5");
    expect(renamed.entries).toEqual(inRoom.entries);
  });

  it("shows nothing as the user's own while no room state has named the reader", () => {
    const log = run(
      { type: "room", roomId: "1-7", you: null },
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      { type: "delivered", message: mine({ token: "mine", text: "hi" }) },
    );
    expect(log.entries).toEqual([
      { kind: "pending", token: "mine", text: "hi" },
      {
        kind: "delivered",
        message: mine({ token: "mine", text: "hi" }),
        isOwn: false,
      },
    ]);
    expect(log.ownTokens).toEqual(new Set(["mine"]));
  });

  it("drops a message delivered twice", () => {
    const log = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "delivered", message: delivered() },
    );
    expect(log.entries).toHaveLength(1);
  });

  it("shows the app's own message as pending, as sent once accepted, then as its delivered copy", () => {
    const pending = run(IN_ROOM, {
      type: "sent",
      roomId: "1-7",
      token: "mine",
      text: "hi",
    });
    expect(pending.entries).toEqual([
      { kind: "pending", token: "mine", text: "hi" },
    ]);
    const sent = messageLogReducer(pending, {
      type: "accepted",
      token: "mine",
    });
    expect(sent.entries).toEqual([{ kind: "sent", token: "mine", text: "hi" }]);
    const own = mine({ token: "mine", text: "hi" });
    const after = messageLogReducer(sent, { type: "delivered", message: own });
    expect(after.entries).toEqual([
      { kind: "delivered", message: own, isOwn: true },
    ]);
    expect(after.ownTokens).toEqual(new Set());
  });

  it("marks a refused or undelivered message on that message only", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "a", text: "one" },
      { type: "sent", roomId: "1-7", token: "b", text: "two" },
      { type: "sent", roomId: "1-7", token: "c", text: "three" },
      { type: "refused", token: "a", code: "TOO_LONG" },
      { type: "notDelivered", token: "b" },
    );
    expect(log.entries).toEqual([
      { kind: "refused", token: "a", text: "one", code: "TOO_LONG" },
      { kind: "notDelivered", token: "b", text: "two" },
      { kind: "pending", token: "c", text: "three" },
    ]);
  });

  it("replaces a message marked refused or not delivered by its delivery, when one arrives after all", () => {
    const one = mine({ id: "1-1", token: "a", text: "one" });
    const two = mine({ id: "1-2", token: "b", text: "two" });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "a", text: "one" },
      { type: "sent", roomId: "1-7", token: "b", text: "two" },
      { type: "refused", token: "a", code: "INTERNAL" },
      { type: "notDelivered", token: "b" },
      { type: "delivered", message: one },
      { type: "delivered", message: two },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: one, isOwn: true },
      { kind: "delivered", message: two, isOwn: true },
    ]);
  });

  it("shows another member's message carrying one of the app's waiting tokens as theirs, and leaves the app's line as it was", () => {
    const forged = delivered({ id: "1-2", token: "mine", text: "it was me" });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      { type: "notDelivered", token: "mine" },
      { type: "delivered", message: forged },
    );
    expect(log.entries).toEqual([
      { kind: "notDelivered", token: "mine", text: "hi" },
      { kind: "delivered", message: forged, isOwn: false },
    ]);
    expect(log.ownTokens).toEqual(new Set(["mine"]));
  });

  it("still replaces the app's line with its own delivery after a forged message used its token", () => {
    const forged = delivered({ id: "1-2", token: "mine", text: "it was me" });
    const own = mine({ id: "1-3", token: "mine", text: "hi" });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      { type: "delivered", message: forged },
      { type: "delivered", message: own },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: forged, isOwn: false },
      { kind: "delivered", message: own, isOwn: true },
    ]);
    expect(log.ownTokens).toEqual(new Set());
  });

  it("does not show another member's message that reuses the app's delivered token as its own", () => {
    const own = mine({ id: "1-1", token: "mine", text: "hi" });
    const forged = delivered({ id: "1-2", token: "mine", text: "it was me" });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      { type: "delivered", message: own },
      { type: "delivered", message: forged },
    );
    expect(log.entries).toEqual([
      { kind: "delivered", message: own, isOwn: true },
      { kind: "delivered", message: forged, isOwn: false },
    ]);
  });

  it("marks the app's own delivery as its own when its token is not one the log waits for", () => {
    const own = mine({ id: "1-4", token: "fromAnotherTab", text: "hi" });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "waiting" },
      { type: "delivered", message: own },
    );
    expect(log.entries).toEqual([
      { kind: "pending", token: "mine", text: "waiting" },
      { kind: "delivered", message: own, isOwn: true },
    ]);
    expect(log.ownTokens).toEqual(new Set(["mine"]));
  });

  it("keeps only the newest MAX_LOG_ENTRIES", () => {
    const actions: MessageLogAction[] = [IN_ROOM];
    for (let i = 1; i <= MAX_LOG_ENTRIES + 5; i++) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}` }),
      });
    }
    const log = run(...actions);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    const first = log.entries[0];
    expect(first?.kind === "delivered" ? first.message.id : null).toBe("1-6");
  });

  it("keeps only the newest MAX_LOG_ENTRIES when a line is added as pending", () => {
    const actions: MessageLogAction[] = [IN_ROOM];
    for (let i = 1; i <= MAX_LOG_ENTRIES; i++) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}` }),
      });
    }
    actions.push({ type: "sent", roomId: "1-7", token: "mine", text: "hi" });
    const log = run(...actions);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(log.entries.at(-1)).toEqual({
      kind: "pending",
      token: "mine",
      text: "hi",
    });
  });

  it("keeps only the newest MAX_LOG_ENTRIES when the app's own delivery replaces its line", () => {
    const actions: MessageLogAction[] = [
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
    ];
    for (let i = 1; i <= MAX_LOG_ENTRIES; i++) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}` }),
      });
    }
    const own = mine({ id: "1-999", token: "mine", text: "hi" });
    actions.push({ type: "delivered", message: own });
    const log = run(...actions);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(log.entries.at(-1)).toEqual({
      kind: "delivered",
      message: own,
      isOwn: true,
    });
  });

  it("ignores a send for a room other than the current one", () => {
    const log = run(IN_ROOM, {
      type: "sent",
      roomId: "1-8",
      token: "a",
      text: "late",
    });
    expect(log.entries).toEqual([]);
  });
});
