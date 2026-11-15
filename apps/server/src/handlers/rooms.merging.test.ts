/**
 * Spec 002's cases of a merge that joins conversations, 14b and 27 to 36, on
 * the real server with scripted clients and a clock the test drives.
 *
 * Who crosses by a merge is each member's own: a member is merged when they
 * cross into an older room with two or more of their room's members in the
 * same group, live or not, and the group may claim their room; the last of a
 * room to cross keeps the tag of the fellows who crossed before them. Anyone
 * else who changes room is moved, with an empty `mergedFrom`.
 */

import { afterEach, describe, expect, it } from "vitest";
import { evenSplitKeeper } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  sceneUserIdOf,
  single,
  spot,
  startScene,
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

/** Where the older room stands. */
const P1 = ORIGIN;
/** A spot 300 m from `P1`: a group there is its own, and a lone user there is joined to one at `P1`. */
const P2 = spot(300, 0);
/** A spot 300 m from both `P1` and `P2`. */
const P3 = spot(300, 120);
/** A spot out of reach of the other three. */
const Q = spot(5_000, 0);

/** The one room state `name` was pushed since `since`. */
async function onlyState(
  scene: RoomScene,
  name: string,
  since: Awaited<ReturnType<RoomScene["mark"]>>,
): Promise<RoomState> {
  return single(await scene.statesSince(name, since), `state for ${name}`);
}

const OLD = ["Ada", "Ben", "Cy"];

describe("spec 002: a merge joins conversations", () => {
  for (const keeperWalks of [true, false]) {
    it(
      `spec 002 case 14b: an exact half walks into an older room, with the keeper ${keeperWalks ? "among the walkers" : "among those who stayed"}`,
      async () => {
        const four = ["Dee", "Eve", "Fay", "Gus"];
        const walkers = ["Dee", "Eve"];
        const stayers = ["Fay", "Gus"];
        const fourId = `${String(TEST_START_MS)}-2`;
        const ids = four.map((name) => sceneUserIdOf(name));
        const keepers = (keeperWalks ? walkers : stayers).map((name) =>
          sceneUserIdOf(name),
        );
        let seed = 0;
        while (!keepers.includes(evenSplitKeeper(seed, fourId, ids) ?? "")) {
          seed += 1;
        }
        const scene = await start({
          rooms: { ...STARTING_ROOM_CONFIG, evenSplitSeed: seed },
        });
        const older = await scene.roomAt(OLD, P1);
        const roomOfFour = await scene.roomAt(four, Q);
        expect.soft(roomOfFour.room?.id).toBe(fourId);
        const since = await scene.mark();
        await scene.move(placesInRow(walkers, spot(30, 90)));
        await scene.advance(scene.rooms.roomHoldMs);
        for (const name of [...OLD, ...four]) {
          expect.soft(await scene.statesSince(name, since), name).toEqual([]);
        }
        await scene.tick();

        if (keeperWalks) {
          for (const name of walkers) {
            const state = await onlyState(scene, name, since);
            expect.soft(state.reason).toBe("merged");
            expect.soft(state.room?.id).toBe(older.room?.id);
            expect.soft(state.mergedFrom).toEqual([fourId]);
            expect
              .soft(scene.nicknameIn(state, name))
              .toBe(scene.nicknameIn(roomOfFour, name));
          }
          for (const name of stayers) {
            const state = await onlyState(scene, name, since);
            expect.soft(state.reason).toBe("entered");
            expect.soft(state.mergedFrom).toEqual([]);
            expect.soft(scene.namesIn(state)).toEqual(stayers);
          }
          const told = await onlyState(scene, "Ada", since);
          expect.soft(told.joined).toEqual([{ fromRoomId: fourId, count: 2 }]);
          expect.soft((await scene.report("Fay")).room?.id).not.toBe(fourId);
        } else {
          for (const name of walkers) {
            const state = await onlyState(scene, name, since);
            expect.soft(state.reason).toBe("entered");
            expect.soft(state.room?.id).toBe(older.room?.id);
            expect.soft(state.mergedFrom).toEqual([]);
            expect
              .soft(scene.nicknameIn(state, name))
              .not.toBe(scene.nicknameIn(roomOfFour, name));
          }
          for (const name of stayers) {
            const state = await onlyState(scene, name, since);
            expect.soft(state.reason).toBe("members");
            expect.soft(state.room?.id).toBe(fourId);
            expect
              .soft(state.left)
              .toEqual(walkers.map((walker) => scene.keyOf(walker)));
          }
          const told = await onlyState(scene, "Ada", since);
          expect.soft(told.joined).toEqual([]);
        }
        expect.soft(await scene.endOfCaseProblems()).toEqual([]);
      },
      CASE_MS,
    );
  }

  for (const isOlder of [true, false]) {
    it(
      `spec 002 case 27: two who walk out of a room of 5 into ${isOlder ? "an older" : "a younger"} room are moved`,
      async () => {
        const scene = await start();
        const five = ["Dee", "Eve", "Fay", "Gus", "Hal"];
        const there = isOlder
          ? await scene.roomAt(OLD, P1)
          : await scene.roomAt(five, Q);
        const roomOfFive = isOlder
          ? await scene.roomAt(five, Q)
          : await scene.roomAt(OLD, P1);
        const [other, fives] = isOlder
          ? [there, roomOfFive]
          : [roomOfFive, there];
        const since = await scene.mark();
        await scene.move(placesInRow(["Dee", "Eve"], spot(30, 90)));
        await scene.advance(scene.rooms.roomHoldMs);
        await scene.tick();
        for (const name of ["Dee", "Eve"]) {
          const state = await onlyState(scene, name, since);
          expect.soft(state.reason, "a walker is moved").toBe("entered");
          expect.soft(state.room?.id).toBe(other.room?.id);
          expect
            .soft(state.mergedFrom, "a walker keeps no old conversation")
            .toEqual([]);
          expect
            .soft(scene.nicknameIn(state, name))
            .not.toBe(scene.nicknameIn(fives, name));
        }
        const told = await onlyState(scene, "Ada", since);
        expect.soft(told.arrived).toHaveLength(2);
        expect.soft(told.joined).toEqual([]);
        expect.soft((await scene.report("Fay")).room?.id).toBe(fives.room?.id);
        expect.soft(await scene.endOfCaseProblems()).toEqual([]);
      },
      CASE_MS,
    );
  }

  it(
    "spec 002 case 28: one who walks away from two closed apps is moved",
    async () => {
      const scene = await start();
      const older = await scene.roomAt(OLD, P1);
      const three = await scene.roomAt(["Dee", "Eve", "Fay"], Q);
      await scene.close("Eve");
      await scene.close("Fay");
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      const since = await scene.mark();
      await scene.move({ Dee: spot(30, 90) });
      await scene.advance(scene.rooms.roomHoldMs);
      await scene.tick();
      const dee = await onlyState(scene, "Dee", since);
      expect.soft(dee.reason, "a walker is moved").toBe("entered");
      expect.soft(dee.room?.id).toBe(older.room?.id);
      expect
        .soft(dee.mergedFrom, "a walker keeps no old conversation")
        .toEqual([]);
      expect
        .soft(scene.nicknameIn(dee, "Dee"))
        .not.toBe(scene.nicknameIn(three, "Dee"));
      expect.soft((await onlyState(scene, "Ada", since)).joined).toEqual([]);
      for (const name of ["Eve", "Fay"]) {
        await scene.open(name);
        const reply = await scene.report(name);
        expect.soft(reply.room?.id).not.toBe(three.room?.id);
        expect.soft(reply.room?.id).not.toBe(older.room?.id);
        expect.soft(reply.mergedFrom).toEqual([]);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 28a: a room of three with one app open is absorbed where it stands",
    async () => {
      const scene = await start();
      const older = await scene.roomAt(OLD, P1);
      const three = await scene.roomAt(["Dee", "Eve", "Fay"], Q);
      const threeId = three.room?.id ?? "";
      await scene.close("Eve");
      await scene.close("Fay");
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      const since = await scene.mark();
      // The older room walks to the three.
      await scene.move(placesInRow(OLD, spot(5_030, 0)));
      await scene.advance(scene.rooms.roomHoldMs);
      await scene.tick();
      const dee = await onlyState(scene, "Dee", since);
      expect.soft(dee.reason).toBe("merged");
      expect.soft(dee.room?.id).toBe(older.room?.id);
      expect.soft(dee.mergedFrom).toEqual([threeId]);
      expect
        .soft(scene.nicknameIn(dee, "Dee"))
        .toBe(scene.nicknameIn(three, "Dee"));
      for (const name of OLD) {
        const state = await onlyState(scene, name, since);
        expect.soft(state.joined).toEqual([{ fromRoomId: threeId, count: 3 }]);
      }
      for (const name of ["Eve", "Fay"]) {
        await scene.open(name);
        const reply = await scene.report(name);
        expect.soft(reply.room?.id).toBe(older.room?.id);
        expect.soft(reply.mergedFrom).toEqual([threeId]);
        expect
          .soft(scene.nicknameIn(reply, name))
          .toBe(scene.nicknameIn(three, name));
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 29: a crossing over two calculations",
    async () => {
      const scene = await start();
      const older = await scene.roomAt(OLD, P1);
      const three = await scene.roomAt(["Dee", "Eve", "Fay"], Q);
      const threeId = three.room?.id ?? "";
      await scene.move({
        ...placesInRow(["Dee", "Eve"], spot(30, 90)),
        Fay: FAR_AWAY,
      });
      await scene.tick();
      await scene.tick();
      await scene.move({ Fay: spot(50, 90) });
      await scene.advance(scene.rooms.roomHoldMs - 2 * scene.tickMs);
      const first = await scene.mark();
      await scene.tick();
      for (const name of ["Dee", "Eve"]) {
        const state = await onlyState(scene, name, first);
        expect.soft(state.reason).toBe("merged");
        expect.soft(state.mergedFrom).toEqual([threeId]);
      }
      const told = await onlyState(scene, "Ada", first);
      // The two who crossed, and the one still held whose tag is kept.
      expect.soft(told.joined).toEqual([{ fromRoomId: threeId, count: 3 }]);

      // Fay's hold began two calculations after theirs.
      await scene.tick();
      const second = await scene.mark();
      await scene.tick();
      const fay = await onlyState(scene, "Fay", second);
      expect.soft(fay.reason, "a conversation is not emptied").toBe("merged");
      expect.soft(fay.room?.id).toBe(older.room?.id);
      expect.soft(fay.mergedFrom).toEqual([threeId]);
      expect
        .soft(
          scene.nicknameIn(fay, "Fay"),
          "the second crosser keeps their name",
        )
        .toBe(scene.nicknameIn(three, "Fay"));
      expect
        .soft((await onlyState(scene, "Ada", second)).joined)
        .toEqual([{ fromRoomId: threeId, count: 1 }]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 30: one goes elsewhere, and the second walker is merged by the kept tag",
    async () => {
      const scene = await start();
      const older = await scene.roomAt(OLD, P1);
      const three = await scene.roomAt(["Dee", "Eve", "Fay"], Q);
      const threeId = three.room?.id ?? "";
      const since = await scene.mark();
      await scene.move({ Dee: spot(30, 90), Fay: FAR_AWAY });
      await scene.tick();
      await scene.tick();
      await scene.move({ Eve: spot(40, 90) });
      await scene.advance(scene.rooms.roomHoldMs - 2 * scene.tickMs);
      await scene.tick();
      const dee = await onlyState(scene, "Dee", since);
      expect.soft(dee.reason).toBe("merged");
      expect.soft(dee.room?.id).toBe(older.room?.id);
      const fay = await onlyState(scene, "Fay", since);
      expect.soft(fay.reason).toBe("left");

      const later = await scene.mark();
      await scene.advance(scene.rooms.roomHoldMs);
      const eve = await onlyState(scene, "Eve", later);
      expect.soft(eve.reason).toBe("merged");
      expect.soft(eve.room?.id).toBe(older.room?.id);
      expect.soft(eve.mergedFrom).toEqual([threeId]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 31: two turn back, and the one who goes on is moved",
    async () => {
      const scene = await start();
      const older = await scene.roomAt(OLD, P1);
      const five = ["Dee", "Eve", "Fay", "Gus", "Hal"];
      await scene.roomAt(five, Q);
      const since = await scene.mark();
      await scene.move(placesInRow(["Dee", "Eve", "Fay"], spot(30, 90)));
      await scene.advance(4 * scene.tickMs);
      await scene.move({ Eve: spot(5_000, 2), Fay: spot(5_000, 358) });
      await scene.advance(scene.rooms.roomHoldMs - 4 * scene.tickMs);
      await scene.tick();
      const dee = await onlyState(scene, "Dee", since);
      expect.soft(dee.reason, "a walker is moved").toBe("entered");
      expect.soft(dee.room?.id).toBe(older.room?.id);
      expect
        .soft(dee.mergedFrom, "a walker keeps no old conversation")
        .toEqual([]);
      expect.soft((await onlyState(scene, "Ada", since)).joined).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  /** Case 15's merge: a room of 5 at `P1` and a younger room of 3 at `P2` that walks to it. */
  async function aMerge(
    scene: RoomScene,
    alsoMove:
      | Record<string, never>
      | Readonly<Record<string, ReturnType<typeof spot>>> = {},
  ) {
    const five = ["Ada", "Ben", "Cy", "Dee", "Eve"];
    const three = ["Fay", "Gus", "Hal"];
    const roomOfFive = await scene.roomAt(five, P1);
    const roomOfThree = await scene.roomAt(three, P2);
    return {
      five,
      three,
      roomOfFive,
      roomOfThree,
      threeId: roomOfThree.room?.id ?? "",
      async walk(away: readonly string[] = []) {
        const since = await scene.mark();
        const walkers = [...five, ...three].filter(
          (name) => !away.includes(name),
        );
        await scene.move({
          ...placesInRow(walkers, P1),
          ...alsoMove,
        });
        await scene.advance(scene.rooms.roomHoldMs);
        await scene.tick();
        return since;
      },
    };
  }

  it(
    "spec 002 case 32: a walker beside a merge is moved",
    async () => {
      const scene = await start();
      const merge = await aMerge(scene, { Kai: spot(45, 90) });
      const third = await scene.roomAt(["Jo", "Kai", "Lu", "Mo", "Nia"], P3);
      const since = await merge.walk();
      const kai = await onlyState(scene, "Kai", since);
      expect.soft(kai.reason, "a walker is moved").toBe("entered");
      expect.soft(kai.room?.id).toBe(merge.roomOfFive.room?.id);
      expect
        .soft(kai.mergedFrom, "a walker keeps no old conversation")
        .toEqual([]);
      expect.soft((await onlyState(scene, "Fay", since)).reason).toBe("merged");
      expect
        .soft((await onlyState(scene, "Ada", since)).joined)
        .toEqual([{ fromRoomId: merge.threeId, count: 3 }]);
      expect.soft((await scene.report("Jo")).room?.id).toBe(third.room?.id);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 33: away at the merge, the reply tells it",
    async () => {
      const scene = await start();
      const merge = await aMerge(scene);
      // Hal walks over first, then closes the app before the merge.
      await scene.move({ Hal: spot(10, 90) });
      await scene.close("Hal");
      await merge.walk(["Hal"]);
      await scene.open("Hal");
      const reply = await scene.report("Hal");
      expect.soft(reply.reason).toBe("reply");
      expect.soft(reply.room?.id).toBe(merge.roomOfFive.room?.id);
      expect
        .soft(reply.mergedFrom, "a conversation is not emptied")
        .toEqual([merge.threeId]);
      expect.soft(reply.joined).toEqual([]);
      expect
        .soft(scene.nicknameIn(reply, "Hal"))
        .toBe(scene.nicknameIn(merge.roomOfThree, "Hal"));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 34: away for two merges, the reply names both rooms, oldest first",
    async () => {
      const scene = await start();
      const oldest = await scene.roomAt(OLD, P1);
      const middle = await scene.roomAt(["Dee", "Eve"], Q);
      const youngest = await scene.roomAt(
        ["Fay", "Gus", "Hal"],
        spot(5_000, 90),
      );
      // The youngest walks to the middle room; Hal closes the app among them.
      await scene.move(placesInRow(["Fay", "Gus", "Hal"], spot(5_020, 0)));
      await scene.close("Hal");
      await scene.advance(scene.rooms.roomHoldMs);
      await scene.tick();
      expect.soft((await scene.report("Fay")).room?.id).toBe(middle.room?.id);
      // The oldest room walks to the middle room, Hal still away.
      await scene.move(placesInRow(OLD, spot(5_040, 0)));
      await scene.advance(scene.rooms.roomHoldMs);
      await scene.tick();
      await scene.open("Hal");
      const reply = await scene.report("Hal");
      expect.soft(reply.room?.id).toBe(oldest.room?.id);
      expect
        .soft(reply.mergedFrom)
        .toEqual([youngest.room?.id, middle.room?.id]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 35: a merged member who walks on to another room is moved",
    async () => {
      const scene = await start();
      const merge = await aMerge(scene);
      const other = await scene.roomAt(["Jo", "Kai"], P3);
      await merge.walk();
      const since = await scene.mark();
      await scene.move({ Fay: spot(300, 121) });
      await scene.advance(scene.rooms.roomHoldMs);
      await scene.tick();
      const fay = await onlyState(scene, "Fay", since);
      expect.soft(fay.reason, "a walker is moved").toBe("entered");
      expect.soft(fay.room?.id).toBe(other.room?.id);
      expect
        .soft(fay.mergedFrom, "a walker keeps no old conversation")
        .toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 36: later states for a merged member still name the room merged out of",
    async () => {
      const scene = await start();
      const merge = await aMerge(scene);
      await merge.walk();
      const since = await scene.mark();
      await scene.arrive({ Zed: spot(20, 180) });
      await scene.tick();
      const arrival = await onlyState(scene, "Fay", since);
      expect.soft(arrival.reason).toBe("members");
      expect.soft(arrival.mergedFrom).toEqual([merge.threeId]);
      expect.soft(arrival.joined).toEqual([]);

      const renamed = await scene.mark();
      const roomId = merge.roomOfFive.room?.id ?? "";
      expect.soft((await scene.askAnother("Ada", roomId)).ok).toBe(true);
      const rename = await onlyState(scene, "Fay", renamed);
      expect.soft(rename.reason).toBe("members");
      expect.soft(rename.mergedFrom).toEqual([merge.threeId]);
      const ada = await onlyState(scene, "Ada", renamed);
      expect.soft(ada.mergedFrom).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
