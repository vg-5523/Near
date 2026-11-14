/**
 * Spec 002's cases 1 to 4, "Arriving", on the real server with scripted
 * clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { positionAt } from "@proximity/shared";
import {
  FAR_AWAY,
  NO_ROOM_REPLY,
  ORIGIN,
  RoomScene,
  keyIn,
  nicknamesIn,
  single,
} from "../testing/roomScene.ts";
import { TEST_START_MS } from "../testing/testServer.ts";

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

/** Case 1's two users, A and B, 20 m apart, in their room after one calculation. */
async function twoUsersMeet(scene: RoomScene) {
  await scene.open("Ada");
  await scene.open("Ben");
  const replyA = await scene.report("Ada", ORIGIN);
  const replyB = await scene.report("Ben", positionAt(ORIGIN, 20, 90));
  await scene.tick();
  const stateA = single(await scene.statesSince("Ada", null), "room state");
  const stateB = single(await scene.statesSince("Ben", null), "room state");
  return { replyA, replyB, stateA, stateB };
}

describe("spec 002: arriving", () => {
  it("spec 002 case 1: two users meet", async () => {
    const scene = await start();
    const { replyA, replyB, stateA, stateB } = await twoUsersMeet(scene);

    expect(replyA).toEqual(NO_ROOM_REPLY);
    expect(replyB).toEqual(NO_ROOM_REPLY);
    expect(stateA.reason).toBe("entered");
    expect(stateB.reason).toBe("entered");
    expect(stateA).toEqual(stateB);
    expect(stateA.room?.id).toBe(`${String(TEST_START_MS)}-1`);
    expect(stateA.room?.beganAtMs).toBe(TEST_START_MS + 5_000);
    expect(stateA.room?.members).toEqual([
      { memberKey: "m1", nickname: "Ada", isLive: true },
      { memberKey: "m2", nickname: "Ben", isLive: true },
    ]);
    expect(stateA.arrived).toEqual([]);
    expect(stateA.left).toEqual([]);
    expect(stateA.roomsEndedInto).toBe(0);
    expect(await scene.privacyProblems()).toEqual([]);
  });

  it("spec 002 case 2: a third arrives", async () => {
    const scene = await start();
    const { stateA } = await twoUsersMeet(scene);
    const room = stateA.room;

    await scene.open("Dee");
    const since = await scene.mark();
    expect(await scene.report("Dee", positionAt(ORIGIN, 20, 0))).toEqual(
      NO_ROOM_REPLY,
    );
    await scene.tick();

    const dee = single(await scene.statesSince("Dee", since), "room state");
    expect(dee.reason).toBe("entered");
    expect(dee.room?.id).toBe(room?.id);
    expect(dee.room?.beganAtMs).toBe(room?.beganAtMs);
    expect(nicknamesIn(dee)).toEqual(["Ada", "Ben", "Dee"]);
    for (const name of ["Ada", "Ben"]) {
      expect(single(await scene.statesSince(name, since), "state")).toEqual({
        reason: "members",
        room: dee.room,
        arrived: [keyIn(dee, "Dee")],
        left: [],
        roomsEndedInto: 0,
      });
    }
    expect(await scene.privacyProblems()).toEqual([]);
  });

  it("spec 002 case 3: alone", async () => {
    const scene = await start();
    await scene.arrive({ Ada: ORIGIN, Ben: positionAt(ORIGIN, 20, 90) });
    await scene.open("Cy");
    expect(await scene.report("Cy", FAR_AWAY)).toEqual(NO_ROOM_REPLY);
    await scene.advance(15_000);
    expect(await scene.statesSince("Cy", null)).toEqual([]);
    expect(await scene.report("Cy")).toEqual(NO_ROOM_REPLY);
    expect(await scene.privacyProblems()).toEqual([]);
  });

  it("spec 002 case 4: no position", async () => {
    const scene = await start();
    const eve = await scene.open("Eve");
    await scene.arrive({ Ada: ORIGIN, Ben: positionAt(ORIGIN, 20, 90) });
    await scene.advance(60_000);
    await eve.settled();
    expect(eve.transcript().map((entry) => entry.name)).toEqual([
      "connection:welcome",
      "harness:settle",
    ]);
    expect(await scene.statesSince("Ada", null)).toHaveLength(1);
    expect(await scene.privacyProblems()).toEqual([]);
  });
});
