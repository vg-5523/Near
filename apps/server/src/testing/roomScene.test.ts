/**
 * Tests of the case scene itself: it refuses a tick that would put every
 * report on a tick, its check of case 26 finds a room state that names
 * another user as its reader, and it collects the nicknames its clients were
 * sent for the privacy scan.
 */

import { describe, expect, it } from "vitest";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  OFF_TICK_MS,
  ORIGIN,
  nicknamesSeen,
  noRoomReply,
  placesInRow,
  readerProblems,
  scanForPrivateData,
  startScene,
  withoutReader,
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
    const noReader = withoutReader(noRoomReply("m1"));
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
        nicknames: seen,
        texts: [],
      };
      expect(scanForPrivateData(scan)).toEqual([]);
      expect(
        scanForPrivateData({
          ...scan,
          logLines: [...scan.logLines, JSON.stringify({ msg: "x", n: ben })],
        }),
      ).toEqual([`the server log holds ${JSON.stringify(ben)}`]);
      expect(scanForPrivateData({ ...scan, nicknames: [] })).toEqual([
        "a room was seen and no nickname collected to search for",
      ]);
    } finally {
      await scene.stop();
    }
  });
});
