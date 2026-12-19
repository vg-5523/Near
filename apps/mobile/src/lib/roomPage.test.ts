/**
 * Tests of the room page's model: each part in a room, worked by hand; the
 * same part objects when only the draft, the clock or the scroll changed;
 * every page with no room, by what stands in for the room and the last
 * report; and the clock's step.
 *
 * The figure numbers are worked by hand (FNV-1a of "<room id>|<member key>",
 * mod 930): in room 1794387600000-12, m7 is 660 and m8 is 793.
 */

import { describe, expect, it } from "vitest";
import {
  roomStateOf,
  type OpenPoll,
  type PollsState,
  type Room,
  type RoomState,
  type ShoutState,
} from "@proximity/shared/protocol";
import { say } from "../wording";
import { type BeforeRoomPart } from "./beforeRoomPage";
import { SHOW_EVERYTHING, type WordHider } from "./cussFilter";
import { UNREAD_CHOICE, type FilterChoice } from "./cussFilterChoice";
import { AGE_IN_SECONDS_UNDER_MS, formatAge } from "./format";
import { NOT_YET_LISTENING } from "./listening";
import { FIRST_HOLD, type ListHold } from "./listPlace";
import { memberCue } from "./memberCue";
import { NO_NICKNAMES_SEEN, rememberNicknames } from "./memberList";
import type { LogEntry } from "./messageLog";
import type { ReportStatus } from "./positionKeeper";
import { NO_CHANGE } from "./roomChange";
import {
  NO_SILENCE,
  NO_VOICE,
  MEMBERS_KEY_FIGURES,
  clockStepMs,
  isDenseRoom,
  nextRoomPage,
  roomPageModel,
  type RoomPageInputs,
  type SilenceInputs,
  type RoomPageResult,
} from "./roomPage";
import type { ConnectionState } from "./socketClient";

const ROOM = "1794387600000-12";
const READER = "m7";
const MINUTE_MS = 60_000;
const BEGAN_AT_MS = 1_794_390_000_000;
const NOW_MS = BEGAN_AT_MS + 38 * MINUTE_MS;

const FILTER_ON: FilterChoice = {
  isOn: true,
  changeCount: 0,
  isSaveFailed: false,
};

function roomOf(
  members: readonly (readonly [string, string, boolean])[],
): Room {
  return {
    id: ROOM,
    callSign: "Kilo 7",
    beganAtMs: BEGAN_AT_MS,
    members: members.map(([memberKey, nickname, isLive]) => ({
      memberKey,
      nickname,
      isLive,
    })),
  };
}

const THREE = roomOf([
  ["m7", "Calm Heron", true],
  ["m8", "Lucky Wren", true],
  ["m9", "Bold Otter", false],
]);

function stateOf(room: Room | null, reachM: number | null = 120): RoomState {
  return roomStateOf({ reason: "reply", you: READER, room, reachM });
}

function delivered(id: string, sentAtMs: number): LogEntry {
  return {
    kind: "delivered",
    isOwn: false,
    message: {
      id,
      sentAtMs,
      roomId: ROOM,
      memberKey: "m8",
      nickname: "Lucky Wren",
      text: `text of ${id}`,
      token: `token${id}`,
    },
  };
}

function poll(pollId: string): OpenPoll {
  return {
    pollId,
    question: "Where?",
    answers: [
      { text: "here", count: 0 },
      { text: "there", count: 0 },
    ],
    creator: "m8",
    closesAtMs: NOW_MS + MINUTE_MS,
    yourAnswer: null,
  };
}

function pollsOf(polls: readonly OpenPoll[]): PollsState {
  return {
    roomId: ROOM,
    polls,
    limits: {
      maxOptions: 4,
      maxOpenPolls: 3,
      questionMax: 120,
      answerMax: 40,
      pollLengthMs: 5 * MINUTE_MS,
    },
  };
}

function inputs(change: Partial<RoomPageInputs> = {}): RoomPageInputs {
  const roomState =
    change.roomState === undefined ? stateOf(THREE) : change.roomState;
  return {
    connectionState: "connected",
    roomState,
    reportStatus: { kind: "reported" },
    entries: [],
    seen: rememberNicknames(NO_NICKNAMES_SEEN, roomState?.room ?? null, []),
    hide: SHOW_EVERYTHING,
    listening: NOT_YET_LISTENING,
    another: { canAsk: true, isAsking: false, result: null },
    filter: FILTER_ON,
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
    change: NO_CHANGE,
    ...change,
  };
}

describe("roomPageModel, in a room", () => {
  it("draws the top bar: no name, the age, its gauge and both keys", () => {
    expect(roomPageModel(inputs()).bar).toEqual({
      roomName: null,
      ageMs: 38 * MINUTE_MS,
      gauge: {
        unit: "tenMinutes",
        count: 3,
        pieces: ["tenMinutes"],
        capWidth: 12,
        countSquares: 2,
      },
      nameKey: {
        name: "Calm Heron",
        figure: 660,
        isAsking: false,
        isOpen: false,
      },
      membersKey: {
        hereCount: 2,
        awayCount: 1,
        figures: [793],
        isOpen: false,
      },
    });
  });

  it("draws at most two figures on the members key, of others here, in the room's order", () => {
    const five = roomOf([
      ["m7", "Calm Heron", true],
      ["m8", "Lucky Wren", true],
      ["m9", "Bold Otter", true],
      ["m10", "Quiet Finch", true],
      ["m11", "Warm Magpie", true],
    ]);
    const key = roomPageModel(inputs({ roomState: stateOf(five) })).bar
      ?.membersKey;
    expect(MEMBERS_KEY_FIGURES).toBe(2);
    expect(key?.figures.length).toBe(2);
    expect(key?.figures[0]).toBe(793);
    expect(key?.hereCount).toBe(5);
    expect(key?.awayCount).toBeNull();
  });

  it("never counts the reader away, nor draws their figure on the members key, and counts nobody away as none", () => {
    const asleep = roomOf([
      ["m7", "Calm Heron", false],
      ["m8", "Lucky Wren", true],
    ]);
    const key = roomPageModel(inputs({ roomState: stateOf(asleep) })).bar
      ?.membersKey;
    expect(key).toEqual({
      hereCount: 2,
      awayCount: null,
      figures: [793],
      isOpen: false,
    });
  });

  it("marks the key of the open sheet open", () => {
    const named = roomPageModel(inputs({ open: "name" }));
    expect(named.open).toBe("name");
    expect(named.bar?.nameKey.isOpen).toBe(true);
    expect(named.bar?.membersKey.isOpen).toBe(false);
    expect(
      roomPageModel(inputs({ open: "members" })).bar?.membersKey.isOpen,
    ).toBe(true);
    expect(roomPageModel(inputs({ open: "polls" })).pollsKey?.isOpen).toBe(
      true,
    );
  });

  it("shows on the polls key how many polls are open, or none before the server has said", () => {
    expect(roomPageModel(inputs()).pollsKey).toEqual({
      openCount: null,
      isOpen: false,
    });
    expect(
      roomPageModel(inputs({ polls: pollsOf([poll("a"), poll("b")]) })).pollsKey
        ?.openCount,
    ).toBe(2);
    expect(
      roomPageModel(inputs({ polls: pollsOf([]) })).pollsKey?.openCount,
    ).toBe(0);
  });

  it("gives the members sheet its header's values and every member, the reader never away", () => {
    expect(roomPageModel(inputs()).members).toEqual({
      count: 3,
      callSign: "Kilo 7",
      beganAtMs: BEGAN_AT_MS,
      reachM: 120,
      members: [
        {
          memberKey: "m7",
          nickname: "Calm Heron",
          isReader: true,
          isAway: false,
          isSilenced: false,
          figure: 660,
        },
        {
          memberKey: "m8",
          nickname: "Lucky Wren",
          isReader: false,
          isAway: false,
          isSilenced: false,
          figure: 793,
        },
        expect.objectContaining({
          memberKey: "m9",
          isReader: false,
          isAway: true,
        }),
      ],
      picked: null,
    });
    expect(
      roomPageModel(inputs({ roomState: stateOf(THREE, null) })).members
        ?.reachM,
    ).toBeNull();
  });

  it("gives the name sheet the changes left, and holds its key off with none", () => {
    const withLeft = (left: number) =>
      inputs({
        roomState: { ...stateOf(THREE), renames: { left, allowed: 3 } },
      });
    const first = roomPageModel(withLeft(1));
    expect(first.name).toMatchObject({
      canAsk: true,
      renames: { left: 1, allowed: 3 },
    });
    expect(roomPageModel(withLeft(0)).name).toMatchObject({
      canAsk: false,
      renames: { left: 0, allowed: 3 },
    });
  });

  it("gives the name sheet the reader, the request's state and the filter's row", () => {
    expect(roomPageModel(inputs()).name).toEqual({
      name: "Calm Heron",
      figure: 660,
      canAsk: true,
      renames: null,
      request: null,
      filter: { isOn: true, isSaveFailed: false },
    });
    // A request on its way hides how the one before it ended.
    const asking = roomPageModel(
      inputs({
        another: { canAsk: false, isAsking: true, result: "notDelivered" },
      }),
    );
    expect(asking.name).toMatchObject({
      canAsk: false,
      request: { state: "pending", sentence: "name.asking" },
    });
    expect(asking.bar?.nameKey.isAsking).toBe(true);
    const requestFor = (result: "notDelivered" | "NO_MORE" | "INTERNAL") =>
      roomPageModel(
        inputs({ another: { canAsk: true, isAsking: false, result } }),
      ).name?.request;
    expect(requestFor("notDelivered")).toEqual({
      state: "notDelivered",
      sentence: "chat.another.notDelivered",
    });
    expect(requestFor("NO_MORE")).toEqual({
      state: "refused",
      sentence: "chat.another.NO_MORE",
    });
    expect(requestFor("INTERNAL")).toEqual({
      state: "refused",
      sentence: "chat.another.INTERNAL",
    });
  });

  it("gives the filter's row in each of its states, and none before the choice is read", () => {
    const rowFor = (filter: FilterChoice) =>
      roomPageModel(inputs({ filter })).name?.filter;
    expect(rowFor(UNREAD_CHOICE)).toBeNull();
    expect(
      rowFor({ isOn: false, changeCount: 1, isSaveFailed: false }),
    ).toEqual({ isOn: false, isSaveFailed: false });
    expect(rowFor({ isOn: false, changeCount: 1, isSaveFailed: true })).toEqual(
      { isOn: false, isSaveFailed: true },
    );
  });

  it("stands no strip while connected and reported, and the connection's when it is down", () => {
    expect(roomPageModel(inputs()).strip).toBeNull();
    expect(
      roomPageModel(inputs({ connectionState: "offline" })).strip,
    ).toMatchObject({ tone: "warning", sentence: "connection.offline" });
  });

  it("keeps Send on while reconnecting and turns it off once offline", () => {
    expect(
      roomPageModel(inputs({ connectionState: "reconnecting", draft: "hi" }))
        .composer,
    ).toMatchObject({ line: "room", send: "ready" });
    expect(
      roomPageModel(inputs({ connectionState: "offline", draft: "hi" }))
        .composer,
    ).toMatchObject({ line: "dashed", send: "off" });
  });

  it("says a conversation with no message is empty, a marker alone included", () => {
    expect(roomPageModel(inputs()).transcript).toEqual({
      rows: [],
      tail: null,
      emptySentence: "chat.noMessages",
      quiet: null,
      pull: FIRST_HOLD.pull,
    });
    const markerOnly = roomPageModel(
      inputs({
        entries: [
          {
            kind: "marker",
            key: "joined:1794387600000-9",
            marker: { code: "roomJoined", count: 3 },
          },
        ],
      }),
    ).transcript;
    expect(markerOnly?.emptySentence).toBe("chat.noMessages");
    expect(markerOnly?.rows.length).toBe(1);
    const withMessage = roomPageModel(
      inputs({ entries: [delivered("1-1", NOW_MS - 10 * MINUTE_MS)] }),
    ).transcript;
    expect(withMessage?.emptySentence).toBeNull();
    expect(withMessage?.tail).toEqual({ kind: "silence", ticks: 3 });
  });

  it("draws a room of more than 30 dense", () => {
    expect(isDenseRoom(30)).toBe(false);
    expect(isDenseRoom(31)).toBe(true);
    const many = roomOf(
      Array.from({ length: 31 }, (_, i) => [
        `m${String(i + 7)}`,
        `Member ${String(i)}`,
        true,
      ]),
    );
    const rows = roomPageModel(
      inputs({
        roomState: stateOf(many),
        entries: [delivered("1-1", NOW_MS)],
      }),
    ).transcript?.rows;
    expect(rows?.[0]).toMatchObject({ kind: "message", isDense: true });
  });

  it("draws the server's figure numbers and the room's name where they are given, and the stand-in where a number is not", () => {
    const model = roomPageModel(
      inputs({
        cues: { m7: 1, m8: 2 },
        roomName: "Kilo 7",
        entries: [delivered("1-1", NOW_MS - MINUTE_MS)],
      }),
    );
    const standIn = memberCue(ROOM, "m9");
    expect(model.bar?.roomName).toBe("Kilo 7");
    expect(model.bar?.nameKey.figure).toBe(1);
    expect(model.bar?.membersKey.figures).toEqual([2]);
    expect(model.members?.members.map((member) => member.figure)).toEqual([
      1,
      2,
      standIn,
    ]);
    expect(model.name?.figure).toBe(1);
    expect(model.transcript?.rows[0]).toMatchObject({ figure: 2 });
  });

  it("leaves every later part's place empty, and no page with no room", () => {
    const model = roomPageModel(inputs());
    expect(model.overlay).toEqual({ newBelow: null, card: null });
    expect(model.piles).toBeNull();
    expect(model.roomEnded).toBeNull();
    expect(model.intro).toBeNull();
    expect(model.beforeRoom).toBeNull();
  });
});

/** A rule that shows every text as it is, and counts how often it was asked. */
function countingHide(): {
  readonly hide: WordHider;
  readonly calls: () => number;
} {
  const counted = { calls: 0 };
  return {
    hide: (text) => {
      counted.calls += 1;
      return text;
    },
    calls: () => counted.calls,
  };
}

describe("nextRoomPage, the same parts", () => {
  const lines = [
    delivered("1-1", NOW_MS - 30 * MINUTE_MS),
    delivered("1-2", NOW_MS - 20 * MINUTE_MS),
  ];
  const withLines = inputs({ entries: lines });

  /** The inputs of two lines with a counting rule, the first model, and how often the rule was asked for it. */
  function counting() {
    const counted = countingHide();
    const base = inputs({ entries: lines, hide: counted.hide });
    const first = nextRoomPage(null, base);
    expect(counted.calls()).toBe(lines.length);
    return { counted, base, first, made: counted.calls() };
  }

  it("keeps the rows, and every part but the composer, when only the draft changed", () => {
    const { counted, base, first, made } = counting();
    const next = nextRoomPage(first, { ...base, draft: "hello" });
    expect(counted.calls() - made).toBe(0);
    expect(next.model.transcript?.rows).toBe(first.model.transcript?.rows);
    expect(next.model.transcript).toBe(first.model.transcript);
    expect(next.model.bar).toBe(first.model.bar);
    expect(next.model.members).toBe(first.model.members);
    expect(next.model.name).toBe(first.model.name);
    expect(next.model.strip).toBe(first.model.strip);
    expect(next.model.composer).not.toBe(first.model.composer);
    expect(next.model.composer.send).toBe("ready");
  });

  it("keeps the rows when only the clock changed, and the foot while it reads the same", () => {
    const { counted, base, first, made } = counting();
    const later = nextRoomPage(first, { ...base, nowMs: NOW_MS + 15_000 });
    expect(later.model.transcript?.rows).toBe(first.model.transcript?.rows);
    expect(later.model.transcript).toBe(first.model.transcript);
    expect(later.model.bar).not.toBe(first.model.bar);
    expect(later.model.bar?.ageMs).toBe(38 * MINUTE_MS + 15_000);
    const muchLater = nextRoomPage(later, {
      ...base,
      nowMs: NOW_MS + 60 * MINUTE_MS,
    });
    expect(counted.calls() - made).toBe(0);
    expect(muchLater.model.transcript?.rows).toBe(first.model.transcript?.rows);
    expect(muchLater.model.transcript?.tail).toEqual({
      kind: "silence",
      ticks: 6,
    });
  });

  it("keeps the whole model when only the scroll changed and the count below did not", () => {
    const { counted, base, first, made } = counting();
    const scrolled = nextRoomPage(first, {
      ...base,
      list: {
        place: { kind: "older", lastKeyInView: "1-1", lastSeenKey: "1-2" },
        pull: base.list.pull,
      },
    });
    expect(counted.calls() - made).toBe(0);
    expect(scrolled.model).toBe(first.model);
    const further = nextRoomPage(scrolled, {
      ...base,
      list: {
        place: { kind: "older", lastKeyInView: "1-2", lastSeenKey: "1-2" },
        pull: base.list.pull,
      },
    });
    expect(further.model).toBe(first.model);
  });

  it("makes the conversation's part again, its rows kept, when the page sends the list", () => {
    const { counted, base, first, made } = counting();
    const pulled: ListHold = {
      place: { kind: "newest" },
      pull: { count: 1, toKey: null },
    };
    const sent = nextRoomPage(first, { ...base, list: pulled });
    expect(counted.calls() - made).toBe(0);
    expect(sent.model.transcript).not.toBe(first.model.transcript);
    expect(sent.model.transcript?.rows).toBe(first.model.transcript?.rows);
    expect(sent.model.transcript?.pull).toBe(pulled.pull);
    expect(sent.model.bar).toBe(first.model.bar);
  });

  it("counts in the stack over the foot the messages that arrived below the newest row seen, and keeps the stack while the count is the same", () => {
    const list: ListHold = {
      place: { kind: "older", lastKeyInView: "1-1", lastSeenKey: "1-2" },
      pull: { count: 0, toKey: null },
    };
    const reading = nextRoomPage(null, { ...withLines, list });
    expect(reading.model.overlay).toEqual({ newBelow: null, card: null });
    const arrived = nextRoomPage(reading, {
      ...withLines,
      list,
      entries: [...lines, delivered("1-3", NOW_MS), delivered("1-4", NOW_MS)],
    });
    expect(arrived.model.overlay).toEqual({ newBelow: 2, card: null });
    const readDown: ListHold = {
      place: { kind: "older", lastKeyInView: "1-2", lastSeenKey: "1-2" },
      pull: list.pull,
    };
    const scrolled = nextRoomPage(arrived, {
      ...withLines,
      list: readDown,
      entries: [...lines, delivered("1-3", NOW_MS), delivered("1-4", NOW_MS)],
    });
    expect(scrolled.model.overlay).toBe(arrived.model.overlay);
    const atNewest = nextRoomPage(scrolled, {
      ...withLines,
      entries: [...lines, delivered("1-3", NOW_MS), delivered("1-4", NOW_MS)],
    });
    expect(atNewest.model.overlay).toEqual({ newBelow: null, card: null });
    expect(
      roomPageModel(inputs({ roomState: stateOf(null), list })).overlay,
    ).toBeNull();
  });

  it("makes the rows again when the log's lines change, keeping the rows that did not", () => {
    const first = nextRoomPage(null, withLines);
    const arrived = nextRoomPage(first, {
      ...withLines,
      entries: [...withLines.entries, delivered("1-3", NOW_MS)],
    });
    const before = first.model.transcript?.rows ?? [];
    const after = arrived.model.transcript?.rows ?? [];
    expect(after).not.toBe(before);
    expect(after.slice(0, before.length)).toEqual(before);
    before.forEach((row, i) => {
      expect(after[i]).toBe(row);
    });
  });

  it("makes the rows and the room's parts again when the figure numbers change", () => {
    const first = nextRoomPage(null, withLines);
    const numbered = nextRoomPage(first, { ...withLines, cues: { m8: 2 } });
    expect(numbered.model.transcript?.rows).not.toBe(
      first.model.transcript?.rows,
    );
    expect(numbered.model.transcript?.rows[0]).toMatchObject({ figure: 2 });
    expect(numbered.model.bar?.membersKey.figures).toEqual([2]);
    expect(
      numbered.model.members?.members.find(
        (member) => member.memberKey === "m8",
      )?.figure,
    ).toBe(2);
    const named = nextRoomPage(first, { ...withLines, roomName: "Kilo 7" });
    expect(named.model.bar?.roomName).toBe("Kilo 7");
    expect(named.model.transcript?.rows).toBe(first.model.transcript?.rows);
  });

  it("offers Try again under a failed line while a message can go, keeps the rows through a drop's first seconds, and takes it away offline or stopped", () => {
    const counted = countingHide();
    const failed = inputs({
      entries: [
        ...lines,
        { kind: "notDelivered", token: "t", text: "lost", roomId: ROOM },
      ],
      hide: counted.hide,
    });
    const tryAgainOf = (result: RoomPageResult) =>
      result.model.transcript?.rows.flatMap((row) =>
        row.kind === "message" ? [row.tryAgainWord !== null] : [],
      );
    const connected = nextRoomPage(null, failed);
    expect(tryAgainOf(connected)).toEqual([false, false, true]);
    const made = counted.calls();
    const reconnecting = nextRoomPage(connected, {
      ...failed,
      connectionState: "reconnecting",
    });
    expect(counted.calls() - made).toBe(0);
    expect(reconnecting.model.transcript?.rows).toBe(
      connected.model.transcript?.rows,
    );
    const offline = nextRoomPage(reconnecting, {
      ...failed,
      connectionState: "offline",
    });
    expect(tryAgainOf(offline)).toEqual([false, false, false]);
    const replaced = nextRoomPage(offline, {
      ...failed,
      connectionState: "replaced",
    });
    expect(tryAgainOf(replaced)).toEqual([false, false, false]);
    expect(tryAgainOf(nextRoomPage(replaced, failed))).toEqual([
      false,
      false,
      true,
    ]);
  });

  it("makes the rows again when the hiding rule changes", () => {
    const first = nextRoomPage(null, withLines);
    const hidden = nextRoomPage(first, {
      ...withLines,
      hide: (text) => text.toUpperCase(),
    });
    expect(hidden.model.transcript?.rows).not.toBe(
      first.model.transcript?.rows,
    );
    expect(hidden.model.transcript?.rows[0]).toMatchObject({
      text: "TEXT OF 1-1",
    });
  });
});

describe("roomPageModel, with no room", () => {
  /** The page with no room for a last report of `kind`, before any room state. */
  function before(
    reportStatus: ReportStatus,
    change: Partial<RoomPageInputs> = {},
  ): BeforeRoomPart | null {
    return roomPageModel(inputs({ roomState: null, reportStatus, ...change }))
      .beforeRoom;
  }

  it("draws no part of a room, and the composer on the reader's thread", () => {
    const model = roomPageModel(
      inputs({
        roomState: null,
        reportStatus: { kind: "starting" },
        open: "members",
      }),
    );
    expect(model).toMatchObject({
      bar: null,
      pollsKey: null,
      strip: null,
      transcript: null,
      overlay: null,
      members: null,
      name: null,
      open: null,
    });
    expect(model.composer).toMatchObject({
      line: "dotted",
      send: "off",
      hint: "composer.noRoom",
    });
  });

  it("looks while a room state may come: starting, with the connection's line", () => {
    expect(before({ kind: "starting" })).toEqual({
      state: "looking",
      headline: "report.starting",
      sub: "chat.waiting",
      connection: { sentence: "connection.connected", square: "sent" },
      key: null,
    });
  });

  it("looks while a room state may come: reported, and not answered", () => {
    expect(before({ kind: "reported" })).toEqual({
      state: "looking",
      headline: "chat.waiting",
      sub: null,
      connection: null,
      key: null,
    });
    expect(
      before({ kind: "notDelivered" }, { connectionState: "reconnecting" }),
    ).toEqual({
      state: "looking",
      headline: "report.notDelivered",
      sub: "chat.waiting",
      connection: { sentence: "connection.reconnecting", square: "pending" },
      key: null,
    });
  });

  it("stands refused when the permission was refused, its key only where settings can open", () => {
    expect(before({ kind: "permissionRefused" })).toEqual({
      state: "refused",
      headline: "report.permissionRefused",
      sub: null,
      connection: null,
      key: null,
    });
    expect(
      before({ kind: "permissionRefused" }, { canOpenSettings: true })?.key,
    ).toBe("openSettings");
  });

  it("offers Try again on the refused pages in a browser, with the browser's words", () => {
    const web = { canAskLocationAgain: true };
    expect(before({ kind: "permissionRefused" }, web)).toEqual({
      state: "refused",
      headline: "report.permissionRefusedInBrowser",
      sub: null,
      connection: null,
      key: "askLocationAgain",
    });
    expect(before({ kind: "needsPrecise" }, web)).toMatchObject({
      headline: "report.needsPreciseInBrowser",
      key: "askLocationAgain",
    });
    expect(say("report.permissionRefusedInBrowser")).toBe(
      "The app can't put you in a room without your location. Allow location for this site in your browser, then press Try again.",
    );
  });

  it("turns Try again off while its report is on its way", () => {
    expect(
      before(
        { kind: "permissionRefused" },
        { canAskLocationAgain: true, isAskingLocationAgain: true },
      )?.key,
    ).toBe("askingLocationAgain");
  });

  it("offers no Try again on a phone, nor off the refused pages", () => {
    expect(before({ kind: "permissionRefused" })).toMatchObject({
      headline: "report.permissionRefused",
      key: null,
    });
    expect(
      before({ kind: "permissionRefused" }, { canOpenSettings: true })?.key,
    ).toBe("openSettings");
    for (const status of [
      { kind: "unavailable" },
      { kind: "tooRough" },
      { kind: "starting" },
    ] as const) {
      expect(before(status, { canAskLocationAgain: true })?.key).toBeNull();
    }
  });

  it("stands with no position when the phone found none", () => {
    expect(before({ kind: "unavailable" }, { canOpenSettings: true })).toEqual({
      state: "noPosition",
      headline: "report.unavailable",
      sub: null,
      connection: null,
      key: null,
    });
  });

  it("stands too rough with no position, never nobody near, with a room state or without", () => {
    const expected: BeforeRoomPart = {
      state: "noPosition",
      headline: "report.tooRough",
      sub: null,
      connection: null,
      key: null,
    };
    expect(before({ kind: "tooRough" })).toEqual(expected);
    expect(
      before({ kind: "tooRough" }, { roomState: stateOf(null, null) }),
    ).toEqual(expected);
  });

  it("stands needs precise with refused, the same key serving it", () => {
    expect(
      before({ kind: "needsPrecise" }, { roomState: stateOf(null, null) }),
    ).toEqual({
      state: "refused",
      headline: "report.needsPrecise",
      sub: null,
      connection: null,
      key: null,
    });
    expect(
      before({ kind: "needsPrecise" }, { canOpenSettings: true })?.key,
    ).toBe("openSettings");
  });

  it("frames anything else as looking, with the report's sentence over the room's", () => {
    expect(before({ kind: "refused", code: "INVALID_PAYLOAD" })).toEqual({
      state: "looking",
      headline: "report.refused",
      sub: "chat.unknownRoom",
      connection: null,
      key: null,
    });
    expect(
      before({ kind: "notConfigured" }, { connectionState: null }),
    ).toEqual({
      state: "looking",
      headline: "report.notConfigured",
      sub: "chat.unknownRoom",
      connection: {
        sentence: "connection.notConfigured",
        square: "notDelivered",
      },
      key: null,
    });
  });

  it("frames a stopped connection as looking, its own line saying why", () => {
    expect(before({ kind: "stopped" }, { connectionState: "stopped" })).toEqual(
      {
        state: "looking",
        headline: "chat.unknownRoom",
        sub: null,
        connection: { sentence: "connection.stopped", square: "notDelivered" },
        key: null,
      },
    );
    expect(
      before({ kind: "starting" }, { connectionState: "replaced" }),
    ).toEqual({
      state: "looking",
      headline: "report.starting",
      sub: "chat.unknownRoom",
      connection: { sentence: "connection.replaced", square: "notDelivered" },
      key: null,
    });
  });

  it("says nobody is near with a room state and no room, whatever the report", () => {
    const nobody = { roomState: stateOf(null, null) };
    expect(before({ kind: "reported" }, nobody)).toEqual({
      state: "nobodyNear",
      headline: "chat.noRoom",
      sub: null,
      connection: null,
      key: null,
    });
    expect(before({ kind: "starting" }, nobody)).toMatchObject({
      sub: null,
      connection: null,
    });
    expect(
      before(
        { kind: "unavailable" },
        { ...nobody, connectionState: "offline" },
      ),
    ).toEqual({
      state: "nobodyNear",
      headline: "chat.noRoom",
      sub: "report.unavailable",
      connection: { sentence: "connection.offline", square: "notDelivered" },
      key: null,
    });
  });

  it("keeps the report's sentence under nobody near, as the plain page says it", () => {
    const nobody = { roomState: stateOf(null, null), canOpenSettings: true };
    expect(before({ kind: "permissionRefused" }, nobody)).toEqual({
      state: "nobodyNear",
      headline: "chat.noRoom",
      sub: "report.permissionRefused",
      connection: null,
      key: null,
    });
    expect(before({ kind: "unavailable" }, nobody)?.sub).toBe(
      "report.unavailable",
    );
    expect(before({ kind: "notDelivered" }, nobody)?.sub).toBe(
      "report.notDelivered",
    );
  });

  it("names only sentences the wording has", () => {
    const reports: readonly ReportStatus[] = [
      { kind: "starting" },
      { kind: "reported" },
      { kind: "permissionRefused" },
      { kind: "unavailable" },
      { kind: "tooRough" },
      { kind: "needsPrecise" },
      { kind: "notDelivered" },
      { kind: "refused", code: "INVALID_PAYLOAD" },
      { kind: "notConfigured" },
      { kind: "stopped" },
    ];
    const connections: readonly (ConnectionState | null)[] = [
      null,
      "connected",
      "reconnecting",
      "offline",
      "replaced",
      "stopped",
    ];
    for (const reportStatus of reports) {
      for (const connectionState of connections) {
        const page = before(reportStatus, { connectionState });
        expect(page).not.toBeNull();
        if (page !== null) {
          expect(say(page.headline)).not.toBe("");
          expect(page.sub === null ? "-" : say(page.sub)).not.toBe("");
          expect(
            page.connection === null ? "-" : say(page.connection.sentence),
          ).not.toBe("");
        }
      }
    }
  });
});

describe("roomPageModel, before the location question", () => {
  const starting = inputs({
    roomState: null,
    reportStatus: { kind: "starting" },
  });

  it("stands the first screen only while the reader is before the question", () => {
    expect(
      roomPageModel({ ...starting, isBeforeQuestion: true }).intro,
    ).toEqual({
      headline: "intro.headline",
      sentences: ["intro.uses", "intro.sees"],
      promise: "intro.promise",
      goOn: "intro.continue",
    });
    expect(roomPageModel(starting).intro).toBeNull();
  });

  it("names the app in its headline, and only sentences the wording has", () => {
    const intro = roomPageModel({ ...starting, isBeforeQuestion: true }).intro;
    expect(intro).not.toBeNull();
    if (intro !== null) {
      expect(say(intro.headline)).toBe(
        "Near puts you in a chat with the people around you.",
      );
      for (const code of [...intro.sentences, intro.promise, intro.goOn]) {
        expect(say(code)).not.toBe("");
      }
    }
  });

  it("keeps the whole model while the first screen stays, and drops only it when the reader goes on", () => {
    const first = nextRoomPage(null, { ...starting, isBeforeQuestion: true });
    const again = nextRoomPage(first, { ...starting, isBeforeQuestion: true });
    expect(again.model).toBe(first.model);
    const on = nextRoomPage(again, starting);
    expect(on.model.intro).toBeNull();
    expect(on.model.beforeRoom).toBe(first.model.beforeRoom);
    expect(on.model.composer).toBe(first.model.composer);
  });
});

describe("clockStepMs", () => {
  it("steps each second while the room's age reads in seconds, and each fifteen after", () => {
    expect(AGE_IN_SECONDS_UNDER_MS).toBe(60_000);
    expect(clockStepMs(0)).toBe(1_000);
    expect(clockStepMs(59_999)).toBe(1_000);
    expect(formatAge(59_999)).toBe("59 seconds");
    expect(clockStepMs(60_000)).toBe(15_000);
    expect(formatAge(60_000)).toBe("1 minute");
    expect(clockStepMs(3 * 24 * 60 * MINUTE_MS)).toBe(15_000);
  });

  it("does not step with no room", () => {
    expect(clockStepMs(null)).toBeNull();
  });
});

describe("roomPageModel's voice memos", () => {
  const waiting = {
    phase: "waiting",
    durationMs: 9_000,
    bars: [],
    isAtMax: false,
  } as const;

  it("draws the composer with Record in it, and the bar only with a recording", () => {
    const canRecord = { ...NO_VOICE, canRecord: true };
    const still = roomPageModel(inputs({ voice: canRecord }));
    expect(still.composer.send).toBe("record");
    expect(still.voice).toEqual({ bar: null, notice: null });
    const going = roomPageModel(
      inputs({ voice: { ...canRecord, recording: waiting } }),
    );
    expect(going.voice.bar).toBe(waiting);
  });

  it("tells of a discarded recording with no room too", () => {
    const notice = { code: "roomChanged" } as const;
    const model = roomPageModel(
      inputs({ roomState: stateOf(null), voice: { ...NO_VOICE, notice } }),
    );
    expect(model.voice.notice).toBe(notice);
    expect(model.composer.send).toBe("off");
  });

  it("keeps the rows while only the recording changes", () => {
    const first = nextRoomPage(null, inputs());
    const second = nextRoomPage(first, {
      ...inputs(),
      voice: { ...NO_VOICE, recording: waiting },
    });
    expect(second.model.voice).not.toBe(first.model.voice);
    expect(second.model.composer).toBe(first.model.composer);
  });
});

describe("roomPageModel, silencing a member", () => {
  function picking(
    change: Partial<SilenceInputs>,
    page: Partial<RoomPageInputs> = {},
  ) {
    return roomPageModel(
      inputs({ ...page, silence: { ...NO_SILENCE, ...change } }),
    ).members;
  }

  it("marks who is silenced, and gives the member picked with the request for them", () => {
    const members = picking({ silenced: new Set(["m8"]), picked: "m8" });
    expect(
      members?.members.map(({ memberKey, isSilenced }) => [
        memberKey,
        isSilenced,
      ]),
    ).toEqual([
      ["m7", false],
      ["m8", true],
      ["m9", false],
    ]);
    expect(members?.picked).toMatchObject({
      memberKey: "m8",
      nickname: "Lucky Wren",
      isSilenced: true,
      request: null,
      canAsk: true,
    });
  });

  it("picks neither the reader nor somebody who has left", () => {
    expect(picking({ picked: READER })?.picked).toBeNull();
    expect(picking({ picked: "m99" })?.picked).toBeNull();
  });

  it("holds the key off while a request is out or nothing can go, and tells a failure only of the member it was for", () => {
    const asking = { memberKey: "m8", isAsking: true, isFailed: false };
    const failed = { memberKey: "m8", isAsking: false, isFailed: true };
    expect(picking({ picked: "m8", silencing: asking })?.picked).toMatchObject({
      request: "asking",
      canAsk: false,
    });
    expect(picking({ picked: "m9", silencing: failed })?.picked).toMatchObject({
      request: null,
      canAsk: true,
    });
    expect(picking({ picked: "m8", silencing: failed })?.picked?.request).toBe(
      "failed",
    );
    expect(
      picking({ picked: "m8" }, { connectionState: "offline" })?.picked?.canAsk,
    ).toBe(false);
  });
});

describe("roomPageModel, shouts and the people about", () => {
  const SHOUTS: ShoutState = {
    roomId: ROOM,
    isOn: true,
    maxLength: 140,
    radiusM: 1_000,
    cooldownMs: 600_000,
    nextAtMs: null,
  };

  it("has a shout's page only in a room whose server takes them", () => {
    expect(roomPageModel(inputs({ shouts: SHOUTS })).shout).toMatchObject({
      state: SHOUTS,
      canSend: true,
    });
    expect(
      roomPageModel(inputs({ shouts: SHOUTS, connectionState: "offline" }))
        .shout?.canSend,
    ).toBe(false);
    expect(roomPageModel(inputs()).shout).toBeNull();
    expect(
      roomPageModel(inputs({ shouts: SHOUTS, roomState: stateOf(null) })).shout,
    ).toBeNull();
  });

  it("tells the band of people about only where it says nobody is near", () => {
    const alone = { ...stateOf(null), nearby: "some" } as const;
    expect(roomPageModel(inputs({ roomState: alone })).nearby).toBe("some");
    expect(roomPageModel(inputs({ roomState: null })).nearby).toBeNull();
    expect(roomPageModel(inputs()).nearby).toBeNull();
  });
});
