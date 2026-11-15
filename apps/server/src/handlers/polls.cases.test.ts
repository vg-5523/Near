/**
 * Spec 005's cases (`docs/specs/005-room-polls.md`), named `spec 005 case
 * <n>`, on the real server with scripted clients and a clock the test drives.
 * Time is the test clock's alone: `elapse` for a count told within
 * `count_delay`, `advance` for minutes in which apps report.
 *
 * Cases 9 and 10a hold that an ended room's poll is carried nowhere. That it
 * is dropped, rather than left unreachable, no scene can see; the store's own
 * test holds it (`apps/server/src/polls/pollStore.test.ts`).
 */

import { afterEach, describe, expect, it } from "vitest";
import { evenSplitKeeper } from "@proximity/shared";
import { pollChangedEvent } from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  sceneUserIdOf,
  spot,
  startScene,
  type RoomScene,
} from "../testing/roomScene.ts";
import { TEST_START_MS } from "../testing/testServer.ts";
import {
  CASE_POLLS,
  closedFor,
  countsIn,
  lastPolls,
  openPoll,
  pollIdOf,
  pollsInTwoRooms,
  totalOf,
  vote,
} from "../testing/pollCases.ts";

const CASE_MS = 60_000;
const P2 = spot(300, 0);
const P3 = spot(300, 180);
const MINUTE = 60_000;

let scenes: RoomScene[] = [];

async function start(evenSplitSeed: number | null = null): Promise<RoomScene> {
  const scene = await startScene({
    config: { polls: CASE_POLLS },
    rooms: { ...STARTING_ROOM_CONFIG, evenSplitSeed },
  });
  scenes.push(scene);
  return scene;
}

/** The first seed under which the room `roomId` of `members`, parted in two, is kept by the half `half`. */
function seedKeeping(
  roomId: string,
  members: readonly string[],
  half: readonly string[],
): number {
  const ids = members.map((name) => sceneUserIdOf(name));
  const halfIds = half.map((name) => sceneUserIdOf(name));
  for (let seed = 0; seed < 1_000; seed += 1) {
    if (halfIds.includes(evenSplitKeeper(seed, roomId, ids) ?? "")) {
      return seed;
    }
  }
  throw new Error("No seed under 1,000 keeps the room with that half.");
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

/** `count` names made from `prefix`. */
function names(prefix: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => `${prefix}${String(i + 1)}`);
}

describe("spec 005: room polls", () => {
  it(
    "spec 005 case 1: Ana asks, Ben votes pizza, both are told pizza 1, tacos 0",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Pizza or tacos?", [
          "pizza",
          "tacos",
        ]),
      );
      expect.soft(await vote(scene, "Ben", roomId, pollId, 0)).toEqual({
        ok: true,
        data: {},
      });
      await scene.elapse(CASE_POLLS.countDelayMs);
      for (const name of ["Ana", "Ben"]) {
        expect
          .soft(countsIn(await lastPolls(scene, name, null)), name)
          .toEqual(["Pizza or tacos?: 1, 0"]);
      }
      expect
        .soft((await lastPolls(scene, "Ben", null))?.polls[0]?.yourAnswer)
        .toBe(0);
      expect
        .soft((await lastPolls(scene, "Ana", null))?.polls[0]?.yourAnswer)
        .toBe(null);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("spec 005 case 2: in a room of 180, 120 vote, and every member is told a total of 120, in one push", async () => {
    const scene = await start();
    const everyone = names("V", 180);
    const roomId = (await scene.roomAt(everyone, ORIGIN)).room?.id ?? "";
    const pollId = pollIdOf(
      await openPoll(scene, "V1", roomId, "Line worth it?", [
        "yes",
        "no",
        "maybe",
      ]),
    );
    const since = await scene.mark();
    const voters = everyone.slice(0, 120);
    const replies = await Promise.all(
      voters.map((name, i) => vote(scene, name, roomId, pollId, i % 3)),
    );
    expect.soft(replies.filter((reply) => !reply.ok)).toEqual([]);
    await scene.elapse(CASE_POLLS.countDelayMs);
    const wrong: string[] = [];
    const pushes = new Map<number, number>();
    for (const name of everyone) {
      const told = await scene.eventsOf(name, pollChangedEvent, since);
      const total = totalOf(told.at(-1) ?? null, pollId);
      if (total !== 120) {
        wrong.push(`${name} told ${String(total)}`);
      }
      pushes.set(told.length, (pushes.get(told.length) ?? 0) + 1);
    }
    expect.soft(wrong).toEqual([]);
    // A member who did not vote is told the 120 votes in one push; a voter also gets their own, at once.
    expect.soft(Object.fromEntries(pushes)).toEqual({ 1: 60, 2: 120 });
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  }, 180_000);

  it(
    "spec 005 case 3: Cal walks off into another room and the yes count drops within count_delay",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben", "Cal"], ORIGIN)).room?.id ?? "";
      const other = (await scene.roomAt(["Dee", "Eve"], P2)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Go now?", ["yes", "no"]),
      );
      await vote(scene, "Cal", roomId, pollId, 0);
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ben", null)))
        .toEqual(["Go now?: 1, 0"]);
      // Back to 1 s past a tick, so the tick that moves Cal is 4 s into the next advance of one tick and his leave is told 1.5 s after it ends.
      await scene.elapse(CASE_POLLS.countDelayMs);

      await scene.move({ Cal: spot(320, 0) });
      await scene.advance(scene.rooms.roomHoldMs);
      expect.soft((await scene.report("Cal")).room?.id).toBe(roomId);
      const since = await scene.mark();
      await scene.advance(scene.tickMs);
      expect.soft((await scene.report("Cal")).room?.id).toBe(other);
      // Left at that tick; not yet told, since the count waits up to count_delay.
      expect.soft(await lastPolls(scene, "Ben", since)).toBe(null);
      await scene.elapse(CASE_POLLS.countDelayMs);
      for (const name of ["Ana", "Ben"]) {
        expect
          .soft(countsIn(await lastPolls(scene, name, since)), name)
          .toEqual(["Go now?: 0, 0"]);
      }
      expect.soft(countsIn(await lastPolls(scene, "Cal", since))).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 4: Dee arrives at a poll open for 3 minutes, is told it, and her vote counts",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Coffee?", ["hot", "iced"]),
      );
      await scene.advance(3 * MINUTE);
      await scene.arrive({ Dee: spot(20, 90) });
      await scene.tick();
      expect
        .soft(countsIn(await lastPolls(scene, "Dee", null)))
        .toEqual(["Coffee?: 0, 0"]);
      expect
        .soft(await vote(scene, "Dee", roomId, pollId, 1))
        .toEqual({ ok: true, data: {} });
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ana", null)))
        .toEqual(["Coffee?: 0, 1"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 5: a room with 3 open polls refuses Eli a fourth, and the first frees a place in 2 minutes",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben", "Cy", "Eli"], ORIGIN)).room?.id ??
        "";
      await openPoll(scene, "Ana", roomId, "First?", ["sun", "rain"]);
      await scene.advance(3 * MINUTE);
      await openPoll(scene, "Ben", roomId, "Second?", ["sun", "rain"]);
      await openPoll(scene, "Cy", roomId, "Third?", ["sun", "rain"]);
      expect
        .soft(await openPoll(scene, "Eli", roomId, "Fourth?", ["sun", "rain"]))
        .toEqual({ ok: false, code: "ROOM_FULL" });
      const held = await lastPolls(scene, "Eli", null);
      // What the app counts "a place is free in" from: the earliest close, 2 minutes on.
      expect
        .soft(held?.polls.map((poll) => poll.closesAtMs - scene.now()))
        .toEqual([2 * MINUTE, 5 * MINUTE, 5 * MINUTE]);
      expect.soft(held?.limits.maxOpenPolls).toBe(3);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 6: rooms of 8 and 5 merge, all 13 in one room: both polls open there, the 4 votes kept, all 13 can vote on both",
    async () => {
      const scene = await start();
      const a = names("A", 8);
      const b = names("B", 5);
      const first = await scene.roomAt(a, ORIGIN);
      const second = await scene.roomAt(b, P2);
      expect
        .soft(first.room?.beganAtMs ?? 0)
        .toBeLessThan(second.room?.beganAtMs ?? 0);
      const roomA = first.room?.id ?? "";
      const roomB = second.room?.id ?? "";
      // The ended room's poll is the older, so joining the merged room's polls without sorting would list it last.
      const burger = pollIdOf(
        await openPoll(scene, "B1", roomB, "Best burger?", ["smash", "pub"]),
      );
      const movie = pollIdOf(
        await openPoll(scene, "A1", roomA, "Movie tonight?", ["sure", "nah"]),
      );
      // A poll id counts the polls opened in its own room only, not across the server.
      expect.soft([burger, movie]).toEqual([`${roomB}.1`, `${roomA}.1`]);
      for (const name of b.slice(0, 4)) {
        await vote(scene, name, roomB, burger, 0);
      }
      await scene.elapse(CASE_POLLS.countDelayMs);
      const since = await scene.mark();
      await scene.move(placesInRow([...a, ...b], ORIGIN));
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
      // The five crossed by a merge, keeping their conversation, and the poll came with them.
      for (const name of b) {
        const crossed = (await scene.statesSince(name, since)).at(-1);
        expect.soft(crossed?.reason, name).toBe("merged");
        expect.soft(crossed?.mergedFrom, name).toEqual([roomB]);
      }

      const everyone = [...a, ...b];
      for (const name of everyone) {
        const state = await lastPolls(scene, name, since);
        expect.soft(state?.roomId, name).toBe(roomA);
        expect
          .soft(countsIn(state), name)
          .toEqual(["Best burger?: 4, 0", "Movie tonight?: 0, 0"]);
      }
      expect.soft(await pollsInTwoRooms(scene, everyone, since)).toEqual([]);
      expect
        .soft(await scene.client("B1").request("poll:state", { roomId: roomB }))
        .toEqual({ ok: false, code: "WRONG_ROOM" });
      const refused: string[] = [];
      for (const name of everyone) {
        for (const pollId of [movie, burger]) {
          const reply = await vote(scene, name, roomA, pollId, 1);
          if (!reply.ok) {
            refused.push(`${name} ${reply.code}`);
          }
        }
      }
      expect.soft(refused).toEqual([]);
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "A1", null)))
        .toEqual(["Best burger?: 0, 13", "Movie tonight?: 0, 13"]);
      expect.soft(await closedFor(scene, "B1", null)).toEqual([]);
      // Both close on time in the merged room, each told once to all 13.
      const beforeClose = await scene.mark();
      await scene.advance(CASE_POLLS.pollLengthMs);
      const told: string[] = [];
      for (const name of everyone) {
        const closed = await closedFor(scene, name, beforeClose);
        told.push(`${name} ${closed.map((poll) => poll.question).join(", ")}`);
        expect
          .soft(countsIn(await lastPolls(scene, name, beforeClose)), name)
          .toEqual([]);
      }
      expect
        .soft(told)
        .toEqual(
          everyone.map((name) => `${name} Best burger?, Movie tonight?`),
        );
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 7: Fay, with no room, can neither create nor vote",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Tea?", ["yes", "no"]),
      );
      await scene.arrive({ Fay: FAR_AWAY });
      await scene.tick();
      expect.soft((await scene.report("Fay")).room).toBe(null);
      for (const room of [roomId, "nowhere"]) {
        expect
          .soft(await openPoll(scene, "Fay", room, "Mine?", ["yes", "no"]))
          .toEqual({ ok: false, code: "WRONG_ROOM" });
        expect
          .soft(await vote(scene, "Fay", room, pollId, 0))
          .toEqual({ ok: false, code: "WRONG_ROOM" });
        expect
          .soft(
            await scene.client("Fay").request("poll:state", { roomId: room }),
          )
          .toEqual({ ok: false, code: "WRONG_ROOM" });
      }
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ana", null)))
        .toEqual(["Tea?: 0, 0"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 8: Gus and Hal vote the same answer at the same moment, and the count rises by 2",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Gus", "Hal", "Ivy"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ivy", roomId, "Stay?", ["yes", "no"]),
      );
      const replies = await Promise.all([
        vote(scene, "Gus", roomId, pollId, 0),
        vote(scene, "Hal", roomId, pollId, 0),
      ]);
      expect.soft(replies.every((reply) => reply.ok)).toBe(true);
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ivy", null)))
        .toEqual(["Stay?: 2, 0"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 9: room B ends with 3 in room A and 2 in room C: its poll is carried into neither, and no final count is told",
    async () => {
      const scene = await start();
      const roomA = (await scene.roomAt(["A1", "A2"], P2)).room?.id ?? "";
      const roomC = (await scene.roomAt(["C1", "C2"], P3)).room?.id ?? "";
      const b = names("B", 5);
      const roomB = (await scene.roomAt(b, ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "B1", roomB, "Split up?", ["yes", "no"]),
      );
      await vote(scene, "B2", roomB, pollId, 0);
      await scene.elapse(CASE_POLLS.countDelayMs);
      const since = await scene.mark();
      await scene.move({
        ...placesInRow(["A1", "A2", "B1", "B2", "B3"], P2),
        ...placesInRow(["C1", "C2", "B4", "B5"], P3),
      });
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);

      const everyone = ["A1", "A2", "C1", "C2", ...b];
      for (const name of everyone) {
        const state = await lastPolls(scene, name, since);
        expect.soft(countsIn(state), name).toEqual([]);
        expect.soft(await closedFor(scene, name, since), name).toEqual([]);
      }
      for (const name of b.slice(0, 3)) {
        expect
          .soft((await lastPolls(scene, name, since))?.roomId, name)
          .toBe(roomA);
      }
      for (const name of b.slice(3)) {
        expect
          .soft((await lastPolls(scene, name, since))?.roomId, name)
          .toBe(roomC);
      }
      expect
        .soft(await vote(scene, "B2", roomA, pollId, 1))
        .toEqual({ ok: false, code: "CLOSED" });
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  for (const keepers of ["first", "second"] as const) {
    it(
      `spec 005 case 10: a room of 6 with a poll parts 3 and 3, and the poll stays with the ${keepers} half, which keeps the room, without the votes of those who left`,
      async () => {
        const six = names("S", 6);
        const halves = [six.slice(0, 3), six.slice(3)] as const;
        const [kept, gone] =
          keepers === "first" ? halves : [halves[1], halves[0]];
        const scene = await start(
          seedKeeping(`${String(TEST_START_MS)}-1`, six, kept),
        );
        const roomId = (await scene.roomAt(six, ORIGIN)).room?.id ?? "";
        const pollId = pollIdOf(
          await openPoll(scene, "S1", roomId, "Which way?", ["north", "south"]),
        );
        await vote(scene, "S1", roomId, pollId, 0);
        await vote(scene, "S4", roomId, pollId, 1);
        await scene.elapse(CASE_POLLS.countDelayMs);
        const since = await scene.mark();
        await scene.move({
          ...placesInRow(halves[0], ORIGIN),
          ...placesInRow(halves[1], P2),
        });
        await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
        await scene.elapse(CASE_POLLS.countDelayMs);
        const votedBy = keepers === "first" ? "north" : "south";
        for (const name of kept) {
          const state = await lastPolls(scene, name, since);
          expect.soft(state?.roomId, name).toBe(roomId);
          expect
            .soft(countsIn(state), name)
            .toEqual([
              votedBy === "north" ? "Which way?: 1, 0" : "Which way?: 0, 1",
            ]);
        }
        for (const name of gone) {
          const state = await lastPolls(scene, name, since);
          expect.soft(state?.roomId, name).not.toBe(roomId);
          expect.soft(state?.polls, name).toEqual([]);
        }
        for (const name of six) {
          expect.soft(await closedFor(scene, name, since), name).toEqual([]);
        }
        expect.soft(await pollsInTwoRooms(scene, six, since)).toEqual([]);
        expect.soft(await scene.endOfCaseProblems()).toEqual([]);
      },
      CASE_MS,
    );
  }

  it(
    "spec 005 case 10a: a room of 6 with a poll parts in three and ends: the poll is carried into no part, and no final count is told",
    async () => {
      const scene = await start();
      const six = names("S", 6);
      const roomId = (await scene.roomAt(six, ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "S1", roomId, "Which way?", ["north", "south"]),
      );
      await vote(scene, "S4", roomId, pollId, 1);
      await scene.elapse(CASE_POLLS.countDelayMs);
      const since = await scene.mark();
      await scene.move({
        ...placesInRow(six.slice(0, 2), ORIGIN),
        ...placesInRow(six.slice(2, 4), P2),
        ...placesInRow(six.slice(4), P3),
      });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      await scene.elapse(CASE_POLLS.countDelayMs);
      const rooms = new Set<string>();
      for (const name of six) {
        const state = await lastPolls(scene, name, since);
        // Each member is told the polls of their new room: none.
        expect.soft(state, name).not.toBeNull();
        expect.soft(state?.polls, name).toEqual([]);
        rooms.add(state?.roomId ?? "");
        expect.soft(await closedFor(scene, name, since), name).toEqual([]);
      }
      expect.soft(rooms.size).toBe(3);
      expect.soft(rooms.has(roomId)).toBe(false);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 11: all 10 voted, 3 walk off into a new room: the 7 are told a total of 7, the 3 no poll",
    async () => {
      const scene = await start();
      const ten = names("T", 10);
      const roomId = (await scene.roomAt(ten, ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "T1", roomId, "Dance?", ["yes", "no"]),
      );
      for (const [i, name] of ten.entries()) {
        await vote(scene, name, roomId, pollId, i % 2);
      }
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(totalOf(await lastPolls(scene, "T10", null), pollId))
        .toBe(10);
      const since = await scene.mark();
      const walkers = ten.slice(7);
      await scene.move(placesInRow(walkers, FAR_AWAY));
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      await scene.elapse(CASE_POLLS.countDelayMs);
      for (const name of ten.slice(0, 7)) {
        const state = await lastPolls(scene, name, since);
        expect.soft(state?.roomId, name).toBe(roomId);
        expect.soft(totalOf(state, pollId), name).toBe(7);
      }
      for (const name of walkers) {
        const state = await lastPolls(scene, name, since);
        expect.soft(state?.roomId, name).not.toBe(roomId);
        expect.soft(state?.polls, name).toEqual([]);
      }
      expect.soft(await pollsInTwoRooms(scene, ten, since)).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 12: Ana, with a poll that closes in 3 minutes, is refused another and can be told when it closes",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      await openPoll(scene, "Ana", roomId, "Lunch?", ["now", "later"]);
      await scene.advance(2 * MINUTE);
      expect
        .soft(await openPoll(scene, "Ana", roomId, "Dinner?", ["now", "later"]))
        .toEqual({ ok: false, code: "ALREADY_OPEN" });
      const held = await lastPolls(scene, "Ana", null);
      const own = held?.polls.filter(
        (poll) => poll.creator === scene.keyOf("Ana"),
      );
      expect
        .soft(own?.map((poll) => poll.closesAtMs - scene.now()))
        .toEqual([3 * MINUTE]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 13: a question of 121 characters is too long, the limit 120; Yes and yes are the same",
    async () => {
      const scene = await start();
      const roomId = (await scene.roomAt(["Ben", "Cy"], ORIGIN)).room?.id ?? "";
      expect
        .soft(
          await openPoll(scene, "Ben", roomId, "q".repeat(121), ["one", "two"]),
        )
        .toEqual({ ok: false, code: "QUESTION_TOO_LONG" });
      expect
        .soft((await lastPolls(scene, "Ben", null))?.limits.questionMax)
        .toBe(120);
      expect
        .soft(await openPoll(scene, "Ben", roomId, "Agree?", ["Yes", "yes"]))
        .toEqual({ ok: false, code: "ANSWERS_REPEATED" });
      expect
        .soft(await openPoll(scene, "Ben", roomId, "Agree?", ["Yes", " yes "]))
        .toEqual({ ok: false, code: "ANSWERS_REPEATED" });
      // 120 code points, each two UTF-16 units, is within the limit.
      expect
        .soft(
          (
            await openPoll(scene, "Ben", roomId, "\u{1F355}".repeat(120), [
              "one",
              "two",
            ])
          ).ok,
        )
        .toBe(true);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 14: Ana closes her poll at 4 and 2 at 2:03; all 9 are told the final count once, and a vote at 2:04 is refused",
    async () => {
      const scene = await start();
      const nine = ["Ana", ...names("N", 8)];
      const roomId = (await scene.roomAt(nine, ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Rain?", ["yes", "no"]),
      );
      for (const [i, name] of nine.slice(1, 7).entries()) {
        await vote(scene, name, roomId, pollId, i < 4 ? 0 : 1);
      }
      await scene.advance(3 * MINUTE);
      const since = await scene.mark();
      expect
        .soft(
          await scene.client("Ana").request("poll:close", { roomId, pollId }),
        )
        .toEqual({ ok: true, data: {} });
      for (const name of nine) {
        const closed = await closedFor(scene, name, since);
        expect
          .soft(
            closed.map((poll) => poll.answers.map((a) => a.count)),
            name,
          )
          .toEqual([[4, 2]]);
        expect
          .soft(countsIn(await lastPolls(scene, name, since)), name)
          .toEqual([]);
      }
      await scene.advance(MINUTE);
      expect
        .soft(await vote(scene, "N8", roomId, pollId, 0))
        .toEqual({ ok: false, code: "CLOSED" });
      expect
        .soft(
          await scene.client("Ana").request("poll:close", { roomId, pollId }),
        )
        .toEqual({ ok: false, code: "CLOSED" });
      await scene.advance(2 * MINUTE);
      // Closing cancelled its timer: nobody is told again when its time would have run out.
      expect.soft((await closedFor(scene, "Ana", since)).length).toBe(1);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 case 15: Ana creates at 2:00 and leaves at 2:01; the poll stays open, closes at 2:05, and those then in the room are told",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben", "Cy"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Picnic?", ["yes", "no"]),
      );
      await vote(scene, "Ben", roomId, pollId, 0);
      await vote(scene, "Ana", roomId, pollId, 1);
      await scene.move({ Ana: FAR_AWAY });
      await scene.advance(MINUTE + scene.tickMs);
      expect.soft((await scene.report("Ana")).room).toBe(null);
      const since = await scene.mark();
      await scene.advance(3 * MINUTE);
      expect
        .soft(countsIn(await lastPolls(scene, "Ben", since)))
        .toEqual(["Picnic?: 1, 0"]);
      expect.soft(await closedFor(scene, "Ben", since)).toEqual([]);
      await scene.advance(MINUTE - scene.tickMs);
      for (const name of ["Ben", "Cy"]) {
        const closed = await closedFor(scene, name, since);
        expect
          .soft(
            closed.map((poll) => [poll.pollId, poll.closedAtMs]),
            name,
          )
          .toEqual([[pollId, scene.now()]]);
        expect
          .soft(
            closed[0]?.answers.map((a) => a.count),
            name,
          )
          .toEqual([1, 0]);
      }
      expect.soft(await closedFor(scene, "Ana", since)).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
