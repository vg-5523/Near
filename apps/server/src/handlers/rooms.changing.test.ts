/**
 * Spec 002's cases 13 to 20a, "Rooms that change", on the real server with
 * scripted clients and a clock the test drives.
 *
 * "For `ROOM_HOLD`" is the hold measured from the calculation after the change:
 * the change's reports land between two ticks, the next calculation starts the
 * holds, and the calculation `ROOM_HOLD` after it frees them.
 */

import { afterEach, describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  ORIGIN,
  RoomScene,
  TICK_MS,
  keyIn,
  nicknamesIn,
  placesInRow,
  single,
  spot,
  userIdOf,
} from "../testing/roomScene.ts";
import { TEST_START_MS } from "../testing/testServer.ts";

const { roomHoldMs, liveWindowMs } = STARTING_ROOM_CONFIG;
const CASE_MS = 30_000;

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

/** `names` arrive in a row at `at` and get a room at the next tick; returns the room state the first was sent. */
async function roomAt(
  scene: RoomScene,
  names: readonly string[],
  at: Position,
): Promise<RoomState> {
  const since = await scene.mark();
  await scene.arrive(placesInRow(names, at));
  await scene.tick();
  return single(await scene.statesSince(names[0] ?? "", since), "room state");
}

/** The room id `name` is told in the reply to a report now. */
async function roomIdOf(
  scene: RoomScene,
  name: string,
): Promise<string | null> {
  return (await scene.report(name)).room?.id ?? null;
}

/**
 * Moves time from just after a change's reports to just after the last
 * calculation before the one that frees its holds.
 */
async function untilJustBeforeFree(scene: RoomScene): Promise<void> {
  // The next calculation starts the holds; the one ROOM_HOLD after it frees them.
  await scene.advance(roomHoldMs);
}

const P1 = ORIGIN;
const P2 = spot(300, 0);
const P3 = spot(300, 120);

describe("spec 002: rooms that change", () => {
  it(
    "spec 002 case 13: an uneven split",
    async () => {
      const scene = await start();
      const names = ["Ada", "Ben", "Cy", "Dee", "Eve"];
      const formed = await roomAt(scene, names, P1);
      const roomId = formed.room?.id ?? "";
      const since = await scene.mark();
      await scene.move({
        ...placesInRow(["Ada", "Ben", "Cy"], P1),
        ...placesInRow(["Dee", "Eve"], P2),
      });

      await scene.advance(roomHoldMs / 2);
      const midway = await scene.mark();
      expect(
        await scene.client("Dee").request("message:send", {
          roomId,
          text: "still here",
          token: "tokDee",
        }),
      ).toEqual({ ok: true, data: {} });
      for (const name of names) {
        expect(
          (await scene.messagesSince(name, midway)).map((m) => m.text),
        ).toEqual(["still here"]);
      }
      await scene.advance(roomHoldMs / 2);
      for (const name of names) {
        expect(await scene.statesSince(name, since)).toEqual([]);
      }

      await scene.tick();
      const dee = single(await scene.statesSince("Dee", since), "state");
      const eve = single(await scene.statesSince("Eve", since), "state");
      expect(dee.reason).toBe("entered");
      expect(dee).toEqual(eve);
      expect(dee.room?.id).toBe(`${String(TEST_START_MS)}-2`);
      expect(nicknamesIn(dee)).toEqual(["Dee", "Eve"]);
      for (const name of ["Ada", "Ben", "Cy"]) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("members");
        expect(state.room?.id).toBe(roomId);
        expect(state.arrived).toEqual([]);
        expect(state.left).toEqual([
          keyIn(formed, "Dee"),
          keyIn(formed, "Eve"),
        ]);
        expect(state.roomsEndedInto).toBe(0);
        expect(nicknamesIn(state)).toEqual(["Ada", "Ben", "Cy"]);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 14: an even split",
    async () => {
      const scene = await start();
      const names = ["Ada", "Ben", "Cy", "Dee"];
      const formed = await roomAt(scene, names, P1);
      const since = await scene.mark();
      await scene.move({
        ...placesInRow(["Ada", "Dee"], P1),
        ...placesInRow(["Ben", "Cy"], P2),
      });
      await untilJustBeforeFree(scene);
      for (const name of names) {
        expect(await scene.statesSince(name, since)).toEqual([]);
      }

      await scene.tick();
      const states = new Map<string, RoomState>();
      for (const name of names) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("entered");
        states.set(name, state);
      }
      expect(states.get("Ada")).toEqual(states.get("Dee"));
      expect(states.get("Ben")).toEqual(states.get("Cy"));
      // Spec 001's group order is by each group's lowest founding member's user id,
      // compared as plain strings: Ada's id is the lowest of the four.
      expect(
        [userIdOf("Ada"), userIdOf("Ben"), userIdOf("Cy"), userIdOf("Dee")]
          .sort()
          .at(0),
      ).toBe(userIdOf("Ada"));
      const first = "Ada";
      const second = "Ben";
      expect(states.get(first)?.room?.id).toBe(`${String(TEST_START_MS)}-2`);
      expect(states.get(second)?.room?.id).toBe(`${String(TEST_START_MS)}-3`);
      for (const name of names) {
        expect(await roomIdOf(scene, name)).not.toBe(formed.room?.id);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  /** Case 15's merge, up to the calculation that ends the room of 3. */
  async function aMerge(scene: RoomScene) {
    const five = ["Ada", "Ben", "Cy", "Dee", "Eve"];
    const three = ["Fay", "Gus", "Hal"];
    const roomOfFive = await roomAt(scene, five, P1);
    const roomOfThree = await roomAt(scene, three, P2);
    const fiveId = roomOfFive.room?.id ?? "";
    const threeId = roomOfThree.room?.id ?? "";
    const since = await scene.mark();
    await scene.move(placesInRow([...five, ...three], P1));

    await scene.advance(roomHoldMs / 2);
    const midway = await scene.mark();
    await scene.client("Ada").request("message:send", {
      roomId: fiveId,
      text: "from the five",
      token: "tok5",
    });
    await scene.client("Fay").request("message:send", {
      roomId: threeId,
      text: "from the three",
      token: "tok3",
    });
    for (const name of five) {
      expect(
        (await scene.messagesSince(name, midway)).map((m) => m.text),
      ).toEqual(["from the five"]);
    }
    for (const name of three) {
      expect(
        (await scene.messagesSince(name, midway)).map((m) => m.text),
      ).toEqual(["from the three"]);
    }
    await scene.advance(roomHoldMs / 2);
    for (const name of [...five, ...three]) {
      expect(await scene.statesSince(name, since)).toEqual([]);
    }
    await scene.tick();
    return { five, three, roomOfThree, fiveId, threeId, since };
  }

  it(
    "spec 002 case 15: a merge",
    async () => {
      const scene = await start();
      const { five, three, roomOfThree, fiveId, since } = await aMerge(scene);

      for (const name of three) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("entered");
        expect(state.room?.id).toBe(fiveId);
        expect(nicknamesIn(state)).toEqual([...five, ...three]);
      }
      for (const name of five) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("members");
        expect(state.room?.id).toBe(fiveId);
        expect(state.arrived).toEqual(three.map((n) => keyIn(roomOfThree, n)));
        expect(state.left).toEqual([]);
        expect(state.roomsEndedInto).toBe(1);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 16: a stale message",
    async () => {
      const scene = await start();
      const { five, three, threeId } = await aMerge(scene);
      const since = await scene.mark();

      expect(
        await scene.client("Fay").request("message:send", {
          roomId: threeId,
          text: "anyone?",
          token: "tokStale",
        }),
      ).toEqual({ ok: false, code: "WRONG_ROOM" });
      for (const name of [...five, ...three]) {
        expect(await scene.messagesSince(name, since)).toEqual([]);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 17: a merge of equals",
    async () => {
      const scene = await start();
      const older = await roomAt(scene, ["Fay", "Gus", "Hal"], P2);
      await scene.advance(30_000);
      const newer = await roomAt(scene, ["Ada", "Ben", "Cy"], P1);
      expect(older.room?.beganAtMs).toBeLessThan(newer.room?.beganAtMs ?? 0);

      // The older room's members walk to the newer room's spot.
      await scene.move(
        placesInRow(["Ada", "Ben", "Cy", "Fay", "Gus", "Hal"], P1),
      );
      await untilJustBeforeFree(scene);
      await scene.tick();

      for (const name of ["Ada", "Ben", "Cy", "Fay", "Gus", "Hal"]) {
        expect(await roomIdOf(scene, name)).toBe(older.room?.id);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 18: three rooms merge",
    async () => {
      const scene = await start();
      const four = ["Ada", "Ben", "Cy", "Dee"];
      const three = ["Eve", "Fay", "Gus"];
      const two = ["Hal", "Ivy"];
      const roomOfTwo = await roomAt(scene, two, P3);
      const roomOfThree = await roomAt(scene, three, P2);
      await scene.advance(30_000);
      const roomOfFour = await roomAt(scene, four, P1);
      const everyone = [...four, ...three, ...two];

      const since = await scene.mark();
      await scene.move(placesInRow(everyone, P1));
      await untilJustBeforeFree(scene);
      await scene.tick();

      for (const name of everyone) {
        expect(await roomIdOf(scene, name)).toBe(roomOfFour.room?.id);
      }
      for (const name of four) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.roomsEndedInto).toBe(2);
        expect(state.arrived).toHaveLength(5);
      }
      for (const ended of [roomOfThree, roomOfTwo]) {
        expect(ended.room?.id).not.toBe(roomOfFour.room?.id);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 19: a room follows its people",
    async () => {
      const scene = await start();
      const walkers = ["Ada", "Ben", "Cy", "Dee", "Eve"];
      const stayers = ["Fay", "Gus", "Hal", "Ivy"];
      const there = ["Jo", "Kai", "Lu"];
      const roomOfNine = await roomAt(scene, [...walkers, ...stayers], P1);
      const roomOfThree = await roomAt(scene, there, P2);
      const nineId = roomOfNine.room?.id ?? "";

      const since = await scene.mark();
      await scene.move(placesInRow([...walkers, ...there], P2));
      await untilJustBeforeFree(scene);
      await scene.tick();

      for (const name of walkers) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("members");
        expect(state.room?.id).toBe(nineId);
        expect(state.arrived).toEqual(there.map((n) => keyIn(roomOfThree, n)));
        expect(state.left).toEqual(stayers.map((n) => keyIn(roomOfNine, n)));
        expect(state.roomsEndedInto).toBe(1);
      }
      for (const name of there) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("entered");
        expect(state.room?.id).toBe(nineId);
      }
      const behind = single(await scene.statesSince("Fay", since), "state");
      expect(behind.reason).toBe("entered");
      expect(nicknamesIn(behind)).toEqual(stayers);
      expect([nineId, roomOfThree.room?.id]).not.toContain(behind.room?.id);
      for (const name of stayers) {
        expect(single(await scene.statesSince(name, since), "state")).toEqual(
          behind,
        );
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 20: closed apps do not hold a room",
    async () => {
      const scene = await start();
      const open = ["Ada", "Ben"];
      const closed = ["Cy", "Dee", "Eve"];
      const formed = await roomAt(scene, [...open, ...closed], P1);
      for (const name of closed) {
        await scene.close(name);
      }
      await scene.advance(liveWindowMs + TICK_MS);
      const since = await scene.mark();

      await scene.move(placesInRow(open, spot(80, 0)));
      await untilJustBeforeFree(scene);
      await scene.tick();

      for (const name of open) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("members");
        expect(state.room?.id).toBe(formed.room?.id);
        expect(state.left).toEqual(closed.map((n) => keyIn(formed, n)));
      }
      let theirs: string | null = null;
      for (const name of closed) {
        await scene.open(name);
        const reply = await scene.report(name);
        expect(nicknamesIn(reply)).toEqual(closed);
        expect(reply.room?.id).not.toBe(formed.room?.id);
        theirs ??= reply.room?.id ?? null;
        expect(reply.room?.id).toBe(theirs);
      }
      expect(theirs).not.toBeNull();
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 20a: closed apps do not win a merge",
    async () => {
      const scene = await start();
      const sleepers = ["Ada", "Ben", "Cy", "Dee"];
      const walkers = ["Eve", "Fay", "Gus"];
      const roomOfFour = await roomAt(scene, sleepers, P1);
      const roomOfThree = await roomAt(scene, walkers, P2);
      for (const name of sleepers) {
        await scene.close(name);
      }
      await scene.advance(liveWindowMs + TICK_MS);
      const since = await scene.mark();

      // The three stand among the four.
      await scene.move(placesInRow(walkers, spot(5, 0)));
      await untilJustBeforeFree(scene);
      await scene.tick();

      for (const name of walkers) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state.reason).toBe("members");
        expect(state.room?.id).toBe(roomOfThree.room?.id);
        expect(state.arrived).toEqual(
          sleepers.map((n) => keyIn(roomOfFour, n)),
        );
        expect(state.roomsEndedInto).toBe(1);
      }
      for (const name of sleepers) {
        await scene.open(name);
        expect((await scene.report(name)).room?.id).toBe(roomOfThree.room?.id);
      }
      expect(await scene.privacyProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
