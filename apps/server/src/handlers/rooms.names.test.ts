/**
 * Spec 004's cases, on the real server with scripted clients and a
 * clock the test drives: the server gives each member a nickname for their
 * room, never given twice in it, and a member may ask for another a few times.
 *
 * Cases with a number are the spec's own; cases with a letter are the server's
 * side of its rules that the spec has no case for.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  nicknameAnother,
  roomStateEvent,
  type RoomState,
} from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  single,
  spot,
  startScene,
  withoutReader,
  type RoomScene,
  type SceneOptions,
  renamesAfter,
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

/** The pair a source gives that draws 1 twice. */
const SECOND_PAIR = `${ADJECTIVES[1] ?? ""} ${ANIMALS[1] ?? ""}`;

/** The nicknames of a room state's members, in its order; empty for no room. */
function nicknamesOf(state: RoomState): string[] {
  return state.room?.members.map((member) => member.nickname) ?? [];
}

/** The room id of a room state, which must have a room. */
function idOfRoomIn(state: RoomState): string {
  const id = state.room?.id;
  if (id === undefined) {
    throw new Error("This room state has no room.");
  }
  return id;
}

/** Every nickname `name`'s open connection was pushed in a room state or delivered in a message, so far; replies are not read. */
async function nicknamesPushedOrDelivered(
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

describe("spec 004", () => {
  it("spec 004 case 1: a third member's nickname differs from the other two", async () => {
    const scene = await start();
    const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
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

  it("spec 004 case 2: with every draw the same pair, the second member gets it with 2 and the third with 3", async () => {
    const scene = await start({ random: createRepeatingRandom([0]) });
    const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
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

  it("spec 004 case 4: asking for another gives a nickname never given in that room, every connected member is told at once, each as themselves with the reach the last calculation gave them, and a report's reply then shows it", async () => {
    const scene = await start();
    const names = ["Ada", "Ben", "Cy"];
    // A chain 45 m apart spans two privacy squares, so it gives two different
    // numbers among three readers: Ada and Ben are told 100 m, Cy 150 m.
    const beforeRoom = await scene.mark();
    await scene.arrive({
      Ada: spot(0, 90),
      Ben: spot(45, 90),
      Cy: spot(90, 90),
    });
    await scene.tick();
    const formed = single(await scene.statesSince("Ada", beforeRoom), "state");
    const roomId = idOfRoomIn(formed);
    const givenHere = new Set(nicknamesOf(formed));
    const benKey = scene.keyOf("Ben");
    const othersOf = (name: string) => names.filter((other) => other !== name);
    const reachBefore = new Map(
      names.map((name) => [name, scene.expectedReachM(name, othersOf(name))]),
    );
    expect.soft([...reachBefore.values()]).toEqual([100, 100, 150]);
    // Cy moves to another square with no calculation after: a push read from
    // the newest reports would tell some member another number.
    await scene.move({ Cy: spot(300, 90) });
    expect
      .soft(
        names.some(
          (name) =>
            scene.expectedReachM(name, othersOf(name)) !==
            reachBefore.get(name),
        ),
      )
      .toBe(true);

    for (
      let asked = 1;
      asked <= scene.rooms.nicknameChangesPerRoom;
      asked += 1
    ) {
      const since = await scene.mark();
      expect
        .soft(await scene.askAnother("Ben", roomId))
        .toEqual({ ok: true, data: {} });
      // No time passes: the reply has come, and so has every member's state.
      await scene.settle();
      const ben = single(await scene.statesSince("Ben", since), "state");
      const another = scene.nicknameIn(ben, "Ben");
      expect.soft(givenHere.has(another)).toBe(false);
      givenHere.add(another);
      const room = {
        ...formed.room,
        members: formed.room?.members.map((member) =>
          member.memberKey === benKey
            ? { ...member, nickname: another }
            : member,
        ),
      };
      for (const name of names) {
        const pushed = single(await scene.statesSince(name, since), "state");
        expect.soft(pushed).toEqual({
          reason: "members",
          you: scene.keyOf(name),
          room,
          reachM: reachBefore.get(name),
          renames: renamesAfter(name === "Ben" ? asked : 0, scene.rooms),
          arrived: [],
          left: [],
          joined: [],
          mergedFrom: [],
          nearby: null,
          silenced: [],
        });
        // A report's reply, before any calculation, shows the room as the push told it.
        expect
          .soft(withoutReader(await scene.report(name)))
          .toEqual({ ...withoutReader(pushed), reason: "reply" });
      }
    }

    // The room state reaches the asker before the reply does.
    const transcript = scene.client("Ben").transcript();
    const lastState = transcript.findLastIndex(
      (entry) => entry.kind === "event" && entry.name === roomStateEvent.name,
    );
    const lastReply = transcript.findLastIndex(
      (entry) => entry.kind === "reply" && entry.name === nicknameAnother.name,
    );
    expect.soft(lastState).toBeGreaterThanOrEqual(0);
    expect.soft(lastState).toBeLessThan(lastReply);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it.each([
    [2, `${FIRST_PAIR} 2`],
    [3, SECOND_PAIR],
  ])(
    "spec 004 case g: with NICKNAME_TRIES at %i, the server draws that many pairs before it adds a number",
    async (tries, bens) => {
      // Ada draws pair 0 with her first try. Ben draws pair 0 with his first
      // and second tries, both given; with two tries that is all, and he is
      // given pair 0 with 2. With three, his third draw is pair 1, which is free.
      const scene = await start({
        rooms: { ...STARTING_ROOM_CONFIG, nicknameTries: tries },
        random: createRepeatingRandom([0, 0, 0, 0, 0, 0, 1, 1]),
      });
      const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      expect.soft(scene.nicknameIn(formed, "Ada")).toBe(FIRST_PAIR);
      expect.soft(scene.nicknameIn(formed, "Ben")).toBe(bens);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
  );

  it(
    "spec 004 case 5: a member who changes room has a new nickname there",
    async () => {
      const scene = await start();
      const first = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const second = await scene.roomAt(["Dee", "Eve"], spot(300, 0));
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
    "spec 004 case 7: a user with no room has no nickname in any state they are sent",
    async () => {
      const scene = await start();
      const formed = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      await scene.arrive({ Fay: FAR_AWAY });
      await scene.tick();
      expect.soft((await scene.report("Fay")).room).toBeNull();
      await leaveForAWhile(scene, "Cy");
      const left = (await scene.statesSince("Cy", null)).at(-1);
      expect.soft(left?.reason).toBe("left");
      expect.soft((await scene.report("Cy")).room).toBeNull();

      expect
        .soft(await scene.askAnother("Fay", idOfRoomIn(formed)))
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

  it("spec 004 case 8: two members whose requests would draw the same pair end with different nicknames", async () => {
    const scene = await start({ random: createRepeatingRandom([0]) });
    const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
    const roomId = idOfRoomIn(formed);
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
    "spec 004 case a: with NICKNAME_CHANGES_PER_ROOM at %i, the request after the last allowed is refused, returning gives no more, and another room starts the count again",
    async (allowed) => {
      const scene = await start({
        rooms: { ...STARTING_ROOM_CONFIG, nicknameChangesPerRoom: allowed },
      });
      const formed = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const other = await scene.roomAt(["Dee", "Eve"], spot(300, 0));
      const roomId = idOfRoomIn(formed);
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

      // Another member of the same room can still ask: the count is Cy's own.
      expect
        .soft(await scene.askAnother("Ada", roomId))
        .toEqual({ ok: true, data: {} });

      await leaveForAWhile(scene, "Cy");
      expect.soft((await scene.report("Cy")).room).toBeNull();
      await scene.move({ Cy: spot(20, 0) });
      await scene.tick();
      const returned = await scene.report("Cy");
      expect.soft(returned.room?.id).toBe(roomId);
      expect.soft(returned.renames).toEqual(renamesAfter(allowed, scene.rooms));
      expect
        .soft(await scene.askAnother("Cy", roomId))
        .toEqual({ ok: false, code: "NO_MORE" });

      await scene.move({ Cy: spot(320, 0) });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      expect.soft((await scene.report("Cy")).room?.id).toBe(idOfRoomIn(other));
      for (let asked = 1; asked <= allowed; asked += 1) {
        expect
          .soft(await scene.askAnother("Cy", idOfRoomIn(other)))
          .toEqual({ ok: true, data: {} });
      }
      expect
        .soft(await scene.askAnother("Cy", idOfRoomIn(other)))
        .toEqual({ ok: false, code: "NO_MORE" });
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("spec 004 case b: a request with another room's id is refused WRONG_ROOM, and from a user with no room NO_ROOM", async () => {
    const scene = await start();
    const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
    const other = await scene.roomAt(["Dee", "Eve"], spot(300, 0));
    await scene.arrive({ Fay: FAR_AWAY });
    await scene.tick();
    const since = await scene.mark();
    const refusals: [string, string, string][] = [
      ["Ada", idOfRoomIn(other), "WRONG_ROOM"],
      ["Ada", "made-up", "WRONG_ROOM"],
      ["Fay", idOfRoomIn(formed), "NO_ROOM"],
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

  it("spec 004 case c: one member's request leaves every other member's nickname as it was", async () => {
    const scene = await start();
    const names = ["Ada", "Ben", "Cy", "Dee"];
    const formed = await scene.roomAt(names, ORIGIN);
    const since = await scene.mark();
    await scene.askAnother("Ben", idOfRoomIn(formed));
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

  it("spec 004 case d: a change in one room sends nothing to any connection in another, and no state sent there holds the new nickname", async () => {
    const scene = await start();
    const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
    await scene.roomAt(["Dee", "Eve"], spot(300, 0));
    const since = await scene.mark();
    await scene.askAnother("Ada", idOfRoomIn(formed));
    const told = single(await scene.statesSince("Ben", since), "state");
    const another = scene.nicknameIn(told, "Ada");
    for (const name of ["Dee", "Eve"]) {
      expect.soft(await scene.statesSince(name, since)).toEqual([]);
      expect.soft(await scene.messagesSince(name, since)).toEqual([]);
      expect
        .soft(await nicknamesPushedOrDelivered(scene, name))
        .not.toContain(another);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it(
    "spec 004 case e: a member who leaves and returns has a new nickname, and the old one is given to nobody in that room afterwards",
    async () => {
      // Every pair drawn is the first, so a nickname given before would be given again if it could be.
      const scene = await start({ random: createRepeatingRandom([0]) });
      const formed = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const roomId = idOfRoomIn(formed);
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
        expect
          .soft(await scene.askAnother(name, roomId), name)
          .toEqual({ ok: true, data: {} });
      }
      const asked = await scene.report("Ada");
      expect.soft(nicknamesOf(asked)).not.toContain(old);
      expect.soft(new Set(nicknamesOf(asked)).size).toBe(4);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 004 case f: a member whose app is closed is named like any other when their room changes",
    async () => {
      const scene = await start();
      const open = ["Ada", "Ben"];
      const closed = ["Cy", "Dee", "Eve"];
      const formed = await scene.roomAt([...open, ...closed], ORIGIN);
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

describe("spec 004 through a merge", () => {
  const FIVE = ["Ada", "Ben", "Cy", "Dee", "Eve"];
  const THREE = ["Fay", "Gus", "Hal"];

  /** A room of 5 and a younger room of 3 that walks to it; returns both as formed and every state after the merge. */
  async function merge(scene: RoomScene) {
    const five = await scene.roomAt(FIVE, ORIGIN);
    const three = await scene.roomAt(THREE, spot(300, 0));
    const since = await scene.mark();
    await scene.move(placesInRow([...FIVE, ...THREE], ORIGIN));
    await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
    const after = single(await scene.statesSince("Fay", since), "state");
    return { five, three, after };
  }

  it(
    "spec 004 case h: with no clash, eight members keep eight names",
    async () => {
      const scene = await start();
      const { five, three, after } = await merge(scene);
      expect.soft(after.reason).toBe("merged");
      for (const name of FIVE) {
        expect
          .soft(scene.nicknameIn(after, name))
          .toBe(scene.nicknameIn(five, name));
      }
      for (const name of THREE) {
        expect
          .soft(scene.nicknameIn(after, name))
          .toBe(scene.nicknameIn(three, name));
      }
      expect.soft(new Set(nicknamesOf(after)).size).toBe(8);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 004 case i: a clash renames only the crosser, to a name never given in the room",
    async () => {
      // Every draw is the first pair, so both rooms hold the first pair, then 2, then 3.
      const scene = await start({ random: createRepeatingRandom([0]) });
      const { five, three, after } = await merge(scene);
      expect
        .soft(nicknamesOf(three))
        .toEqual([FIRST_PAIR, `${FIRST_PAIR} 2`, `${FIRST_PAIR} 3`]);
      for (const name of FIVE) {
        expect
          .soft(scene.nicknameIn(after, name))
          .toBe(scene.nicknameIn(five, name));
      }
      for (const name of THREE) {
        expect
          .soft(nicknamesOf(five))
          .not.toContain(scene.nicknameIn(after, name));
      }
      expect.soft(new Set(nicknamesOf(after)).size).toBe(8);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 004 case j: a crosser at their limit is still at it after the merge, and a forced new name spends nothing",
    async () => {
      const scene = await start({
        random: createRepeatingRandom([0]),
        rooms: { ...STARTING_ROOM_CONFIG, nicknameChangesPerRoom: 1 },
      });
      const five = await scene.roomAt(FIVE, ORIGIN);
      const three = await scene.roomAt(THREE, spot(300, 0));
      expect
        .soft(await scene.askAnother("Fay", idOfRoomIn(three)))
        .toEqual({ ok: true, data: {} });
      await scene.move(placesInRow([...FIVE, ...THREE], ORIGIN));
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      const roomId = idOfRoomIn(five);
      expect.soft((await scene.report("Fay")).room?.id).toBe(roomId);
      expect
        .soft(await scene.askAnother("Fay", roomId))
        .toEqual({ ok: false, code: "NO_MORE" });
      // Gus was renamed by the clash and has his one change still.
      expect
        .soft(await scene.askAnother("Gus", roomId))
        .toEqual({ ok: true, data: {} });
      expect
        .soft(await scene.askAnother("Gus", roomId))
        .toEqual({ ok: false, code: "NO_MORE" });
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
