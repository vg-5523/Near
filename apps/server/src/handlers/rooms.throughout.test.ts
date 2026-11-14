/**
 * Spec 002's cases 24 and 25, "Throughout", on the real server with scripted
 * clients and a clock the test drives. Case 24's check also ends every other
 * case of spec 002.
 */

import { afterEach, describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  RoomScene,
  findSecrets,
  placesInRow,
  spot,
  userIdOf,
} from "../testing/roomScene.ts";

const { roomHoldMs, liveWindowMs } = STARTING_ROOM_CONFIG;
const CASE_MS = 30_000;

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

describe("spec 002: throughout", () => {
  it(
    "spec 002 case 24: private",
    async () => {
      const scene = await start();
      await scene.arrive(placesInRow(["Ada", "Ben", "Cy"], ORIGIN));
      await scene.arrive(placesInRow(["Dee", "Eve"], spot(300, 0)));
      await scene.arrive({ Fay: FAR_AWAY });
      await scene.tick();
      const room = (await scene.report("Ada")).room?.id ?? "";
      await scene.client("Ada").request("message:send", {
        roomId: room,
        text: "hello",
        token: "tok24",
      });
      await scene.client("Fay").request("message:send", {
        roomId: room,
        text: "hello?",
        token: "tok24b",
      });
      await scene.close("Cy");
      await scene.advance(liveWindowMs + 5_000);
      await scene.move(placesInRow(["Dee", "Eve"], spot(20, 0)));
      await scene.advance(roomHoldMs + 5_000);
      await scene.open("Cy");
      await scene.report("Cy");
      await scene.open("Ben");
      await scene.report("Ben");

      // The check reads real traffic: other users' member keys and nicknames reached Ada.
      const adaHeard = JSON.stringify(scene.client("Ada").transcript());
      for (const nickname of ["Ben", "Cy", "Dee", "Eve"]) {
        expect(adaHeard).toContain(`"nickname":"${nickname}"`);
      }
      expect(await scene.privacyProblems()).toEqual([]);

      // And it finds a user id or a coordinate wherever one appears.
      const leak = JSON.stringify({ memberKey: userIdOf("Ben") });
      expect(
        findSecrets([{ where: "a leak", text: leak }], [userIdOf("Ben")]),
      ).toEqual([`a leak holds ${userIdOf("Ben")}`]);
      expect(
        findSecrets(
          [{ where: "a leak", text: JSON.stringify(spot(300, 0)) }],
          [String(spot(300, 0).lat)],
        ),
      ).toHaveLength(1);
    },
    CASE_MS,
  );

  it(
    "spec 002 case 25: order does not matter",
    async () => {
      const places: Record<string, Position> = {
        ...placesInRow(["Ada", "Ben", "Cy"], ORIGIN),
        ...placesInRow(["Dee", "Eve"], spot(300, 0)),
        ...placesInRow(["Fay", "Gus"], spot(300, 120)),
        Hal: FAR_AWAY,
      };
      const names = Object.keys(places);
      const later: Record<string, Position> = {
        ...placesInRow(["Ada", "Dee"], ORIGIN),
        ...placesInRow(["Ben", "Cy", "Eve"], spot(300, 240)),
        ...placesInRow(["Fay", "Gus", "Hal"], spot(300, 120)),
      };

      /** Each user's room id, and the nicknames of who shares it, after the reports in `order`. */
      async function rooms(order: readonly string[]) {
        const scene = await start();
        for (const name of order) {
          await scene.open(name);
        }
        for (const name of order) {
          await scene.report(name, places[name]);
        }
        await scene.tick();
        const first = await outcome(scene);
        for (const name of order) {
          await scene.report(name, later[name]);
        }
        await scene.advance(roomHoldMs + 5_000);
        const second = await outcome(scene);
        expect(await scene.privacyProblems()).toEqual([]);
        return { first, second };
      }

      async function outcome(scene: RoomScene) {
        const result: Record<string, { id: string | null; with: string[] }> =
          {};
        for (const name of names) {
          const state: RoomState = await scene.report(name);
          result[name] = {
            id: state.room?.id ?? null,
            with: (state.room?.members.map((m) => m.nickname) ?? []).sort(),
          };
        }
        return result;
      }

      const inOrder = await rooms(names);
      const reversed = await rooms([...names].reverse());
      expect(reversed).toEqual(inOrder);
      expect(inOrder.first["Ada"]?.with).toEqual(["Ada", "Ben", "Cy"]);
      expect(inOrder.first["Hal"]?.id).toBeNull();
      expect(inOrder.second["Hal"]?.with).toEqual(["Fay", "Gus", "Hal"]);
    },
    CASE_MS,
  );
});
