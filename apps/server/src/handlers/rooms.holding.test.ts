/**
 * Spec 002's cases 8 to 12, "Rooms that hold", on the real server with
 * scripted clients and a clock the test drives. Every setting has its
 * starting value but case 12's hold: a user stops being eligible thirty
 * minutes after their last report.
 */

import { afterEach, describe, expect, it } from "vitest";
import { positionAt } from "@proximity/shared";
import { REPORT_INTERVAL_MS, roomStateOf } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  ORIGIN,
  noRoomReply,
  placesInRow,
  single,
  spot,
  startScene,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";

const { activeWindowMs } = STARTING_ROOM_CONFIG;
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

describe("spec 002: rooms that hold", () => {
  it(
    "spec 002 case 8: wobble",
    async () => {
      const scene = await start();
      const names = ["Ada", "Ben", "Cy", "Dee"];
      const formed = await scene.roomAt(names, ORIGIN);
      const roomId = formed.room?.id;
      expect.soft(roomId).toMatch(/^[0-9]+-[0-9]+$/u);
      const four = placesInRow(names, ORIGIN);
      const pairs = {
        ...placesInRow(["Ada", "Ben"], ORIGIN),
        ...placesInRow(["Cy", "Dee"], spot(300, 0)),
      };
      const since = await scene.mark();

      for (let round = 0; round < 10; round++) {
        const places = round % 2 === 0 ? pairs : four;
        for (const [name, position] of Object.entries(places)) {
          expect
            .soft((await scene.report(name, position)).room?.id)
            .toBe(roomId);
        }
        await scene.advance(REPORT_INTERVAL_MS);
      }

      for (const name of names) {
        expect.soft(await scene.statesSince(name, since)).toEqual([]);
        expect.soft((await scene.report(name)).room?.id).toBe(roomId);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 9: timed out of three",
    async () => {
      const scene = await start();
      const formed = await scene.roomAt(["Ada", "Ben", "Dee"], ORIGIN);
      const lastReportMs = scene.now() - scene.tickMs;
      await scene.close("Dee");
      const since = await scene.mark();

      await scene.advance(lastReportMs + activeWindowMs - scene.now());
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect.soft(states.map((s) => s.left)).toEqual([[]]);
        expect
          .soft(states[0]?.room?.members.map((m) => m.isLive))
          .toEqual([true, true, false]);
      }

      await scene.tick();
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect.soft(states).toHaveLength(2);
        expect.soft(states[1]).toEqual({
          reason: "members",
          you: scene.keyIn(formed, name),
          room: {
            id: formed.room?.id,
            beganAtMs: formed.room?.beganAtMs,
            members: formed.room?.members.slice(0, 2),
          },
          reachM: scene.expectedReachM(
            name,
            name === "Ada" ? ["Ben"] : ["Ada"],
          ),
          arrived: [],
          left: [scene.keyIn(formed, "Dee")],
          joined: [],
          mergedFrom: [],
        });
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 10: two time out together",
    async () => {
      const scene = await start();
      const formed = await scene.roomAt(["Ada", "Ben", "Cy", "Dee"], ORIGIN);
      await scene.close("Cy");
      await scene.close("Dee");
      const since = await scene.mark();

      await scene.advance(activeWindowMs + scene.tickMs);
      for (const name of ["Ada", "Ben"]) {
        const states = await scene.statesSince(name, since);
        expect
          .soft(states.map((s) => s.reason))
          .toEqual(["members", "members"]);
        expect
          .soft(states[1]?.left)
          .toEqual([scene.keyIn(formed, "Cy"), scene.keyIn(formed, "Dee")]);
        expect.soft(states[1]?.room?.id).toBe(formed.room?.id);
        expect
          .soft(
            scene.namesIn(states[1] ?? noRoomReply(scene.keyIn(formed, name))),
          )
          .toEqual(["Ada", "Ben"]);
        expect.soft((await scene.report(name)).room?.id).toBe(formed.room?.id);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 11: left alone, then rejoined",
    async () => {
      const scene = await start();
      const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const lastReportMs = scene.now() - scene.tickMs;
      await scene.close("Ben");
      const since = await scene.mark();
      // To just after the calculation at which Ben stops being eligible.
      await scene.advance(
        lastReportMs + activeWindowMs + scene.tickMs - scene.now(),
      );
      const alone = await scene.statesSince("Ada", since);
      // Ben stopped being live, then stopped being eligible: one push each.
      expect.soft(alone).toHaveLength(2);
      expect.soft(alone[0]?.left).toEqual([]);
      expect.soft(alone[1]?.left).toEqual([scene.keyIn(formed, "Ben")]);
      expect
        .soft(
          scene.namesIn(alone[1] ?? noRoomReply(scene.keyIn(formed, "Ada"))),
        )
        .toEqual(["Ada"]);

      await scene.advance(20_000);
      await scene.open("Ben");
      expect
        .soft(await scene.report("Ben", positionAt(ORIGIN, 20, 90)))
        .toEqual(noRoomReply(scene.keyIn(formed, "Ben")));
      await scene.tick();

      const ben = single(await scene.statesSince("Ben", null), "room state");
      expect.soft(ben.reason).toBe("entered");
      expect.soft(ben.room?.id).toBe(formed.room?.id);
      expect.soft(ben.room?.beganAtMs).toBe(formed.room?.beganAtMs);
      const ada = await scene.statesSince("Ada", since);
      expect.soft(ada).toHaveLength(3);
      expect
        .soft(ada.map((s) => s.reason))
        .toEqual(["members", "members", "members"]);
      expect.soft(ada[2]).toEqual({
        ...roomStateOf({
          reason: "members",
          you: scene.keyIn(formed, "Ada"),
          room: ben.room,
          reachM: scene.expectedReachM("Ada", ["Ben"]),
        }),
        arrived: [scene.keyIn(formed, "Ben")],
      });
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );

  it(
    "spec 002 case 12: left alone for good",
    async () => {
      // Run with a ROOM_HOLD other than the starting value, so that the case shows
      // the server reads it from its settings.
      const scene = await start({
        rooms: { ...STARTING_ROOM_CONFIG, roomHoldMs: 20_000 },
      });
      const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const lastReportMs = scene.now() - scene.tickMs;
      await scene.close("Ben");
      // To just after the calculation at which Ben stops being eligible and Ada is left alone.
      await scene.advance(
        lastReportMs + activeWindowMs + scene.tickMs - scene.now(),
      );
      const aloneSince = await scene.mark();
      expect
        .soft((await scene.statesSince("Ada", null)).at(-1)?.left)
        .toEqual([scene.keyIn(formed, "Ben")]);

      // Ada's hold began at that calculation; she is free at the one ROOM_HOLD later.
      await scene.advance(scene.rooms.roomHoldMs - scene.tickMs);
      expect.soft(await scene.statesSince("Ada", aloneSince)).toEqual([]);
      await scene.tick();

      expect
        .soft(await scene.statesSince("Ada", aloneSince))
        .toEqual([
          { ...noRoomReply(scene.keyIn(formed, "Ada")), reason: "left" },
        ]);
      expect
        .soft(await scene.report("Ada"))
        .toEqual(noRoomReply(scene.keyIn(formed, "Ada")));

      // The room ended, and with it the last room Ben was in, so the server
      // forgot his member key: when he comes back he is given a new one, and
      // the two of them get a new room.
      const benBefore = scene.keyIn(formed, "Ben");
      scene.forgetKey("Ben");
      await scene.open("Ben");
      const back = await scene.report("Ben", positionAt(ORIGIN, 20, 90));
      expect.soft(back).toEqual(noRoomReply(scene.keyOf("Ben")));
      expect.soft(back.you).not.toBe(benBefore);
      await scene.tick();
      const again = single(await scene.statesSince("Ben", null), "state");
      expect.soft(again.reason).toBe("entered");
      expect.soft(again.room?.id).toMatch(/^[0-9]+-[0-9]+$/u);
      expect.soft(again.room?.id).not.toBe(formed.room?.id);
      expect.soft((await scene.report("Ada")).room?.id).toBe(again.room?.id);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    LONG_CASE_MS,
  );
});
