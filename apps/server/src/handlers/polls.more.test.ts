/**
 * What spec 005 says must not happen, each as a test named `spec 005 must
 * not <n>`; the orders and races its rules leave to the build, named `spec
 * 005 race <letter>`; and the lead's defaults that a case does not already
 * hold, named `spec 005 default <letter>`. On the real server, in the scene.
 */

import { afterEach, describe, expect, it } from "vitest";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import {
  FAR_AWAY,
  ORIGIN,
  placesInRow,
  spot,
  startScene,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";
import {
  CASE_POLLS,
  closedFor,
  countsIn,
  lastPolls,
  openPoll,
  pollIdOf,
  pollsInTwoRooms,
  vote,
  votersIn,
  votersNamed,
} from "../testing/pollCases.ts";

const CASE_MS = 60_000;
const P2 = spot(300, 0);
const MINUTE = 60_000;

let scenes: RoomScene[] = [];

async function start(options: SceneOptions = {}): Promise<RoomScene> {
  const scene = await startScene({ config: { polls: CASE_POLLS }, ...options });
  scenes.push(scene);
  return scene;
}

afterEach(async () => {
  for (const scene of scenes) {
    await scene.stop();
  }
  scenes = [];
});

describe("spec 005: what must not happen", () => {
  it(
    "spec 005 must not 1: a member who left still has a vote counted, with their app closed until they time out (default b)",
    async () => {
      const shortActive = { ...STARTING_ROOM_CONFIG, activeWindowMs: 120_000 };
      const scene = await start({ rooms: shortActive });
      const roomId =
        (await scene.roomAt(["Ana", "Ben", "Cy"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Snack?", ["chips", "fruit"]),
      );
      await vote(scene, "Cy", roomId, pollId, 1);
      await scene.report("Cy");
      await scene.close("Cy");
      await scene.advance(MINUTE);
      await scene.elapse(CASE_POLLS.countDelayMs);
      // Closed but still a member: the vote still counts.
      expect
        .soft(countsIn(await lastPolls(scene, "Ana", null)))
        .toEqual(["Snack?: 0, 1"]);
      await scene.elapse(CASE_POLLS.countDelayMs);
      await scene.advance(shortActive.activeWindowMs);
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ana", null)))
        .toEqual(["Snack?: 0, 0"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 must not 2: one member's vote counts twice on one poll, the same answer again, from a new connection, or moved",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Bus or walk?", ["bus", "walk"]),
      );
      await vote(scene, "Ben", roomId, pollId, 0);
      await vote(scene, "Ben", roomId, pollId, 0);
      await scene.open("Ben");
      await vote(scene, "Ben", roomId, pollId, 0);
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ana", null)))
        .toEqual(["Bus or walk?: 1, 0"]);
      await vote(scene, "Ben", roomId, pollId, 1);
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ana", null)))
        .toEqual(["Bus or walk?: 0, 1"]);
      expect
        .soft(await vote(scene, "Ben", roomId, pollId, 2))
        .toEqual({ ok: false, code: "NO_SUCH_ANSWER" });
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 must not 3 and 4: a poll reaching a room it was never in, or open in two rooms at once",
    async () => {
      const scene = await start();
      const roomA = (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const roomB = (await scene.roomAt(["Cy", "Dee"], P2)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomA, "Here only?", ["yes", "no"]),
      );
      await vote(scene, "Ben", roomA, pollId, 0);
      await scene.elapse(CASE_POLLS.countDelayMs);
      const askedIn = (name: string, roomId: string) =>
        scene.client(name).request("poll:state", { roomId });
      expect
        .soft(await askedIn("Cy", roomA))
        .toEqual({ ok: false, code: "WRONG_ROOM" });
      expect
        .soft(await vote(scene, "Cy", roomB, pollId, 0))
        .toEqual({ ok: false, code: "CLOSED" });
      expect
        .soft(
          await scene
            .client("Cy")
            .request("poll:close", { roomId: roomB, pollId }),
        )
        .toEqual({ ok: false, code: "CLOSED" });
      const answered = await askedIn("Cy", roomB);
      expect.soft(answered.ok && answered.data.polls).toEqual([]);
      for (const name of ["Cy", "Dee"]) {
        const told = JSON.stringify(scene.client(name).transcript());
        expect.soft(told, name).not.toContain(pollId);
      }
      expect
        .soft(await pollsInTwoRooms(scene, ["Ana", "Ben", "Cy", "Dee"], null))
        .toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 must not 5: a phone being sent who voted for what; only counts and its own answer",
    async () => {
      const scene = await start();
      const everyone = ["Ana", "Ben", "Cy", "Dee"];
      const roomId = (await scene.roomAt(everyone, ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Music?", ["loud", "soft"]),
      );
      for (const [i, name] of everyone.entries()) {
        await vote(scene, name, roomId, pollId, i % 2);
      }
      await scene.elapse(CASE_POLLS.countDelayMs);
      await scene.client("Ana").request("poll:state", { roomId });
      await scene.client("Ana").request("poll:close", { roomId, pollId });
      expect.soft(await votersNamed(scene, everyone)).toEqual([]);
      expect.soft((await closedFor(scene, "Dee", null)).length).toBe(1);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("spec 005 must not 5, the scan itself: it finds a voter planted as a value or a key, and passes a creator", () => {
    const told = {
      roomId: "1-1",
      polls: [{ pollId: "1-2", creator: "m1", yourAnswer: 0 }],
    };
    expect(votersIn(told, "x")).toEqual([]);
    expect(votersIn({ ...told, voters: [{ memberKey: "m2" }] }, "x")).toEqual([
      "x.voters[0].memberKey names m2",
    ]);
    expect(votersIn({ ...told, votes: { m3: 1 } }, "x")).toEqual([
      "x.votes has the key m3",
    ]);
  });
});

describe("spec 005: orders and races", () => {
  it(
    "spec 005 race a: a vote written before the calculation that moves its voter, and handled after it, is refused and not counted",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben", "Cal"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Late?", ["yes", "no"]),
      );
      await scene.move({ Cal: FAR_AWAY });
      await scene.advance(scene.rooms.roomHoldMs);
      expect.soft((await scene.report("Cal")).room?.id).toBe(roomId);
      // Written now; the tick runs in this turn, before the server reads it.
      const written = vote(scene, "Cal", roomId, pollId, 0);
      await scene.advance(scene.tickMs);
      expect.soft(await written).toEqual({ ok: false, code: "WRONG_ROOM" });
      expect.soft((await scene.report("Cal")).room).toBe(null);
      await scene.elapse(CASE_POLLS.countDelayMs);
      expect
        .soft(countsIn(await lastPolls(scene, "Ben", null)))
        .toEqual(["Late?: 0, 0"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 race b: a vote written as the poll's time runs out, handled after it closed, is refused CLOSED and not in the final count",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Closing?", ["yes", "no"]),
      );
      await scene.advance(CASE_POLLS.pollLengthMs - scene.tickMs);
      const since = await scene.mark();
      const written = vote(scene, "Ben", roomId, pollId, 0);
      await scene.advance(scene.tickMs);
      expect.soft(await written).toEqual({ ok: false, code: "CLOSED" });
      const closed = await closedFor(scene, "Ben", since);
      expect
        .soft(closed.map((poll) => poll.answers.map((answer) => answer.count)))
        .toEqual([[0, 0]]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 race c: two members creating the last allowed poll at once: one opens it, the other is refused ROOM_FULL",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben", "Cy", "Dee"], ORIGIN)).room?.id ??
        "";
      await openPoll(scene, "Ana", roomId, "One?", ["sun", "rain"]);
      await openPoll(scene, "Ben", roomId, "Two?", ["sun", "rain"]);
      const replies = await Promise.all([
        openPoll(scene, "Cy", roomId, "Three?", ["sun", "rain"]),
        openPoll(scene, "Dee", roomId, "Three too?", ["sun", "rain"]),
      ]);
      expect
        .soft(replies.map((reply) => (reply.ok ? "ok" : reply.code)).sort())
        .toEqual(["ROOM_FULL", "ok"]);
      expect.soft((await lastPolls(scene, "Ana", null))?.polls.length).toBe(3);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 race d: a creator who leaves cannot close their poll and nobody else can; back in the room, they can (rule 9, default f)",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben", "Cy"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Back soon?", ["yes", "no"]),
      );
      const close = (name: string) =>
        scene.client(name).request("poll:close", { roomId, pollId });
      await scene.move({ Ana: FAR_AWAY });
      await scene.advance(MINUTE + scene.tickMs);
      expect
        .soft(await close("Ana"))
        .toEqual({ ok: false, code: "WRONG_ROOM" });
      expect.soft(await close("Ben")).toEqual({ ok: false, code: "NOT_YOURS" });
      await scene.move({ Ana: spot(20, 90) });
      await scene.tick();
      expect.soft((await scene.report("Ana")).room?.id).toBe(roomId);
      expect.soft(await close("Ana")).toEqual({ ok: true, data: {} });
      expect.soft((await closedFor(scene, "Cy", null)).length).toBe(1);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});

describe("spec 005: the lead's defaults", () => {
  it(
    "spec 005 default d: a member who arrives after a poll closed is told no poll and no final count",
    async () => {
      const scene = await start();
      const roomId =
        (await scene.roomAt(["Ana", "Ben"], ORIGIN)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "Ana", roomId, "Gone?", ["yes", "no"]),
      );
      await scene.client("Ana").request("poll:close", { roomId, pollId });
      await scene.arrive({ Cy: spot(20, 90) });
      await scene.tick();
      expect.soft(countsIn(await lastPolls(scene, "Cy", null))).toEqual([]);
      expect.soft(await closedFor(scene, "Cy", null)).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 default e: a merged room with 4 open polls stays full until fewer than 3 are open",
    async () => {
      const scene = await start();
      const a = ["A1", "A2", "A3"];
      const b = ["B1", "B2"];
      const roomA = (await scene.roomAt(a, ORIGIN)).room?.id ?? "";
      const roomB = (await scene.roomAt(b, P2)).room?.id ?? "";
      const ours: string[] = [];
      for (const name of a) {
        ours.push(
          pollIdOf(
            await openPoll(scene, name, roomA, `From ${name}?`, [
              "sun",
              "rain",
            ]),
          ),
        );
      }
      const theirs = pollIdOf(
        await openPoll(scene, "B1", roomB, "From B1?", ["sun", "rain"]),
      );
      await scene.move(placesInRow([...a, ...b], ORIGIN));
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
      expect.soft((await lastPolls(scene, "B2", null))?.polls.length).toBe(4);
      expect
        .soft(await openPoll(scene, "B2", roomA, "Fifth?", ["sun", "rain"]))
        .toEqual({ ok: false, code: "ROOM_FULL" });
      const close = (name: string, pollId: string) =>
        scene.client(name).request("poll:close", { roomId: roomA, pollId });
      expect.soft(await close("B1", theirs)).toEqual({ ok: true, data: {} });
      expect.soft((await lastPolls(scene, "B2", null))?.polls.length).toBe(3);
      expect
        .soft(await openPoll(scene, "B2", roomA, "Fourth?", ["sun", "rain"]))
        .toEqual({ ok: false, code: "ROOM_FULL" });
      expect
        .soft(await close("A1", ours[0] ?? ""))
        .toEqual({ ok: true, data: {} });
      expect
        .soft(
          (await openPoll(scene, "B2", roomA, "Third?", ["sun", "rain"])).ok,
        )
        .toBe(true);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 005 default h: a member who left before the merge is an ordinary leaver, and the room's poll carries on without their vote",
    async () => {
      const scene = await start();
      const a = ["A1", "A2", "A3"];
      const b = ["B1", "B2", "B3"];
      const roomA = (await scene.roomAt(a, ORIGIN)).room?.id ?? "";
      const roomB = (await scene.roomAt(b, P2)).room?.id ?? "";
      const pollId = pollIdOf(
        await openPoll(scene, "B1", roomB, "Stay?", ["yes", "no"]),
      );
      for (const name of b) {
        await vote(scene, name, roomB, pollId, 0);
      }
      await scene.move({ B3: FAR_AWAY });
      await scene.advance(MINUTE + scene.tickMs);
      expect.soft((await scene.report("B3")).room).toBe(null);
      const since = await scene.mark();
      await scene.move(placesInRow([...a, "B1", "B2"], ORIGIN));
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);
      for (const name of [...a, "B1", "B2"]) {
        const state = await lastPolls(scene, name, since);
        expect.soft(state?.roomId, name).toBe(roomA);
        expect.soft(countsIn(state), name).toEqual(["Stay?: 2, 0"]);
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
