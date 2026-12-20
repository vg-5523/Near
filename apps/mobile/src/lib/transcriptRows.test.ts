/**
 * Tests of the conversation's rows: heads and times, silences between lines
 * with times and none before an unsent line, a not-heard stretch in place of
 * a silence, a marker as a row, the text as the reader is shown it, each
 * figure from the reader's room now, the same row objects when nothing of
 * theirs changed, and the row at the foot.
 *
 * The figure numbers are worked by hand (FNV-1a of "<room id>|<member key>",
 * mod 930): in room 1794387600000-12, m7 is 660 and m8 is 793; in room
 * 1794387600000-13, m7 is 403.
 */

import { describe, expect, it } from "vitest";
import { SHOW_EVERYTHING } from "./cussFilter";
import {
  NOT_YET_LISTENING,
  listeningReducer,
  type Listening,
} from "./listening";
import { memberCue } from "./memberCue";
import type { SeenNicknames } from "./memberList";
import type { LogEntry, LogMarker } from "./messageLog";
import {
  transcriptRows,
  transcriptTail,
  type MessageRow,
  type TranscriptInput,
  type TranscriptRow,
} from "./transcriptRows";
import { voiceMemo } from "./voice.testing";

const ROOM = "1794387600000-12";
const MERGED_INTO = "1794387600000-13";
const READER = "m7";
const OTHER = "m8";
const READER_NAME = "Calm Heron";
const OTHER_NAME = "Lucky Wren";

const SECOND_MS = 1_000;
const MINUTE_MS = 60 * SECOND_MS;
const T0 = 1_794_390_000_000;

const SEEN: SeenNicknames = {
  roomId: ROOM,
  roomIds: new Set([ROOM]),
  byKey: new Map([
    [READER, READER_NAME],
    [OTHER, OTHER_NAME],
  ]),
};

function delivered(
  id: string,
  sentAtMs: number,
  memberKey: string,
  change: {
    readonly roomId?: string;
    readonly text?: string;
    readonly isOwn?: boolean;
  } = {},
): LogEntry {
  return {
    kind: "delivered",
    isOwn: change.isOwn ?? memberKey === READER,
    message: {
      id,
      sentAtMs,
      roomId: change.roomId ?? ROOM,
      memberKey,
      nickname: memberKey === READER ? READER_NAME : OTHER_NAME,
      text: change.text ?? `text of ${id}`,
      token: `token${id}`,
    },
  };
}

function pending(token: string): LogEntry {
  return { kind: "pending", token, text: `text of ${token}`, roomId: ROOM };
}

function input(
  entries: readonly LogEntry[],
  change: Partial<TranscriptInput> = {},
): TranscriptInput {
  return {
    entries,
    roomId: ROOM,
    you: READER,
    readerName: READER_NAME,
    seen: SEEN,
    hide: SHOW_EVERYTHING,
    isDense: false,
    listening: NOT_YET_LISTENING,
    cues: null,
    playing: null,
    canSend: true,
    ...change,
  };
}

/** The message rows of `rows`. */
function messages(rows: readonly TranscriptRow[]): readonly MessageRow[] {
  return rows.filter((row): row is MessageRow => row.kind === "message");
}

/** A record with the connection down from `fromMs` to `toMs`, or still down. */
function downBetween(fromMs: number, toMs: number | null): Listening {
  const up = listeningReducer(NOT_YET_LISTENING, {
    type: "connection",
    state: "connected",
    atMs: 0,
  });
  const down = listeningReducer(up, {
    type: "connection",
    state: "reconnecting",
    atMs: fromMs,
  });
  return toMs === null
    ? down
    : listeningReducer(down, {
        type: "connection",
        state: "connected",
        atMs: toMs,
      });
}

describe("transcriptRows, heads, names, figures and times", () => {
  it("heads the first message and each change of sender, and times the first", () => {
    const rows = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        delivered("1-2", T0 + 10 * SECOND_MS, OTHER),
        delivered("1-3", T0 + 20 * SECOND_MS, READER),
        pending("p1"),
      ]),
    );
    expect(rows).toEqual([
      {
        kind: "message",
        key: "1-1",
        listKey: "1-1",
        sender: OTHER,
        isOwn: false,
        isHead: true,
        isDense: false,
        name: OTHER_NAME,
        figure: 793,
        sentAtMs: T0,
        isTimeShown: true,
        text: "text of 1-1",
        voiceMs: null,
        voiceBars: null,
        voicePhase: null,
        state: null,
        stateSentence: null,
        tryAgainWord: null,
        beforeJoin: null,
      },
      {
        kind: "message",
        key: "1-2",
        listKey: "1-2",
        sender: OTHER,
        isOwn: false,
        isHead: false,
        isDense: false,
        name: OTHER_NAME,
        figure: 793,
        sentAtMs: T0 + 10 * SECOND_MS,
        isTimeShown: false,
        text: "text of 1-2",
        voiceMs: null,
        voiceBars: null,
        voicePhase: null,
        state: null,
        stateSentence: null,
        tryAgainWord: null,
        beforeJoin: null,
      },
      {
        kind: "message",
        key: "1-3",
        listKey: "token1-3",
        sender: READER,
        isOwn: true,
        isHead: true,
        isDense: false,
        name: READER_NAME,
        figure: 660,
        sentAtMs: T0 + 20 * SECOND_MS,
        isTimeShown: false,
        text: "text of 1-3",
        voiceMs: null,
        voiceBars: null,
        voicePhase: null,
        state: null,
        stateSentence: null,
        tryAgainWord: null,
        beforeJoin: null,
      },
      {
        kind: "message",
        key: "p1",
        listKey: "p1",
        sender: READER,
        isOwn: true,
        isHead: false,
        isDense: false,
        name: READER_NAME,
        figure: 660,
        sentAtMs: null,
        isTimeShown: false,
        text: "text of p1",
        voiceMs: null,
        voiceBars: null,
        voicePhase: null,
        state: "pending",
        stateSentence: "chat.pending",
        tryAgainWord: null,
        beforeJoin: null,
      },
    ]);
  });

  it("gives each of the reader's lines not yet delivered its state and sentence", () => {
    const rows = messages(
      transcriptRows(
        input([
          { kind: "sent", token: "s", text: "a", roomId: ROOM },
          { kind: "notDelivered", token: "n", text: "b", roomId: ROOM },
          {
            kind: "refused",
            token: "r",
            text: "c",
            code: "TOO_FAST",
            roomId: ROOM,
          },
        ]),
      ),
    );
    expect(rows.map((row) => [row.state, row.stateSentence])).toEqual([
      ["sent", "chat.sent"],
      ["notDelivered", "chat.notDelivered"],
      ["refused", "chat.refused.TOO_FAST"],
    ]);
  });

  it("offers Try again under a line of this room not delivered or refused for a reason a second try could cure, and no key under any other line", () => {
    const rows = messages(
      transcriptRows(
        input([
          delivered("1-1", T0, READER),
          { kind: "pending", token: "p", text: "a", roomId: ROOM },
          { kind: "sent", token: "s", text: "b", roomId: ROOM },
          { kind: "notDelivered", token: "n", text: "c", roomId: ROOM },
          {
            kind: "refused",
            token: "fast",
            text: "d",
            code: "TOO_FAST",
            roomId: ROOM,
          },
          {
            kind: "refused",
            token: "wrong",
            text: "e",
            code: "WRONG_ROOM",
            roomId: ROOM,
          },
          {
            kind: "refused",
            token: "long",
            text: "f",
            code: "TOO_LONG",
            roomId: ROOM,
          },
        ]),
      ),
    );
    expect(rows.map((row) => [row.key, row.tryAgainWord])).toEqual([
      ["1-1", null],
      ["p", null],
      ["s", null],
      ["n", "line.tryAgain"],
      ["fast", "line.tryAgain"],
      ["wrong", "line.tryAgain"],
      ["long", null],
    ]);
  });

  it("offers Send to this room under a line carried from another room: refused for the room changing, for no room, or never answered; and no key where a line of this room would have none", () => {
    const left = "1794387600000-9";
    const rows = messages(
      transcriptRows(
        input([
          {
            kind: "refused",
            token: "wrong",
            text: "a",
            code: "WRONG_ROOM",
            roomId: left,
          },
          {
            kind: "refused",
            token: "none",
            text: "b",
            code: "NO_ROOM",
            roomId: left,
          },
          { kind: "notDelivered", token: "lost", text: "c", roomId: left },
          { kind: "pending", token: "going", text: "d", roomId: left },
          {
            kind: "refused",
            token: "long",
            text: "e",
            code: "TOO_LONG",
            roomId: left,
          },
          { kind: "notDelivered", token: "here", text: "f", roomId: ROOM },
        ]),
      ),
    );
    expect(rows.map((row) => [row.key, row.tryAgainWord])).toEqual([
      ["wrong", "line.sendToThisRoom"],
      ["none", "line.sendToThisRoom"],
      ["lost", "line.sendToThisRoom"],
      ["going", null],
      ["long", null],
      ["here", "line.tryAgain"],
    ]);
  });

  it("offers no key while a message cannot go, for a line of this room or a carried one", () => {
    const rows = messages(
      transcriptRows(
        input(
          [
            { kind: "notDelivered", token: "n", text: "c", roomId: ROOM },
            {
              kind: "refused",
              token: "fast",
              text: "d",
              code: "TOO_FAST",
              roomId: ROOM,
            },
            {
              kind: "refused",
              token: "wrong",
              text: "e",
              code: "WRONG_ROOM",
              roomId: "1794387600000-9",
            },
          ],
          { canSend: false },
        ),
      ),
    );
    expect(rows.map((row) => row.tryAgainWord)).toEqual([null, null, null]);
  });

  it("shows a sender who changed name under the name now, by member key", () => {
    const renamed: SeenNicknames = {
      ...SEEN,
      byKey: new Map([
        [READER, READER_NAME],
        [OTHER, "Bold Otter"],
      ]),
    };
    const [row] = messages(
      transcriptRows(input([delivered("1-1", T0, OTHER)], { seen: renamed })),
    );
    expect(row?.name).toBe("Bold Otter");
  });

  it("hashes every line's figure with the reader's room now, never the line's own", () => {
    const fromBefore = [
      delivered("1-1", T0, READER),
      delivered("1-2", T0 + SECOND_MS, READER, { roomId: MERGED_INTO }),
    ];
    const asReader = messages(
      transcriptRows(input(fromBefore, { roomId: MERGED_INTO })),
    );
    expect(asReader.map((row) => row.figure)).toEqual([403, 403]);
    const asOther = messages(
      transcriptRows(
        input(
          [
            delivered("1-1", T0, READER, { isOwn: false }),
            delivered("1-2", T0 + SECOND_MS, READER, { isOwn: false }),
          ],
          { roomId: MERGED_INTO, you: OTHER, readerName: OTHER_NAME },
        ),
      ),
    );
    expect(asOther.map((row) => row.figure)).toEqual([403, 403]);
  });

  it("carries the text as the reader is shown it, and leaves the log's text as it was", () => {
    const entry = delivered("1-1", T0, OTHER, { text: "a blorp day" });
    const hide = (text: string) => text.replace("blorp", "*****");
    const [row] = messages(transcriptRows(input([entry], { hide })));
    expect(row?.text).toBe("a ***** day");
    expect(entry.kind === "delivered" ? entry.message.text : "").toBe(
      "a blorp day",
    );
  });

  it("marks every message dense in a dense room", () => {
    const rows = messages(
      transcriptRows(
        input([delivered("1-1", T0, OTHER), delivered("1-2", T0 + 1, OTHER)], {
          isDense: true,
        }),
      ),
    );
    expect(rows.map((row) => [row.isDense, row.isHead])).toEqual([
      [true, true],
      [true, false],
    ]);
  });

  it("shows no time on a dense room's rows, the first and one after a silence included", () => {
    const rows = transcriptRows(
      input(
        [
          delivered("1-1", T0, OTHER),
          delivered("1-2", T0 + 9 * MINUTE_MS, OTHER),
        ],
        { isDense: true },
      ),
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "message",
      "silence",
      "message",
    ]);
    expect(messages(rows).map((row) => [row.isHead, row.isTimeShown])).toEqual([
      [true, false],
      [true, false],
    ]);
  });

  it("draws each figure from the server's number for its sender, and the stand-in where it gives none", () => {
    const lines = [
      delivered("1-1", T0, OTHER),
      delivered("1-2", T0 + SECOND_MS, READER),
      pending("p1"),
    ];
    const othersOnly = messages(
      transcriptRows(input(lines, { cues: { [OTHER]: 5 } })),
    );
    expect(othersOnly.map((row) => row.figure)).toEqual([5, 660, 660]);
    const both = messages(
      transcriptRows(input(lines, { cues: { [OTHER]: 5, [READER]: 7 } })),
    );
    expect(both.map((row) => row.figure)).toEqual([5, 7, 7]);
  });

  it("times the first message only when it has a time", () => {
    const rows = messages(
      transcriptRows(input([pending("p1"), delivered("1-1", T0, OTHER)])),
    );
    expect(rows.map((row) => [row.isHead, row.isTimeShown])).toEqual([
      [true, false],
      [true, false],
    ]);
  });
});

describe("transcriptRows, silences", () => {
  it("draws a silence between two lines 9 minutes apart, and heads and times the next", () => {
    const rows = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        delivered("1-2", T0 + 9 * MINUTE_MS, OTHER),
      ]),
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "message",
      "silence",
      "message",
    ]);
    expect(rows[1]).toEqual({
      kind: "silence",
      key: "silence:1-2",
      ticks: 3,
      beforeJoin: null,
    });
    expect(rows[2]).toMatchObject({ isHead: true, isTimeShown: true });
  });

  it("draws none for a gap of 89 seconds, and one tick from 90", () => {
    const short = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        delivered("1-2", T0 + 89 * SECOND_MS, OTHER),
      ]),
    );
    expect(short.map((row) => row.kind)).toEqual(["message", "message"]);
    expect(short[1]).toMatchObject({ isHead: false, isTimeShown: false });
    const long = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        delivered("1-2", T0 + 90 * SECOND_MS, OTHER),
      ]),
    );
    expect(long[1]).toMatchObject({ kind: "silence", ticks: 1 });
  });

  it("draws no silence before an unsent line, and measures the next silence from the last time", () => {
    const rows = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        pending("p1"),
        delivered("1-2", T0 + 30 * MINUTE_MS, OTHER),
      ]),
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "message",
      "message",
      "silence",
      "message",
    ]);
    expect(rows[2]).toMatchObject({ kind: "silence", ticks: 5 });
  });

  it("draws a silence across a marker line, after the marker", () => {
    const rows = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        {
          kind: "marker",
          key: "joined:1794387600000-9",
          marker: { code: "roomJoined", count: 5 },
        },
        delivered("1-2", T0 + 60 * MINUTE_MS, OTHER),
      ]),
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "message",
      "marker",
      "silence",
      "message",
    ]);
    expect(rows[2]).toMatchObject({ ticks: 6 });
  });
});

describe("transcriptRows, not heard", () => {
  it("stands a not-heard stretch in place of a silence when the phone was not listening in the gap", () => {
    const rows = transcriptRows(
      input(
        [
          delivered("1-1", T0, OTHER),
          delivered("1-2", T0 + 30 * MINUTE_MS, OTHER),
        ],
        {
          listening: downBetween(T0 + 5 * MINUTE_MS, T0 + 6 * MINUTE_MS),
        },
      ),
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "message",
      "notHeard",
      "message",
    ]);
    expect(rows[1]).toEqual({
      kind: "notHeard",
      key: "notHeard:1-2",
      beforeJoin: null,
    });
    expect(rows[2]).toMatchObject({ isHead: true, isTimeShown: true });
  });

  it("stands one for a drop of two seconds between two lines a minute apart", () => {
    const rows = transcriptRows(
      input(
        [delivered("1-1", T0, OTHER), delivered("1-2", T0 + MINUTE_MS, OTHER)],
        {
          listening: downBetween(T0 + 20 * SECOND_MS, T0 + 22 * SECOND_MS),
        },
      ),
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "message",
      "notHeard",
      "message",
    ]);
  });

  it("draws the silence when the stretch ended as the gap began", () => {
    const rows = transcriptRows(
      input(
        [
          delivered("1-1", T0, OTHER),
          delivered("1-2", T0 + 30 * MINUTE_MS, OTHER),
        ],
        { listening: downBetween(T0 - MINUTE_MS, T0) },
      ),
    );
    expect(rows[1]).toMatchObject({ kind: "silence", ticks: 5 });
  });
});

describe("transcriptRows, markers", () => {
  it("makes a marker line one row with its sentence, and heads the message after it", () => {
    const rows = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        {
          kind: "marker",
          key: "joined:1794387600000-9",
          marker: { code: "roomJoined", count: 5 },
        },
        delivered("1-2", T0 + 10 * SECOND_MS, OTHER),
        {
          kind: "marker",
          key: `merged:${MERGED_INTO}`,
          marker: { code: "joinedOlder", isRenamed: true },
        },
        {
          kind: "marker",
          key: "merged:1794387600000-14",
          marker: { code: "joinedOlder", isRenamed: false },
        },
      ]),
    );
    expect(rows[1]).toEqual({
      kind: "marker",
      key: "joined:1794387600000-9",
      sentence: "chat.merge.roomJoined",
      count: 5,
    });
    expect(rows[2]).toMatchObject({ isHead: true, isTimeShown: false });
    expect(rows[3]).toEqual({
      kind: "marker",
      key: `merged:${MERGED_INTO}`,
      sentence: "chat.merge.joinedOlderRenamed",
      count: null,
    });
    expect(rows[4]).toMatchObject({ sentence: "chat.merge.joinedOlder" });
  });
});

describe("transcriptRows, poll lines", () => {
  const pollLine: LogEntry = {
    kind: "marker",
    key: `poll:${ROOM}.1`,
    marker: {
      code: "pollOpened",
      pollId: `${ROOM}.1`,
      question: "Where should we eat, darn it?",
      creator: OTHER,
    },
  };

  it("names the asker as the panel does and draws the question through the filter", () => {
    const rows = transcriptRows(
      input([pollLine], {
        hide: (text) => text.replace("darn", "****"),
      }),
    );
    expect(rows).toEqual([
      {
        kind: "marker",
        key: `poll:${ROOM}.1`,
        sentence: "chat.pollOpened",
        count: null,
        nickname: OTHER_NAME,
        question: "Where should we eat, **** it?",
        pollId: `${ROOM}.1`,
        figure: memberCue(ROOM, OTHER),
        isOwn: false,
      },
    ]);
  });

  it("knows the reader's own poll", () => {
    const rows = transcriptRows(input([pollLine], { you: OTHER }));
    expect(rows[0]).toMatchObject({ isOwn: true });
  });

  it("names an asker never seen in this room as no one known", () => {
    const rows = transcriptRows(
      input([pollLine], { seen: { ...SEEN, byKey: new Map() } }),
    );
    expect(rows[0]).toMatchObject({ nickname: null });
  });

  it("is not a message: it heads the message after it", () => {
    const rows = transcriptRows(
      input([
        delivered("1-1", T0, OTHER),
        pollLine,
        delivered("1-2", T0 + 10 * SECOND_MS, OTHER),
      ]),
    );
    expect(rows.map((row) => row.kind)).toEqual([
      "message",
      "marker",
      "message",
    ]);
    expect(rows[2]).toMatchObject({ isHead: true });
  });
});

describe("transcriptRows, the same rows", () => {
  const entries = [
    delivered("1-1", T0, OTHER),
    delivered("1-2", T0 + 9 * MINUTE_MS, READER),
  ];

  it("returns the previous rows themselves when nothing of theirs changed", () => {
    const first = transcriptRows(input(entries));
    const again = transcriptRows(input([...entries]), first);
    expect(again).toBe(first);
  });

  it("keeps each row that did not change as the same object when a line arrives", () => {
    const first = transcriptRows(input(entries));
    const next = transcriptRows(
      input([...entries, delivered("1-3", T0 + 10 * MINUTE_MS, OTHER)]),
      first,
    );
    expect(next).not.toBe(first);
    expect(next.length).toBe(first.length + 1);
    first.forEach((row, i) => {
      expect(next[i]).toBe(row);
    });
  });

  it("makes again only the rows of a sender whose name changed", () => {
    const first = transcriptRows(input(entries));
    const renamed: SeenNicknames = {
      ...SEEN,
      byKey: new Map([
        [READER, READER_NAME],
        [OTHER, "Bold Otter"],
      ]),
    };
    const next = transcriptRows(input(entries, { seen: renamed }), first);
    expect(next[0]).not.toBe(first[0]);
    expect(next[1]).toBe(first[1]);
    expect(next[2]).toBe(first[2]);
  });
});

describe("transcriptTail", () => {
  const entries = [delivered("1-1", T0, OTHER), pending("p1")];

  it("draws the quiet from the last line with a time to the present", () => {
    expect(
      transcriptTail({
        entries,
        listening: NOT_YET_LISTENING,
        nowMs: T0 + 30 * MINUTE_MS,
      }),
    ).toEqual({ kind: "silence", ticks: 5 });
  });

  it("draws nothing for a quiet under 90 seconds, or with no line with a time", () => {
    expect(
      transcriptTail({
        entries,
        listening: NOT_YET_LISTENING,
        nowMs: T0 + 89 * SECOND_MS,
      }),
    ).toBeNull();
    expect(
      transcriptTail({
        entries: [pending("p1")],
        listening: NOT_YET_LISTENING,
        nowMs: T0 + 30 * MINUTE_MS,
      }),
    ).toBeNull();
  });

  it("stands a not-heard stretch once the connection has been down 90 seconds, however long the quiet", () => {
    expect(
      transcriptTail({
        entries,
        listening: downBetween(T0 + MINUTE_MS, null),
        nowMs: T0 + 5 * 60 * MINUTE_MS,
      }),
    ).toEqual({ kind: "notHeard" });
  });

  it("draws what it would with no stretch while the connection has been down under 90 seconds", () => {
    const downAt = T0 + 10 * MINUTE_MS;
    const after = (downForMs: number) =>
      transcriptTail({
        entries,
        listening: downBetween(downAt, null),
        nowMs: downAt + downForMs,
      });
    // The quiet from T0 is 11 minutes 29 seconds at 89: three ticks.
    expect(after(89 * SECOND_MS)).toEqual({ kind: "silence", ticks: 3 });
    expect(after(90 * SECOND_MS)).toEqual({ kind: "notHeard" });
    expect(
      transcriptTail({
        entries,
        listening: downBetween(T0 + 20 * SECOND_MS, null),
        nowMs: T0 + 49 * SECOND_MS,
      }),
    ).toBeNull();
  });

  it("stands a not-heard stretch for a drop that ended after the last line, however short", () => {
    expect(
      transcriptTail({
        entries,
        listening: downBetween(T0 + MINUTE_MS, T0 + MINUTE_MS + 2 * SECOND_MS),
        nowMs: T0 + 2 * MINUTE_MS,
      }),
    ).toEqual({ kind: "notHeard" });
  });

  it("is the same object for the same foot", () => {
    const at = (nowMs: number) =>
      transcriptTail({ entries, listening: NOT_YET_LISTENING, nowMs });
    expect(at(T0 + 30 * MINUTE_MS)).toBe(at(T0 + 31 * MINUTE_MS));
  });
});

describe("a voice memo's row", () => {
  const memo = voiceMemo({ roomId: ROOM, memberKey: OTHER, sentAtMs: 5_000 });
  const line = (isGone: boolean): LogEntry => ({
    kind: "voice",
    memo,
    isOwn: false,
    isGone,
  });
  const rowOf = (entry: LogEntry, playing: TranscriptInput["playing"]) =>
    messages(transcriptRows(input([entry], { playing })))[0];

  it("is a message of its sender's with a time, no text and the press it can take", () => {
    expect(rowOf(line(false), null)).toMatchObject({
      key: memo.memoId,
      name: OTHER_NAME,
      isHead: true,
      isTimeShown: true,
      sentAtMs: 5_000,
      text: "",
      voiceMs: 12_000,
      voicePhase: "ready",
    });
  });

  it("follows what plays, and is gone whatever plays", () => {
    const { memoId } = memo;
    expect(rowOf(line(false), { memoId, phase: "playing" })?.voicePhase).toBe(
      "playing",
    );
    expect(
      rowOf(line(false), { memoId: "other", phase: "playing" })?.voicePhase,
    ).toBe("ready");
    expect(rowOf(line(true), { memoId, phase: "playing" })?.voicePhase).toBe(
      "gone",
    );
  });
});

describe("transcriptRows, what the list knows a line by", () => {
  it("keeps the reader's own line the same one as it is delivered", () => {
    const token = "token1-4";
    const [before] = messages(transcriptRows(input([pending(token)])));
    const [after] = messages(
      transcriptRows(input([delivered("1-4", T0, READER)])),
    );
    expect(before?.listKey).toBe(token);
    expect(after?.listKey).toBe(token);
    expect(after?.key).toBe("1-4");
  });

  it("knows somebody else's line by its id, never by the token they made", () => {
    const [row] = messages(
      transcriptRows(input([delivered("1-4", T0, OTHER)])),
    );
    expect(row?.listKey).toBe("1-4");
  });
});

describe("transcriptRows, shouts", () => {
  /** The row of a shout by `from`, under `change`. */
  function shoutRow(
    from: { memberKey: string; nickname: string } | null,
    change: Partial<TranscriptInput> = {},
  ): TranscriptRow | undefined {
    return transcriptRows(
      input(
        [
          {
            kind: "marker",
            key: "shout:1-1",
            marker: { code: "shout", text: "free pizza", sentAtMs: T0, from },
          },
        ],
        change,
      ),
    )[0];
  }

  it("names nobody for a shout from another room, and gives it no figure", () => {
    expect(shoutRow(null)).toEqual({
      kind: "marker",
      key: "shout:1-1",
      sentence: "chat.shout",
      count: null,
      nickname: null,
      text: "free pizza",
      figure: null,
      isOwn: false,
      sentAtMs: T0,
    });
  });

  it("names whoever shouted in the reader's room as they are named now, marks the reader's own, and hides listed words", () => {
    const theirs = shoutRow(
      { memberKey: OTHER, nickname: "An Older Name" },
      { hide: (text) => text.replace("free", "****") },
    );
    expect(theirs).toMatchObject({
      nickname: OTHER_NAME,
      isOwn: false,
      text: "**** pizza",
    });
    expect(
      shoutRow({ memberKey: READER, nickname: READER_NAME }),
    ).toMatchObject({ isOwn: true });
  });
});

describe("transcriptRows, waves and a light", () => {
  const rowOf = (marker: LogMarker) =>
    transcriptRows(input([{ kind: "marker", key: "k", marker }]))[0];
  const other = { memberKey: OTHER, nickname: "An Older Name" };
  const reader = { memberKey: READER, nickname: READER_NAME };
  const left = { memberKey: "gone", nickname: "Merry Wren" };

  it("names the first two who waved and are not the reader, as they are named now", () => {
    expect(
      rowOf({ code: "waves", wavers: [reader, other, left] }),
    ).toMatchObject({
      sentence: "chat.waves",
      count: 3,
      first: OTHER_NAME,
      second: "Merry Wren",
      isReaderIn: true,
    });
    expect(rowOf({ code: "waves", wavers: [reader] })).toMatchObject({
      count: 1,
      first: null,
      second: null,
      isReaderIn: true,
    });
  });

  it("names who asked to light up as they are named now, and marks the reader's own", () => {
    const light = (from: typeof other) =>
      rowOf({ code: "light", lightId: "1-1", from, stage: "lit", most: 2 });
    expect(light(other)).toMatchObject({
      sentence: "chat.light",
      lightId: "1-1",
      nickname: OTHER_NAME,
      isOwn: false,
      stage: "lit",
      most: 2,
    });
    expect(light(reader)).toMatchObject({ isOwn: true });
  });
});
