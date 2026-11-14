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
import { evenSplitKeeper } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  ORIGIN,
  placesInRow,
  sceneUserIdOf,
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
        expect.soft(state.joined).toEqual([]);
        expect.soft(scene.namesIn(state)).toEqual(["Ada", "Ben", "Cy"]);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  /** The first seed under which the room `roomId` of `names`, split evenly, is kept by the half `keepers`. */
  function seedKeeping(
    roomId: string,
    names: readonly string[],
    keepers: readonly string[],
  ): number {
    const ids = names.map((name) => sceneUserIdOf(name, names));
    const keeperIds = keepers.map((name) => sceneUserIdOf(name, names));
    for (let seed = 0; seed < 1_000; seed += 1) {
      if (keeperIds.includes(evenSplitKeeper(seed, roomId, ids) ?? "")) {
        return seed;
      }
    }
    throw new Error("No seed under 1,000 keeps the room with that half.");
  }

  for (const keepers of [
    ["Ada", "Ben"],
    ["Cy", "Dee"],
  ]) {
    it(
      `spec 002 case 14: an even split, kept by ${keepers.join(" and ")}`,
      async () => {
        const names = ["Ada", "Ben", "Cy", "Dee"];
        const others = names.filter((name) => !keepers.includes(name));
        const firstRoomId = `${String(TEST_START_MS)}-1`;
        const scene = await start({
          idsAgainstArrival: names,
          rooms: {
            ...STARTING_ROOM_CONFIG,
            evenSplitSeed: seedKeeping(firstRoomId, names, keepers),
          },
        });
        const formed = await scene.roomAt(names, P1);
        expect.soft(formed.room?.id).toBe(firstRoomId);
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
        for (const name of keepers) {
          const state = single(await scene.statesSince(name, since), "state");
          expect.soft(state.reason).toBe("members");
          expect.soft(state.room?.id).toBe(firstRoomId);
          expect.soft(state.room?.beganAtMs).toBe(formed.room?.beganAtMs);
          expect.soft(state.arrived).toEqual([]);
          expect
            .soft(state.left)
            .toEqual(others.map((other) => scene.keyOf(other)));
          expect.soft(state.joined).toEqual([]);
          expect.soft(state.mergedFrom).toEqual([]);
          expect.soft(scene.namesIn(state)).toEqual(keepers);
        }
        // Compared without `you` and `reachM`, which are each user's own; the scene's checks hold them.
        const moved: ReturnType<typeof withoutReader>[] = [];
        for (const name of others) {
          const state = single(await scene.statesSince(name, since), "state");
          expect.soft(state.reason).toBe("entered");
          expect.soft(state.mergedFrom).toEqual([]);
          moved.push(withoutReader(state));
        }
        expect.soft(moved[0]).toEqual(moved[1]);
        expect.soft(moved[0]?.room?.id).toBe(`${String(TEST_START_MS)}-2`);
        expect.soft(scene.namesIn(moved[0] ?? { room: null })).toEqual(others);
        expect
          .soft(await roomIdOf(scene, others[0] ?? ""))
          .not.toBe(firstRoomId);
        expect.soft(await scene.endOfCaseProblems()).toEqual([]);
      },
      CASE_MS,
    );
  }

  it(
    "spec 002 case 14a: a room that parts in three ends",
    async () => {
      const names = ["Ada", "Ben", "Cy", "Dee", "Eve", "Fay"];
      const scene = await start({});
      const formed = await scene.roomAt(names, P1);
      const since = await scene.mark();
      await scene.move({
        ...placesInRow(["Ada", "Ben"], P1),
        ...placesInRow(["Cy", "Dee"], P2),
        ...placesInRow(["Eve", "Fay"], P3),
      });
      await untilJustBeforeFree(scene);
      for (const name of names) {
        expect.soft(await scene.statesSince(name, since)).toEqual([]);
      }
      await scene.tick();
      const roomIds = new Set<string | undefined>();
      for (const name of names) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("entered");
        expect.soft(state.room?.id).not.toBe(formed.room?.id);
        roomIds.add(state.room?.id);
      }
      expect.soft(roomIds.size).toBe(3);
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
    return { five, three, roomOfFive, roomOfThree, fiveId, threeId, since };
  }

  it(
    "spec 002 case 15: a merge",
    async () => {
      const scene = await start({ idsAgainstArrival: [...FIVE, ...THREE] });
      expect.soft(scene.userIdOf("Hal") < scene.userIdOf("Fay")).toBe(true);
      const { five, three, fiveId, threeId, roomOfFive, roomOfThree, since } =
        await aMerge(scene);

      // Nobody is sent `entered`: the three are merged and keep their conversation.
      for (const name of three) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("merged");
        expect.soft(state.room?.id).toBe(fiveId);
        expect.soft(state.room?.beganAtMs).toBe(roomOfFive.room?.beganAtMs);
        expect.soft(state.mergedFrom).toEqual([threeId]);
        expect
          .soft(three.map((n) => scene.nicknameIn(state, n)))
          .toEqual(three.map((n) => scene.nicknameIn(roomOfThree, n)));
        expect
          .soft(five.map((n) => scene.nicknameIn(state, n)))
          .toEqual(five.map((n) => scene.nicknameIn(roomOfFive, n)));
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
        expect.soft(state.joined).toEqual([{ fromRoomId: threeId, count: 3 }]);
        expect.soft(state.mergedFrom).toEqual([]);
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

      for (const name of ["Ada", "Ben", "Cy"]) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("merged");
        expect.soft(state.mergedFrom).toEqual([newer.room?.id]);
      }
      for (const name of ["Fay", "Gus", "Hal"]) {
        const state = single(await scene.statesSince(name, since), "state");
        expect
          .soft(state.joined)
          .toEqual([{ fromRoomId: newer.room?.id, count: 3 }]);
      }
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
        // The rooms that joined, in room-id order.
        expect.soft(state.joined).toEqual([
          { fromRoomId: roomOfThree.room?.id, count: 3 },
          { fromRoomId: roomOfFour.room?.id, count: 4 },
        ]);
        expect
          .soft(state.arrived)
          .toEqual([...three, ...four].map((n) => scene.keyOf(n)));
      }
      for (const [names, from] of [
        [four, roomOfFour],
        [three, roomOfThree],
      ] as const) {
        for (const name of names) {
          const state = single(await scene.statesSince(name, since), "state");
          expect.soft(state.reason).toBe("merged");
          expect.soft(state.mergedFrom).toEqual([from.room?.id]);
        }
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
        expect
          .soft(state.joined)
          .toEqual([{ fromRoomId: roomOfThree.room?.id, count: 3 }]);
        // Member keys are ordered as numbers: m10 comes after m5, not after m1.
        expect
          .soft(state.room?.members.map((member) => member.memberKey))
          .toEqual(["m1", "m2", "m3", "m4", "m5", "m10", "m11", "m12"]);
      }
      for (const name of there) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("merged");
        expect.soft(state.room?.id).toBe(nineId);
        expect.soft(state.mergedFrom).toEqual([roomOfThree.room?.id]);
      }
      const behind = single(await scene.statesSince("Fay", since), "state");
      expect.soft(behind.reason).toBe("entered");
      expect.soft(behind.mergedFrom).toEqual([]);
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
        expect
          .soft(state.joined)
          .toEqual([{ fromRoomId: roomOfNine.room?.id, count: 5 }]);
      }
      for (const name of walkers) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("merged");
        expect.soft(state.mergedFrom).toEqual([roomOfNine.room?.id]);
        expect.soft(state.room?.id).toBe(threeId);
        expect.soft(scene.namesIn(state)).toEqual([...there, ...walkers]);
      }
      const behind = single(await scene.statesSince("Fay", since), "state");
      expect.soft(behind.reason).toBe("entered");
      expect.soft(behind.mergedFrom).toEqual([]);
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
    "spec 002 case 20a: an older room whose members all have the app closed still wins a merge",
    async () => {
      const scene = await start();
      const sleepers = ["Ada", "Ben", "Cy", "Dee"];
      const walkers = ["Eve", "Fay", "Gus"];
      const roomOfFour = await scene.roomAt(sleepers, P1);
      const roomOfThree = await scene.roomAt(walkers, P2);
      // The room with no live member is the older, and survives.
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
        expect.soft(state.reason).toBe("merged");
        expect.soft(state.room?.id).toBe(roomOfFour.room?.id);
        expect.soft(state.room?.beganAtMs).toBe(roomOfFour.room?.beganAtMs);
        expect.soft(state.mergedFrom).toEqual([roomOfThree.room?.id]);
      }
      for (const name of sleepers) {
        await scene.open(name);
        expect
          .soft((await scene.report(name)).room?.id)
          .toBe(roomOfFour.room?.id);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 20b: an older room with one live member survives",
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
        expect.soft(state.reason).toBe("merged");
        expect.soft(state.room?.id).toBe(roomOfFour.room?.id);
      }
      const ada = single(await scene.statesSince("Ada", since), "state");
      expect.soft(ada.reason).toBe("members");
      expect.soft(ada.room?.id).toBe(roomOfFour.room?.id);
      expect
        .soft(ada.arrived)
        .toEqual(walkers.map((n) => scene.keyIn(roomOfThree, n)));
      expect
        .soft(ada.joined)
        .toEqual([{ fromRoomId: roomOfThree.room?.id, count: 3 }]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
