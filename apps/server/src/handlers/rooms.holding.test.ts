/**
 * Spec 002's cases 8 to 12, "Rooms that hold", on the real server with
 * scripted clients and a clock the test drives. Every setting has its
 * starting value: a user stops being eligible thirty minutes after their last
 * report.
 */

import { afterEach, describe, expect, it } from "vitest";
import { positionAt } from "@proximity/shared";
import {
  NO_ROOM_REPLY,
  ORIGIN,
  RoomScene,
  TICK_MS,
  keyIn,
  nicknamesIn,
  placesInRow,
  single,
  spot,
} from "../testing/roomScene.ts";
import { STARTING_ROOM_CONFIG } from "../config.ts";

const { activeWindowMs, roomHoldMs } = STARTING_ROOM_CONFIG;
const LONG_CASE_MS = 60_000;

let scenes: RoomScene[] = [];

async function start(): Promise<RoomScene> {
  const scene = await RoomScene.start();
  scenes.push(scene);
  return scene;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

/** `names` arrive in a row at the origin and get their room at the next tick; returns the state the first was sent. */
async function roomOf(scene: RoomScene, names: readonly string[]) {
  await scene.arrive(placesInRow(names, ORIGIN));
  await scene.tick();
  return single(await scene.statesSince(names[0] ?? "", null), "room state");
}

describe("spec 002: rooms that hold", () => {
  it(
    "spec 002 case 8: wobble",
    async () => {
      const scene = await start();
      const names = ["Ada", "Ben", "Cy", "Dee"];
      const formed = await roomOf(scene, names);
      const roomId = formed.room?.id;
      const four = placesInRow(names, ORIGIN);
      const pairs = {
        ...placesInRow(["Ada", "Ben"], ORIGIN),
        ...placesInRow(["Cy", "Dee"], spot(300, 0)),
      };
      const since = await scene.mark();

      for (let round = 0; round < 10; round++) {
        const places = round % 2 === 0 ? pairs : four;
        for (const [name, position] of Object.entries(places)) {
          expect((await scene.report(name, position)).room?.id).toBe(roomId);
        }
        await scene.advance(30_000);
      }

      for (const name of names) {
        expect(await scene.statesSince(name, since)).toEqual([]);
        expect((await scene.report(name)).room?.id).toBe(roomId);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 9: timed out of three",
    async () => {
      const scene = await start();
      const formed = await roomOf(scene, ["Ada", "Ben", "Dee"]);
      const lastReportMs = scene.now() - TICK_MS;
      await scene.close("Dee");
      const since = await scene.mark();

      await scene.advance(lastReportMs + activeWindowMs - scene.now());
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect(states.map((s) => s.left)).toEqual([[]]);
        expect(states[0]?.room?.members.map((m) => m.isLive)).toEqual([
          true,
          true,
          false,
        ]);
      }

      await scene.tick();
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect(states).toHaveLength(2);
        expect(states[1]).toEqual({
          reason: "members",
          room: {
            id: formed.room?.id,
            beganAtMs: formed.room?.beganAtMs,
            members: formed.room?.members.slice(0, 2),
          },
          arrived: [],
          left: [keyIn(formed, "Dee")],
          roomsEndedInto: 0,
        });
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 10: two time out together",
    async () => {
      const scene = await start();
      const formed = await roomOf(scene, ["Ada", "Ben", "Cy", "Dee"]);
      await scene.close("Cy");
      await scene.close("Dee");
      const since = await scene.mark();

      await scene.advance(activeWindowMs + TICK_MS);
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect(states.map((s) => s.reason)).toEqual(["members", "members"]);
        expect(states[1]?.left).toEqual([
          keyIn(formed, "Cy"),
          keyIn(formed, "Dee"),
        ]);
        expect(states[1]?.room?.id).toBe(formed.room?.id);
        expect(nicknamesIn(states[1] ?? NO_ROOM_REPLY)).toEqual(["Ada", "Ben"]);
        expect((await scene.report(name)).room?.id).toBe(formed.room?.id);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 11: left alone, then rejoined",
    async () => {
      const scene = await start();
      const formed = await roomOf(scene, ["Ada", "Ben"]);
      const lastReportMs = scene.now() - TICK_MS;
      await scene.close("Ben");
      const since = await scene.mark();
      // To just after the calculation at which Ben stops being eligible.
      await scene.advance(
        lastReportMs + activeWindowMs + TICK_MS - scene.now(),
      );
      const alone = await scene.statesSince("Ada", since);
      expect(alone.at(-1)?.left).toEqual([keyIn(formed, "Ben")]);
      expect(nicknamesIn(alone.at(-1) ?? NO_ROOM_REPLY)).toEqual(["Ada"]);

      await scene.advance(20_000);
      await scene.open("Ben");
      expect(await scene.report("Ben", positionAt(ORIGIN, 20, 90))).toEqual(
        NO_ROOM_REPLY,
      );
      await scene.tick();

      const ben = single(await scene.statesSince("Ben", null), "room state");
      expect(ben.reason).toBe("entered");
      expect(ben.room?.id).toBe(formed.room?.id);
      expect(ben.room?.beganAtMs).toBe(formed.room?.beganAtMs);
      const ada = await scene.statesSince("Ada", since);
      expect(ada.map((s) => s.reason)).not.toContain("left");
      expect(ada.at(-1)).toEqual({
        reason: "members",
        room: ben.room,
        arrived: [keyIn(formed, "Ben")],
        left: [],
        roomsEndedInto: 0,
      });
      expect(await scene.privacyProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 12: left alone for good",
    async () => {
      const scene = await start();
      const formed = await roomOf(scene, ["Ada", "Ben"]);
      const lastReportMs = scene.now() - TICK_MS;
      await scene.close("Ben");
      // To just after the calculation at which Ben stops being eligible and Ada is left alone.
      await scene.advance(
        lastReportMs + activeWindowMs + TICK_MS - scene.now(),
      );
      const aloneSince = await scene.mark();
      expect((await scene.statesSince("Ada", null)).at(-1)?.left).toEqual([
        keyIn(formed, "Ben"),
      ]);

      // Ada's hold began at that calculation; she is free at the one ROOM_HOLD later.
      await scene.advance(roomHoldMs - TICK_MS);
      expect(await scene.statesSince("Ada", aloneSince)).toEqual([]);
      await scene.tick();

      expect(await scene.statesSince("Ada", aloneSince)).toEqual([
        { ...NO_ROOM_REPLY, reason: "left" },
      ]);
      expect(await scene.report("Ada")).toEqual(NO_ROOM_REPLY);
      expect(await scene.privacyProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );
});
