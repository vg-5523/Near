/**
 * Tests of the conversation kept across a reload: the log and the nicknames
 * seen, kept and read back, and when a kept one is restored.
 */

import { describe, expect, it } from "vitest";
import {
  roomStateOf,
  type PollsState,
  type Room,
  type RoomState,
} from "@proximity/shared/protocol";
import {
  KEPT_VERSION,
  keptLogText,
  keptLogWrite,
  keptSeenText,
  keptSeenWrite,
  readKeptLog,
  readKeptSeen,
  restoredSeen,
  restoringLogReducer,
  revivedLog,
  startRestoring,
  type KeptEntry,
  type RestoringLog,
} from "./keptConversation";
import { NO_NICKNAMES_SEEN, rememberNicknames } from "./memberList";
import {
  EMPTY_MESSAGE_LOG,
  MAX_LOG_ENTRIES,
  isOwnLine,
  messageLogReducer,
  roomAction,
  type DeliveredMessage,
  type LogEntry,
  type MessageLog,
  type MessageLogAction,
} from "./messageLog";
import { voiceMemo } from "./voice.testing";
import { lineKey } from "./roomChange";

const ME = "m1";
const ROOM = "1-7";

function delivered(
  overrides: Partial<DeliveredMessage> = {},
): DeliveredMessage {
  return {
    id: "1-1",
    sentAtMs: 5,
    roomId: ROOM,
    memberKey: "m2",
    nickname: "Kind Owl",
    text: "hello",
    token: "theirToken",
    ...overrides,
  };
}

function room(roomId: string): Room {
  return {
    id: roomId,
    callSign: "Kilo 7",
    beganAtMs: 1,
    members: [
      { memberKey: ME, nickname: "Quiet Otter", isLive: true },
      { memberKey: "m2", nickname: "Kind Owl", isLive: true },
    ],
  };
}

function roomState(roomId: string | null, you: string = ME): RoomState {
  return roomStateOf({
    reason: "reply",
    you,
    room: roomId === null ? null : room(roomId),
    reachM: roomId === null ? null : 150,
  });
}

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

function run(...actions: MessageLogAction[]): MessageLog {
  return actions.reduce(messageLogReducer, EMPTY_MESSAGE_LOG);
}

/** A log in `ROOM` with a delivered message, a poll marker, an own line sent, one waiting and one refused. */
function busyLog(): MessageLog {
  return run(
    roomAction(roomState(ROOM)),
    { type: "delivered", message: delivered() },
    { type: "polls", state: pollsState(ROOM, ["1-7.1"]) },
    { type: "sent", roomId: ROOM, token: "sentOne", text: "first" },
    { type: "accepted", token: "sentOne" },
    { type: "sent", roomId: ROOM, token: "waiting", text: "second" },
    { type: "sent", roomId: ROOM, token: "fast", text: "third" },
    { type: "refused", token: "fast", code: "TOO_FAST" },
  );
}

/** The page loaded with `kept` in the tab, then given `actions`. */
function reload(
  kept: MessageLog | null,
  ...actions: MessageLogAction[]
): RestoringLog {
  return actions.reduce(
    restoringLogReducer,
    startRestoring(readKeptLog(kept === null ? null : keptLogText(kept))),
  );
}

/** Whether `A` and `B` are each assignable to the other. */
type Same<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;

/**
 * Fails the type check when a line or a marker kind is added to the log and
 * not to the kept schema, or the other way round: the schema would then
 * discard every kept log holding one.
 */
const keptEntryIsLogEntry: Same<
  KeptEntry,
  Exclude<LogEntry, { kind: "voice" }>
> = true;

/** The key each line's row is drawn under. */
function rowKeys(entries: readonly LogEntry[]): readonly string[] {
  return entries.map(lineKey);
}

describe("the kept schema", () => {
  it("reads every kind of line the log has", () => {
    expect(keptEntryIsLogEntry).toBe(true);
  });
});

describe("keeping the log", () => {
  it("brings back the tokens of lines carried from a room left", () => {
    const log = run(
      roomAction(roomState(ROOM)),
      { type: "sent", roomId: ROOM, token: "moved", text: "fourth" },
      { type: "refused", token: "moved", code: "WRONG_ROOM" },
      roomAction(roomState(ROOM)),
    );
    expect([...log.carriedTokens]).toEqual(["moved"]);
    expect([...(readKeptLog(keptLogText(log))?.carriedTokens ?? [])]).toEqual([
      "moved",
    ]);
    const restored = reload(log, roomAction(roomState(ROOM))).log;
    expect([...restored.carriedTokens]).toEqual(["moved"]);
  });

  it("reads back a log equal to the one kept", () => {
    const log = busyLog();
    expect(readKeptLog(keptLogText(log))).toEqual(log);
  });

  it.each([
    ["asked for", { isLit: false, count: 1 }, "asking"],
    ["lit", { isLit: true, count: 2 }, "lit"],
    ["over", null, "over"],
  ])(
    "reads back a line of waves, and that of a light that is %s",
    (_, light, stage) => {
      const you = { memberKey: "m2", nickname: "Kind Owl" };
      const asked = {
        id: "1-2",
        from: you,
        colour: null,
        isLit: false,
        count: 1,
        isYours: false,
        endsAtMs: 9,
      };
      const toldOf = (now: typeof asked | null): MessageLogAction => ({
        type: "light",
        state: {
          roomId: ROOM,
          isOn: true,
          light: now,
          last: now === null ? { id: asked.id, most: 2 } : null,
          nextAtMs: null,
          litMs: 60_000,
        },
      });
      const log = run(
        roomAction(roomState(ROOM)),
        {
          type: "wave",
          wave: { id: "1-1", roomId: ROOM, sentAtMs: 1, ...you },
        },
        toldOf(asked),
        toldOf(light === null ? null : { ...asked, ...light }),
      );
      expect(log.entries).toHaveLength(2);
      expect(log.entries[1]).toMatchObject({
        marker: { code: "light", stage },
      });
      expect(readKeptLog(keptLogText(log))).toEqual(log);
    },
  );

  it("spec 009 case 8: leaves a voice memo out, and keeps every other line", () => {
    const log = busyLog();
    const withMemo = messageLogReducer(log, {
      type: "voice",
      memo: voiceMemo({ roomId: ROOM }),
    });
    expect(withMemo.entries).toHaveLength(log.entries.length + 1);
    expect(readKeptLog(keptLogText(withMemo))?.entries).toEqual(log.entries);
  });

  it("keeps nothing for a log with no room", () => {
    expect(keptLogText(EMPTY_MESSAGE_LOG)).toBeNull();
    expect(keptLogText(run(roomAction(roomState(null))))).toBeNull();
  });

  it("keeps the dropped count and the row keys of a full log", () => {
    const actions: MessageLogAction[] = [roomAction(roomState(ROOM))];
    for (let i = 1; i <= MAX_LOG_ENTRIES + 5; i += 1) {
      actions.push({
        type: "delivered",
        message: delivered({ id: `1-${String(i)}` }),
      });
    }
    const log = run(...actions);
    expect(log.droppedBefore).toBe(5);
    const restored = reload(log, roomAction(roomState(ROOM))).log;
    expect(restored.droppedBefore).toBe(5);
    expect(rowKeys(restored.entries)).toEqual(rowKeys(log.entries));
  });

  it("discards a kept text that does not parse", () => {
    expect(readKeptLog(null)).toBeNull();
    expect(readKeptLog("not json")).toBeNull();
    expect(readKeptLog("{}")).toBeNull();
    const text = keptLogText(busyLog()) ?? "";
    const broken = JSON.parse(text) as Record<string, unknown>;
    broken.droppedBefore = -1;
    expect(readKeptLog(JSON.stringify(broken))).toBeNull();
    const badLine = JSON.parse(text) as { entries: unknown[] };
    badLine.entries.push({ kind: "delivered", message: { id: "x" } });
    expect(readKeptLog(JSON.stringify(badLine))).toBeNull();
  });

  it("discards a kept text of another version", () => {
    const text = keptLogText(busyLog()) ?? "";
    const other = { ...(JSON.parse(text) as object), v: KEPT_VERSION + 1 };
    expect(readKeptLog(JSON.stringify(other))).toBeNull();
  });
});

describe("restoring the log at the first room state", () => {
  it("restores the kept log when the first room state is its room and reader", () => {
    const log = busyLog();
    const state = reload(log, roomAction(null), roomAction(roomState(ROOM)));
    expect(state.kept).toBeNull();
    expect(rowKeys(state.log.entries)).toEqual(rowKeys(log.entries));
  });

  it("restores at a new start of the log within one page load, as when the chat page mounts again", () => {
    const first = reload(null, roomAction(roomState(ROOM)), {
      type: "delivered",
      message: delivered(),
    });
    const again = reload(
      first.log,
      roomAction(null),
      roomAction(roomState(ROOM)),
    );
    expect(again.log).toEqual(first.log);
  });

  it("waits through the room action of no room state yet", () => {
    const state = reload(busyLog(), roomAction(null));
    expect(state.kept).not.toBeNull();
    expect(state.log).toEqual(EMPTY_MESSAGE_LOG);
  });

  it("gives an empty log in another room and discards the kept one", () => {
    const state = reload(busyLog(), roomAction(roomState("1-9")));
    expect(state.kept).toBeNull();
    expect(state.log.roomId).toBe("1-9");
    expect(state.log.entries).toEqual([]);
    expect(keptLogText(state.log)).not.toContain("hello");
  });

  it("carries no line of the kept log into another room", () => {
    const kept = messageLogReducer(
      messageLogReducer(busyLog(), {
        type: "sent",
        roomId: ROOM,
        token: "moved",
        text: "fourth",
      }),
      { type: "refused", token: "moved", code: "WRONG_ROOM" },
    );
    const state = reload(kept, roomAction(roomState("1-9")));
    expect(state.log.entries).toEqual([]);
  });

  it("gives an empty log with no room, and nothing is kept", () => {
    const state = reload(busyLog(), roomAction(roomState(null)));
    expect(state.kept).toBeNull();
    expect(state.log.entries).toEqual([]);
    expect(keptLogText(state.log)).toBeNull();
  });

  it("gives an empty log for another reader in the same room", () => {
    const state = reload(busyLog(), roomAction(roomState(ROOM, "m9")));
    expect(state.log.entries).toEqual([]);
  });

  it("brings an own line still waiting back as not delivered, and the rest as they were", () => {
    const state = reload(busyLog(), roomAction(roomState(ROOM)));
    const own = state.log.entries.filter(isOwnLine);
    expect(own.map((entry) => [entry.kind, entry.token])).toEqual([
      ["sent", "sentOne"],
      ["notDelivered", "waiting"],
      ["refused", "fast"],
    ]);
  });

  it("adds no second line for a delivered copy of a restored line", () => {
    const state = reload(
      busyLog(),
      roomAction(roomState(ROOM)),
      { type: "delivered", message: delivered() },
      {
        type: "delivered",
        message: delivered({ id: "1-2", memberKey: ME, token: "sentOne" }),
      },
    );
    const ids = rowKeys(state.log.entries);
    expect(ids.filter((key) => key === "1-1")).toHaveLength(1);
    expect(ids).not.toContain("sentOne");
    expect(ids.filter((key) => key === "1-2")).toHaveLength(1);
  });

  it("adds no second marker for a poll already told", () => {
    const state = reload(busyLog(), roomAction(roomState(ROOM)), {
      type: "polls",
      state: pollsState(ROOM, ["1-7.1", "1-7.2"]),
    });
    const keys = rowKeys(state.log.entries);
    expect(keys.filter((key) => key === "poll:1-7.1")).toHaveLength(1);
    expect(keys.filter((key) => key === "poll:1-7.2")).toHaveLength(1);
  });

  it("restores only once", () => {
    const state = reload(
      busyLog(),
      roomAction(roomState(ROOM)),
      roomAction(roomState(null)),
      roomAction(roomState(ROOM)),
    );
    expect(state.log.entries).toEqual([]);
  });

  // DIAG(web-session)
  it("says how many lines came back, and none when the kept log was discarded", () => {
    const log = busyLog();
    const waiting = reload(log, roomAction(null));
    expect(waiting.restoredLines).toBeNull();
    const restored = reload(log, roomAction(roomState(ROOM)));
    expect(restored.restoredLines).toBe(log.entries.length);
    expect(reload(log, roomAction(roomState("1-9"))).restoredLines).toBeNull();
    expect(reload(null, roomAction(roomState(ROOM))).restoredLines).toBeNull();
  });

  it("leaves a log with nothing waiting as it is", () => {
    const log = run(roomAction(roomState(ROOM)), {
      type: "delivered",
      message: delivered(),
    });
    expect(revivedLog(log)).toBe(log);
  });
});

describe("writing the log to the tab", () => {
  it("writes nothing while the kept log waits for the first room state, which it would wipe", () => {
    const state = reload(busyLog(), roomAction(null));
    expect(keptLogWrite(state, true)).toBeNull();
  });

  it("writes the log once the first room state has decided, and removes what is kept with no room", () => {
    const restored = reload(busyLog(), roomAction(roomState(ROOM)));
    expect(keptLogWrite(restored, true)).toEqual({
      text: keptLogText(restored.log),
    });
    const none = reload(busyLog(), roomAction(roomState(null)));
    expect(keptLogWrite(none, true)).toEqual({ text: null });
  });

  it("builds and writes nothing where the tab keeps nothing", () => {
    const restored = reload(busyLog(), roomAction(roomState(ROOM)));
    expect(keptLogWrite(restored, false)).toBeNull();
  });
});

describe("keeping the nicknames seen", () => {
  const seen = rememberNicknames(NO_NICKNAMES_SEEN, room(ROOM), []);

  it("reads back what was kept, with its reader", () => {
    expect(readKeptSeen(keptSeenText(seen, ME))).toEqual({ you: ME, seen });
  });

  it("keeps nothing with no room or no reader, and discards what does not parse", () => {
    expect(keptSeenText(NO_NICKNAMES_SEEN, ME)).toBeNull();
    expect(keptSeenText(seen, null)).toBeNull();
    expect(readKeptSeen("[")).toBeNull();
    const text = keptSeenText(seen, ME) ?? "";
    const other = { ...(JSON.parse(text) as object), v: KEPT_VERSION + 1 };
    expect(readKeptSeen(JSON.stringify(other))).toBeNull();
  });

  it("restores them only into their own room", () => {
    const kept = readKeptSeen(keptSeenText(seen, ME));
    expect(restoredSeen(kept, roomState(ROOM))).toEqual(seen);
    expect(restoredSeen(kept, roomState("1-9"))).toBeNull();
    expect(restoredSeen(kept, roomState(null))).toBeNull();
    expect(restoredSeen(kept, null)).toBeNull();
  });

  it("reads names kept with no reader, as an older build kept them, as nothing", () => {
    const older = JSON.stringify({
      v: KEPT_VERSION,
      roomId: ROOM,
      roomIds: [ROOM],
      byKey: [
        [ME, "Quiet Otter"],
        ["m2", "Kind Owl"],
      ],
    });
    expect(readKeptSeen(older)).toBeNull();
    expect(
      readKeptSeen(
        JSON.stringify({ ...(JSON.parse(older) as object), you: ME }),
      ),
    ).not.toBeNull();
  });

  it("restores them only for their own reader", () => {
    const kept = readKeptSeen(keptSeenText(seen, ME));
    expect(restoredSeen(kept, roomState(ROOM, "m9"))).toBeNull();
  });

  it("writes nothing to the tab before the first room state, which would wipe the kept copy", () => {
    expect(keptSeenWrite(seen, ME, true, true)).toBeNull();
    expect(keptSeenWrite(seen, ME, false, true)).toEqual({
      text: keptSeenText(seen, ME),
    });
    expect(keptSeenWrite(NO_NICKNAMES_SEEN, null, false, true)).toEqual({
      text: null,
    });
  });

  it("builds and writes nothing where the tab keeps nothing", () => {
    expect(keptSeenWrite(seen, ME, false, false)).toBeNull();
  });

  it("keeps the name of a member who has left, once restored", () => {
    const restored = restoredSeen(
      readKeptSeen(keptSeenText(seen, ME)),
      roomState(ROOM),
    );
    const after = rememberNicknames(
      restored ?? NO_NICKNAMES_SEEN,
      { ...room(ROOM), members: room(ROOM).members.slice(0, 1) },
      [],
    );
    expect(after.byKey.get("m2")).toBe("Kind Owl");
  });
});
