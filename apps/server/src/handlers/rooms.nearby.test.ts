/**
 * Spec 011's cases that the server holds (`docs/specs/011-nobody-near.md`),
 * on the real server with scripted clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { areaOf, cellCentre, positionAt } from "@proximity/shared";
import { NEARBY_AREA_M } from "@proximity/shared/protocol";
import {
  ORIGIN,
  startScene,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";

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

const MIDDLE = cellCentre(ORIGIN, NEARBY_AREA_M);

/** A room's people at the east side of the part of town `MIDDLE` is in, too far from its middle to take anyone there in. */
const EAST = positionAt(MIDDLE, 1_300, 90);

describe("spec 011: how many people are about", () => {
  it("spec 011 case 1: someone alone is told a band, themselves left out of it, the same wherever in the part of town they stand", async () => {
    const scene = await start();
    await scene.open("Ada");
    expect((await scene.report("Ada", MIDDLE)).nearby).toBe("few");
    await scene.roomAt(["Ben", "Cy", "Dee", "Eve"], EAST);
    // Four others and the reader: five are present, and the reader is told of four.
    const alone = await scene.report("Ada");
    expect(alone.room).toBe(null);
    expect(alone.nearby).toBe("few");

    await scene.arrive({ Fay: EAST });
    await scene.tick();
    for (const [distance, bearing] of [
      [0, 0],
      [100, 90],
      [1_450, 270],
    ] as const) {
      const at = positionAt(MIDDLE, distance, bearing);
      expect(areaOf(at, NEARBY_AREA_M)).toBe(areaOf(MIDDLE, NEARBY_AREA_M));
      const state = await scene.report("Ada", at);
      expect(state.nearby, String(distance)).toBe("some");
    }
    const next = positionAt(MIDDLE, 1_600, 270);
    expect((await scene.report("Ada", next)).nearby).toBe("few");
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 011 case 2: someone in a room is told none, and a band again when they leave it", async () => {
    const scene = await start();
    const formed = await scene.roomAt(["Ada", "Ben"], MIDDLE);
    expect(formed.nearby).toBe(null);
    expect((await scene.report("Ada")).nearby).toBe(null);
    const since = await scene.mark();
    await scene.move({ Ben: positionAt(MIDDLE, 1_200, 90) });
    await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
    const last = (await scene.statesSince("Ada", since)).at(-1);
    expect(last?.room).toBe(null);
    expect(last?.nearby).toBe("few");
    expect(await scene.endOfCaseProblems()).toEqual([]);
  });
});
