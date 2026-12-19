/**
 * Tests of the case scene itself: it refuses a tick that would put every
 * report on a tick, its check of case 26 finds a room state that names
 * another user as its reader, its reach check finds each kind of wrong reach,
 * and it collects the nicknames its clients were sent for the privacy scan.
 */

import { describe, expect, it } from "vitest";
import { roomStateOf, type RoomState } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  OFF_TICK_MS,
  ORIGIN,
  nicknamesSeen,
  noRoomReply,
  placesInRow,
  reachProblems,
  readerProblems,
  scanForPrivateData,
  startScene,
  withoutReader,
  type ReachScan,
  type ReaderScan,
} from "./roomScene.ts";

describe("startScene", () => {
  it("refuses a tick that divides the time it sits after a tick", async () => {
    await expect(
      startScene({
        rooms: { ...STARTING_ROOM_CONFIG, recalcIntervalMs: OFF_TICK_MS / 2 },
      }),
    ).rejects.toThrow(/every report would land on a tick/u);
  });

  it("takes a tick that does not divide it", async () => {
    const scene = await startScene({
      rooms: { ...STARTING_ROOM_CONFIG, recalcIntervalMs: 3_000 },
    });
    expect(scene.tickMs).toBe(3_000);
    await scene.stop();
  });

  it("ends a case with a reader problem when the server names users other than the scene expects", async () => {
    const scene = await startScene();
    try {
      await scene.open("Ada");
      await scene.open("Ben");
      // Ben's first report goes around the scene, so the server gives him m1
      // while the scene, counting only its own reports, expects Ada to be m1.
      await scene.client("Ben").request("position:report", {
        position: ORIGIN,
      });
      await scene.report("Ada", ORIGIN);
      await scene.report("Ben", ORIGIN);
      const problems = await scene.endOfCaseProblems();
      expect(problems).toContain("Ada was told they are m2, not m1");
      expect(problems).toContain("Ben was told they are m1, not m2");
    } finally {
      await scene.stop();
    }
  });
});

describe("readerProblems", () => {
  /** Ada (m1) answered a report and pushed a room state, and Ben (m2) answered a report. */
  function cleanScan(): ReaderScan {
    return {
      received: [
        {
          owner: "Ada",
          transcript: [
            {
              kind: "reply",
              name: "position:report",
              reply: { ok: true, data: noRoomReply("m1") },
            },
            {
              kind: "event",
              name: "room:state",
              payload: { ...noRoomReply("m1"), reason: "left" },
            },
          ],
        },
        {
          owner: "Ben",
          transcript: [
            {
              kind: "reply",
              name: "position:report",
              reply: { ok: true, data: noRoomReply("m2") },
            },
          ],
        },
      ],
      keys: new Map([
        ["Ada", "m1"],
        ["Ben", "m2"],
      ]),
    };
  }

  it("finds nothing when every state names the user who received it", () => {
    expect(readerProblems(cleanScan())).toEqual([]);
  });

  it("finds a pushed state that names another user", () => {
    const scan = cleanScan();
    const planted: ReaderScan = {
      ...scan,
      received: [
        ...scan.received,
        {
          owner: "Ada",
          transcript: [
            {
              kind: "event",
              name: "room:state",
              payload: { ...noRoomReply("m2"), reason: "left" },
            },
          ],
        },
      ],
    };
    expect(readerProblems(planted)).toEqual([
      "Ada was told they are m2, not m1",
    ]);
  });

  it("finds a room with two members of one nickname", () => {
    const member = { nickname: "Calm Heron", isLive: true };
    const room = {
      id: "1767225600000-1",
      callSign: "Kilo 7",
      beganAtMs: 1_767_225_600_000,
      members: [
        { ...member, memberKey: "m1" },
        { ...member, memberKey: "m2" },
      ],
    };
    const scan = cleanScan();
    const planted: ReaderScan = {
      ...scan,
      received: [
        ...scan.received,
        {
          owner: "Ada",
          transcript: [
            {
              kind: "event",
              name: "room:state",
              payload: roomStateOf({
                reason: "members",
                you: "m1",
                room,
                reachM: 50,
              }),
            },
          ],
        },
      ],
    };
    expect(readerProblems(planted)).toEqual([
      "Ada was shown a room with two members of one nickname",
    ]);
  });

  it("finds an answered report that names another user", () => {
    const scan = cleanScan();
    const planted: ReaderScan = {
      ...scan,
      received: [
        {
          owner: "Ben",
          transcript: [
            {
              kind: "reply",
              name: "position:report",
              reply: { ok: true, data: noRoomReply("m1") },
            },
          ],
        },
      ],
    };
    expect(readerProblems(planted)).toEqual([
      "Ben was told they are m1, not m2",
    ]);
  });

  it("finds a state with no reader", () => {
    // Only `you` is missing: the state is otherwise whole, its reach included.
    const noReader: { -readonly [K in keyof RoomState]?: RoomState[K] } = {
      ...noRoomReply("m1"),
    };
    delete noReader.you;
    expect(
      readerProblems({
        ...cleanScan(),
        received: [
          {
            owner: "Ada",
            transcript: [
              { kind: "event", name: "room:state", payload: noReader },
            ],
          },
        ],
      }),
    ).toEqual(["Ada received a room state that is not one"]);
  });

  it("fails when it checked no room state at all", () => {
    expect(readerProblems({ ...cleanScan(), received: [] })).toEqual([
      "no room state to check whose reader it names",
    ]);
    expect(
      readerProblems({
        ...cleanScan(),
        received: [
          {
            owner: "Ada",
            transcript: [
              { kind: "event", name: "connection:welcome", payload: {} },
              {
                kind: "reply",
                name: "position:report",
                reply: { ok: false, code: "INVALID_PAYLOAD" },
              },
            ],
          },
        ],
      }),
    ).toEqual(["no room state to check whose reader it names"]);
  });
});

describe("nicknamesSeen", () => {
  it("collects every nickname the scene's clients were sent, and the scan finds one of them planted in the log", async () => {
    const scene = await startScene();
    try {
      const places = placesInRow(["Ada", "Ben"], ORIGIN);
      await scene.arrive(places);
      await scene.tick();
      const state = (await scene.statesSince("Ada", null)).at(-1);
      const transcripts = ["Ada", "Ben"].map((name) =>
        scene.client(name).transcript(),
      );
      const seen = nicknamesSeen(transcripts);
      const ada = state === undefined ? "" : scene.nicknameIn(state, "Ada");
      const ben = state === undefined ? "" : scene.nicknameIn(state, "Ben");
      expect([...seen].sort()).toEqual([ada, ben].sort());
      expect(await scene.endOfCaseProblems()).toEqual([]);

      const scan = {
        transcripts,
        logLines: [...scene.server.logLines],
        userIds: ["Ada", "Ben"].map((name) => scene.userIdOf(name)),
        positions: Object.values(places),
        texts: [],
      };
      expect(scanForPrivateData(scan)).toEqual([]);
      expect(
        scanForPrivateData({
          ...scan,
          logLines: [...scan.logLines, JSON.stringify({ msg: "x", n: ben })],
        }),
      ).toEqual([`the server log holds ${JSON.stringify(ben)}`]);
    } finally {
      await scene.stop();
    }
  });
});

describe("withoutReader", () => {
  it("leaves out the reader's own key and reach, and keeps the rest", () => {
    const ada = { ...noRoomReply("m1"), reachM: 100 };
    const ben = { ...noRoomReply("m2"), reachM: 150 };
    expect(withoutReader(ada)).toEqual(withoutReader(ben));
    expect(withoutReader(ada)).not.toHaveProperty("reachM");
    expect(withoutReader(ada)).not.toHaveProperty("you");
    expect(withoutReader({ ...ada, reason: "left" })).not.toEqual(
      withoutReader(ben),
    );
  });
});

describe("reachProblems", () => {
  /** A room state for m1 in a room of `size`, told `reachM`. */
  function inRoom(size: number, reachM: number | null) {
    return {
      ...noRoomReply("m1"),
      reason: "entered",
      nearby: null,
      room: {
        id: "1767225600000-1",
        callSign: "Kilo 7",
        beganAtMs: 1_767_225_605_000,
        members: Array.from({ length: size }, (_, i) => ({
          memberKey: `m${String(i + 1)}`,
          nickname: `Member ${String(i + 1)}`,
          isLive: true,
        })),
      },
      reachM,
    };
  }

  /** One client answered a report with no room and was pushed a room of 2 at 150 m and a room of 3 at the cap. */
  function cleanScan(): ReachScan {
    return {
      transcripts: [
        [
          {
            kind: "reply",
            name: "position:report",
            reply: { ok: true, data: noRoomReply("m1") },
          },
          { kind: "event", name: "room:state", payload: inRoom(2, 150) },
          { kind: "event", name: "room:state", payload: inRoom(3, 1_000) },
        ],
      ],
      reachStepM: 50,
      reachCapM: 1_000,
    };
  }

  /** The clean scan with one more pushed state. */
  function planted(payload: unknown): ReachScan {
    const scan = cleanScan();
    return {
      ...scan,
      transcripts: [
        ...scan.transcripts,
        [{ kind: "event", name: "room:state", payload }],
      ],
    };
  }

  it("finds nothing in whole steps within the cap, and null for no room", () => {
    expect(reachProblems(cleanScan())).toEqual([]);
  });

  it.each([
    [
      "a reach that is not a multiple of the step",
      inRoom(2, 120),
      ["client 1 was told a reach of 120, not a multiple of 50"],
    ],
    [
      "a reach above the cap",
      inRoom(2, 1_050),
      ["client 1 was told a reach of 1050, outside 50 to 1000"],
    ],
    [
      "a reach below one step",
      inRoom(2, 25),
      [
        "client 1 was told a reach of 25, not a multiple of 50",
        "client 1 was told a reach of 25, outside 50 to 1000",
      ],
    ],
    [
      "no reach in a room of 2",
      inRoom(2, null),
      ["client 1 was told no reach in a room of 2"],
    ],
    [
      "a reach in a room of one",
      inRoom(1, 50),
      ["client 1 was told a reach of 50 with a room of one"],
    ],
    [
      "a reach with no room",
      { ...noRoomReply("m1"), reachM: 50 },
      ["client 1 was told a reach of 50 with no room"],
    ],
  ])("finds %s", (_label, payload, expected) => {
    expect(reachProblems(planted(payload))).toEqual(expected);
  });

  it("finds a wrong reach in the answer to a report as well as in a push", () => {
    const scan = cleanScan();
    expect(
      reachProblems({
        ...scan,
        transcripts: [
          [
            {
              kind: "reply",
              name: "position:report",
              reply: { ok: true, data: inRoom(2, 75) },
            },
          ],
        ],
      }),
    ).toEqual(["client 0 was told a reach of 75, not a multiple of 50"]);
  });

  it("checks against the step and cap it is given", () => {
    expect(reachProblems({ ...cleanScan(), reachStepM: 100 })).toEqual([
      "client 0 was told a reach of 150, not a multiple of 100",
    ]);
    expect(reachProblems({ ...cleanScan(), reachCapM: 500 })).toEqual([
      "client 0 was told a reach of 1000, outside 50 to 500",
    ]);
  });

  it("fails when it was given no room state to look at", () => {
    expect(reachProblems({ ...cleanScan(), transcripts: [] })).toEqual([
      "no room state to check the reach of",
    ]);
    expect(
      reachProblems({
        ...cleanScan(),
        transcripts: [
          [{ kind: "event", name: "connection:welcome", payload: {} }],
        ],
      }),
    ).toEqual(["no room state to check the reach of"]);
  });
});
