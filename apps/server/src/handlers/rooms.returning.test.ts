/**
 * Spec 002's cases 21 to 23, "Leaving and coming back", on the real server
 * with scripted clients and a clock the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { positionAt } from "@proximity/shared";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  NO_ROOM_REPLY,
  ORIGIN,
  RoomScene,
  TICK_MS,
  keyIn,
  placesInRow,
  single,
} from "../testing/roomScene.ts";
import { TEST_START_MS } from "../testing/testServer.ts";

const { activeWindowMs, liveWindowMs } = STARTING_ROOM_CONFIG;
const LONG_CASE_MS = 60_000;

let scenes: RoomScene[] = [];

async function start(startMs?: number): Promise<RoomScene> {
  const scene = await RoomScene.start(startMs === undefined ? {} : { startMs });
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

function send(scene: RoomScene, name: string, roomId: string, text: string) {
  return scene
    .client(name)
    .request("message:send", { roomId, text, token: `tok${name}` });
}

describe("spec 002: leaving and coming back", () => {
  it(
    "spec 002 case 21: not connected",
    async () => {
      const scene = await start();
      const formed = await roomOf(scene, ["Ada", "Ben", "Cy"]);
      const roomId = formed.room?.id ?? "";
      const lastReportMs = scene.now() - TICK_MS;
      const cy = scene.client("Cy");
      await scene.close("Cy");
      await cy.settled();
      const cyHeard = cy.transcript().length;
      const since = await scene.mark();

      // Still live just before LIVE_WINDOW has passed; not live at the calculation after.
      await scene.advance(lastReportMs + liveWindowMs - scene.now());
      expect(await scene.statesSince("Ada", since)).toEqual([]);
      await scene.tick();
      for (const name of ["Ada", "Ben"]) {
        const state = single(await scene.statesSince(name, since), "state");
        expect(state).toEqual({
          reason: "members",
          room: {
            ...formed.room,
            members: formed.room?.members.map((member) => ({
              ...member,
              isLive: member.nickname !== "Cy",
            })),
          },
          arrived: [],
          left: [],
          roomsEndedInto: 0,
        });
      }

      expect(await send(scene, "Ada", roomId, "are you there")).toEqual({
        ok: true,
        data: {},
      });
      await scene.advance(lastReportMs + activeWindowMs - scene.now());
      for (const name of ["Ada", "Ben"]) {
        expect(await scene.statesSince(name, since)).toHaveLength(1);
      }
      await scene.tick();
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect(states).toHaveLength(2);
        expect(states[1]?.left).toEqual([keyIn(formed, "Cy")]);
        expect(states[1]?.room?.id).toBe(roomId);
      }
      expect(cy.transcript()).toHaveLength(cyHeard);
      expect(await scene.privacyProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it("spec 002 case 22: reconnect", async () => {
    const scene = await start();
    const formed = await roomOf(scene, ["Ada", "Ben"]);
    const roomId = formed.room?.id ?? "";
    const firstBen = scene.client("Ben");
    await scene.close("Ben");
    await send(scene, "Ada", roomId, "while away");

    await scene.open("Ben");
    const reply = await scene.report("Ben");
    expect(reply).toEqual({ ...formed, reason: "reply" });
    await send(scene, "Ada", roomId, "welcome back");
    expect((await scene.messagesSince("Ben", null)).map((m) => m.text)).toEqual(
      ["welcome back"],
    );

    const secondBen = scene.client("Ben");
    await scene.open("Ben");
    expect(await secondBen.closed()).toBe("io server disconnect");
    const replaced = await scene.mark();
    await send(scene, "Ada", roomId, "just once");
    const thirdBen = scene.client("Ben");
    await thirdBen.settled();
    const heard = [firstBen, secondBen, thirdBen].flatMap((client) =>
      client
        .transcript()
        .filter((entry) => entry.name === "message:delivered")
        .map((entry) => (entry.kind === "event" ? entry.payload : null)),
    );
    expect(heard).toHaveLength(2);
    expect(
      (await scene.messagesSince("Ben", replaced)).map((m) => m.text),
    ).toEqual(["just once"]);
    expect(await scene.privacyProblems()).toEqual([]);
  });

  it("spec 002 case 23: restart", async () => {
    const before = await start();
    const formed = await roomOf(before, ["Ada", "Ben"]);
    const usedIds = [formed.room?.id];
    expect(usedIds).toEqual([`${String(TEST_START_MS)}-1`]);
    expect(await before.privacyProblems()).toEqual([]);
    await before.stop();
    scenes = scenes.filter((scene) => scene !== before);

    const restartMs = TEST_START_MS + 3_600_000;
    const after = await start(restartMs);
    await after.open("Ada");
    await after.open("Ben");
    expect(await after.report("Ada", ORIGIN)).toEqual(NO_ROOM_REPLY);
    expect(await after.report("Ben", positionAt(ORIGIN, 20, 90))).toEqual(
      NO_ROOM_REPLY,
    );
    await after.tick();

    const ada = single(await after.statesSince("Ada", null), "room state");
    const ben = single(await after.statesSince("Ben", null), "room state");
    expect(ada.reason).toBe("entered");
    expect(ada).toEqual(ben);
    expect(ada.room?.id).toBe(`${String(restartMs)}-1`);
    expect(usedIds).not.toContain(ada.room?.id);
    expect(await after.privacyProblems()).toEqual([]);
  });
});
