/**
 * Spec 003's cases (`docs/specs/003-room-welcome.md`): each member is told how
 * far their room reaches from them, as `reachM` in every room state, on the
 * real server with scripted clients and a clock the test drives.
 *
 * The cases numbered 1, 5 and 6 are the spec's own; case 2, the room of 200,
 * is a test of the room view in `apps/server/src/rooms/roomView.test.ts`. The
 * lettered cases are not the spec's: they hold what its rules leave to the
 * build, such as which members count and where the number is measured from.
 * Every expected number comes from `roomReachM` over the positions the scene
 * reported, through `expectedReachM`; where a layout was chosen for its
 * numbers, the numbers are written out as well, so a layout that stopped
 * showing what it is for fails.
 */

import { afterEach, describe, expect, it } from "vitest";
import { cellCentre, positionAt, type Position } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  noRoomReply,
  single,
  spot,
  startScene,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";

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

/** Each of `places` arrives and they get a room at the next tick; returns each user's room state from it. */
async function meet(
  scene: RoomScene,
  places: Readonly<Record<string, Position>>,
): Promise<Map<string, RoomState>> {
  const since = await scene.mark();
  await scene.arrive(places);
  await scene.tick();
  const states = new Map<string, RoomState>();
  for (const name of Object.keys(places)) {
    states.set(
      name,
      single(await scene.statesSince(name, since), "room state"),
    );
  }
  return states;
}

/** Every name of `names` but `name`. */
function othersThan(names: readonly string[], name: string): string[] {
  return names.filter((other) => other !== name);
}

/** `count` positions `gapM` apart going north from `ORIGIN`: one group under spec 001 while the gap is within the link distance. */
function northRow(names: readonly string[], gapM: number) {
  return Object.fromEntries(
    names.map((name, i) => [name, positionAt(ORIGIN, gapM * i, 0)]),
  );
}

describe("spec 003: the room welcome", () => {
  it("spec 003 case 1: in a room of 2, each is told the number the pure function gives", async () => {
    const scene = await start();
    const states = await meet(scene, {
      Ada: ORIGIN,
      Ben: positionAt(ORIGIN, 20, 90),
    });
    for (const name of ["Ada", "Ben"]) {
      const state = states.get(name);
      const expected = scene.expectedReachM(
        name,
        othersThan(["Ada", "Ben"], name),
      );
      expect.soft(state?.room?.members, name).toHaveLength(2);
      expect.soft(state?.reachM, name).toBe(expected);
      expect.soft((await scene.report(name)).reachM, name).toBe(expected);
    }
    expect.soft(scene.expectedReachM("Ada", ["Ben"])).toBe(100);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 003 case A: three members of one room are told three different numbers", async () => {
    // Five in a row going north, 40 m apart. Ada, at the south end, is
    // farthest from the square of the north end: 250 m. Ben, one along, is
    // nearer both ends: 200 m. Cy, in the middle, is nearest the farthest
    // square: 150 m. One number for the whole room, its largest or its
    // smallest, fails two of them.
    const names = ["Ada", "Ben", "Cy", "Dee", "Eve"];
    const scene = await start();
    const states = await meet(scene, northRow(names, 40));
    const expected: Record<string, number> = { Ada: 250, Ben: 200, Cy: 150 };
    for (const [name, reachM] of Object.entries(expected)) {
      expect.soft(states.get(name)?.room?.members, name).toHaveLength(5);
      expect
        .soft(scene.expectedReachM(name, othersThan(names, name)), name)
        .toBe(reachM);
      expect.soft(states.get(name)?.reachM, name).toBe(reachM);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it(
    "spec 003 case 5: a member whose room changes is told the new room's number in the state that names it",
    async () => {
      const scene = await start();
      const first = await meet(scene, {
        Ada: ORIGIN,
        Ben: positionAt(ORIGIN, 20, 90),
      });
      const second = await meet(scene, {
        Cy: spot(3_000, 0),
        Dee: positionAt(spot(3_000, 0), 45, 90),
      });
      const firstRoomId = first.get("Ada")?.room?.id;
      const secondRoomId = second.get("Cy")?.room?.id;
      expect.soft(secondRoomId).not.toBe(firstRoomId);

      const since = await scene.mark();
      await scene.move({ Ada: positionAt(spot(3_000, 0), 45, 270) });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);

      const entered = (await scene.statesSince("Ada", since)).filter(
        (state) => state.reason === "entered",
      );
      const ada = single(entered, "entered state");
      expect.soft(ada.room?.id).toBe(secondRoomId);
      const expected = scene.expectedReachM("Ada", ["Cy", "Dee"]);
      expect.soft(expected).toBe(150);
      expect.soft(ada.reachM).toBe(expected);
      // The old room's number was another one, so the old one cannot pass.
      expect.soft(first.get("Ada")?.reachM).toBe(100);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 003 case 6: a user with no room is told none, and a member left alone in a room is told none",
    async () => {
      const rooms = { ...STARTING_ROOM_CONFIG, activeWindowMs: 120_000 };
      const scene = await start({ rooms });
      await scene.open("Cy");
      expect
        .soft(await scene.report("Cy", FAR_AWAY))
        .toEqual(noRoomReply("m1"));

      const formed = await meet(scene, {
        Ada: ORIGIN,
        Ben: positionAt(ORIGIN, 20, 90),
      });
      expect.soft(formed.get("Ada")?.reachM).toBe(100);
      await scene.tick();
      expect.soft((await scene.report("Cy")).reachM).toBeNull();

      const lastReportMs = scene.now() - scene.tickMs;
      await scene.close("Ben");
      const since = await scene.mark();
      // To just after the calculation at which Ben stops being eligible.
      await scene.advance(
        lastReportMs + rooms.activeWindowMs + scene.tickMs - scene.now(),
      );
      const states = await scene.statesSince("Ada", since);
      const alone = states.at(-1);
      expect
        .soft(alone?.left)
        .toEqual([scene.keyIn(formed.get("Ada") ?? noRoomReply("m2"), "Ben")]);
      expect.soft(alone?.room?.members).toHaveLength(1);
      expect.soft(alone?.reachM).toBeNull();
      expect.soft((await scene.report("Ada")).reachM).toBeNull();
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 003 case B: an away member still counts",
    async () => {
      const names = ["Ada", "Ben", "Cy"];
      const scene = await start();
      const formed = await meet(scene, northRow(names, 40));
      expect.soft(formed.get("Ada")?.reachM).toBe(150);
      // Without Cy, Ada's number would be smaller.
      expect.soft(scene.expectedReachM("Ada", ["Ben"])).toBe(50);

      const lastReportMs = scene.now() - scene.tickMs;
      await scene.close("Cy");
      const since = await scene.mark();
      await scene.advance(
        lastReportMs + scene.rooms.liveWindowMs + scene.tickMs - scene.now(),
      );
      const ada = single(await scene.statesSince("Ada", since), "state");
      expect
        .soft(ada.room?.members.map((member) => member.isLive))
        .toEqual([true, true, false]);
      expect.soft(ada.reachM).toBe(scene.expectedReachM("Ada", ["Ben", "Cy"]));
      expect.soft(ada.reachM).toBe(150);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 003 case C: a member leaves, and the push the others get carries their new number",
    async () => {
      const names = ["Ada", "Ben", "Cy"];
      const scene = await start();
      const formed = await meet(scene, northRow(names, 40));
      expect.soft(formed.get("Ada")?.reachM).toBe(150);

      await scene.move({ Cy: FAR_AWAY });
      const since = await scene.mark();
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        const left = single(
          states.filter((state) => state.left.length > 0),
          "state with a member gone",
        );
        expect
          .soft(left.left, name)
          .toEqual([scene.keyIn(formed.get(name) ?? noRoomReply("m1"), "Cy")]);
        expect
          .soft(left.reachM, name)
          .toBe(scene.expectedReachM(name, othersThan(["Ada", "Ben"], name)));
      }
      expect.soft(scene.expectedReachM("Ada", ["Ben"])).toBe(50);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("spec 003 case D: a move inside one square changes nobody's number, and a move to another square changes the reader's at their next report", async () => {
    const scene = await start();
    const firstSpot = positionAt(ORIGIN, 40, 45);
    const sameSquare = positionAt(ORIGIN, 45, 60);
    const otherSquare = positionAt(ORIGIN, 45, 0);
    expect(cellCentre(sameSquare, 100)).toEqual(cellCentre(firstSpot, 100));
    expect(cellCentre(otherSquare, 100)).not.toEqual(
      cellCentre(firstSpot, 100),
    );

    const formed = await meet(scene, { Ada: ORIGIN, Ben: firstSpot });
    expect.soft(formed.get("Ada")?.reachM).toBe(100);
    expect.soft(formed.get("Ben")?.reachM).toBe(100);

    await scene.move({ Ben: sameSquare });
    await scene.tick();
    expect.soft((await scene.report("Ada")).reachM).toBe(100);
    expect.soft((await scene.report("Ben")).reachM).toBe(100);

    await scene.move({ Ben: otherSquare });
    expect.soft((await scene.report("Ada")).reachM, "before a tick").toBe(100);
    await scene.tick();
    expect.soft(scene.expectedReachM("Ada", ["Ben"])).toBe(50);
    expect.soft((await scene.report("Ada")).reachM).toBe(50);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 003 case E: two members at the same coordinates are told one step, not zero", async () => {
    const scene = await start();
    const centre = cellCentre(ORIGIN, scene.rooms.privacyCellM);
    const formed = await meet(scene, { Ada: centre, Ben: centre });
    for (const name of ["Ada", "Ben"]) {
      expect.soft(formed.get(name)?.reachM, name).toBe(scene.rooms.reachStepM);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 003 case F: the server measures with its own step and square settings", async () => {
    const rooms = {
      ...STARTING_ROOM_CONFIG,
      reachStepM: 25,
      privacyCellM: 250,
    };
    const scene = await start({ rooms });
    const formed = await meet(scene, {
      Ada: ORIGIN,
      Ben: positionAt(ORIGIN, 20, 90),
    });
    // At the starting settings both are told 100 m (case 1).
    expect.soft(formed.get("Ada")?.reachM).toBe(100);
    expect.soft(formed.get("Ben")?.reachM).toBe(125);
    expect
      .soft(formed.get("Ben")?.reachM)
      .toBe(scene.expectedReachM("Ben", ["Ada"]));
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });
});
