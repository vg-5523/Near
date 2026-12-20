/**
 * Tests what a room state tells against the one before it, how long the card
 * and the quiet rows stand, the page of a room that ended, and the change as
 * the room page's model carries it. Made-up rooms and names throughout.
 */

import {
  roomStateOf,
  type EventName,
  type EventPayload,
  type Room,
  type RoomMember,
  type RoomState,
  type RoomStateReason,
} from "@proximity/shared/protocol";
import { describe, expect, it } from "vitest";
import { say } from "../wording";
import { beforeRoomOf } from "./beforeRoomPage";
import { SHOW_EVERYTHING } from "./cussFilter";
import { UNREAD_CHOICE } from "./cussFilterChoice";
import { NOT_YET_LISTENING } from "./listening";
import { FIRST_HOLD } from "./listPlace";
import { memberCue } from "./memberCue";
import { NO_NICKNAMES_SEEN, rememberNicknames } from "./memberList";
import type { DeliveredMessage, LogEntry } from "./messageLog";
import {
  changeCardOf,
  closeCard,
  followRoomChanges,
  lineKeysOf,
  NO_CHANGE,
  noteRoomState,
  QUIET_FIGURES,
  quietRowsOf,
  roomEndedOf,
  type RoomChange,
} from "./roomChange";
import {
  NO_SILENCE,
  NO_VOICE,
  nextRoomPage,
  roomPageModel,
  type RoomPageInputs,
} from "./roomPage";

const ROOM_A = "1794387600000-3";
const ROOM_B = "1794387600000-9";
const ROOM_C = "1794387600000-14";
const READER = "m7";
const NOW_MS = 1_794_400_000_000;

function member(
  memberKey: string,
  nickname: string,
  isLive = true,
): RoomMember {
  return { memberKey, nickname, isLive };
}

const OTTER = member(READER, "Curious Otter");
const HERON = member("m2", "Calm Heron");
const WREN = member("m3", "Lucky Wren");
const PANDA = member("m4", "Brisk Panda");
const LYNX = member("m11", "Quiet Lynx");

function room(id: string, members: readonly RoomMember[]): Room {
  return {
    id,
    callSign: "Kilo 7",
    beganAtMs: NOW_MS - 600_000,
    members,
  };
}

function stateOf(
  reason: RoomStateReason,
  inRoom: Room | null,
  extra: Partial<RoomState> = {},
): RoomState {
  return {
    ...roomStateOf({ reason, you: READER, room: inRoom, reachM: null }),
    ...extra,
  };
}

function messageOf(id: string, sentAtMs: number): DeliveredMessage {
  return {
    id,
    sentAtMs,
    roomId: ROOM_A,
    memberKey: HERON.memberKey,
    nickname: HERON.nickname,
    text: "made up",
    token: `t${id.replace(/\D/gu, "")}`,
  };
}

function delivered(id: string, sentAtMs: number): LogEntry {
  return { kind: "delivered", isOwn: false, message: messageOf(id, sentAtMs) };
}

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

const FOUR_A = room(ROOM_A, [HERON, WREN, PANDA, OTTER]);

/** The log's lines when each change is noted, and their keys. */
const LOG: readonly LogEntry[] = [
  delivered("1794387600000-40", NOW_MS - 1_000),
  { kind: "pending", token: "own1", text: "made up", roomId: ROOM_A },
];
const KNOWN = lineKeysOf(LOG);

/** The record after noting `states` in order, each with the lines of `LOG` known. */
function noted(...states: readonly RoomState[]): RoomChange {
  return states.reduce(
    (change, state) => noteRoomState(change, state, KNOWN),
    NO_CHANGE,
  );
}

describe("noteRoomState", () => {
  it("tells nothing of a first reply with a room: the reader may have been in it all along", () => {
    const first = stateOf("reply", FOUR_A);
    const change = noted(first);
    expect(change).toEqual({ ...NO_CHANGE, last: first });
  });

  it("tells a first room entered as joined, with its card open and its row noted now", () => {
    const change = noted(stateOf("entered", FOUR_A));
    expect(change.card).toEqual({
      change: { kind: "joined" },
      roomId: ROOM_A,
      isClosed: false,
    });
    expect(change.quiet).toEqual({
      change: { kind: "joined" },
      roomId: ROOM_A,
      lineKeys: KNOWN,
    });
    expect(change.ended).toBeNull();
  });

  it("tells a first members state by its own lists, and nobody arriving or leaving in a merge into the room", () => {
    const pushed = stateOf("members", FOUR_A, {
      arrived: [HERON.memberKey],
      left: [LYNX.memberKey],
    });
    expect(noted(pushed).quiet?.change).toEqual({
      kind: "members",
      arrived: [HERON.memberKey],
      left: [LYNX.memberKey],
    });
    const merge = stateOf("members", FOUR_A, {
      arrived: [HERON.memberKey, WREN.memberKey],
      left: [LYNX.memberKey],
      joined: [{ fromRoomId: ROOM_C, count: 2 }],
    });
    expect(noted(merge).quiet).toBeNull();
    expect(noted(stateOf("members", FOUR_A)).quiet).toBeNull();
  });

  it("tells a room after none as joined, however the room state came", () => {
    const change = noted(stateOf("reply", null), stateOf("reply", FOUR_A));
    expect(change.card?.change).toEqual({ kind: "joined" });
    expect(change.quiet?.change).toEqual({ kind: "joined" });
  });

  it("tells another room as moved, with the reader's name in the room before", () => {
    const before = stateOf("reply", room(ROOM_C, [HERON, OTTER]));
    const after = stateOf(
      "entered",
      room(ROOM_B, [WREN, { ...OTTER, nickname: "Jovial Marten" }]),
    );
    const change = noted(before, after);
    const moved = {
      kind: "moved",
      before: { roomId: ROOM_C, you: READER, name: "Curious Otter" },
    };
    expect(change.card).toEqual({
      change: moved,
      roomId: ROOM_B,
      isClosed: false,
    });
    expect(change.quiet).toEqual({
      change: moved,
      roomId: ROOM_B,
      lineKeys: KNOWN,
    });
    expect(change.last).toBe(after);
  });

  it("tells another room as moved when it came in a reply, as after a push the phone missed", () => {
    const change = noted(
      stateOf("reply", room(ROOM_C, [HERON, OTTER])),
      stateOf("reply", room(ROOM_B, [WREN, OTTER])),
    );
    expect(change.card?.change.kind).toBe("moved");
  });

  it("tells nothing of a merge out of the reader's room, and forgets the card and the rows, which the marker line replaces", () => {
    const before = noted(stateOf("entered", room(ROOM_B, [HERON, OTTER])));
    expect(before.card).not.toBeNull();
    const merged = stateOf("merged", room(ROOM_A, [WREN, HERON, OTTER]), {
      mergedFrom: [ROOM_B],
    });
    expect(noteRoomState(before, merged, KNOWN)).toEqual({
      ...NO_CHANGE,
      last: merged,
    });
  });

  it("tells nothing of a first state that came by a merge: the marker line tells it", () => {
    const merged = stateOf("merged", FOUR_A, { mergedFrom: [ROOM_C] });
    expect(noted(merged)).toEqual({ ...NO_CHANGE, last: merged });
  });

  it("tells no room after a room as ended, forgets the card and the rows, and keeps it through more states with no room", () => {
    const inRoom = noted(stateOf("entered", FOUR_A));
    const left = stateOf("left", null);
    const ended = noteRoomState(inRoom, left, KNOWN);
    expect(ended).toEqual({
      last: left,
      card: null,
      quiet: null,
      ended: { roomId: ROOM_A, you: READER, name: "Curious Otter" },
    });
    const again = noteRoomState(ended, stateOf("reply", null), KNOWN);
    expect(again.ended).toEqual(ended.ended);
    const back = noteRoomState(again, stateOf("entered", FOUR_A), KNOWN);
    expect(back.ended).toBeNull();
    expect(back.card?.change).toEqual({ kind: "joined" });
  });

  it("tells nothing of a first state with no room: no room before it is known", () => {
    expect(noted(stateOf("left", null)).ended).toBeNull();
  });

  it("tells who arrived and who left in the same room, by its members before and now, in the room's order", () => {
    const before = stateOf("reply", room(ROOM_A, [HERON, OTTER, LYNX]));
    const after = stateOf("members", room(ROOM_A, [WREN, PANDA, OTTER]));
    expect(noted(before, after).quiet).toEqual({
      change: {
        kind: "members",
        arrived: [WREN.memberKey, PANDA.memberKey],
        left: [HERON.memberKey, LYNX.memberKey],
      },
      roomId: ROOM_A,
      lineKeys: KNOWN,
    });
  });

  it("tells nobody arriving or leaving in a merge into the reader's room, and ends the rows of a change before it, which the marker line tells after them", () => {
    const told = noted(
      stateOf("reply", room(ROOM_A, [HERON, OTTER])),
      stateOf("members", room(ROOM_A, [HERON, WREN, OTTER])),
    );
    expect(told.quiet?.change.kind).toBe("members");
    const mergedIn = stateOf(
      "members",
      room(ROOM_A, [HERON, WREN, PANDA, OTTER, LYNX]),
      { joined: [{ fromRoomId: ROOM_C, count: 2 }] },
    );
    const after = noteRoomState(told, mergedIn, KNOWN);
    expect(after.quiet).toBeNull();
    expect(after.card).toBe(told.card);
    const withDeparture = noteRoomState(
      told,
      stateOf("members", room(ROOM_A, [WREN, PANDA, OTTER, LYNX]), {
        joined: [{ fromRoomId: ROOM_C, count: 2 }],
      }),
      KNOWN,
    );
    expect(withDeparture.quiet).toBeNull();
    // A merge into the room with no rows before it tells none either.
    expect(
      noted(
        stateOf("reply", room(ROOM_A, [HERON, OTTER])),
        stateOf("members", room(ROOM_A, [WREN, PANDA, OTTER]), {
          joined: [{ fromRoomId: ROOM_C, count: 2 }],
        }),
      ).quiet,
    ).toBeNull();
  });

  it("keeps the card and the rows, the same objects, through a state that changes only who is away", () => {
    const told = noted(
      stateOf("entered", room(ROOM_A, [HERON, OTTER])),
      stateOf("members", room(ROOM_A, [HERON, WREN, OTTER])),
    );
    expect(told.card?.change).toEqual({ kind: "joined" });
    expect(told.quiet?.change.kind).toBe("members");
    const away = stateOf(
      "members",
      room(ROOM_A, [member("m2", "Calm Heron", false), WREN, OTTER]),
    );
    const after = noteRoomState(told, away, KNOWN);
    expect(after.last).toBe(away);
    expect(after.card).toBe(told.card);
    expect(after.quiet).toBe(told.quiet);
  });

  it("tells the reader's own name changed in the same room with a card, and keeps the rows", () => {
    const told = noted(
      stateOf("reply", room(ROOM_A, [HERON, OTTER])),
      stateOf("members", room(ROOM_A, [HERON, WREN, OTTER])),
    );
    const renamed = noteRoomState(
      told,
      stateOf(
        "members",
        room(ROOM_A, [HERON, WREN, { ...OTTER, nickname: "Jovial Marten" }]),
      ),
      KNOWN,
    );
    expect(renamed.card).toEqual({
      change: { kind: "renamed" },
      roomId: ROOM_A,
      isClosed: false,
    });
    expect(renamed.quiet).toBe(told.quiet);
  });

  it("returns the record itself for the state noted last", () => {
    const state = stateOf("entered", FOUR_A);
    const change = noted(state);
    expect(noteRoomState(change, state, KNOWN)).toBe(change);
  });

  it("starts again with no room state", () => {
    expect(noteRoomState(noted(stateOf("entered", FOUR_A)), null, KNOWN)).toBe(
      NO_CHANGE,
    );
  });
});

describe("closeCard", () => {
  it("closes the card, which the next change opens again", () => {
    const open = noted(stateOf("entered", FOUR_A));
    const closed = closeCard(open);
    expect(closed.card?.isClosed).toBe(true);
    expect(closed.quiet).toBe(open.quiet);
    expect(closeCard(closed)).toBe(closed);
    expect(closeCard(NO_CHANGE)).toBe(NO_CHANGE);
    const renamed = noteRoomState(
      closed,
      stateOf(
        "members",
        room(ROOM_A, [
          HERON,
          WREN,
          PANDA,
          { ...OTTER, nickname: "Jovial Marten" },
        ]),
      ),
      KNOWN,
    );
    expect(renamed.card?.isClosed).toBe(false);
  });
});

/** What a change is drawn from in `inRoom`, with no figure numbers from the server. */
function inputOf(change: RoomChange, inRoom: Room) {
  return {
    change,
    room: inRoom,
    you: READER,
    cues: null,
    entries: [] as readonly LogEntry[],
    seen: rememberNicknames(NO_NICKNAMES_SEEN, inRoom, []),
  };
}

describe("changeCardOf", () => {
  it("draws the joined card with the number of others in the room now, away ones among them", () => {
    const change = noted(stateOf("entered", room(ROOM_A, [HERON, OTTER])));
    expect(changeCardOf(inputOf(change, room(ROOM_A, [HERON, OTTER])))).toEqual(
      {
        sentence: "change.joined",
        others: 1,
        isClosable: true,
      },
    );
    const grown = room(ROOM_A, [
      HERON,
      member("m3", "Lucky Wren", false),
      OTTER,
    ]);
    expect(changeCardOf(inputOf(change, grown))).toMatchObject({ others: 2 });
  });

  it("draws the alone card, not to be closed, while the reader is the only member and no card is open", () => {
    const alone = room(ROOM_A, [OTTER]);
    expect(
      changeCardOf(inputOf(noted(stateOf("reply", alone)), alone)),
    ).toEqual({
      sentence: "change.alone",
      isClosable: false,
    });
    // A joined card cannot say "with 0 other people".
    const joinedAlone = noted(stateOf("entered", alone));
    expect(changeCardOf(inputOf(joinedAlone, alone))?.sentence).toBe(
      "change.alone",
    );
    // Once a moved card is closed, being alone shows.
    const movedAlone = noted(
      stateOf("reply", room(ROOM_C, [HERON, OTTER])),
      stateOf("entered", alone),
    );
    expect(changeCardOf(inputOf(movedAlone, alone))?.sentence).toBe(
      "change.moved",
    );
    expect(changeCardOf(inputOf(closeCard(movedAlone), alone))?.sentence).toBe(
      "change.alone",
    );
  });

  it("draws the moved card with the reader before, by the stand-in figure of the room before, beside the reader now", () => {
    const now = room(ROOM_B, [WREN, { ...OTTER, nickname: "Jovial Marten" }]);
    const change = noted(
      stateOf("reply", room(ROOM_C, [HERON, OTTER])),
      stateOf("entered", now),
    );
    expect(changeCardOf(inputOf(change, now))).toEqual({
      sentence: "change.moved",
      was: { figure: memberCue(ROOM_C, READER), name: "Curious Otter" },
      now: { figure: memberCue(ROOM_B, READER), name: "Jovial Marten" },
      isClosable: true,
    });
    const cues = { [READER]: 412 };
    expect(changeCardOf({ ...inputOf(change, now), cues })).toMatchObject({
      was: { figure: memberCue(ROOM_C, READER) },
      now: { figure: 412 },
    });
  });

  it("draws the renamed card with the reader's name now", () => {
    const now = room(ROOM_A, [HERON, { ...OTTER, nickname: "Jovial Marten" }]);
    const change = noted(
      stateOf("reply", room(ROOM_A, [HERON, OTTER])),
      stateOf("members", now),
    );
    expect(changeCardOf(inputOf(change, now))).toEqual({
      sentence: "change.renamed",
      now: { figure: memberCue(ROOM_A, READER), name: "Jovial Marten" },
      isClosable: true,
    });
  });

  it("draws nothing once the card is closed, or for a card told in another room", () => {
    const change = noted(stateOf("entered", FOUR_A));
    expect(changeCardOf(inputOf(closeCard(change), FOUR_A))).toBeNull();
    expect(
      changeCardOf(inputOf(change, room(ROOM_B, FOUR_A.members))),
    ).toBeNull();
  });
});

describe("quietRowsOf", () => {
  it("names one or two who arrived or left, with their figures, those who left by the names last seen", () => {
    const before = room(ROOM_A, [HERON, OTTER, LYNX]);
    const now = room(ROOM_A, [WREN, OTTER]);
    const change = noted(stateOf("reply", before), stateOf("members", now));
    const seen = rememberNicknames(
      rememberNicknames(NO_NICKNAMES_SEEN, before, []),
      now,
      [],
    );
    expect(quietRowsOf({ ...inputOf(change, now), seen })).toEqual([
      {
        kind: "arrived",
        names: ["Lucky Wren"],
        count: 1,
        figures: [memberCue(ROOM_A, WREN.memberKey)],
      },
      {
        kind: "left",
        names: ["Calm Heron", "Quiet Lynx"],
        count: 2,
        figures: [
          memberCue(ROOM_A, HERON.memberKey),
          memberCue(ROOM_A, LYNX.memberKey),
        ],
      },
    ]);
  });

  it("gives the count of three or more, and of one whose name is not known, with at most six figures", () => {
    const arrivals = Array.from({ length: 8 }, (_, i) =>
      member(`m${String(20 + i)}`, `Made Up ${String(i)}`),
    );
    const now = room(ROOM_A, [...arrivals, OTTER]);
    const change = noted(
      stateOf("reply", room(ROOM_A, [OTTER, LYNX])),
      stateOf("members", now),
    );
    // The names seen hold nobody who left: the reader was never shown them.
    const rows = quietRowsOf(inputOf(change, now));
    expect(rows).toEqual([
      {
        kind: "arrived",
        names: null,
        count: 8,
        figures: arrivals
          .slice(0, QUIET_FIGURES)
          .map((each) => memberCue(ROOM_A, each.memberKey)),
      },
      {
        kind: "left",
        names: null,
        count: 1,
        figures: [memberCue(ROOM_A, LYNX.memberKey)],
      },
    ]);
  });

  it("gives the count of three, every name known", () => {
    const now = room(ROOM_A, [HERON, WREN, PANDA, OTTER]);
    const change = noted(
      stateOf("reply", room(ROOM_A, [OTTER])),
      stateOf("members", now),
    );
    expect(quietRowsOf(inputOf(change, now))?.[0]).toMatchObject({
      kind: "arrived",
      names: null,
      count: 3,
    });
  });

  it("draws the moved row with no names while its card is open, and with them once it is closed", () => {
    const now = room(ROOM_B, [WREN, { ...OTTER, nickname: "Jovial Marten" }]);
    const change = noted(
      stateOf("reply", room(ROOM_C, [HERON, OTTER])),
      stateOf("entered", now),
    );
    const figure = memberCue(ROOM_B, READER);
    expect(quietRowsOf(inputOf(change, now))).toEqual([
      { kind: "moved", names: null, figure },
    ]);
    expect(quietRowsOf(inputOf(closeCard(change), now))).toEqual([
      {
        kind: "moved",
        names: { was: "Curious Otter", now: "Jovial Marten" },
        figure,
      },
    ]);
  });

  it("draws the joined row with the reader's figure and name", () => {
    const change = noted(stateOf("entered", FOUR_A));
    expect(quietRowsOf(inputOf(change, FOUR_A))).toEqual([
      {
        kind: "joined",
        name: "Curious Otter",
        figure: memberCue(ROOM_A, READER),
      },
    ]);
  });

  it("stands while the log holds only the lines known when the change was noted, its own line's state changing in place, or lines dropped from the front", () => {
    const input = inputOf(noted(stateOf("entered", FOUR_A)), FOUR_A);
    expect(quietRowsOf({ ...input, entries: LOG })).not.toBeNull();
    const refused: LogEntry = {
      kind: "refused",
      token: "own1",
      text: "made up",
      code: "TOO_FAST",
      roomId: ROOM_A,
    };
    expect(
      quietRowsOf({ ...input, entries: [LOG[0] ?? refused, refused] }),
    ).not.toBeNull();
    expect(quietRowsOf({ ...input, entries: [] })).not.toBeNull();
  });

  it("ends at a message the log did not hold, whatever its time", () => {
    const input = inputOf(noted(stateOf("entered", FOUR_A)), FOUR_A);
    // Sent before the change by its time, yet new to the log: the clock does not decide.
    const late = delivered("1794387600000-41", NOW_MS - 60_000);
    expect(quietRowsOf({ ...input, entries: [...LOG, late] })).toBeNull();
  });

  it("ends at a poll's line the log did not hold", () => {
    const input = inputOf(noted(stateOf("entered", FOUR_A)), FOUR_A);
    const poll: LogEntry = {
      kind: "marker",
      key: "poll:p1",
      marker: {
        code: "pollOpened",
        pollId: "p1",
        question: "made up?",
        creator: HERON.memberKey,
      },
    };
    expect(quietRowsOf({ ...input, entries: [...LOG, poll] })).toBeNull();
  });

  it("ends at the reader's own new line", () => {
    const input = inputOf(noted(stateOf("entered", FOUR_A)), FOUR_A);
    const own: LogEntry = {
      kind: "pending",
      token: "own2",
      text: "made up",
      roomId: ROOM_A,
    };
    expect(quietRowsOf({ ...input, entries: [...LOG, own] })).toBeNull();
  });

  it("draws nothing for rows told in another room, or with nothing told", () => {
    const change = noted(stateOf("entered", FOUR_A));
    expect(
      quietRowsOf(inputOf(change, room(ROOM_B, FOUR_A.members))),
    ).toBeNull();
    expect(quietRowsOf(inputOf(NO_CHANGE, FOUR_A))).toBeNull();
  });
});

describe("roomEndedOf", () => {
  const ended = noted(stateOf("entered", FOUR_A), stateOf("left", null));

  it("stands in place of the page with nobody near, with its sentence and connection's line", () => {
    const nobodyNear = beforeRoomOf({
      summary: "chat.noRoom",
      reportStatus: { kind: "unavailable" },
      connectionState: "reconnecting",
      canOpenSettings: false,
      canAskLocationAgain: false,
      isAskingLocationAgain: false,
    });
    expect(roomEndedOf(ended, nobodyNear)).toEqual({
      headline: "change.roomEnded",
      was: { figure: memberCue(ROOM_A, READER), name: "Curious Otter" },
      sub: "report.unavailable",
      connection: nobodyNear.connection,
    });
  });

  it("stands on no other page with no room, and not before a room ended", () => {
    const looking = beforeRoomOf({
      summary: "chat.unknownRoom",
      reportStatus: { kind: "tooRough" },
      connectionState: "connected",
      canOpenSettings: false,
      canAskLocationAgain: false,
      isAskingLocationAgain: false,
    });
    expect(roomEndedOf(ended, looking)).toBeNull();
    const nobodyNear = beforeRoomOf({
      summary: "chat.noRoom",
      reportStatus: { kind: "reported" },
      connectionState: "connected",
      canOpenSettings: false,
      canAskLocationAgain: false,
      isAskingLocationAgain: false,
    });
    expect(roomEndedOf(noted(stateOf("left", null)), nobodyNear)).toBeNull();
  });
});

describe("followRoomChanges", () => {
  /**
   * The record from `start`, following a fake client's pushes with the lines
   * of `drawn` known. As React does with a state's updates, each step is held
   * until the page draws, `now()`, and then applied in order.
   */
  function follow(start: RoomChange, drawn: readonly LogEntry[]) {
    const pushes = fakePushes();
    let change = start;
    let held: ((change: RoomChange) => RoomChange)[] = [];
    let known = lineKeysOf(drawn);
    const stop = followRoomChanges(
      pushes.client,
      {
        keys: () => known,
        delivered: (id) => {
          known = new Set(known).add(id);
        },
      },
      (step) => {
        held.push(step);
      },
    );
    const now = () => {
      change = held.reduce((was, step) => step(was), change);
      held = [];
      return change;
    };
    return { pushes, now, stop };
  }

  const TWO_A = room(ROOM_A, [HERON, OTTER]);
  const THREE_A = room(ROOM_A, [HERON, WREN, OTTER]);

  it("notes two pushes handled before one drawing, each against the one before, so a merge is not told again as arrivals", () => {
    const before = stateOf("reply", TWO_A);
    const { pushes, now } = follow(noted(before), LOG);
    const merge = stateOf(
      "members",
      room(ROOM_A, [HERON, WREN, PANDA, OTTER]),
      {
        arrived: [WREN.memberKey, PANDA.memberKey],
        joined: [{ fromRoomId: ROOM_C, count: 2 }],
      },
    );
    const renamed = stateOf(
      "members",
      room(ROOM_A, [{ ...HERON, nickname: "Calm Egret" }, WREN, PANDA, OTTER]),
    );
    pushes.push("room:state", merge);
    pushes.push("room:state", renamed);
    expect(now().last).toBe(renamed);
    expect(now().quiet).toBeNull();
    // The page then draws the screen's room state, the second push: noted already, so passed over.
    expect(noteRoomState(now(), renamed, KNOWN)).toBe(now());
    // Noted only as the screen drew it, the second push alone would tell the merge's arrivals.
    expect(noted(before, renamed).quiet?.change).toEqual({
      kind: "members",
      arrived: [WREN.memberKey, PANDA.memberKey],
      left: [],
    });
  });

  it("ends the rows at a message delivered after a pushed change, before the page draws, and not at one delivered before it", () => {
    const before = stateOf("reply", TWO_A);
    const arrival = stateOf("members", THREE_A);
    const message = messageOf("1794387600000-41", NOW_MS);
    const entries = [...LOG, delivered(message.id, message.sentAtMs)];

    const after = follow(noted(before), LOG);
    after.pushes.push("room:state", arrival);
    after.pushes.push("message:delivered", message);
    expect(
      quietRowsOf({ ...inputOf(after.now(), THREE_A), entries }),
    ).toBeNull();

    const first = follow(noted(before), LOG);
    first.pushes.push("message:delivered", message);
    first.pushes.push("room:state", arrival);
    expect(
      quietRowsOf({ ...inputOf(first.now(), THREE_A), entries }),
    ).toMatchObject([{ kind: "arrived", names: ["Lucky Wren"] }]);
  });

  it("notes nothing once stopped", () => {
    const before = stateOf("reply", TWO_A);
    const { pushes, now, stop } = follow(noted(before), LOG);
    stop();
    pushes.push("room:state", stateOf("members", THREE_A));
    expect(now().last).toBe(before);
  });
});

describe("the sentences of a change", () => {
  it("says only that the reader is no longer in a room, since the phone cannot tell why", () => {
    expect(say("change.roomEnded")).toBe("You're no longer in a room.");
  });

  it("says who came and went by name, by two names, or by their count", () => {
    expect(say("change.arrived", { names: ["Calm Heron"], count: 1 })).toBe(
      "Calm Heron arrived.",
    );
    expect(
      say("change.left", { names: ["Calm Heron", "Lucky Wren"], count: 2 }),
    ).toBe("Calm Heron and Lucky Wren left.");
    expect(say("change.arrived", { names: null, count: 5 })).toBe(
      "5 people arrived.",
    );
    expect(say("change.left", { names: null, count: 1 })).toBe(
      "1 person left.",
    );
  });

  it("says how many others there are, in words for one", () => {
    expect(say("change.joined", { others: 1 })).toBe(
      "You're in a room with one other person.",
    );
    expect(say("change.joined", { others: 5 })).toBe(
      "You're in a room with 5 other people.",
    );
  });
});

describe("the change, as the room page's model carries it", () => {
  /** The page's inputs in `state`'s room, with `change` noted. */
  function pageInputs(state: RoomState, change: RoomChange): RoomPageInputs {
    return {
      connectionState: "connected",
      roomState: state,
      reportStatus: { kind: "reported" },
      entries: [],
      seen: rememberNicknames(NO_NICKNAMES_SEEN, state.room, []),
      hide: SHOW_EVERYTHING,
      listening: NOT_YET_LISTENING,
      another: { canAsk: true, isAsking: false, result: null },
      filter: UNREAD_CHOICE,
      polls: null,
      draft: "",
      nowMs: NOW_MS,
      open: null,
      list: FIRST_HOLD,
      canOpenSettings: false,
      canAskLocationAgain: false,
      isAskingLocationAgain: false,
      cues: null,
      voice: NO_VOICE,
      silence: NO_SILENCE,
      shouts: null,
      roomName: null,
      isBeforeQuestion: false,
      change,
    };
  }

  it("puts the card in the stack over the foot and the rows at the conversation's foot", () => {
    const state = stateOf("entered", FOUR_A);
    const model = roomPageModel(pageInputs(state, noted(state)));
    expect(model.overlay).toEqual({
      newBelow: null,
      card: { sentence: "change.joined", others: 3, isClosable: true },
    });
    expect(model.transcript?.quiet).toEqual([
      {
        kind: "joined",
        name: "Curious Otter",
        figure: memberCue(ROOM_A, READER),
      },
    ]);
  });

  it("draws the page of a room that ended in place of the page with nobody near", () => {
    const left = stateOf("left", null);
    const model = roomPageModel(
      pageInputs(left, noted(stateOf("entered", FOUR_A), left)),
    );
    expect(model.beforeRoom).toBeNull();
    expect(model.roomEnded).toMatchObject({
      headline: "change.roomEnded",
      was: { name: "Curious Otter" },
    });
    const fresh = roomPageModel(pageInputs(left, noted(left)));
    expect(fresh.roomEnded).toBeNull();
    expect(fresh.beforeRoom?.state).toBe("nobodyNear");
  });

  it("keeps the card, the rows and the conversation when only the draft or the clock changes", () => {
    const state = stateOf("entered", FOUR_A);
    const inputs = pageInputs(state, noted(state));
    const first = nextRoomPage(null, inputs);
    const typed = nextRoomPage(first, { ...inputs, draft: "hello" });
    expect(typed.model.overlay).toBe(first.model.overlay);
    expect(typed.model.transcript).toBe(first.model.transcript);
    const later = nextRoomPage(typed, {
      ...inputs,
      draft: "hello",
      nowMs: NOW_MS + 15_000,
    });
    expect(later.model.bar).not.toBe(typed.model.bar);
    expect(later.model.overlay).toBe(first.model.overlay);
    expect(later.model.transcript).toBe(first.model.transcript);
  });
});
