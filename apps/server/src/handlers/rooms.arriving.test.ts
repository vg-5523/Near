/**
 * Spec 002's cases 1 to 4, "Arriving", on the real server with scripted
 * clients and a clock the test drives.
 *
 * In cases 1 and 2 the users' ids sort against the order they arrive in, so a
 * member list in user-id order fails where member-key order is asked for.
 */

import { afterEach, describe, expect, it } from "vitest";
import { positionAt } from "@proximity/shared";
import { roomStateOf } from "@proximity/shared/protocol";
import {
  FAR_AWAY,
  ORIGIN,
  noRoomReply,
  single,
  startScene,
  withoutReader,
  type RoomScene,
  type SceneOptions,
  renamesAfter,
} from "../testing/roomScene.ts";
import { TEST_START_MS } from "../testing/testServer.ts";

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

const AGAINST_ARRIVAL = { idsAgainstArrival: ["Ada", "Ben", "Dee"] };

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
    const scene = await start(AGAINST_ARRIVAL);
    expect(scene.userIdOf("Ben") < scene.userIdOf("Ada")).toBe(true);
    const { replyA, replyB, stateA, stateB } = await twoUsersMeet(scene);

    expect.soft(replyA).toEqual(noRoomReply("m1"));
    expect.soft(replyB).toEqual(noRoomReply("m2"));
    expect.soft(stateA.reason).toBe("entered");
    expect.soft(stateB.reason).toBe("entered");
    expect.soft(withoutReader(stateA)).toEqual(withoutReader(stateB));
    expect.soft(stateA.room?.id).toBe(`${String(TEST_START_MS)}-1`);
    expect.soft(stateA.room?.beganAtMs).toBe(TEST_START_MS + scene.tickMs);
    expect.soft(stateA.room?.members).toEqual([
      {
        memberKey: "m1",
        nickname: scene.nicknameIn(stateA, "Ada"),
        isLive: true,
      },
      {
        memberKey: "m2",
        nickname: scene.nicknameIn(stateA, "Ben"),
        isLive: true,
      },
    ]);
    expect.soft(scene.namesIn(stateA)).toEqual(["Ada", "Ben"]);
    expect.soft(stateA.arrived).toEqual([]);
    expect.soft(stateA.left).toEqual([]);
    expect.soft(stateA.joined).toEqual([]);
    expect.soft(stateA.mergedFrom).toEqual([]);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 002 case 2: a third arrives", async () => {
    const scene = await start(AGAINST_ARRIVAL);
    expect(scene.userIdOf("Dee") < scene.userIdOf("Ada")).toBe(true);
    const { stateA } = await twoUsersMeet(scene);
    const room = stateA.room;

    await scene.open("Dee");
    const since = await scene.mark();
    expect
      .soft(await scene.report("Dee", positionAt(ORIGIN, 20, 0)))
      .toEqual(noRoomReply("m3"));
    await scene.tick();

    const dee = single(await scene.statesSince("Dee", since), "room state");
    expect.soft(dee.reason).toBe("entered");
    expect.soft(dee.room?.id).toBe(room?.id);
    expect.soft(dee.room?.beganAtMs).toBe(room?.beganAtMs);
    expect.soft(dee.room?.members).toEqual([
      {
        memberKey: "m1",
        nickname: scene.nicknameIn(stateA, "Ada"),
        isLive: true,
      },
      {
        memberKey: "m2",
        nickname: scene.nicknameIn(stateA, "Ben"),
        isLive: true,
      },
      { memberKey: "m3", nickname: scene.nicknameIn(dee, "Dee"), isLive: true },
    ]);
    for (const name of ["Ada", "Ben"]) {
      expect
        .soft(single(await scene.statesSince(name, since), "state"))
        .toEqual({
          ...roomStateOf({
            reason: "members",
            you: scene.keyIn(dee, name),
            room: dee.room,
            reachM: scene.expectedReachM(
              name,
              ["Ada", "Ben", "Dee"].filter((other) => other !== name),
            ),
            renames: renamesAfter(0, scene.rooms),
          }),
          arrived: [scene.keyIn(dee, "Dee")],
        });
    }
    expect.soft(scene.namesIn(dee)).toEqual(["Ada", "Ben", "Dee"]);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 002 case 3: alone", async () => {
    const scene = await start();
    await scene.arrive({ Ada: ORIGIN, Ben: positionAt(ORIGIN, 20, 90) });
    await scene.open("Cy");
    expect.soft(await scene.report("Cy", FAR_AWAY)).toEqual(noRoomReply("m3"));
    await scene.advance(3 * scene.tickMs);
    expect.soft(await scene.statesSince("Cy", null)).toEqual([]);
    expect.soft(await scene.report("Cy")).toEqual(noRoomReply("m3"));
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 002 case 4: no position", async () => {
    const scene = await start();
    const eve = await scene.open("Eve");
    await scene.arrive({ Ada: ORIGIN, Ben: positionAt(ORIGIN, 20, 90) });
    await scene.advance(12 * scene.tickMs);
    await eve.settled();
    expect
      .soft(eve.transcript().map((entry) => entry.name))
      .toEqual(["connection:welcome", "harness:settle"]);
    expect.soft(await scene.statesSince("Ada", null)).toHaveLength(1);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });
});
