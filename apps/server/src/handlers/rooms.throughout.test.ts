/**
 * Spec 002's cases 24 to 26, "Throughout", on the real server with scripted
 * clients and a clock the test drives. The checks of cases 24 and 26 also end
 * every other case of spec 002, through the scene's `endOfCaseProblems`.
 */

import { afterEach, describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  scanForPrivateData,
  single,
  spot,
  type Scanned,
  startScene,
  type RoomScene,
} from "../testing/roomScene.ts";

const CASE_MS = 30_000;

let scenes: RoomScene[] = [];

async function start(): Promise<RoomScene> {
  const scene = await startScene();
  scenes.push(scene);
  return scene;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

/** What a clean scan is given, to plant one thing in at a time. */
function cleanScan(): Scanned {
  return {
    transcripts: [
      [
        { kind: "event", name: "room:state", payload: { room: {} } },
        { kind: "reply", name: "position:report", reply: { ok: true } },
        { kind: "reply", name: "message:send", reply: { ok: true } },
      ],
    ],
    logLines: ['{"msg":"rooms recalculated","rooms":1}'],
    userIds: ["usr_Ben_q7Zx9Lm2Pw4Rt6Vb8Nc3"],
    positions: [spot(300, 0)],
    nicknames: ["Ben"],
    texts: ["a secret plan"],
  };
}

describe("spec 002: throughout", () => {
  it(
    "spec 002 case 24: private",
    async () => {
      const scene = await start();
      await scene.arrive(placesInRow(["Ada", "Ben", "Cy"], ORIGIN));
      await scene.arrive(placesInRow(["Dee", "Eve"], spot(300, 0)));
      await scene.arrive({ Fay: FAR_AWAY });
      await scene.tick();
      const room = (await scene.report("Ada")).room?.id ?? "";
      await scene.send("Ada", room, "hello");
      await scene.send("Fay", room, "hello?");
      await scene.close("Cy");
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      await scene.move(placesInRow(["Dee", "Eve"], spot(20, 0)));
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      await scene.open("Cy");
      await scene.report("Cy");
      await scene.open("Ben");
      await scene.report("Ben");

      // The check reads real traffic: other users' member keys and nicknames reached Ada.
      const adaHeard = JSON.stringify(scene.client("Ada").transcript());
      for (const name of ["Ben", "Cy", "Dee", "Eve"]) {
        expect
          .soft(adaHeard)
          .toContain(`"memberKey":"${scene.keyOf(name)}","nickname":"`);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("spec 002 case 24: the check finds each kind of leak it looks for", () => {
    const at = spot(300, 0);
    expect(scanForPrivateData(cleanScan())).toEqual([]);
    const planted: [string, Partial<Scanned>][] = [
      [
        "a user id",
        {
          transcripts: [[{ payload: { key: "usr_Ben_q7Zx9Lm2Pw4Rt6Vb8Nc3" } }]],
        },
      ],
      ["a coordinate in full", { transcripts: [[{ text: String(at.lat) }]] }],
      [
        "a coordinate to four decimals",
        { transcripts: [[{ text: at.lng.toFixed(4) }]] },
      ],
      ["a fraction", { transcripts: [[{ payload: { x: 1.5 } }]] }],
      ["a key named lat", { transcripts: [[{ payload: { lat: 1 } }]] }],
      ["a key named userId", { transcripts: [[{ payload: { userId: 1 } }]] }],
      ["a key named position", { transcripts: [[{ position: 1 }]] }],
      ["an empty transcript", { transcripts: [[]] }],
      ["no transcript", { transcripts: [] }],
      ["no log line", { logLines: [] }],
      ["a nickname in the log", { logLines: ['{"name":"Ben"}'] }],
      [
        "a nickname inside a logged sentence",
        { logLines: ['{"msg":"Ben has no member key"}'] },
      ],
      ["a nickname in a line that is not JSON", { logLines: ["Ben left"] }],
      ["a nickname as a key", { logLines: ['{"Ben":3}'] }],
      [
        "a text as a key one level down",
        { logLines: ['{"counts":{"a secret plan":1}}'] },
      ],
      [
        "a text inside a logged sentence",
        { logLines: ['{"msg":"it said a secret plan, then"}'] },
      ],
      [
        "nothing of the rooms feature to scan",
        {
          transcripts: [
            [{ kind: "event", name: "connection:welcome", payload: {} }],
          ],
        },
      ],
      ["no user id handed over", { userIds: [] }],
      ["no nickname handed over though a room was seen", { nicknames: [] }],
      ["no position handed over for an answered report", { positions: [] }],
      ["no text handed over for an answered message", { texts: [] }],
      ["a text in the log", { logLines: ['{"t":"a secret plan"}'] }],
      ["a user id in the log", { logLines: ["usr_Ben_q7Zx9Lm2Pw4Rt6Vb8Nc3"] }],
    ];
    // No nickname is needed where no room was seen.
    expect(
      scanForPrivateData({
        ...cleanScan(),
        transcripts: [
          [
            { kind: "event", name: "room:state", payload: { room: null } },
            { kind: "reply", name: "position:report", reply: { ok: true } },
            { kind: "reply", name: "message:send", reply: { ok: true } },
          ],
        ],
        nicknames: [],
      }),
    ).toEqual([]);
    // A nickname inside a longer word, and an empty text, are not finds.
    expect(
      scanForPrivateData({
        ...cleanScan(),
        texts: ["a secret plan", ""],
        logLines: ['{"msg":"Benches counted.","note":"","rooms":1}'],
      }),
    ).toEqual([]);
    for (const [label, plant] of planted) {
      expect
        .soft(scanForPrivateData({ ...cleanScan(), ...plant }), label)
        .not.toEqual([]);
    }
  });

  it(
    "spec 002 case 25: order does not matter",
    async () => {
      const places: Record<string, Position> = {
        ...placesInRow(["Ada", "Ben", "Cy"], ORIGIN),
        ...placesInRow(["Dee", "Eve"], spot(300, 0)),
        ...placesInRow(["Fay", "Gus"], spot(300, 120)),
        Hal: FAR_AWAY,
      };
      const names = Object.keys(places);
      const later: Record<string, Position> = {
        ...placesInRow(["Ada", "Dee"], ORIGIN),
        ...placesInRow(["Ben", "Cy", "Eve"], spot(300, 240)),
        ...placesInRow(["Fay", "Gus", "Hal"], spot(300, 120)),
      };

      /** Each user's room id, and the names of who shares it, found by member key, after the reports in `order`. */
      async function rooms(order: readonly string[]) {
        const scene = await start();
        for (const name of order) {
          await scene.open(name);
        }
        for (const name of order) {
          await scene.report(name, places[name]);
        }
        await scene.tick();
        const first = await outcome(scene);
        for (const name of order) {
          await scene.report(name, later[name]);
        }
        await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
        const second = await outcome(scene);
        expect.soft(await scene.endOfCaseProblems()).toEqual([]);
        return { first, second };
      }

      async function outcome(scene: RoomScene) {
        const result: Record<string, { id: string | null; with: string[] }> =
          {};
        for (const name of names) {
          const state: RoomState = await scene.report(name);
          result[name] = {
            id: state.room?.id ?? null,
            with: (scene.namesIn(state) ?? []).sort(),
          };
        }
        return result;
      }

      const inOrder = await rooms(names);
      const reversed = await rooms([...names].reverse());
      expect.soft(reversed).toEqual(inOrder);
      expect.soft(inOrder.first["Ada"]?.with).toEqual(["Ada", "Ben", "Cy"]);
      expect.soft(inOrder.first["Hal"]?.id).toBeNull();
      expect.soft(inOrder.second["Hal"]?.with).toEqual(["Fay", "Gus", "Hal"]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 26: every room state names its reader",
    async () => {
      const scene = await start();
      await scene.arrive(placesInRow(["Ada", "Ben", "Cy"], ORIGIN));
      await scene.arrive({ Fay: FAR_AWAY });
      await scene.tick();
      const ada = single(await scene.statesSince("Ada", null), "room state");
      const roomId = ada.room?.id ?? "";

      // A pushed state and a reply, with a room and with none, each name the user they reach.
      for (const name of ["Ada", "Ben", "Cy"]) {
        const pushed = single(await scene.statesSince(name, null), "state");
        expect.soft(pushed.you).toBe(scene.keyIn(ada, name));
        expect
          .soft((await scene.report(name)).you)
          .toBe(scene.keyIn(ada, name));
      }
      expect.soft((await scene.report("Fay")).you).toBe("m4");

      // The server says who sent a message: its member key is the sender's own `you`, and no other reader's.
      const since = await scene.mark();
      await scene.send("Ben", roomId, "mine");
      for (const name of ["Ada", "Ben", "Cy"]) {
        const delivered = single(
          await scene.messagesSince(name, since),
          "message",
        );
        const you = (await scene.report(name)).you;
        expect.soft(delivered.memberKey === you).toBe(name === "Ben");
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
