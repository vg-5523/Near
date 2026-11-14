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
      { type: "accepted", token: "mine" },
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
      carriedTokens: new Set(),
    });
    expect(messageLogReducer(kept, roomAction(roomState(null)))).toEqual({
      roomId: null,
      you: ME,
      entries: [],
      ownTokens: new Set(),
      carriedTokens: new Set(),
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

  it("adds a send for a room other than the current one as a carried line, marked by its refusal, removed by its acceptance, and gone at the next change of room", () => {
    const late: MessageLogAction = {
      type: "sent",
      roomId: "1-8",
      token: "a",
      text: "late",
    };
    const log = run(IN_ROOM, late);
    expect(log.entries).toEqual([
      { kind: "pending", token: "a", text: "late" },
    ]);
    expect(log.ownTokens).toEqual(new Set());
    expect(log.carriedTokens).toEqual(new Set(["a"]));
    expect(
      messageLogReducer(log, {
        type: "refused",
        token: "a",
        code: "WRONG_ROOM",
      }).entries,
    ).toEqual([
      { kind: "refused", token: "a", text: "late", code: "WRONG_ROOM" },
    ]);
    expect(
      messageLogReducer(log, { type: "accepted", token: "a" }).entries,
    ).toEqual([]);
    expect(
      run(IN_ROOM, late, {
        type: "delivered",
        message: mine({ roomId: "1-8", token: "a", text: "late" }),
      }).entries,
    ).toEqual([{ kind: "pending", token: "a", text: "late" }]);
    expect(run(IN_ROOM, late, roomAction(roomState("1-9"))).entries).toEqual(
      [],
    );
  });
});

describe("a change of room while the app's own line waits for its answer or was refused because the room changed", () => {
  it.each([
    ["another room", "1-9", "WRONG_ROOM"],
    ["no room", null, "NO_ROOM"],
  ] as const)(
    "keeps the line through a change to %s and marks it with its refusal",
    (_, roomId, code) => {
      const log = run(
        IN_ROOM,
        { type: "delivered", message: delivered() },
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        roomAction(roomState(roomId)),
        { type: "refused", token: "mine", code },
      );
      expect(log.roomId).toBe(roomId);
      expect(log.entries).toEqual([
        { kind: "refused", token: "mine", text: "hi", code },
      ]);
    },
  );

  it("shows the carried line first and still sending, before the new room's messages, and marks it not delivered when no answer comes", () => {
    const moved = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      roomAction(roomState("1-9")),
    );
    expect(moved.entries).toEqual([
      { kind: "pending", token: "mine", text: "hi" },
    ]);
    expect(moved.ownTokens).toEqual(new Set());
    const fresh = delivered({ roomId: "1-9" });
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      roomAction(roomState("1-9")),
      { type: "delivered", message: fresh },
      { type: "notDelivered", token: "mine" },
    );
    expect(log.entries).toEqual([
      { kind: "notDelivered", token: "mine", text: "hi" },
      { kind: "delivered", message: fresh, isOwn: false },
    ]);
  });

  it("carries only the lines still waiting, and lets every other line that had its answer go", () => {
    const log = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "sent", roomId: "1-7", token: "a", text: "one" },
      { type: "sent", roomId: "1-7", token: "b", text: "two" },
      { type: "sent", roomId: "1-7", token: "c", text: "three" },
      { type: "sent", roomId: "1-7", token: "d", text: "four" },
      { type: "sent", roomId: "1-7", token: "e", text: "five" },
      { type: "sent", roomId: "1-7", token: "f", text: "six" },
      { type: "accepted", token: "a" },
      { type: "refused", token: "b", code: "TOO_LONG" },
      { type: "notDelivered", token: "c" },
      {
        type: "delivered",
        message: mine({ id: "1-2", token: "d", text: "four" }),
      },
      roomAction(roomState("1-9")),
    );
    expect(log.entries).toEqual([
      { kind: "pending", token: "e", text: "five" },
      { kind: "pending", token: "f", text: "six" },
    ]);
    expect(log.carriedTokens).toEqual(new Set(["e", "f"]));
  });

  it.each(["accepted first", "delivered first"] as const)(
    "removes a carried line its acceptance answers, and drops its delivered copy for the room left (%s)",
    (order) => {
      const copy = mine({ token: "mine", text: "hi" });
      const answers: MessageLogAction[] = [
        { type: "accepted", token: "mine" },
        { type: "delivered", message: copy },
      ];
      const log = run(
        IN_ROOM,
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        roomAction(roomState("1-9")),
        ...(order === "accepted first" ? answers : answers.reverse()),
      );
      expect(log.entries).toEqual([]);
    },
  );

  it("removes only the carried line, not a line of the new room, on acceptance", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "old", text: "hi" },
      roomAction(roomState("1-9")),
      { type: "sent", roomId: "1-9", token: "new", text: "again" },
      { type: "accepted", token: "old" },
      { type: "accepted", token: "new" },
    );
    expect(log.entries).toEqual([
      { kind: "sent", token: "new", text: "again" },
    ]);
  });

  it("keeps the first answer of a carried line when a second comes", () => {
    const refusedFirst = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      roomAction(roomState("1-9")),
      { type: "refused", token: "mine", code: "WRONG_ROOM" },
      { type: "accepted", token: "mine" },
      { type: "notDelivered", token: "mine" },
    );
    expect(refusedFirst.entries).toEqual([
      { kind: "refused", token: "mine", text: "hi", code: "WRONG_ROOM" },
    ]);
    const acceptedFirst = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      roomAction(roomState("1-9")),
      { type: "accepted", token: "mine" },
      { type: "refused", token: "mine", code: "WRONG_ROOM" },
    );
    expect(acceptedFirst.entries).toEqual([]);
  });

  it.each([
    ["still sending", []],
    ["refused", [{ type: "refused", token: "mine", code: "WRONG_ROOM" }]],
  ] as const)(
    "lets a carried line go when the room it was carried into is left, when it is %s, and carries that room's waiting line instead",
    (_, answers) => {
      const log = run(
        IN_ROOM,
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        roomAction(roomState("1-9")),
        ...answers,
        { type: "sent", roomId: "1-9", token: "new", text: "again" },
        roomAction(roomState("1-7")),
      );
      expect(log.entries).toEqual([
        { kind: "pending", token: "new", text: "again" },
      ]);
      expect(log.carriedTokens).toEqual(new Set(["new"]));
      const throughNoRoom = run(
        IN_ROOM,
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        roomAction(roomState(null)),
        ...answers,
        roomAction(roomState("1-9")),
        roomAction(roomState("1-5")),
      );
      expect(throughNoRoom.entries).toEqual([]);
    },
  );

  it.each([
    ["another room", "1-9", "WRONG_ROOM"],
    ["no room", null, "NO_ROOM"],
  ] as const)(
    "carries a line refused because the room changed when the refusal arrives before the change to %s, as after a reconnection",
    (_, roomId, code) => {
      const log = run(
        IN_ROOM,
        { type: "delivered", message: delivered() },
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        { type: "refused", token: "mine", code },
        roomAction(roomState(roomId)),
      );
      expect(log.entries).toEqual([
        { kind: "refused", token: "mine", text: "hi", code },
      ]);
      expect(log.carriedTokens).toEqual(new Set(["mine"]));
      // Leaving a room drops a carried line; leaving no room keeps it for the next room.
      const next = messageLogReducer(log, roomAction(roomState("1-5")));
      expect(next.entries).toEqual(roomId === null ? log.entries : []);
      expect(
        messageLogReducer(next, roomAction(roomState("1-3"))).entries,
      ).toEqual([]);
    },
  );

  it("lets a line refused for another reason go at the change of room", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "a", text: "one" },
      { type: "sent", roomId: "1-7", token: "b", text: "two" },
      { type: "sent", roomId: "1-7", token: "c", text: "three" },
      { type: "refused", token: "a", code: "TOO_LONG" },
      { type: "refused", token: "b", code: "EMPTY" },
      { type: "refused", token: "c", code: "INTERNAL" },
      roomAction(roomState("1-9")),
    );
    expect(log.entries).toEqual([]);
  });

  it("keeps only the newest MAX_LOG_ENTRIES with a carried line at the head", () => {
    const actions: MessageLogAction[] = [
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      roomAction(roomState("1-9")),
    ];
    for (let i = 1; i <= MAX_LOG_ENTRIES; i++) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}`, roomId: "1-9" }),
      });
    }
    const full = run(...actions.slice(0, -1));
    expect(full.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(full.entries[0]).toEqual({
      kind: "pending",
      token: "mine",
      text: "hi",
    });
    const log = run(...actions);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(log.entries[0]?.kind).toBe("delivered");
  });
});

describe("the page with no room, between two rooms", () => {
  it.each([
    ["still sending", []],
    ["refused", [{ type: "refused", token: "mine", code: "NO_ROOM" }]],
    ["not delivered", [{ type: "notDelivered", token: "mine" }]],
  ] as const)(
    "keeps a carried line %s from the room it was sent in, through no room, into the next room, and drops it when that room is left",
    (_, answers) => {
      const line = run(
        IN_ROOM,
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        roomAction(roomState(null)),
        ...answers,
      ).entries;
      const inB = run(
        IN_ROOM,
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        roomAction(roomState(null)),
        ...answers,
        roomAction(roomState("1-9")),
      );
      expect(inB.roomId).toBe("1-9");
      expect(inB.entries).toEqual(line);
      expect(inB.entries).toHaveLength(1);
      expect(
        messageLogReducer(inB, roomAction(roomState("1-5"))).entries,
      ).toEqual([]);
    },
  );

  it("carries into the next room a line sent for the room just left and refused NO_ROOM on the page with no room", () => {
    const log = run(
      IN_ROOM,
      roomAction(roomState(null)),
      { type: "sent", roomId: "1-7", token: "late", text: "hi" },
      { type: "refused", token: "late", code: "NO_ROOM" },
      roomAction(roomState("1-9")),
    );
    expect(log.entries).toEqual([
      { kind: "refused", token: "late", text: "hi", code: "NO_ROOM" },
    ]);
    expect(
      messageLogReducer(log, roomAction(roomState("1-5"))).entries,
    ).toEqual([]);
  });

  it("drops a line carried from one room to another at the next change, as before", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      roomAction(roomState("1-9")),
      roomAction(roomState("1-5")),
    );
    expect(log.entries).toEqual([]);
    const toNoRoom = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      roomAction(roomState("1-9")),
      roomAction(roomState(null)),
    );
    expect(toNoRoom.entries).toEqual([]);
  });
});

describe("a refusal whose change of room never came", () => {
  it.each(["WRONG_ROOM", "NO_ROOM"] as const)(
    "marks a line refused %s as carried at a room action that keeps the room, so it goes at the next change",
    (code) => {
      const refused = run(
        IN_ROOM,
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        { type: "refused", token: "mine", code },
      );
      const marked = messageLogReducer(refused, IN_ROOM);
      expect(marked.entries).toEqual(refused.entries);
      expect(marked.carriedTokens).toEqual(new Set(["mine"]));
      expect(
        messageLogReducer(marked, roomAction(roomState("1-9"))).entries,
      ).toEqual([]);
      expect(
        messageLogReducer(marked, roomAction(roomState(null))).entries,
      ).toEqual([]);
    },
  );

  it("still carries a refused line whose change of room comes next, as after a reconnection", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      { type: "refused", token: "mine", code: "NO_ROOM" },
      roomAction(roomState(null)),
    );
    expect(log.entries).toEqual([
      { kind: "refused", token: "mine", text: "hi", code: "NO_ROOM" },
    ]);
  });

  it("leaves other lines and the log itself alone at a room action that keeps the room", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "a", text: "one" },
      { type: "sent", roomId: "1-7", token: "b", text: "two" },
      { type: "refused", token: "b", code: "TOO_LONG" },
    );
    expect(messageLogReducer(log, IN_ROOM)).toBe(log);
  });
});
