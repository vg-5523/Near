/**
 * Spec 002's cases 13 to 20b, "Rooms that change", on the real server with
 * scripted clients and a clock the test drives.
 *
 * "For `ROOM_HOLD`" is the hold measured from the calculation after the change:
 * the change's reports land between two ticks, the next calculation starts the
 * holds, and the calculation `ROOM_HOLD` after it frees them. In cases 13, 14
 * and 15 the users' ids sort against the order they arrive in, so a list in
 * user-id order fails where member-key order is asked for.
 */

import { afterEach, describe, expect, it } from "vitest";
import type { RoomState } from "@proximity/shared/protocol";
import {
  ORIGIN,
  placesInRow,
  single,
  spot,
  startScene,
  withoutReader,
  type Mark,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";
import { TEST_START_MS } from "../testing/testServer.ts";

const CASE_MS = 30_000;

let scenes: RoomScene[] = [];

async function start(options: SceneOptions = {}): Promise<RoomScene> {
  const scene = await startScene(options);
  scenes.push(scene);
  return scene;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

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
  await scene.advance(scene.rooms.roomHoldMs);
}

/** Checks that nobody in `names` has been told anything since `since`, and that each is still in `roomIds`'s room. */
async function expectNothingChanged(
  scene: RoomScene,
  since: Mark,
  roomIds: Readonly<Record<string, string | undefined>>,
): Promise<void> {
  for (const [name, roomId] of Object.entries(roomIds)) {
    expect.soft(await scene.statesSince(name, since), name).toEqual([]);
    expect.soft(await roomIdOf(scene, name), name).toBe(roomId);
  }
}

/** Each of `names` with the room id of `state`. */
function inRoom(
  names: readonly string[],
  state: RoomState,
): Record<string, string | undefined> {
  return Object.fromEntries(names.map((name) => [name, state.room?.id]));
}

const P1 = ORIGIN;
const P2 = spot(300, 0);
const P3 = spot(300, 120);

describe("spec 002: rooms that change", () => {
  it(
    "spec 002 case 13: an uneven split",
    async () => {
      const names = ["Ada", "Ben", "Cy", "Dee", "Eve"];
      const scene = await start({ idsAgainstArrival: names });
      expect(scene.userIdOf("Eve") < scene.userIdOf("Dee")).toBe(true);
      const formed = await scene.roomAt(names, P1);
      const roomId = formed.room?.id ?? "";
      const since = await scene.mark();
      await scene.move({
        ...placesInRow(["Ada", "Ben", "Cy"], P1),
        ...placesInRow(["Dee", "Eve"], P2),
      });

      await scene.advance(scene.rooms.roomHoldMs / 2);
      const midway = await scene.mark();
      expect.soft(await scene.send("Dee", roomId, "still here")).toEqual({
        ok: true,
        data: {},
      });
      for (const name of names) {
        expect
          .soft((await scene.messagesSince(name, midway)).map((m) => m.text))
          .toEqual(["still here"]);
      }
      await scene.advance(scene.rooms.roomHoldMs / 2);
      for (const name of names) {
        expect.soft(await scene.statesSince(name, since)).toEqual([]);
      }

      await scene.tick();
      const dee = single(await scene.statesSince("Dee", since), "state");
      const eve = single(await scene.statesSince("Eve", since), "state");
      expect.soft(dee.reason).toBe("entered");
      expect.soft(withoutReader(dee)).toEqual(withoutReader(eve));
      expect.soft(dee.room?.id).toBe(`${String(TEST_START_MS)}-2`);
      expect.soft(scene.namesIn(dee)).toEqual(["Dee", "Eve"]);
      for (const name of ["Ada", "Ben", "Cy"]) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.room?.id).toBe(roomId);
        expect.soft(state.arrived).toEqual([]);
        expect.soft(state.left).toEqual(["m4", "m5"]);
        expect.soft(state.roomsEndedInto).toBe(0);
        expect.soft(scene.namesIn(state)).toEqual(["Ada", "Ben", "Cy"]);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 14: an even split",
    async () => {
      const names = ["Ada", "Ben", "Cy", "Dee"];
      const scene = await start({ idsAgainstArrival: names });
      const formed = await scene.roomAt(names, P1);
      const since = await scene.mark();
      await scene.move({
        ...placesInRow(["Ada", "Ben"], P1),
        ...placesInRow(["Cy", "Dee"], P2),
      });
      await untilJustBeforeFree(scene);
      for (const name of names) {
        expect.soft(await scene.statesSince(name, since)).toEqual([]);
      }

      await scene.tick();
      // Compared without `you` and `reachM`, which are each user's own; the scene's checks hold them.
      const states = new Map<string, ReturnType<typeof withoutReader>>();
      for (const name of names) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("entered");
        states.set(name, withoutReader(state));
      }
      expect.soft(states.get("Ada")).toEqual(states.get("Ben"));
      expect.soft(states.get("Cy")).toEqual(states.get("Dee"));
      // Spec 001's group order is by each group's lowest founding member's user id,
      // compared as plain strings. Dee's id is the lowest of the four, so Cy and
      // Dee's group comes first though Ada and Ben arrived first.
      expect
        .soft([...names].map((name) => scene.userIdOf(name)).sort()[0])
        .toBe(scene.userIdOf("Dee"));
      const first = states.get("Cy");
      const second = states.get("Ada");
      expect.soft(first?.room?.id).toBe(`${String(TEST_START_MS)}-2`);
      expect.soft(second?.room?.id).toBe(`${String(TEST_START_MS)}-3`);
      // The scene's keys are Ada m1, Ben m2, Cy m3 and Dee m4.
      expect
        .soft(first?.room?.members.map((m) => m.memberKey))
        .toEqual(["m3", "m4"]);
      expect
        .soft(second?.room?.members.map((m) => m.memberKey))
        .toEqual(["m1", "m2"]);
      for (const name of names) {
        expect.soft(await roomIdOf(scene, name)).not.toBe(formed.room?.id);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  const FIVE = ["Ada", "Ben", "Cy", "Dee", "Eve"];
  const THREE = ["Fay", "Gus", "Hal"];

  /** Case 15's merge, up to the calculation that ends the room of 3. */
  async function aMerge(scene: RoomScene) {
    const five = FIVE;
    const three = THREE;
    const roomOfFive = await scene.roomAt(five, P1);
    const roomOfThree = await scene.roomAt(three, P2);
    const fiveId = roomOfFive.room?.id ?? "";
    const threeId = roomOfThree.room?.id ?? "";
    // The room of 5 survives as the older of the two.
    expect
      .soft(roomOfFive.room?.beganAtMs)
      .toBeLessThan(roomOfThree.room?.beganAtMs ?? 0);
    const since = await scene.mark();
    await scene.move(placesInRow([...five, ...three], P1));

    await scene.advance(scene.rooms.roomHoldMs / 2);
    const midway = await scene.mark();
    await scene.send("Ada", fiveId, "from the five");
    await scene.send("Fay", threeId, "from the three");
    for (const name of five) {
      expect
        .soft((await scene.messagesSince(name, midway)).map((m) => m.text))
        .toEqual(["from the five"]);
    }
    for (const name of three) {
      expect
        .soft((await scene.messagesSince(name, midway)).map((m) => m.text))
        .toEqual(["from the three"]);
    }
    await scene.advance(scene.rooms.roomHoldMs / 2);
    for (const name of [...five, ...three]) {
      expect.soft(await scene.statesSince(name, since)).toEqual([]);
    }
    await scene.tick();
    return { five, three, roomOfThree, fiveId, threeId, since };
  }

  it(
    "spec 002 case 15: a merge",
    async () => {
      const scene = await start({ idsAgainstArrival: [...FIVE, ...THREE] });
      expect.soft(scene.userIdOf("Hal") < scene.userIdOf("Fay")).toBe(true);
      const { five, three, fiveId, since } = await aMerge(scene);

      for (const name of three) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("entered");
        expect.soft(state.room?.id).toBe(fiveId);
        expect
          .soft(state.room?.members.map((m) => m.memberKey))
          .toEqual(["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8"]);
        expect.soft(scene.namesIn(state)).toEqual([...five, ...three]);
      }
      for (const name of five) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.room?.id).toBe(fiveId);
        expect.soft(state.arrived).toEqual(["m6", "m7", "m8"]);
        expect.soft(state.left).toEqual([]);
        expect.soft(state.roomsEndedInto).toBe(1);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 16: a stale message",
    async () => {
      const scene = await start();
      const { five, three, threeId } = await aMerge(scene);
      const since = await scene.mark();

      expect.soft(await scene.send("Fay", threeId, "anyone?")).toEqual({
        ok: false,
        code: "WRONG_ROOM",
      });
      for (const name of [...five, ...three]) {
        expect.soft(await scene.messagesSince(name, since)).toEqual([]);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 17: a merge of equals",
    async () => {
      const scene = await start();
      const older = await scene.roomAt(["Fay", "Gus", "Hal"], P2);
      await scene.advance(6 * scene.tickMs);
      const newer = await scene.roomAt(["Ada", "Ben", "Cy"], P1);
      expect
        .soft(older.room?.beganAtMs)
        .toBeLessThan(newer.room?.beganAtMs ?? 0);

      // The older room's members walk to the newer room's spot.
      const since = await scene.mark();
      await scene.move(
        placesInRow(["Ada", "Ben", "Cy", "Fay", "Gus", "Hal"], P1),
      );
      await untilJustBeforeFree(scene);
      await expectNothingChanged(scene, since, {
        ...inRoom(["Ada", "Ben", "Cy"], newer),
        ...inRoom(["Fay", "Gus", "Hal"], older),
      });
      await scene.tick();

      for (const name of ["Ada", "Ben", "Cy", "Fay", "Gus", "Hal"]) {
        expect.soft(await roomIdOf(scene, name)).toBe(older.room?.id);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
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
      const roomOfTwo = await scene.roomAt(two, P3);
      await scene.advance(6 * scene.tickMs);
      const roomOfThree = await scene.roomAt(three, P2);
      await scene.advance(6 * scene.tickMs);
      const roomOfFour = await scene.roomAt(four, P1);
      const everyone = [...four, ...three, ...two];
      const began = [roomOfTwo, roomOfThree, roomOfFour].map(
        (state) => state.room?.beganAtMs ?? 0,
      );
      expect.soft(began[0]).toBeLessThan(began[1] ?? 0);
      expect.soft(began[1]).toBeLessThan(began[2] ?? 0);

      const since = await scene.mark();
      await scene.move(placesInRow(everyone, P1));
      await untilJustBeforeFree(scene);
      await expectNothingChanged(scene, since, {
        ...inRoom(four, roomOfFour),
        ...inRoom(three, roomOfThree),
        ...inRoom(two, roomOfTwo),
      });
      await scene.tick();

      // The room of 2 is the oldest; the room of 4, the largest, is the youngest.
      for (const name of everyone) {
        expect.soft(await roomIdOf(scene, name)).toBe(roomOfTwo.room?.id);
      }
      for (const name of two) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.roomsEndedInto).toBe(2);
        expect
          .soft(state.arrived)
          .toEqual([...three, ...four].map((n) => scene.keyOf(n)));
      }
      for (const name of [...four, ...three]) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("entered");
      }
      for (const ended of [roomOfThree, roomOfFour]) {
        expect.soft(ended.room?.id).not.toBe(roomOfTwo.room?.id);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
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
      const roomOfNine = await scene.roomAt([...walkers, ...stayers], P1);
      const roomOfThree = await scene.roomAt(there, P2);
      const nineId = roomOfNine.room?.id ?? "";
      // The walkers keep their room because it is the older one (case 19a swaps them).
      expect
        .soft(roomOfNine.room?.beganAtMs)
        .toBeLessThan(roomOfThree.room?.beganAtMs ?? 0);

      const since = await scene.mark();
      await scene.move(placesInRow([...walkers, ...there], P2));
      await untilJustBeforeFree(scene);
      await expectNothingChanged(scene, since, {
        ...inRoom([...walkers, ...stayers], roomOfNine),
        ...inRoom(there, roomOfThree),
      });
      await scene.tick();

      for (const name of walkers) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.room?.id).toBe(nineId);
        expect
          .soft(state.arrived)
          .toEqual(there.map((n) => scene.keyIn(roomOfThree, n)));
        expect
          .soft(state.left)
          .toEqual(stayers.map((n) => scene.keyIn(roomOfNine, n)));
        expect.soft(state.roomsEndedInto).toBe(1);
        // Member keys are ordered as numbers: m10 comes after m5, not after m1.
        expect
          .soft(state.room?.members.map((member) => member.memberKey))
          .toEqual(["m1", "m2", "m3", "m4", "m5", "m10", "m11", "m12"]);
      }
      for (const name of there) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("entered");
        expect.soft(state.room?.id).toBe(nineId);
      }
      const behind = single(await scene.statesSince("Fay", since), "state");
      expect.soft(behind.reason).toBe("entered");
      expect.soft(scene.namesIn(behind)).toEqual(stayers);
      expect
        .soft([nineId, roomOfThree.room?.id])
        .not.toContain(behind.room?.id);
      for (const name of stayers) {
        expect
          .soft(
            withoutReader(
              single(await scene.statesSince(name, since), "state"),
            ),
          )
          .toEqual(withoutReader(behind));
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 19a: the walkers' room is the younger",
    async () => {
      const scene = await start();
      const walkers = ["Ada", "Ben", "Cy", "Dee", "Eve"];
      const stayers = ["Fay", "Gus", "Hal", "Ivy"];
      const there = ["Jo", "Kai", "Lu"];
      const roomOfThree = await scene.roomAt(there, P2);
      const roomOfNine = await scene.roomAt([...walkers, ...stayers], P1);
      const threeId = roomOfThree.room?.id ?? "";
      expect
        .soft(roomOfThree.room?.beganAtMs)
        .toBeLessThan(roomOfNine.room?.beganAtMs ?? 0);

      const since = await scene.mark();
      await scene.move(placesInRow([...walkers, ...there], P2));
      await untilJustBeforeFree(scene);
      await expectNothingChanged(scene, since, {
        ...inRoom([...walkers, ...stayers], roomOfNine),
        ...inRoom(there, roomOfThree),
      });
      await scene.tick();

      for (const name of there) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.room?.id).toBe(threeId);
        expect
          .soft(state.arrived)
          .toEqual(walkers.map((n) => scene.keyIn(roomOfNine, n)));
        expect.soft(state.left).toEqual([]);
        expect.soft(state.roomsEndedInto).toBe(1);
      }
      for (const name of walkers) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("entered");
        expect.soft(state.room?.id).toBe(threeId);
        expect.soft(scene.namesIn(state)).toEqual([...there, ...walkers]);
      }
      const behind = single(await scene.statesSince("Fay", since), "state");
      expect.soft(behind.reason).toBe("entered");
      expect.soft(scene.namesIn(behind)).toEqual(stayers);
      expect
        .soft([threeId, roomOfNine.room?.id])
        .not.toContain(behind.room?.id);
      for (const name of stayers) {
        expect
          .soft(
            withoutReader(
              single(await scene.statesSince(name, since), "state"),
            ),
          )
          .toEqual(withoutReader(behind));
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 20: closed apps do not hold a room",
    async () => {
      const scene = await start();
      const open = ["Ada", "Ben"];
      const closed = ["Cy", "Dee", "Eve"];
      const formed = await scene.roomAt([...open, ...closed], P1);
      for (const name of closed) {
        await scene.close(name);
      }
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      const since = await scene.mark();

      await scene.move(placesInRow(open, spot(80, 0)));
      await untilJustBeforeFree(scene);
      await expectNothingChanged(scene, since, inRoom(open, formed));
      await scene.tick();

      for (const name of open) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.room?.id).toBe(formed.room?.id);
        expect
          .soft(state.left)
          .toEqual(closed.map((n) => scene.keyIn(formed, n)));
      }
      let theirs: string | null = null;
      for (const name of closed) {
        await scene.open(name);
        const reply = await scene.report(name);
        expect.soft(scene.namesIn(reply)).toEqual(closed);
        expect.soft(reply.room?.id).not.toBe(formed.room?.id);
        theirs ??= reply.room?.id ?? null;
        expect.soft(reply.room?.id).toBe(theirs);
      }
      expect.soft(theirs).not.toBeNull();
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 20a: closed apps do not win a merge",
    async () => {
      const scene = await start();
      const sleepers = ["Ada", "Ben", "Cy", "Dee"];
      const walkers = ["Eve", "Fay", "Gus"];
      const roomOfFour = await scene.roomAt(sleepers, P1);
      const roomOfThree = await scene.roomAt(walkers, P2);
      // The room with no live member is the older, and still does not survive.
      expect
        .soft(roomOfFour.room?.beganAtMs)
        .toBeLessThan(roomOfThree.room?.beganAtMs ?? 0);
      for (const name of sleepers) {
        await scene.close(name);
      }
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      const since = await scene.mark();

      // The three stand among the four.
      await scene.move(placesInRow(walkers, spot(5, 0)));
      await untilJustBeforeFree(scene);
      await expectNothingChanged(scene, since, inRoom(walkers, roomOfThree));
      await scene.tick();

      for (const name of walkers) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.room?.id).toBe(roomOfThree.room?.id);
        expect
          .soft(state.arrived)
          .toEqual(sleepers.map((n) => scene.keyIn(roomOfFour, n)));
        expect.soft(state.roomsEndedInto).toBe(1);
      }
      for (const name of sleepers) {
        await scene.open(name);
        expect
          .soft((await scene.report(name)).room?.id)
          .toBe(roomOfThree.room?.id);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 20b: one live member is enough for the older room to survive",
    async () => {
      const scene = await start();
      const awake = ["Ada"];
      const sleepers = ["Ben", "Cy", "Dee"];
      const walkers = ["Eve", "Fay", "Gus"];
      const roomOfFour = await scene.roomAt([...awake, ...sleepers], P1);
      const roomOfThree = await scene.roomAt(walkers, P2);
      expect
        .soft(roomOfFour.room?.beganAtMs)
        .toBeLessThan(roomOfThree.room?.beganAtMs ?? 0);
      for (const name of sleepers) {
        await scene.close(name);
      }
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      const since = await scene.mark();

      // The three stand among the four, one of whom is live.
      await scene.move(placesInRow(walkers, spot(5, 0)));
      await untilJustBeforeFree(scene);
      await expectNothingChanged(scene, since, {
        ...inRoom(walkers, roomOfThree),
        ...inRoom(awake, roomOfFour),
      });
      await scene.tick();

      for (const name of walkers) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("entered");
        expect.soft(state.room?.id).toBe(roomOfFour.room?.id);
      }
      const ada = single(await scene.statesSince("Ada", since), "state");
      expect.soft(ada.reason).toBe("members");
      expect.soft(ada.room?.id).toBe(roomOfFour.room?.id);
      expect
        .soft(ada.arrived)
        .toEqual(walkers.map((n) => scene.keyIn(roomOfThree, n)));
      expect.soft(ada.roomsEndedInto).toBe(1);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
