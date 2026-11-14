/**
 * Tests of the case scene itself: it refuses a tick that would put every
 * report on a tick, and its check of case 26 finds a room state that names
 * another user as its reader.
 */

import { describe, expect, it } from "vitest";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  OFF_TICK_MS,
  ORIGIN,
  noRoomReply,
  readerProblems,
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
        nickname: "Ben",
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
