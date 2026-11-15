/**
 * Spec 002's cases W1 to W8, the room width limit, on the real server with
 * scripted clients and a clock the test drives, and the warning for a slow
 * calculation.
 *
 * Each case runs at limit 120 m and margin 15 m with the link distance at its
 * starting value, and again with all three and every place a quarter larger;
 * the reach stays at its starting value. Its users stand on one east–west line
 * through the scene's origin, at the metres each case names (east positive).
 * "For ROOM_HOLD" is the hold measured from the calculation after the change.
 */

import { afterEach, describe, expect, it } from "vitest";
import { evenSplitKeeper } from "@proximity/shared";
import { STARTING_ROOM_CONFIG, type RoomConfig } from "../config.ts";
import {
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
import { CALCULATION_BUDGET_MS, slowCalculation } from "./rooms.ts";

const CASE_MS = 60_000;
const SCALES = [1, 1.25] as const;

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

/** The room settings of the width cases at scale `k`: limit 120 m, margin 15 m and the link distance, each times `k`. */
function widthRooms(k: number): RoomConfig {
  return {
    ...STARTING_ROOM_CONFIG,
    groupParameters: {
      ...STARTING_ROOM_CONFIG.groupParameters,
      linkDistanceM: 50 * k,
      roomWidthLimitM: 120 * k,
      roomWidthMarginM: 15 * k,
    },
  };
}

/** The place `m` metres east of the origin (west when negative), times `k`. */
function at(k: number, m: number) {
  return spot(Math.abs(m) * k, m >= 0 ? 90 : 270);
}

/** Each of `names` at the place of the same index in `metres`, times `k`. */
function onLine(
  k: number,
  names: readonly string[],
  metres: readonly number[],
): Record<string, ReturnType<typeof spot>> {
  return Object.fromEntries(
    names.map((name, i) => [name, at(k, metres[i] ?? 0)]),
  );
}

/** The room of five, 24 m apart from 0 to 96; Eve is its east end. */
const FIVE = ["Ada", "Ben", "Cy", "Dee", "Eve"] as const;
const FIVE_AT = [0, 24, 48, 72, 96] as const;

/** The five arrive in `order` and get their room at the next tick; returns its id. */
async function roomOfFive(
  scene: RoomScene,
  k: number,
  order: readonly string[] = FIVE,
): Promise<string> {
  const places = onLine(k, FIVE, FIVE_AT);
  await scene.arrive(
    Object.fromEntries(order.map((name) => [name, places[name] ?? at(k, 0)])),
  );
  await scene.tick();
  const room = (await scene.report("Ada")).room;
  expect(scene.namesIn({ room })).toEqual(
    [...FIVE].sort(
      (a, b) =>
        Number(scene.keyOf(a).slice(1)) - Number(scene.keyOf(b).slice(1)),
    ),
  );
  return room?.id ?? "";
}

/** Asserts that none of `names` has been sent a room state since `since`. */
async function expectToldNothing(
  scene: RoomScene,
  names: readonly string[],
  since: Mark,
): Promise<void> {
  for (const name of names) {
    expect.soft(await scene.statesSince(name, since), name).toEqual([]);
  }
}

/** Member keys of `names`, in member-key order. */
function keysOf(scene: RoomScene, names: readonly string[]): string[] {
  return names
    .map((name) => scene.keyOf(name))
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
}

function atBothScales(name: string, body: (k: number) => Promise<void>): void {
  for (const k of SCALES) {
    it(`${name} (distances × ${String(k)})`, () => body(k), CASE_MS);
  }
}

/** What W1 shows, to compare two orders of arrival. */
interface W1Seen {
  readonly roomId: string;
  readonly newRoomId: string | undefined;
  readonly newRoomNames: string[] | null;
}

/** Case W1 in `scene`, the five arriving in `order`. */
async function w1(
  scene: RoomScene,
  k: number,
  order: readonly string[],
): Promise<W1Seen> {
  const roomId = await roomOfFive(scene, k, order);
  const since = await scene.mark();
  await scene.arrive({ Fay: at(k, -40) });
  for (let half = 0; half < 4; half += 1) {
    await scene.advance(30_000);
    expect.soft((await scene.report("Fay")).room, "Fay's reply").toBeNull();
  }
  await expectToldNothing(scene, FIVE, since);
  const seventh = await scene.mark();
  await scene.arrive({ Gus: at(k, -60) });
  await scene.tick();
  const fay = single(await scene.statesSince("Fay", seventh), "state");
  const gus = single(await scene.statesSince("Gus", seventh), "state");
  expect.soft(fay.reason).toBe("entered");
  expect.soft(withoutReader(gus)).toEqual(withoutReader(fay));
  expect.soft(fay.room?.id).not.toBe(roomId);
  await expectToldNothing(scene, FIVE, since);
  expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  return {
    roomId,
    newRoomId: fay.room?.id,
    newRoomNames: scene.namesIn(fay)?.sort() ?? null,
  };
}

describe("spec 002: the room width limit", () => {
  atBothScales(
    "spec 002 case W1: a room past its take width takes nobody",
    async (k) => {
      await w1(await start({ rooms: widthRooms(k) }), k, FIVE);
    },
  );

  atBothScales("spec 002 case W2: going too far", async (k) => {
    const scene = await start({ rooms: widthRooms(k) });
    const roomId = await roomOfFive(scene, k);
    const since = await scene.mark();
    await scene.move({ Eve: at(k, 121) });
    await scene.advance(scene.rooms.roomHoldMs / 2);
    const midway = await scene.mark();
    expect.soft(await scene.send("Eve", roomId, "still here")).toEqual({
      ok: true,
      data: {},
    });
    for (const name of FIVE) {
      expect
        .soft((await scene.messagesSince(name, midway)).map((m) => m.text))
        .toEqual(["still here"]);
    }
    await scene.advance(scene.rooms.roomHoldMs / 2);
    await expectToldNothing(scene, FIVE, since);
    await scene.tick();
    const eve = single(await scene.statesSince("Eve", since), "state");
    expect.soft(eve.reason).toBe("left");
    expect.soft(eve.room).toBeNull();
    for (const name of FIVE.slice(0, 4)) {
      const state = single(await scene.statesSince(name, since), "state");
      expect.soft(state.reason).toBe("members");
      expect.soft(state.room?.id).toBe(roomId);
      expect.soft(state.left).toEqual([scene.keyOf("Eve")]);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  atBothScales("spec 002 case W2: back within the hold", async (k) => {
    const scene = await start({ rooms: widthRooms(k) });
    const roomId = await roomOfFive(scene, k);
    const since = await scene.mark();
    await scene.move({ Eve: at(k, 121) });
    await scene.advance(30_000);
    await scene.move({ Eve: at(k, 96) });
    await scene.advance(2 * scene.rooms.roomHoldMs);
    await expectToldNothing(scene, FIVE, since);
    expect.soft((await scene.report("Eve")).room?.id).toBe(roomId);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it(
    "spec 002 case W2: at the starting limit, nothing",
    async () => {
      const scene = await start({});
      const roomId = await roomOfFive(scene, 1);
      const since = await scene.mark();
      await scene.move({ Eve: at(1, 121) });
      await scene.advance(2 * scene.rooms.roomHoldMs);
      await expectToldNothing(scene, FIVE, since);
      expect.soft((await scene.report("Eve")).room?.id).toBe(roomId);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  /** Two rooms of three, `first` formed before `second`, and Pia with no room between them. */
  async function twoRoomsAndPia(
    scene: RoomScene,
    k: number,
    westFirst: boolean,
  ): Promise<{ westId: string; eastId: string; since: Mark }> {
    const west = onLine(k, ["Ada", "Ben", "Cy"], [0, 24, 48]);
    const east = onLine(k, ["Dee", "Eve", "Fay"], [133, 157, 181]);
    const ids: Record<string, string> = {};
    for (const [side, places] of westFirst
      ? ([
          ["west", west],
          ["east", east],
        ] as const)
      : ([
          ["east", east],
          ["west", west],
        ] as const)) {
      await scene.arrive(places);
      await scene.tick();
      const first = Object.keys(places)[0] ?? "";
      ids[side] = (await scene.report(first)).room?.id ?? "";
    }
    const since = await scene.mark();
    await scene.arrive({ Pia: at(k, 91) });
    return { westId: ids["west"] ?? "", eastId: ids["east"] ?? "", since };
  }

  for (const westFirst of [true, false]) {
    atBothScales(
      `spec 002 case W3: no merge when too wide together, the ${westFirst ? "west" : "east"} room older`,
      async (k) => {
        const scene = await start({ rooms: widthRooms(k) });
        const { westId, eastId, since } = await twoRoomsAndPia(
          scene,
          k,
          westFirst,
        );
        const [older, olderNames, youngerNames] = westFirst
          ? [westId, ["Ada", "Ben", "Cy"], ["Dee", "Eve", "Fay"]]
          : [eastId, ["Dee", "Eve", "Fay"], ["Ada", "Ben", "Cy"]];
        await scene.tick();
        const pia = single(await scene.statesSince("Pia", since), "state");
        expect.soft(pia.reason).toBe("entered");
        expect.soft(pia.room?.id).toBe(older);
        for (const name of olderNames) {
          const state = single(await scene.statesSince(name, since), "state");
          expect.soft(state.reason).toBe("members");
          expect.soft(state.arrived).toEqual([scene.keyOf("Pia")]);
        }
        await expectToldNothing(scene, youngerNames, since);
        const later = await scene.mark();
        await scene.advance(2 * scene.rooms.roomHoldMs);
        await expectToldNothing(
          scene,
          [...olderNames, ...youngerNames, "Pia"],
          later,
        );
        expect.soft(await scene.endOfCaseProblems()).toEqual([]);
      },
    );
  }

  it(
    "spec 002 case W3: at the starting limit the younger room merges",
    async () => {
      const scene = await start({});
      const { westId, eastId, since } = await twoRoomsAndPia(scene, 1, true);
      await scene.advance(scene.rooms.roomHoldMs);
      await scene.tick();
      for (const name of ["Dee", "Eve", "Fay"]) {
        const states = await scene.statesSince(name, since);
        const merged = states.find((state) => state.reason === "merged");
        expect.soft(merged?.room?.id, name).toBe(westId);
        expect.soft(merged?.mergedFrom, name).toContain(eastId);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  atBothScales(
    "spec 002 case W4: a newcomer does not put a member out",
    async (k) => {
      const scene = await start({ rooms: widthRooms(k) });
      await scene.arrive(onLine(k, ["Ada", "Ben", "Cy"], [0, 8, -95]));
      await scene.tick();
      const roomId = (await scene.report("Ada")).room?.id;
      expect(scene.namesIn({ room: (await scene.report("Cy")).room })).toEqual([
        "Ada",
        "Ben",
        "Cy",
      ]);
      const since = await scene.mark();
      await scene.arrive({ Dee: at(k, 40) });
      for (let half = 0; half < 4; half += 1) {
        await scene.advance(30_000);
        expect.soft((await scene.report("Dee")).room, "Dee's reply").toBeNull();
      }
      await expectToldNothing(scene, ["Ada", "Ben", "Cy"], since);
      expect.soft((await scene.report("Cy")).room?.id).toBe(roomId);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
  );

  /** The street: Ada and Ben awake at the west end, Cy and Dee with their apps closed between, Eve and Fay awake at the east end. */
  const STREET = ["Ada", "Ben", "Cy", "Dee", "Eve", "Fay"];
  const STREET_ROOM = `${String(TEST_START_MS)}-1`;

  /** The first seed under which the street's room, parted two and two among its open apps, is kept by `keepers`. */
  function seedKeeping(keepers: readonly string[]): number {
    const counted = ["Ada", "Ben", "Eve", "Fay"].map((name) =>
      sceneUserIdOf(name),
    );
    const keeperIds = keepers.map((name) => sceneUserIdOf(name));
    for (let seed = 0; seed < 1_000; seed += 1) {
      if (
        keeperIds.includes(evenSplitKeeper(seed, STREET_ROOM, counted) ?? "")
      ) {
        return seed;
      }
    }
    throw new Error("No seed under 1,000 keeps the room with that half.");
  }

  /** The street's room, formed, with Cy's and Dee's apps closed long enough that they are not live. */
  async function street(scene: RoomScene, k: number): Promise<void> {
    await scene.roomAt(STREET, spot(0, 0));
    await scene.move(onLine(k, STREET, [0, 3, 35, 80, 90, 93]));
    await scene.tick();
    await scene.close("Cy");
    await scene.close("Dee");
    await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
  }

  for (const keepers of [
    ["Ada", "Ben"],
    ["Eve", "Fay"],
  ]) {
    for (const stepsAway of [false, true]) {
      atBothScales(
        `spec 002 case W5: the limit decides, not the draw, under a seed that keeps ${keepers.join(" and ")}${stepsAway ? ", the east pair stepping away" : ""}`,
        async (k) => {
          const scene = await start({
            rooms: { ...widthRooms(k), evenSplitSeed: seedKeeping(keepers) },
          });
          await street(scene, k);
          const since = await scene.mark();
          await scene.move(onLine(k, ["Eve", "Fay"], [126, 129]));
          if (stepsAway) {
            await scene.tick();
            await scene.move(onLine(k, ["Eve", "Fay"], [132, 135]));
            await scene.advance(scene.rooms.roomHoldMs - scene.tickMs);
          } else {
            await scene.advance(scene.rooms.roomHoldMs);
          }
          await expectToldNothing(scene, ["Ada", "Ben", "Eve", "Fay"], since);
          await scene.tick();
          const east: ReturnType<typeof withoutReader>[] = [];
          for (const name of ["Eve", "Fay"]) {
            const state = single(await scene.statesSince(name, since), "state");
            expect.soft(state.reason, name).toBe("entered");
            expect.soft(state.mergedFrom, name).toEqual([]);
            expect.soft(state.room?.id, name).not.toBe(STREET_ROOM);
            east.push(withoutReader(state));
          }
          expect.soft(east[0]).toEqual(east[1]);
          for (const name of ["Ada", "Ben"]) {
            const state = single(await scene.statesSince(name, since), "state");
            expect.soft(state.reason, name).toBe("members");
            expect.soft(state.room?.id, name).toBe(STREET_ROOM);
            expect
              .soft(state.left, name)
              .toEqual(keysOf(scene, ["Eve", "Fay"]));
          }
          expect.soft(await scene.endOfCaseProblems()).toEqual([]);
        },
      );
    }
  }

  atBothScales(
    "spec 002 case W6: put out while their company is held",
    async (k) => {
      const scene = await start({ rooms: widthRooms(k) });
      await roomOfFive(scene, k);
      const far = spot(5_000, 0);
      await scene.roomAt(["Gus", "Hal", "Ivy"], far);
      const since = await scene.mark();
      await scene.move({ Eve: at(k, 121) });
      await scene.advance(10_000);
      await scene.move({ Gus: at(k, 141) });
      await scene.advance(scene.rooms.roomHoldMs - 10_000);
      await expectToldNothing(scene, ["Eve", "Gus"], since);
      await scene.tick();
      const left = single(await scene.statesSince("Eve", since), "state");
      expect.soft(left.reason).toBe("left");
      await expectToldNothing(scene, ["Gus"], since);
      const afterLeft = await scene.mark();
      await scene.advance(5_000);
      await scene.tick();
      const eve = single(await scene.statesSince("Eve", afterLeft), "state");
      const gus = single(await scene.statesSince("Gus", afterLeft), "state");
      expect.soft(eve.reason).toBe("entered");
      expect.soft(gus.reason).toBe("entered");
      expect.soft(eve.room?.id).toBe(gus.room?.id);
      expect.soft(scene.namesIn(eve)?.sort()).toEqual(["Eve", "Gus"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
  );

  atBothScales(
    "spec 002 case W7: throughout, the order of reports does not matter",
    async (k) => {
      const given = await w1(await start({ rooms: widthRooms(k) }), k, FIVE);
      const reversed = await w1(
        await start({ rooms: widthRooms(k) }),
        k,
        [...FIVE].reverse(),
      );
      expect(reversed).toEqual(given);
    },
  );

  atBothScales(
    "spec 002 case W8: a phone either side of the limit",
    async (k) => {
      const scene = await start({ rooms: widthRooms(k) });
      const roomId = await roomOfFive(scene, k);
      const since = await scene.mark();
      await scene.move({ Eve: at(k, 121) });
      await scene.advance(30_000);
      await scene.report("Eve", at(k, 117));
      await scene.advance(scene.rooms.roomHoldMs - 30_000);
      await expectToldNothing(scene, FIVE, since);
      await scene.tick();
      const eve = single(await scene.statesSince("Eve", since), "state");
      expect.soft(eve.reason).toBe("left");
      for (const name of FIVE.slice(0, 4)) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state.reason).toBe("members");
        expect.soft(state.room?.id).toBe(roomId);
        expect.soft(state.left).toEqual([scene.keyOf("Eve")]);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
  );
});

describe("the warning for a slow calculation", () => {
  it("gives nothing at the budget, and the line's fields past it", () => {
    expect(CALCULATION_BUDGET_MS).toBe(250);
    expect(slowCalculation(250, 2_000)).toBeNull();
    expect(slowCalculation(251, 2_000)).toEqual({
      durationMs: 251,
      budgetMs: 250,
      users: 2_000,
    });
  });
});
