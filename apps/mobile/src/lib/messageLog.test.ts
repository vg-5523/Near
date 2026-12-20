/**
 * Tests of the message log: rooms and the reader's member key, delivered
 * messages, the app's own messages from pending to delivered, and a failed
 * one sent again.
 */

import { describe, expect, expectTypeOf, it } from "vitest";
import {
  type HeardShout,
  type LightState,
  roomStateOf,
  type PollsState,
  type RoomState,
} from "@proximity/shared/protocol";
import {
  EMPTY_MESSAGE_LOG,
  MAX_LOG_ENTRIES,
  mayTryAgain,
  messageLogReducer,
  roomAction,
  screenRoomAction,
  type DeliveredMessage,
  type LogEntry,
  type MessageLog,
  type MessageLogAction,
  type SendRefusalCode,
  isCountedMessage,
} from "./messageLog";
import { VOICE_ROOM, voiceMemo } from "./voice.testing";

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
  return roomStateOf({
    reason: "reply",
    you,
    room:
      roomId === null
        ? null
        : {
            id: roomId,
            callSign: "Kilo 7",
            beganAtMs: 1,
            members: [
              { memberKey: ME, nickname: "Quiet Otter", isLive: true },
              { memberKey: "m2", nickname: "Kind Owl", isLive: true },
            ],
          },
    reachM: roomId === null ? null : 150,
  });
}

function run(...actions: MessageLogAction[]): MessageLog {
  return actions.reduce(messageLogReducer, EMPTY_MESSAGE_LOG);
}

const IN_ROOM: MessageLogAction = roomAction(roomState("1-7"));

/** A room state of the room `roomId`, which the reader was merged into out of `mergedFrom`, with the reader named `nickname` and `joined` as given. */
function mergedState(
  roomId: string,
  mergedFrom: readonly string[],
  options: {
    readonly nickname?: string;
    readonly joined?: RoomState["joined"];
    readonly reason?: RoomState["reason"];
  } = {},
): RoomState {
  const base = roomState(roomId);
  return {
    ...base,
    reason: options.reason ?? "merged",
    room:
      base.room === null
        ? null
        : {
            ...base.room,
            members: base.room.members.map((member) =>
              member.memberKey === ME && options.nickname !== undefined
                ? { ...member, nickname: options.nickname }
                : member,
            ),
          },
    mergedFrom,
    joined: options.joined ?? [],
  };
}

/** The merge out of 1-7 into the older 1-3, as a room action. */
const MERGED: MessageLogAction = roomAction(mergedState("1-3", ["1-7"]));

/** The marker a merge adds, the reader's nickname kept or not. */
function joinedOlder(roomId: string, isRenamed = false) {
  return {
    kind: "marker",
    key: `merged:${roomId}`,
    marker: { code: "joinedOlder", isRenamed },
  };
}

describe("a merge", () => {
  it("keeps every line, and adds one marker last", () => {
    const before = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      {
        type: "delivered",
        message: mine({ id: "1-2", token: "mine", text: "hi" }),
      },
    );
    const log = messageLogReducer(before, MERGED);
    expect(log.roomId).toBe("1-3");
    expect(log.entries, "a conversation is not emptied by a merge").toEqual([
      ...before.entries,
      joinedOlder("1-3"),
    ]);
    expect(log.mergedFrom).toEqual(["1-7"]);
  });

  it("empties the log, markers included, at a change of room whose mergedFrom lacks the log's room", () => {
    const merged = run(
      IN_ROOM,
      { type: "delivered", message: delivered() },
      MERGED,
    );
    expect(merged.entries).toHaveLength(2);
    const moved = messageLogReducer(
      merged,
      roomAction(mergedState("1-9", ["1-5"], { reason: "entered" })),
    );
    expect(moved.entries, "a walker keeps no old conversation").toEqual([]);
    expect(
      messageLogReducer(merged, roomAction(roomState("1-9"))).entries,
    ).toEqual([]);
  });

  it("adds one marker for a merge told by a push and then by the screen's effect", () => {
    const pushed = run(IN_ROOM, MERGED);
    const effect: MessageLogAction = { ...MERGED, joined: [] };
    const log = messageLogReducer(pushed, effect);
    expect(log.entries).toEqual([joinedOlder("1-3")]);
  });

  it("gives the screen's action no joined rooms, whatever the state it holds carried", () => {
    const state = mergedState("1-3", ["1-7"], {
      reason: "members",
      joined: [{ fromRoomId: "1-8", count: 3 }],
    });
    expect(screenRoomAction(state)).toEqual({
      ...roomAction(state),
      joined: [],
    });
    // The push told the joined room once; the screen's action for that state adds nothing.
    const pushed = run(IN_ROOM, roomAction(state));
    expect(messageLogReducer(pushed, screenRoomAction(state)).entries).toEqual(
      pushed.entries,
    );
  });

  it("says the reader has a new nickname exactly when the stored one and the new one differ, by a push and by the screen's action for a reply", () => {
    for (const [reason, by] of [
      ["merged", roomAction],
      ["reply", screenRoomAction],
    ] as const) {
      const same = run(IN_ROOM, by(mergedState("1-3", ["1-7"], { reason })));
      expect(same.entries).toEqual([joinedOlder("1-3")]);
      const renamed = run(
        IN_ROOM,
        by(mergedState("1-3", ["1-7"], { reason, nickname: "Bold Lynx" })),
      );
      expect(renamed.entries).toEqual([joinedOlder("1-3", true)]);
      expect(renamed.nickname).toBe("Bold Lynx");
    }
    // Nothing stored before: nothing to say about a change.
    const unknown = run(
      { ...roomAction(null), roomId: "1-7", you: ME },
      roomAction(mergedState("1-3", ["1-7"], { nickname: "Bold Lynx" })),
    );
    expect(unknown.entries).toEqual([joinedOlder("1-3")]);
  });

  it("keeps a line refused WRONG_ROOM before or after the merge, and lets it go at the next real change", () => {
    const sentThenMerged = (refuseFirst: boolean) =>
      run(
        IN_ROOM,
        { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
        ...(refuseFirst
          ? [
              { type: "refused", token: "mine", code: "WRONG_ROOM" } as const,
              MERGED,
            ]
          : [
              MERGED,
              { type: "refused", token: "mine", code: "WRONG_ROOM" } as const,
            ]),
      );
    for (const refuseFirst of [true, false]) {
      const log = sentThenMerged(refuseFirst);
      expect(log.entries).toContainEqual({
        kind: "refused",
        token: "mine",
        text: "hi",
        code: "WRONG_ROOM",
        roomId: "1-7",
      });
      // Marked at the merge when the refusal came first, else at the next state for the merged room.
      expect(log.carriedTokens.has("mine")).toBe(refuseFirst);
      const marked = messageLogReducer(log, { ...MERGED, joined: [] });
      expect(marked.carriedTokens).toEqual(new Set(["mine"]));
      expect(
        messageLogReducer(marked, roomAction(roomState("1-9"))).entries,
      ).toEqual([]);
    }
  });

  it("shows a waiting line accepted after the merge as sent", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      MERGED,
      { type: "accepted", token: "mine" },
    );
    expect(log.entries).toEqual([
      { kind: "sent", token: "mine", text: "hi", roomId: "1-7" },
      joinedOlder("1-3"),
    ]);
  });

  it("keeps a line carried from an earlier room through the merge, and lets it go at the next change", () => {
    const carried = run(
      roomAction(roomState("1-5")),
      { type: "sent", roomId: "1-5", token: "mine", text: "hi" },
      IN_ROOM,
      { type: "refused", token: "mine", code: "WRONG_ROOM" },
    );
    const merged = messageLogReducer(carried, MERGED);
    expect(merged.entries[0]).toEqual({
      kind: "refused",
      token: "mine",
      text: "hi",
      code: "WRONG_ROOM",
      roomId: "1-5",
    });
    expect(
      messageLogReducer(merged, roomAction(roomState("1-9"))).entries,
    ).toEqual([]);
  });

  it("keeps a message for the merged room right behind the push", () => {
    const fresh = delivered({ id: "1-9", roomId: "1-3" });
    const log = run(IN_ROOM, MERGED, { type: "delivered", message: fresh });
    expect(log.entries).toEqual([
      joinedOlder("1-3"),
      { kind: "delivered", message: fresh, isOwn: false },
    ]);
    // Shown once, though delivered twice.
    expect(
      messageLogReducer(log, { type: "delivered", message: fresh }).entries,
    ).toHaveLength(2);
  });

  it("keeps MAX_LOG_ENTRIES lines at the cap, the marker among them", () => {
    const actions: MessageLogAction[] = [IN_ROOM];
    for (let i = 0; i < MAX_LOG_ENTRIES; i += 1) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i + 10)}` }),
      });
    }
    const log = run(...actions, MERGED);
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(log.entries.at(-1)).toEqual(joinedOlder("1-3"));
  });

  it("adds one line per room that joined, none for the reader's own old room, none for under two", () => {
    const told = (joined: RoomState["joined"]) =>
      roomAction({ ...roomState("1-7"), reason: "members", joined });
    const log = run(
      IN_ROOM,
      told([
        { fromRoomId: "1-8", count: 3 },
        { fromRoomId: "1-9", count: 1 },
      ]),
      // A later crosser of the same room says nothing more.
      told([{ fromRoomId: "1-8", count: 2 }]),
    );
    expect(log.entries).toEqual([
      {
        kind: "marker",
        key: "joined:1-8",
        marker: { code: "roomJoined", count: 3 },
      },
    ]);
    // The stragglers of the reader's own old room say nothing.
    const own = run(
      IN_ROOM,
      MERGED,
      roomAction({
        ...mergedState("1-3", ["1-7"], { reason: "members" }),
        joined: [{ fromRoomId: "1-7", count: 2 }],
      }),
    );
    expect(own.entries).toEqual([joinedOlder("1-3")]);
  });

  it("adds both lines, the merge's first, for a merge that also tells of a room that joined", () => {
    const log = run(
      IN_ROOM,
      roomAction(
        mergedState("1-3", ["1-7"], {
          joined: [{ fromRoomId: "1-8", count: 4 }],
        }),
      ),
    );
    expect(log.entries).toEqual([
      joinedOlder("1-3"),
      {
        kind: "marker",
        key: "joined:1-8",
        marker: { code: "roomJoined", count: 4 },
      },
    ]);
  });

  it("treats a state with no room as leaving, whatever its mergedFrom says", () => {
    const before = run(IN_ROOM, { type: "delivered", message: delivered() });
    const log = messageLogReducer(before, {
      ...roomAction(roomState(null)),
      mergedFrom: ["1-7"],
    });
    expect(log.roomId).toBeNull();
    expect(log.entries).toEqual([]);
  });

  it("keeps the conversation when the held room is the first of two merged out of while away", () => {
    const before = run(IN_ROOM, { type: "delivered", message: delivered() });
    const log = messageLogReducer(
      before,
      roomAction(mergedState("1-2", ["1-7", "1-3"], { reason: "reply" })),
    );
    expect(log.entries).toEqual([...before.entries, joinedOlder("1-2")]);
  });

  it("keeps the conversation through two merges in turn, the held room the last of two", () => {
    const before = run(IN_ROOM, { type: "delivered", message: delivered() });
    const once = messageLogReducer(before, MERGED);
    const twice = messageLogReducer(
      once,
      roomAction(mergedState("1-2", ["1-7", "1-3"])),
    );
    expect(twice.entries).toEqual([
      ...before.entries,
      joinedOlder("1-3"),
      joinedOlder("1-2"),
    ]);
  });

  it("stores the reader's nickname on an action for the same room, so a later merge compares with the newest", () => {
    // The reader asked for another nickname in 1-7, then the room merged with it kept.
    const log = run(
      IN_ROOM,
      roomAction({
        ...mergedState("1-7", [], { reason: "members", nickname: "Bold Lynx" }),
      }),
      roomAction(mergedState("1-3", ["1-7"], { nickname: "Bold Lynx" })),
    );
    expect(log.entries).toEqual([joinedOlder("1-3", false)]);
  });

  it("shows a room that joined with exactly two", () => {
    const log = run(
      IN_ROOM,
      roomAction({
        ...roomState("1-7"),
        reason: "members",
        joined: [{ fromRoomId: "1-8", count: 2 }],
      }),
    );
    expect(log.entries).toEqual([
      {
        kind: "marker",
        key: "joined:1-8",
        marker: { code: "roomJoined", count: 2 },
      },
    ]);
  });

  it("stores the mergedFrom of a members action", () => {
    const log = run(
      IN_ROOM,
      roomAction(mergedState("1-7", ["1-2"], { reason: "members" })),
    );
    expect(log.mergedFrom).toEqual(["1-2"]);
    expect(log.entries).toEqual([]);
  });
});

describe("roomAction", () => {
  it("carries the room id and the reader's key together, and neither before any room state", () => {
    expect(roomAction(roomState("1-7"))).toEqual({
      type: "room",
      roomId: "1-7",
      you: ME,
      nickname: "Quiet Otter",
      mergedFrom: [],
      joined: [],
    });
    expect(roomAction(roomState(null, "m4"))).toEqual({
      type: "room",
      roomId: null,
      you: "m4",
      nickname: null,
      mergedFrom: [],
      joined: [],
    });
    expect(roomAction(null)).toEqual({
      type: "room",
      roomId: null,
      you: null,
      nickname: null,
      mergedFrom: [],
      joined: [],
    });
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
      droppedBefore: 0,
      ownTokens: new Set(),
      carriedTokens: new Set(),
      mergedFrom: [],
      nickname: "Quiet Otter",
      toldPolls: new Set(),
    });
    expect(messageLogReducer(kept, roomAction(roomState(null)))).toEqual({
      roomId: null,
      you: ME,
      entries: [],
      droppedBefore: 0,
      ownTokens: new Set(),
      carriedTokens: new Set(),
      mergedFrom: [],
      nickname: null,
      toldPolls: new Set(),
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
      { ...roomAction(null), roomId: "1-7" },
      { type: "sent", roomId: "1-7", token: "mine", text: "hi" },
      { type: "delivered", message: mine({ token: "mine", text: "hi" }) },
    );
    expect(log.entries).toEqual([
      { kind: "pending", token: "mine", text: "hi", roomId: "1-7" },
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
      { kind: "pending", token: "mine", text: "hi", roomId: "1-7" },
    ]);
    const sent = messageLogReducer(pending, {
      type: "accepted",
      token: "mine",
    });
    expect(sent.entries).toEqual([
      { kind: "sent", token: "mine", text: "hi", roomId: "1-7" },
    ]);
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
      {
        kind: "refused",
        token: "a",
        text: "one",
        code: "TOO_LONG",
        roomId: "1-7",
      },
      { kind: "notDelivered", token: "b", text: "two", roomId: "1-7" },
      { kind: "pending", token: "c", text: "three", roomId: "1-7" },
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
      { kind: "notDelivered", token: "mine", text: "hi", roomId: "1-7" },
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
      { kind: "pending", token: "mine", text: "waiting", roomId: "1-7" },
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
      roomId: "1-7",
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
      { kind: "pending", token: "a", text: "late", roomId: "1-8" },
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
      {
        kind: "refused",
        token: "a",
        text: "late",
        code: "WRONG_ROOM",
        roomId: "1-8",
      },
    ]);
    expect(
      messageLogReducer(log, { type: "accepted", token: "a" }).entries,
    ).toEqual([]);
    expect(
      run(IN_ROOM, late, {
        type: "delivered",
        message: mine({ roomId: "1-8", token: "a", text: "late" }),
      }).entries,
    ).toEqual([{ kind: "pending", token: "a", text: "late", roomId: "1-8" }]);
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
        { kind: "refused", token: "mine", text: "hi", code, roomId: "1-7" },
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
      { kind: "pending", token: "mine", text: "hi", roomId: "1-7" },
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
      { kind: "notDelivered", token: "mine", text: "hi", roomId: "1-7" },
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
      { kind: "pending", token: "e", text: "five", roomId: "1-7" },
      { kind: "pending", token: "f", text: "six", roomId: "1-7" },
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
      { kind: "sent", token: "new", text: "again", roomId: "1-9" },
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
      {
        kind: "refused",
        token: "mine",
        text: "hi",
        code: "WRONG_ROOM",
        roomId: "1-7",
      },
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
        { kind: "pending", token: "new", text: "again", roomId: "1-9" },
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
        { kind: "refused", token: "mine", text: "hi", code, roomId: "1-7" },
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
      roomId: "1-7",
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
      {
        kind: "refused",
        token: "late",
        text: "hi",
        code: "NO_ROOM",
        roomId: "1-7",
      },
    ]);
    expect(
      messageLogReducer(log, roomAction(roomState("1-5"))).entries,
    ).toEqual([]);
  });

  it("drops a line carried from one room to another when that room is left, to a room or to none", () => {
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

describe("the count of messages dropped from the front of the conversation", () => {
  /** `count` messages delivered from another member to the room `roomId`, with ids from `first` up. */
  function many(count: number, roomId = "1-7", first = 10): MessageLogAction[] {
    return Array.from({ length: count }, (_, i) => ({
      type: "delivered",
      message: delivered({ id: `1-${String(first + i)}`, roomId }),
    }));
  }

  it("is a number every log holds", () => {
    expectTypeOf<MessageLog["droppedBefore"]>().toEqualTypeOf<number>();
    expect(EMPTY_MESSAGE_LOG.droppedBefore).toBe(0);
  });

  it("is 0 while nothing has been dropped", () => {
    expect(run(IN_ROOM, ...many(MAX_LOG_ENTRIES)).droppedBefore).toBe(0);
  });

  it("rises by the messages each cut removes", () => {
    expect(run(IN_ROOM, ...many(MAX_LOG_ENTRIES + 5)).droppedBefore).toBe(5);
  });

  it("rises by the message a pending line pushes out, and not when the app's own delivery replaces that line", () => {
    const full = run(IN_ROOM, ...many(MAX_LOG_ENTRIES));
    const sent = messageLogReducer(full, {
      type: "sent",
      roomId: "1-7",
      token: "t",
      text: "mine",
    });
    expect(sent.droppedBefore).toBe(1);
    const own = messageLogReducer(sent, {
      type: "delivered",
      message: mine({ id: "1-999", token: "t", text: "mine" }),
    });
    expect(own.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(own.droppedBefore).toBe(1);
    const next = messageLogReducer(own, {
      type: "delivered",
      message: delivered({ id: "1-1000" }),
    });
    expect(next.droppedBefore).toBe(2);
  });

  it("counts a pending line a cut removes", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "t", text: "mine" },
      ...many(MAX_LOG_ENTRIES),
    );
    expect(log.entries.some((entry) => entry.kind === "pending")).toBe(false);
    expect(log.droppedBefore).toBe(1);
  });

  it("counts a sent line a cut removes", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "t", text: "mine" },
      { type: "accepted", token: "t" },
      ...many(MAX_LOG_ENTRIES),
    );
    expect(log.entries.some((entry) => entry.kind === "sent")).toBe(false);
    expect(log.droppedBefore).toBe(1);
  });

  it("counts a refused line a cut removes", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "t", text: "mine" },
      { type: "refused", token: "t", code: "TOO_LONG" },
      ...many(MAX_LOG_ENTRIES),
    );
    expect(log.entries.some((entry) => entry.kind === "refused")).toBe(false);
    expect(log.droppedBefore).toBe(1);
  });

  it("counts a line not delivered that a cut removes", () => {
    const log = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "t", text: "mine" },
      { type: "notDelivered", token: "t" },
      ...many(MAX_LOG_ENTRIES),
    );
    expect(log.entries.some((entry) => entry.kind === "notDelivered")).toBe(
      false,
    );
    expect(log.droppedBefore).toBe(1);
  });

  it("counts a line carried from the room left that a cut removes", () => {
    const moved = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "t", text: "mine" },
      roomAction(roomState("1-8")),
    );
    expect(moved.carriedTokens.has("t")).toBe(true);
    expect(moved.entries).toHaveLength(1);
    const log = many(MAX_LOG_ENTRIES, "1-8").reduce(messageLogReducer, moved);
    expect(log.entries.some((entry) => entry.kind === "pending")).toBe(false);
    expect(log.droppedBefore).toBe(1);
  });

  it("counts twice a pending line that is cut and whose copy is delivered later: 301 messages read as 302", () => {
    const waiting = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "t", text: "mine" },
      ...many(MAX_LOG_ENTRIES),
    );
    expect(waiting.ownTokens.has("t")).toBe(true);
    expect(waiting.droppedBefore).toBe(1);
    const own = messageLogReducer(waiting, {
      type: "delivered",
      message: mine({ id: "1-999", token: "t", text: "mine" }),
    });
    expect(own.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(own.droppedBefore).toBe(2);
    expect(own.droppedBefore + own.entries.length).toBe(MAX_LOG_ENTRIES + 2);
  });

  it("rises by the message a send for another room pushes out", () => {
    const full = run(IN_ROOM, ...many(MAX_LOG_ENTRIES));
    const carried = messageLogReducer(full, {
      type: "sent",
      roomId: "1-8",
      token: "t",
      text: "mine",
    });
    expect(carried.carriedTokens.has("t")).toBe(true);
    expect(carried.droppedBefore).toBe(1);
  });

  it("does not rise by a marker line a cut removes", () => {
    // The merge leaves the marker as the log's first line.
    const log = run(roomAction(roomState("1-7")), MERGED);
    expect(log.entries).toEqual([joinedOlder("1-3")]);
    const markerCut = many(MAX_LOG_ENTRIES, "1-3").reduce(
      messageLogReducer,
      log,
    );
    expect(markerCut.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(markerCut.entries.some((entry) => entry.kind === "marker")).toBe(
      false,
    );
    expect(markerCut.droppedBefore).toBe(0);
    const messageCut = many(1, "1-3", 900).reduce(messageLogReducer, markerCut);
    expect(messageCut.droppedBefore).toBe(1);
  });

  it("rises by the message a merge's marker pushes out, and keeps what it held", () => {
    const log = run(IN_ROOM, ...many(MAX_LOG_ENTRIES + 5), MERGED);
    expect(log.roomId).toBe("1-3");
    expect(log.droppedBefore).toBe(6);
  });

  it("rises by the message a room that joined pushes out", () => {
    const log = run(
      IN_ROOM,
      ...many(MAX_LOG_ENTRIES + 2),
      roomAction({
        ...roomState("1-7"),
        reason: "members",
        joined: [{ fromRoomId: "1-8", count: 3 }],
      }),
    );
    expect(log.droppedBefore).toBe(3);
  });

  it("is kept through a room action that keeps the room", () => {
    const log = run(IN_ROOM, ...many(MAX_LOG_ENTRIES + 5), IN_ROOM);
    expect(log.droppedBefore).toBe(5);
  });

  it("is 0 after a change of room, to another room or to none", () => {
    const full = run(IN_ROOM, ...many(MAX_LOG_ENTRIES + 5));
    expect(
      messageLogReducer(full, roomAction(roomState("1-8"))).droppedBefore,
    ).toBe(0);
    expect(
      messageLogReducer(full, roomAction(roomState(null))).droppedBefore,
    ).toBe(0);
  });
});

/** The polls state of the room `roomId` with one open poll per id of `pollIds`, each asked by `m2`. */
function pollsState(roomId: string, pollIds: readonly string[]): PollsState {
  return {
    roomId,
    polls: pollIds.map((pollId) => ({
      pollId,
      question: `question of ${pollId}`,
      answers: [
        { text: "yes", count: 0 },
        { text: "no", count: 0 },
      ],
      creator: "m2",
      closesAtMs: 100,
      yourAnswer: null,
    })),
    limits: {
      maxOptions: 4,
      maxOpenPolls: 3,
      questionMax: 140,
      answerMax: 60,
      pollLengthMs: 600_000,
    },
  };
}

/** The keys of the poll marker lines of `log`. */
function pollKeys(log: MessageLog): readonly string[] {
  return log.entries.flatMap((entry) =>
    entry.kind === "marker" && entry.marker.code === "pollOpened"
      ? [entry.key]
      : [],
  );
}

describe("messageLogReducer, poll lines", () => {
  it("adds one line per poll of the room, the polls already open when the reader comes in included", () => {
    const log = run(IN_ROOM, {
      type: "polls",
      state: pollsState("1-7", ["1-7.1", "1-7.2"]),
    });
    expect(pollKeys(log)).toEqual(["poll:1-7.1", "poll:1-7.2"]);
    expect(log.entries[0]).toEqual({
      kind: "marker",
      key: "poll:1-7.1",
      marker: {
        code: "pollOpened",
        pollId: "1-7.1",
        question: "question of 1-7.1",
        creator: "m2",
      },
    });
  });

  it("adds a poll's line once, whatever later polls states say", () => {
    const log = run(
      IN_ROOM,
      { type: "polls", state: pollsState("1-7", ["1-7.1"]) },
      { type: "delivered", message: delivered() },
      { type: "polls", state: pollsState("1-7", ["1-7.1"]) },
      { type: "polls", state: pollsState("1-7", ["1-7.1", "1-7.2"]) },
      { type: "polls", state: pollsState("1-7", ["1-7.2"]) },
      { type: "polls", state: pollsState("1-7", []) },
    );
    expect(log.entries.map((entry) => entry.kind)).toEqual([
      "marker",
      "delivered",
      "marker",
    ]);
    expect(pollKeys(log)).toEqual(["poll:1-7.1", "poll:1-7.2"]);
  });

  it("keeps a poll's line when the poll closes", () => {
    const log = run(
      IN_ROOM,
      { type: "polls", state: pollsState("1-7", ["1-7.1"]) },
      { type: "polls", state: pollsState("1-7", []) },
    );
    expect(pollKeys(log)).toEqual(["poll:1-7.1"]);
  });

  it("returns the same log when no poll is new", () => {
    const told = run(IN_ROOM, {
      type: "polls",
      state: pollsState("1-7", ["1-7.1"]),
    });
    expect(
      messageLogReducer(told, {
        type: "polls",
        state: pollsState("1-7", ["1-7.1"]),
      }),
    ).toBe(told);
  });

  it("adds no line for the polls of a room other than the log's, nor with no room", () => {
    expect(
      run(IN_ROOM, { type: "polls", state: pollsState("1-8", ["1-8.1"]) })
        .entries,
    ).toEqual([]);
    expect(
      run({ type: "polls", state: pollsState("1-7", ["1-7.1"]) }).entries,
    ).toEqual([]);
  });

  it("drops the lines at a change of room and tells the polls of the new room", () => {
    const log = run(
      IN_ROOM,
      { type: "polls", state: pollsState("1-7", ["1-7.1"]) },
      roomAction(roomState("1-9")),
      { type: "polls", state: pollsState("1-9", ["1-9.1"]) },
    );
    expect(pollKeys(log)).toEqual(["poll:1-9.1"]);
  });

  it("keeps the lines through a merge and tells only the polls new to the reader", () => {
    const log = run(
      IN_ROOM,
      { type: "polls", state: pollsState("1-7", ["1-7.1"]) },
      roomAction(mergedState("1-3", ["1-7"])),
      { type: "polls", state: pollsState("1-3", ["1-3.1", "1-7.1"]) },
    );
    expect(pollKeys(log)).toEqual(["poll:1-7.1", "poll:1-3.1"]);
  });

  it("does not count a poll's line as a message, and does not add it again once cut", () => {
    const told = run(IN_ROOM, {
      type: "polls",
      state: pollsState("1-7", ["1-7.1"]),
    });
    expect(told.entries.filter(isCountedMessage)).toEqual([]);
    let log = told;
    for (let i = 0; i < MAX_LOG_ENTRIES; i += 1) {
      log = messageLogReducer(log, {
        type: "delivered",
        message: delivered({ id: `1-${String(i + 10)}` }),
      });
    }
    expect(pollKeys(log)).toEqual([]);
    expect(log.droppedBefore).toBe(0);
    const again = messageLogReducer(log, {
      type: "polls",
      state: pollsState("1-7", ["1-7.1"]),
    });
    expect(again).toBe(log);
  });
});

describe("trying a line of the reader's own again", () => {
  /** The reader's line `token`, sent to 1-7 and answered by `answer`. */
  function failed(
    token: string,
    answer:
      | { readonly type: "notDelivered" }
      | { readonly type: "refused"; readonly code: SendRefusalCode },
  ): MessageLogAction[] {
    return [
      { type: "sent", roomId: "1-7", token, text: `text of ${token}` },
      { ...answer, token },
    ];
  }

  /** Sends the line `token` again, as `newToken`, to 1-7. */
  function tryAgain(token: string, newToken = "again"): MessageLogAction {
    return { type: "tryAgain", token, newToken, roomId: "1-7" };
  }

  const ALL_CODES: readonly SendRefusalCode[] = [
    "NO_ROOM",
    "WRONG_ROOM",
    "EMPTY",
    "TOO_LONG",
    "TOO_FAST",
    "INVALID_PAYLOAD",
    "INTERNAL",
    "UNKNOWN_REQUEST",
  ];

  it("allows a line not delivered, and a refusal a second try could cure: no room, wrong room, too fast, the server failed", () => {
    expect(
      ALL_CODES.filter((code) =>
        mayTryAgain({
          kind: "refused",
          token: "t",
          text: "x",
          code,
          roomId: "1-7",
        }),
      ),
    ).toEqual(["NO_ROOM", "WRONG_ROOM", "TOO_FAST", "INTERNAL"]);
    expect(
      mayTryAgain({
        kind: "notDelivered",
        token: "t",
        text: "x",
        roomId: "1-7",
      }),
    ).toBe(true);
  });

  it("allows no line on its way, sent, delivered or marking something", () => {
    const lines: readonly LogEntry[] = [
      { kind: "pending", token: "t", text: "x", roomId: "1-7" },
      { kind: "sent", token: "t", text: "x", roomId: "1-7" },
      { kind: "delivered", message: mine({ token: "t" }), isOwn: true },
      {
        kind: "marker",
        key: "merged:1-3",
        marker: { code: "joinedOlder", isRenamed: false },
      },
    ];
    expect(lines.filter(mayTryAgain)).toEqual([]);
  });

  it("takes the line from where it stood and adds a pending line with its text and the new token at the foot", () => {
    const before = run(IN_ROOM, ...failed("t", { type: "notDelivered" }), {
      type: "delivered",
      message: delivered({ id: "1-20" }),
    });
    const after = messageLogReducer(before, tryAgain("t"));
    expect(after.entries).toEqual([
      before.entries[1],
      { kind: "pending", token: "again", text: "text of t", roomId: "1-7" },
    ]);
    expect(after.ownTokens.has("again")).toBe(true);
  });

  it("sends again a line refused by the send limit (spec 007)", () => {
    const log = run(
      IN_ROOM,
      ...failed("t", { type: "refused", code: "TOO_FAST" }),
      tryAgain("t"),
    );
    expect(log.entries).toEqual([
      { kind: "pending", token: "again", text: "text of t", roomId: "1-7" },
    ]);
  });

  it("marks the new line by its own answer, and replaces it with its own delivery", () => {
    const tried = run(
      IN_ROOM,
      ...failed("t", { type: "refused", code: "INTERNAL" }),
      tryAgain("t"),
    );
    const accepted = messageLogReducer(tried, {
      type: "accepted",
      token: "again",
    });
    expect(accepted.entries).toEqual([
      { kind: "sent", token: "again", text: "text of t", roomId: "1-7" },
    ]);
    const own = mine({ id: "1-30", token: "again", text: "text of t" });
    expect(
      messageLogReducer(accepted, { type: "delivered", message: own }).entries,
    ).toEqual([{ kind: "delivered", message: own, isOwn: true }]);
  });

  it("does nothing for a line it may not send again, a token it does not hold, or a line already sent again", () => {
    const tooLong = run(
      IN_ROOM,
      ...failed("t", { type: "refused", code: "TOO_LONG" }),
    );
    expect(messageLogReducer(tooLong, tryAgain("t"))).toBe(tooLong);
    const waiting = run(IN_ROOM, {
      type: "sent",
      roomId: "1-7",
      token: "t",
      text: "x",
    });
    expect(messageLogReducer(waiting, tryAgain("t"))).toBe(waiting);
    expect(messageLogReducer(waiting, tryAgain("nobody"))).toBe(waiting);
    const once = run(
      IN_ROOM,
      ...failed("t", { type: "notDelivered" }),
      tryAgain("t", "again"),
    );
    expect(messageLogReducer(once, tryAgain("t", "twice"))).toBe(once);
  });

  it("keeps the count of messages dropped from the front, markers not counted, and the number of lines, at the cap", () => {
    let log = run(
      IN_ROOM,
      { type: "polls", state: pollsState("1-7", ["1-7.1"]) },
      ...failed("t", { type: "notDelivered" }),
    );
    for (let i = 0; i < MAX_LOG_ENTRIES + 3; i += 1) {
      log = messageLogReducer(log, {
        type: "delivered",
        message: delivered({ id: `1-${String(i + 100)}` }),
      });
      if (i === MAX_LOG_ENTRIES - 5) {
        log = messageLogReducer(log, {
          type: "sent",
          roomId: "1-7",
          token: "late",
          text: "late",
        });
        log = messageLogReducer(log, { type: "notDelivered", token: "late" });
      }
    }
    expect(log.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(log.entries.some((entry) => entry.kind === "marker")).toBe(false);
    // Cut so far: the poll's marker, the failed line and four messages; the marker is not counted.
    expect(log.droppedBefore).toBe(5);
    const tried = messageLogReducer(log, tryAgain("late"));
    expect(tried.entries).toHaveLength(MAX_LOG_ENTRIES);
    expect(tried.droppedBefore).toBe(log.droppedBefore);
    expect(tried.entries.at(-1)).toEqual({
      kind: "pending",
      token: "again",
      text: "late",
      roomId: "1-7",
    });
    expect(tried.entries.filter(isCountedMessage)).toHaveLength(
      log.entries.filter(isCountedMessage).length,
    );
  });

  it("makes a line carried from the room left a line of this room: its acceptance shows it as sent", () => {
    const carried = run(
      IN_ROOM,
      { type: "sent", roomId: "1-7", token: "t", text: "mine" },
      roomAction(roomState("1-8")),
      { type: "refused", token: "t", code: "WRONG_ROOM" },
    );
    expect(carried.carriedTokens.has("t")).toBe(true);
    const tried = messageLogReducer(carried, {
      type: "tryAgain",
      token: "t",
      newToken: "again",
      roomId: "1-8",
    });
    expect(tried.carriedTokens.has("t")).toBe(false);
    expect(tried.carriedTokens.has("again")).toBe(false);
    expect(
      messageLogReducer(tried, { type: "accepted", token: "again" }).entries,
    ).toEqual([{ kind: "sent", token: "again", text: "mine", roomId: "1-8" }]);
  });

  it("adds the new line as carried when the send names a room other than the log's", () => {
    const tried = messageLogReducer(
      run(IN_ROOM, ...failed("t", { type: "notDelivered" })),
      { type: "tryAgain", token: "t", newToken: "again", roomId: "1-6" },
    );
    expect(tried.carriedTokens.has("again")).toBe(true);
    expect(tried.entries).toEqual([
      { kind: "pending", token: "again", text: "text of t", roomId: "1-6" },
    ]);
  });

  it("still shows the first copy as the reader's own when the server did deliver it after all", () => {
    const tried = run(
      IN_ROOM,
      ...failed("t", { type: "notDelivered" }),
      tryAgain("t"),
    );
    const first = mine({ id: "1-40", token: "t", text: "text of t" });
    expect(
      messageLogReducer(tried, { type: "delivered", message: first }).entries,
    ).toEqual([
      { kind: "pending", token: "again", text: "text of t", roomId: "1-7" },
      { kind: "delivered", message: first, isOwn: true },
    ]);
  });
});

describe("spec 009: voice memos in the log", () => {
  const inRoom = (roomId: string | null, mergedFrom: readonly string[] = []) =>
    ({
      type: "room",
      roomId,
      you: "m1",
      nickname: null,
      mergedFrom,
      joined: [],
    }) as const;
  const memo = voiceMemo();
  const withMemo = [
    inRoom(VOICE_ROOM),
    { type: "voice", memo } as const,
  ].reduce(messageLogReducer, EMPTY_MESSAGE_LOG);

  it("adds a memo of the room once, the reader's own marked so, and none of another room", () => {
    expect(withMemo.entries).toEqual([
      { kind: "voice", memo, isOwn: false, isGone: false },
    ]);
    expect(messageLogReducer(withMemo, { type: "voice", memo })).toBe(withMemo);
    const own = voiceMemo({ memoId: "b".repeat(32), memberKey: "m1" });
    expect(
      messageLogReducer(withMemo, { type: "voice", memo: own }).entries.at(-1),
    ).toMatchObject({ kind: "voice", isOwn: true });
    expect(
      messageLogReducer(withMemo, {
        type: "voice",
        memo: voiceMemo({ memoId: "c".repeat(32), roomId: "1-9" }),
      }),
    ).toBe(withMemo);
  });

  it("spec 009 case 12: keeps the line of a memo whose time is over, as gone", () => {
    const gone = messageLogReducer(withMemo, {
      type: "voiceGone",
      memoId: memo.memoId,
    });
    expect(gone.entries).toMatchObject([{ kind: "voice", isGone: true }]);
  });

  it("spec 009 case 13: a merge leaves the line, as gone", () => {
    const merged = messageLogReducer(withMemo, inRoom("1-3", [VOICE_ROOM]));
    expect(merged.entries).toMatchObject([
      { kind: "voice", isGone: true },
      { kind: "marker" },
    ]);
  });

  it("spec 009 case 9: a change of room takes the line, back in the room or not", () => {
    const left = messageLogReducer(withMemo, inRoom(null));
    expect(left.entries).toEqual([]);
    expect(messageLogReducer(left, inRoom(VOICE_ROOM)).entries).toEqual([]);
  });
});

describe("messageLogReducer, shouts", () => {
  const SHOUT: HeardShout = {
    id: "1-1",
    sentAtMs: 5,
    roomId: "1-7",
    text: "free pizza",
    from: null,
  };

  it("adds a shout once, as a line with the text and who shouted, when it was told in the log's room", () => {
    const log = run(
      IN_ROOM,
      { type: "shout", shout: SHOUT },
      { type: "delivered", message: delivered() },
      { type: "shout", shout: SHOUT },
    );
    expect(log.entries.map((entry) => entry.kind)).toEqual([
      "marker",
      "delivered",
    ]);
    expect(log.entries[0]).toEqual({
      kind: "marker",
      key: "shout:1-1",
      marker: { code: "shout", text: "free pizza", sentAtMs: 5, from: null },
    });
  });

  it("returns the same log for a shout told in another room", () => {
    const told = run(IN_ROOM, { type: "shout", shout: SHOUT });
    const elsewhere = { ...SHOUT, id: "1-2", roomId: "1-9" };
    expect(messageLogReducer(told, { type: "shout", shout: elsewhere })).toBe(
      told,
    );
  });
});

describe("messageLogReducer, waves", () => {
  const wave = (
    id: string,
    memberKey: string,
    roomId = "1-7",
  ): MessageLogAction => ({
    type: "wave",
    wave: { id, roomId, sentAtMs: 5, memberKey, nickname: memberKey },
  });
  const wavers = (log: MessageLog) =>
    log.entries.map((entry) =>
      entry.kind === "marker" && entry.marker.code === "waves"
        ? `${entry.key} ${entry.marker.wavers.map((each) => each.memberKey).join()}`
        : entry.kind,
    );

  it("joins waves that come one after another into one line, and begins another after a message", () => {
    const log = run(
      IN_ROOM,
      wave("1-1", "m2"),
      wave("1-2", "m3"),
      { type: "delivered", message: delivered() },
      wave("1-3", ME),
    );
    expect(wavers(log)).toEqual([
      "waves:1-1 m2,m3",
      "delivered",
      `waves:1-3 ${ME}`,
    ]);
  });

  it("begins another line for somebody who waves a second time", () => {
    expect(wavers(run(IN_ROOM, wave("1-1", "m2"), wave("1-2", "m2")))).toEqual([
      "waves:1-1 m2",
      "waves:1-2 m2",
    ]);
  });

  it("leaves out a wave told in another room", () => {
    const log = run(IN_ROOM);
    expect(messageLogReducer(log, wave("1-1", "m2", "1-9"))).toBe(log);
  });
});

describe("messageLogReducer, a light", () => {
  const FROM = { memberKey: "m2", nickname: "Kind Owl" };
  const light = (
    now: { readonly isLit: boolean; readonly count: number } | null,
    last: LightState["last"] = null,
    roomId = "1-7",
  ): MessageLogAction => ({
    type: "light",
    state: {
      roomId,
      isOn: true,
      light:
        now === null
          ? null
          : {
              id: "1-1",
              from: FROM,
              colour: null,
              isYours: false,
              endsAtMs: 9,
              ...now,
            },
      last,
      nextAtMs: null,
      litMs: 60_000,
    },
  });
  const ASKED = light({ isLit: false, count: 1 });
  const line = (stage: string, most: number) => ({
    kind: "marker",
    key: "light:1-1",
    marker: { code: "light", lightId: "1-1", from: FROM, stage, most },
  });

  it("is one line, where it was asked, from the question to how many lit up", () => {
    const asked = run(IN_ROOM, ASKED, {
      type: "delivered",
      message: delivered(),
    });
    expect(asked.entries[0]).toEqual(line("asking", 0));
    const lit = messageLogReducer(asked, light({ isLit: true, count: 3 }));
    expect(lit.entries[0]).toEqual(line("lit", 3));
    const fewer = messageLogReducer(lit, light({ isLit: true, count: 2 }));
    expect(fewer).toBe(lit);
    const over = messageLogReducer(fewer, light(null, { id: "1-1", most: 4 }));
    expect(over.entries).toEqual([line("over", 4), asked.entries[1]]);
    expect(messageLogReducer(over, light(null, { id: "1-1", most: 4 }))).toBe(
      over,
    );
  });

  it("has no line for a light that was over before the reader came, for none, or for another room's", () => {
    const log = run(IN_ROOM);
    for (const action of [
      light(null, { id: "1-1", most: 4 }),
      light(null),
      light({ isLit: true, count: 2 }, null, "1-9"),
    ]) {
      expect(messageLogReducer(log, action)).toBe(log);
    }
  });
});
