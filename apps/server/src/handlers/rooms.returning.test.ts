/**
 * Spec 002's cases 21 to 23, "Leaving and coming back", on the real server
 * with scripted clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { positionAt } from "@proximity/shared";
import {
  ORIGIN,
  keyIn,
  noRoomReply,
  placesInRow,
  single,
  startScene,
  withoutReader,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";
import { TEST_START_MS } from "../testing/testServer.ts";

const LONG_CASE_MS = 60_000;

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

async function roomOf(scene: RoomScene, names: readonly string[]) {
  await scene.arrive(placesInRow(names, ORIGIN));
  await scene.tick();
  return single(await scene.statesSince(names[0] ?? "", null), "room state");
}

describe("spec 002: leaving and coming back", () => {
  it(
    "spec 002 case 21: not connected",
    async () => {
      const scene = await start();
      const { activeWindowMs, liveWindowMs } = scene.rooms;
      const formed = await roomOf(scene, ["Ada", "Ben", "Cy"]);
      const roomId = formed.room?.id ?? "";
      const lastReportMs = scene.now() - scene.tickMs;
      await scene.close("Cy");
      const since = await scene.mark();

      // Still live just before LIVE_WINDOW has passed; not live at the calculation after.
      await scene.advance(lastReportMs + liveWindowMs - scene.now());
      expect.soft(await scene.statesSince("Ada", since)).toEqual([]);
      await scene.tick();
      for (const name of ["Ada", "Ben"]) {
        const state = single(await scene.statesSince(name, since), "state");
        expect.soft(state).toEqual({
          reason: "members",
          you: keyIn(formed, name),
          room: {
            ...formed.room,
            members: formed.room?.members.map((member) => ({
              ...member,
              isLive: member.nickname !== "Cy",
            })),
          },
          reachM: scene.expectedReachM(
            name,
            ["Ada", "Ben", "Cy"].filter((other) => other !== name),
          ),
          arrived: [],
          left: [],
          roomsEndedInto: 0,
        });
      }

      // A message sent while Cy's app is closed is not kept for him: a connection
      // he opens afterwards, which does receive what is sent from then on, gets
      // nothing of it.
      expect
        .soft(await scene.send("Ada", roomId, "are you there"))
        .toEqual({ ok: true, data: {} });
      await scene.open("Cy");
      await scene.send("Ada", roomId, "now you are");
      expect
        .soft((await scene.messagesSince("Cy", null)).map((m) => m.text))
        .toEqual(["now you are"]);
      await scene.close("Cy");

      await scene.advance(lastReportMs + activeWindowMs - scene.now());
      for (const name of ["Ada", "Ben"]) {
        expect.soft(await scene.statesSince(name, since)).toHaveLength(1);
      }
      await scene.tick();
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect.soft(states).toHaveLength(2);
        expect.soft(states[1]?.left).toEqual([keyIn(formed, "Cy")]);
        expect.soft(states[1]?.room?.id).toBe(roomId);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it("spec 002 case 22: reconnect", async () => {
    const scene = await start();
    const formed = await roomOf(scene, ["Ada", "Ben"]);
    const roomId = formed.room?.id ?? "";
    const firstBen = scene.client("Ben");
    await scene.close("Ben");
    await scene.send("Ada", roomId, "while away");

    // While Ben is away, Cy joins: the answer Ben gets is the room as it is now.
    await scene.arrive({ Cy: positionAt(ORIGIN, 20, 0) });
    await scene.tick();
    const withCy = single(await scene.statesSince("Cy", null), "state");
    expect.soft(withCy.reason).toBe("entered");

    await scene.open("Ben");
    const reply = await scene.report("Ben");
    expect
      .soft(withoutReader(reply))
      .toEqual({ ...withoutReader(withCy), reason: "reply" });
    expect
      .soft(reply.room?.members.map((member) => member.nickname))
      .toEqual(["Ada", "Ben", "Cy"]);
    await scene.send("Ada", roomId, "welcome back");
    expect
      .soft((await scene.messagesSince("Ben", null)).map((m) => m.text))
      .toEqual(["welcome back"]);

    const secondBen = scene.client("Ben");
    await scene.open("Ben");
    expect.soft(await secondBen.closed()).toBe("io server disconnect");
    const replaced = await scene.mark();
    await scene.send("Ada", roomId, "just once");
    const thirdBen = scene.client("Ben");
    await thirdBen.settled();
    const heard = [firstBen, secondBen, thirdBen].flatMap((client) =>
      client
        .transcript()
        .filter((entry) => entry.name === "message:delivered")
        .map((entry) => (entry.kind === "event" ? entry.payload : null)),
    );
    expect.soft(heard).toHaveLength(2);
    expect
      .soft((await scene.messagesSince("Ben", replaced)).map((m) => m.text))
      .toEqual(["just once"]);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("spec 002 case 23: restart", async () => {
    const before = await start();
    const formed = await roomOf(before, ["Ada", "Ben"]);
    const usedIds = [formed.room?.id];
    expect.soft(usedIds).toEqual([`${String(TEST_START_MS)}-1`]);
    expect.soft(await before.endOfCaseProblems()).toEqual([]);
    await before.stop();
    scenes = scenes.filter((scene) => scene !== before);

    const restartMs = TEST_START_MS + 3_600_000;
    const after = await start({ startMs: restartMs });
    await after.open("Ada");
    await after.open("Ben");
    expect.soft(await after.report("Ada", ORIGIN)).toEqual(noRoomReply("m1"));
    expect
      .soft(await after.report("Ben", positionAt(ORIGIN, 20, 90)))
      .toEqual(noRoomReply("m2"));
    await after.tick();

    const ada = single(await after.statesSince("Ada", null), "room state");
    const ben = single(await after.statesSince("Ben", null), "room state");
    expect.soft(ada.reason).toBe("entered");
    expect.soft(withoutReader(ada)).toEqual(withoutReader(ben));
    expect.soft(ada.room?.id).toBe(`${String(restartMs)}-1`);
    expect.soft(usedIds).not.toContain(ada.room?.id);
    expect.soft(await after.endOfCaseProblems()).toEqual([]);
  });
});
