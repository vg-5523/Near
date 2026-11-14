/**
 * The room names spec's cases, on the real server with scripted clients and a
 * clock the test drives: the server gives each member a nickname for their
 * room, never given twice in it, and a member may ask for another a few times.
 *
 * Cases with a number are the spec's own; cases with a letter are the server's
 * side of its rules that the spec has no case for.
 */

import { afterEach, describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import type { RoomState } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  single,
  spot,
  startScene,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";
import { createRepeatingRandom } from "../testing/testRandom.ts";
import { ADJECTIVES, ANIMALS } from "../rooms/nicknameWords.ts";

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

/** The first pair of the word lists, which a source that always draws 0 gives. */
const FIRST_PAIR = `${ADJECTIVES[0] ?? ""} ${ANIMALS[0] ?? ""}`;

/** `names` arrive in a row at `at` and get a room at the next tick; returns the room state the first was sent. */
async function roomAt(
  scene: RoomScene,
  names: readonly string[],
  at: Position,
): Promise<RoomState> {
  const since = await scene.mark();
  await scene.arrive(placesInRow(names, at));
  await scene.tick();
  return single(await scene.statesSince(names[0] ?? "", since), "room state");
}

/** The nicknames of a room state's members, in its order; empty for no room. */
function nicknamesOf(state: RoomState): string[] {
  return state.room?.members.map((member) => member.nickname) ?? [];
}

/** The room id of a room state, which must have a room. */
function roomIdOf(state: RoomState): string {
  const id = state.room?.id;
  if (id === undefined) {
    throw new Error("This room state has no room.");
  }
  return id;
}

/** Every nickname `name`'s open connection was sent, in room states and messages, so far. */
async function everyNicknameSent(
  scene: RoomScene,
  name: string,
): Promise<Set<string>> {
  const states = await scene.statesSince(name, null);
  const messages = await scene.messagesSince(name, null);
  return new Set([
    ...states.flatMap(nicknamesOf),
    ...messages.map((message) => message.nickname),
  ]);
}

/** `name` walks far away, out of reach of everyone, `FAR_AWAY` included, and after `ROOM_HOLD` leaves their room. */
async function leaveForAWhile(scene: RoomScene, name: string): Promise<void> {
  await scene.move({ [name]: spot(100_000, 315) });
  await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
}

describe("room names", () => {
  it("room names case 1: a third member's nickname differs from the other two", async () => {
    const scene = await start();
    const formed = await roomAt(scene, ["Ada", "Ben"], ORIGIN);
    const since = await scene.mark();
    await scene.arrive({ Cy: spot(20, 0) });
    await scene.tick();
    const cy = single(await scene.statesSince("Cy", since), "room state");

    const two = [
      scene.nicknameIn(formed, "Ada"),
      scene.nicknameIn(formed, "Ben"),
    ];
    expect.soft(two[0]).not.toBe(two[1]);
    expect.soft(scene.nicknameIn(cy, "Ada")).toBe(two[0]);
    expect.soft(scene.nicknameIn(cy, "Ben")).toBe(two[1]);
    expect.soft(two).not.toContain(scene.nicknameIn(cy, "Cy"));
    for (const nickname of nicknamesOf(cy)) {
      expect.soft(nickname).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/u);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("room names case 2: with every draw the same pair, the second member gets it with 2 and the third with 3", async () => {
    const scene = await start({ random: createRepeatingRandom([0]) });
    const formed = await roomAt(scene, ["Ada", "Ben"], ORIGIN);
    expect
      .soft(nicknamesOf(formed).sort())
      .toEqual([FIRST_PAIR, `${FIRST_PAIR} 2`]);
    const since = await scene.mark();
    await scene.arrive({ Cy: spot(20, 0) });
    await scene.tick();
    const cy = single(await scene.statesSince("Cy", since), "room state");
    expect.soft(scene.nicknameIn(cy, "Cy")).toBe(`${FIRST_PAIR} 3`);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("room names case 4: asking for another gives a nickname never given in that room, and every connected member is told at once, each as themselves", async () => {
    const scene = await start();
    const formed = await roomAt(scene, ["Ada", "Ben", "Cy"], ORIGIN);
    const roomId = roomIdOf(formed);
    const givenHere = new Set(nicknamesOf(formed));

    for (let asked = 1; asked <= 3; asked += 1) {
      const since = await scene.mark();
      expect
        .soft(await scene.askAnother("Ben", roomId))
        .toEqual({ ok: true, data: {} });
      // No time passes: the reply has come, and so has every member's state.
      await scene.settle();
      const told = new Map<string, RoomState>();
      for (const name of ["Ada", "Ben", "Cy"]) {
        const state = single(await scene.statesSince(name, since), "state");
        told.set(name, state);
        expect.soft(state).toEqual({
          reason: "members",
          you: scene.keyOf(name),
          room: { ...formed.room, members: state.room?.members },
          arrived: [],
          left: [],
          roomsEndedInto: 0,
        });
      }
      const ben = told.get("Ben");
      const another = ben === undefined ? "" : scene.nicknameIn(ben, "Ben");
      expect.soft(givenHere.has(another)).toBe(false);
      givenHere.add(another);
      for (const state of told.values()) {
        expect.soft(scene.nicknameIn(state, "Ben")).toBe(another);
      }
    }

    // The room state reaches the asker before the reply does.
    const transcript = scene.client("Ben").transcript();
    const lastState = transcript.findLastIndex(
      (entry) => entry.kind === "event" && entry.name === "room:state",
    );
    const lastReply = transcript.findLastIndex(
      (entry) => entry.kind === "reply" && entry.name === "nickname:another",
    );
    expect.soft(lastState).toBeGreaterThanOrEqual(0);
    expect.soft(lastState).toBeLessThan(lastReply);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it(
    "room names case 5: a member who changes room has a new nickname there",
    async () => {
      const scene = await start();
      const first = await roomAt(scene, ["Ada", "Ben", "Cy"], ORIGIN);
      const second = await roomAt(scene, ["Dee", "Eve"], spot(300, 0));
      const was = scene.nicknameIn(first, "Cy");
      const since = await scene.mark();

      await scene.move({ Cy: spot(320, 0) });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);

      const moved = single(await scene.statesSince("Cy", since), "state");
      expect.soft(moved.reason).toBe("entered");
      expect.soft(moved.room?.id).toBe(second.room?.id);
      const now = scene.nicknameIn(moved, "Cy");
      expect.soft(now).not.toBe(was);
      expect.soft(nicknamesOf(second)).not.toContain(now);
      expect
        .soft(scene.nicknameIn(moved, "Dee"))
        .toBe(scene.nicknameIn(second, "Dee"));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "room names case 7: a user with no room has no nickname in any state they are sent",
    async () => {
      const scene = await start();
      const formed = await roomAt(scene, ["Ada", "Ben", "Cy"], ORIGIN);
      await scene.arrive({ Fay: FAR_AWAY });
      await scene.tick();
      expect.soft((await scene.report("Fay")).room).toBeNull();
      await leaveForAWhile(scene, "Cy");
      const left = (await scene.statesSince("Cy", null)).at(-1);
      expect.soft(left?.reason).toBe("left");
      expect.soft((await scene.report("Cy")).room).toBeNull();

      expect
        .soft(await scene.askAnother("Fay", roomIdOf(formed)))
        .toEqual({ ok: false, code: "NO_ROOM" });
      await scene.settle();
      expect
        .soft(JSON.stringify(scene.client("Fay").transcript()))
        .not.toContain(`"nickname":`);
      expect.soft(await scene.statesSince("Fay", null)).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("room names case 8: two members whose requests would draw the same pair end with different nicknames", async () => {
    const scene = await start({ random: createRepeatingRandom([0]) });
    const formed = await roomAt(scene, ["Ada", "Ben"], ORIGIN);
    const roomId = roomIdOf(formed);
    const since = await scene.mark();

    const replies = await Promise.all([
      scene.askAnother("Ada", roomId),
      scene.askAnother("Ben", roomId),
    ]);
    expect.soft(replies).toEqual([
      { ok: true, data: {} },
      { ok: true, data: {} },
    ]);
    const last = (await scene.statesSince("Ada", since)).at(-1);
    const after = last === undefined ? [] : nicknamesOf(last);
    expect.soft(after).toHaveLength(2);
    expect.soft(new Set(after).size).toBe(2);
    expect
      .soft([...after].sort())
      .toEqual([`${FIRST_PAIR} 3`, `${FIRST_PAIR} 4`]);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it.each([3, 1])(
    "room names case a: with NICKNAME_CHANGES_PER_ROOM at %i, the request after the last allowed is refused, returning gives no more, and another room starts the count again",
    async (allowed) => {
      const scene = await start({
        rooms: { ...STARTING_ROOM_CONFIG, nicknameChangesPerRoom: allowed },
      });
      const formed = await roomAt(scene, ["Ada", "Ben", "Cy"], ORIGIN);
      const other = await roomAt(scene, ["Dee", "Eve"], spot(300, 0));
      const roomId = roomIdOf(formed);
      for (let asked = 1; asked <= allowed; asked += 1) {
        expect
          .soft(
            await scene.askAnother("Cy", roomId),
            `request ${String(asked)}`,
          )
          .toEqual({ ok: true, data: {} });
      }
      const before = await scene.mark();
      expect
        .soft(await scene.askAnother("Cy", roomId))
        .toEqual({ ok: false, code: "NO_MORE" });
      for (const name of ["Ada", "Ben", "Cy"]) {
        expect.soft(await scene.statesSince(name, before)).toEqual([]);
      }

      await leaveForAWhile(scene, "Cy");
      await scene.move({ Cy: spot(20, 0) });
      await scene.tick();
      expect.soft((await scene.report("Cy")).room?.id).toBe(roomId);
      expect
        .soft(await scene.askAnother("Cy", roomId))
        .toEqual({ ok: false, code: "NO_MORE" });

      await scene.move({ Cy: spot(320, 0) });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      expect.soft((await scene.report("Cy")).room?.id).toBe(roomIdOf(other));
      for (let asked = 1; asked <= allowed; asked += 1) {
        expect
          .soft(await scene.askAnother("Cy", roomIdOf(other)))
          .toEqual({ ok: true, data: {} });
      }
      expect
        .soft(await scene.askAnother("Cy", roomIdOf(other)))
        .toEqual({ ok: false, code: "NO_MORE" });
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("room names case b: a request with another room's id is refused WRONG_ROOM, and from a user with no room NO_ROOM", async () => {
    const scene = await start();
    const formed = await roomAt(scene, ["Ada", "Ben"], ORIGIN);
    const other = await roomAt(scene, ["Dee", "Eve"], spot(300, 0));
    await scene.arrive({ Fay: FAR_AWAY });
    await scene.tick();
    const since = await scene.mark();
    const refusals: [string, string, string][] = [
      ["Ada", roomIdOf(other), "WRONG_ROOM"],
      ["Ada", "made-up", "WRONG_ROOM"],
      ["Fay", roomIdOf(formed), "NO_ROOM"],
      ["Fay", "made-up", "NO_ROOM"],
    ];
    for (const [name, roomId, code] of refusals) {
      expect
        .soft(await scene.askAnother(name, roomId), `${name}, ${code}`)
        .toEqual({ ok: false, code });
    }
    for (const name of ["Ada", "Ben", "Dee", "Eve", "Fay"]) {
      expect.soft(await scene.statesSince(name, since)).toEqual([]);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("room names case c: one member's request leaves every other member's nickname as it was", async () => {
    const scene = await start();
    const names = ["Ada", "Ben", "Cy", "Dee"];
    const formed = await roomAt(scene, names, ORIGIN);
    const since = await scene.mark();
    await scene.askAnother("Ben", roomIdOf(formed));
    const told = single(await scene.statesSince("Ada", since), "state");
    for (const name of ["Ada", "Cy", "Dee"]) {
      expect
        .soft(scene.nicknameIn(told, name))
        .toBe(scene.nicknameIn(formed, name));
    }
    expect
      .soft(scene.nicknameIn(told, "Ben"))
      .not.toBe(scene.nicknameIn(formed, "Ben"));
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("room names case d: a change in one room sends nothing to any connection in another, and no state sent there holds the new nickname", async () => {
    const scene = await start();
    const formed = await roomAt(scene, ["Ada", "Ben"], ORIGIN);
    await roomAt(scene, ["Dee", "Eve"], spot(300, 0));
    const since = await scene.mark();
    await scene.askAnother("Ada", roomIdOf(formed));
    const told = single(await scene.statesSince("Ben", since), "state");
    const another = scene.nicknameIn(told, "Ada");
    for (const name of ["Dee", "Eve"]) {
      expect.soft(await scene.statesSince(name, since)).toEqual([]);
      expect.soft(await scene.messagesSince(name, since)).toEqual([]);
      expect.soft(await everyNicknameSent(scene, name)).not.toContain(another);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it(
    "room names case e: a member who leaves and returns has a new nickname, and the old one is given to nobody in that room afterwards",
    async () => {
      // Every pair drawn is the first, so a nickname given before would be given again if it could be.
      const scene = await start({ random: createRepeatingRandom([0]) });
      const formed = await roomAt(scene, ["Ada", "Ben", "Cy"], ORIGIN);
      const roomId = roomIdOf(formed);
      const old = scene.nicknameIn(formed, "Cy");

      await leaveForAWhile(scene, "Cy");
      expect.soft((await scene.report("Cy")).room).toBeNull();
      // Dee arrives while Cy is away.
      await scene.arrive({ Dee: spot(20, 0) });
      await scene.tick();
      await scene.move({ Cy: spot(20, 180) });
      await scene.tick();
      const back = await scene.report("Cy");
      expect.soft(back.room?.id).toBe(roomId);
      expect.soft(scene.nicknameIn(back, "Cy")).not.toBe(old);
      expect.soft(nicknamesOf(back)).not.toContain(old);
      for (const name of ["Ada", "Ben", "Cy", "Dee"]) {
        await scene.askAnother(name, roomId);
      }
      const asked = await scene.report("Ada");
      expect.soft(nicknamesOf(asked)).not.toContain(old);
      expect.soft(new Set(nicknamesOf(asked)).size).toBe(4);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "room names case f: a member whose app is closed is named like any other when their room changes",
    async () => {
      const scene = await start();
      const open = ["Ada", "Ben"];
      const closed = ["Cy", "Dee", "Eve"];
      const formed = await roomAt(scene, [...open, ...closed], ORIGIN);
      for (const name of closed) {
        await scene.close(name);
      }
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      await scene.move(placesInRow(open, spot(80, 0)));
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);

      await scene.open("Cy");
      const reply = await scene.report("Cy");
      expect.soft(reply.room?.id).not.toBe(formed.room?.id);
      expect.soft(scene.namesIn(reply)).toEqual(closed);
      const now = nicknamesOf(reply);
      expect.soft(new Set(now).size).toBe(3);
      for (const name of closed) {
        expect
          .soft(scene.nicknameIn(reply, name))
          .not.toBe(scene.nicknameIn(formed, name));
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
