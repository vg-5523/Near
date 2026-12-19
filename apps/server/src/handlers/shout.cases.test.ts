/**
 * Spec 012's cases that the server holds (`docs/specs/012-shout.md`), named
 * `spec 012 case <n>`, on the real server with scripted clients and a clock
 * the test drives.
 */

import { afterEach, describe, expect, it } from "vitest";
import { shoutChangedEvent, shoutHeard } from "@proximity/shared/protocol";
import { STARTING_SHOUT_CONFIG, type ShoutConfig } from "../config.ts";
import {
  ORIGIN,
  spot,
  startScene,
  type Mark,
  type RoomScene,
} from "../testing/roomScene.ts";

const CASE_MS = 60_000;
const SHOUTS = STARTING_SHOUT_CONFIG;
/** Inside a shout's reach of `ORIGIN`, and too far for one room. */
const NEAR = spot(600, 0);
/** Past a shout's reach of `ORIGIN`. */
const PAST = spot(3_000, 0);

let scenes: RoomScene[] = [];

async function start(shout: ShoutConfig | null = SHOUTS): Promise<RoomScene> {
  const scene = await startScene({ config: shout === null ? {} : { shout } });
  scenes.push(scene);
  return scene;
}

function shout(scene: RoomScene, name: string, roomId: string, text: string) {
  scene.keepText(text);
  return scene.client(name).request("shout:send", { roomId, text });
}

async function heard(scene: RoomScene, name: string, since: Mark | null) {
  return scene.eventsOf(name, shoutHeard, since);
}

/** Three rooms: Ada and Ben's at `ORIGIN`, Cy and Dee's near it, Eve and Fay's out of reach. */
async function threeRooms(scene: RoomScene) {
  const home = await scene.roomAt(["Ada", "Ben"], ORIGIN);
  const near = await scene.roomAt(["Cy", "Dee"], NEAR);
  const past = await scene.roomAt(["Eve", "Fay"], PAST);
  const idOf = (state: typeof home) => state.room?.id ?? "";
  return { home: idOf(home), near: idOf(near), past: idOf(past) };
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

describe("spec 012: shouting", () => {
  it(
    "spec 012 case 1: the sender's room hears it with their name, a room in reach with none, a room past it nothing, and the sender is told nothing of whom it reached",
    async () => {
      const scene = await start();
      const { home, near } = await threeRooms(scene);
      const since = await scene.mark();
      const reply = await shout(
        scene,
        "Ada",
        home,
        "  free pizza at the gate ",
      );
      expect(reply).toEqual({ ok: true, data: {} });
      const nickname = scene.nicknameIn(await scene.report("Ada"), "Ada");
      for (const name of ["Ada", "Ben"]) {
        expect(await heard(scene, name, since), name).toEqual([
          {
            id: expect.any(String) as string,
            sentAtMs: scene.now(),
            roomId: home,
            text: "free pizza at the gate",
            from: { memberKey: scene.keyOf("Ada"), nickname },
          },
        ]);
      }
      for (const name of ["Cy", "Dee"]) {
        expect(await heard(scene, name, since), name).toEqual([
          {
            id: expect.any(String) as string,
            sentAtMs: scene.now(),
            roomId: near,
            text: "free pizza at the gate",
            from: null,
          },
        ]);
      }
      expect(await heard(scene, "Eve", since)).toEqual([]);
      expect(await scene.eventsOf("Ada", shoutChangedEvent, since)).toEqual([
        {
          roomId: home,
          isOn: true,
          maxLength: 140,
          radiusM: 1_000,
          cooldownMs: SHOUTS.cooldownMs,
          nextAtMs: scene.now() + SHOUTS.cooldownMs,
        },
      ]);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 012 case 2: a second shout within ten minutes is refused, in another room too, and allowed at ten minutes",
    async () => {
      const scene = await start({ ...SHOUTS, cooldownMs: 60_000 });
      const { home } = await threeRooms(scene);
      expect((await shout(scene, "Ada", home, "one")).ok).toBe(true);
      expect(await shout(scene, "Ada", home, "two")).toEqual({
        ok: false,
        code: "TOO_SOON",
      });
      expect((await shout(scene, "Ben", home, "from Ben")).ok).toBe(true);
      await scene.elapse(59_999);
      expect((await shout(scene, "Ada", home, "three")).ok).toBe(false);
      await scene.elapse(1);
      expect((await shout(scene, "Ada", home, "four")).ok).toBe(true);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 012 case 3: who joins a room it reached within three minutes is told it once, and later nobody is",
    async () => {
      const scene = await start();
      const { home } = await threeRooms(scene);
      const since = await scene.mark();
      await shout(scene, "Ada", home, "look up");
      await scene.arrive({ Gus: NEAR });
      await scene.advance(2 * scene.tickMs);
      const toGus = await heard(scene, "Gus", null);
      expect(toGus.map(({ text, from }) => ({ text, from }))).toEqual([
        { text: "look up", from: null },
      ]);
      expect(await heard(scene, "Cy", since)).toHaveLength(1);
      await scene.advance(SHOUTS.lifeMs);
      await scene.arrive({ Hal: NEAR });
      await scene.advance(2 * scene.tickMs);
      expect((await scene.report("Hal")).room).not.toBe(null);
      expect(await heard(scene, "Hal", null)).toEqual([]);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 012 case 4: a room is told no more than six from other rooms in a minute, and its own people's always",
    async () => {
      const scene = await start({ ...SHOUTS, roomLimit: 2 });
      const names = ["Ada", "Ben", "Cy"];
      const home = (await scene.roomAt(names, ORIGIN)).room?.id ?? "";
      const near = (await scene.roomAt(["Dee", "Eve"], NEAR)).room?.id ?? "";
      const since = await scene.mark();
      for (const name of names) {
        expect((await shout(scene, name, home, `from ${name}`)).ok).toBe(true);
      }
      expect((await shout(scene, "Eve", near, "from Eve")).ok).toBe(true);
      expect(
        (await heard(scene, "Dee", since)).map(({ text }) => text),
      ).toEqual(["from Ada", "from Ben", "from Eve"]);
      expect(await heard(scene, "Ada", since)).toHaveLength(4);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 012 case 5: a reader who silenced the sender hears none of their shouts, from another room either",
    async () => {
      const scene = await start();
      const roomId = (await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN)).room
        ?.id;
      await scene.client("Cy").request("member:silence", {
        roomId: roomId ?? "",
        memberKey: scene.keyOf("Ada"),
        isSilenced: true,
      });
      const since = await scene.mark();
      await shout(scene, "Ada", roomId ?? "", "hear me");
      expect(await heard(scene, "Ben", since)).toHaveLength(1);
      expect(await heard(scene, "Cy", since)).toEqual([]);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 012 case 6: a text it cannot take is refused and costs no wait",
    async () => {
      const scene = await start();
      const { home, near } = await threeRooms(scene);
      const since = await scene.mark();
      for (const [roomId, text, code] of [
        [near, "wrong room", "WRONG_ROOM"],
        [home, "   ", "EMPTY"],
        [home, "a".repeat(141), "TOO_LONG"],
        [home, "two\nlines", "UNSHOWN_CHARACTER"],
      ] as const) {
        expect(
          await scene.client("Ada").request("shout:send", { roomId, text }),
          code,
        ).toEqual({ ok: false, code });
      }
      expect(await heard(scene, "Ben", since)).toEqual([]);
      expect((await shout(scene, "Ada", home, "🎉".repeat(140))).ok).toBe(true);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 012 case 7: a server with shouts off says so, refuses one and pushes nothing",
    async () => {
      const scene = await start(null);
      const { home } = await threeRooms(scene);
      const state = await scene
        .client("Ada")
        .request("shout:state", { roomId: home });
      expect(state.ok && state.data.isOn).toBe(false);
      expect(await shout(scene, "Ada", home, "anyone")).toEqual({
        ok: false,
        code: "OFF",
      });
      expect(await heard(scene, "Ben", null)).toEqual([]);
      expect(await scene.eventsOf("Ben", shoutChangedEvent, null)).toEqual([]);
      expect(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
