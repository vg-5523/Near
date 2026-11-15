/**
 * Spec 007's cases, "Send limit", on the real server with scripted clients
 * and a clock the test drives, at the spec's starting values: `SEND_LIMIT` 10
 * and `SEND_WINDOW` 30 seconds. The wait the spec's cases give is its rule 3,
 * which is not built: a refusal is checked for its code only. One more test
 * runs the limit under settings it hands in.
 *
 * A case's second 0 is half a second past one of the scene's ticks, so every
 * whole second of the case falls between two ticks, where `elapse` may stop.
 */

import { afterEach, describe, expect, it } from "vitest";
import { positionAt } from "@proximity/shared";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import { SEND_LIMIT_FORGOT } from "../rooms/sendLimitStore.ts";
import {
  FAR_AWAY,
  ORIGIN,
  single,
  spot,
  startScene,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";

const CASE_MS = 30_000;

/** The scene's room settings must be the spec's for its cases to mean what they say. */
const SPEC_LIMIT = 10;
const SPEC_WINDOW_MS = 30_000;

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

/** A case's clock, in seconds from its second 0, which is half a second past the scene's next whole second. */
interface CaseClock {
  /** Moves the scene's time to `seconds` past second 0, running every timer that falls due and sending no report. */
  at(seconds: number): Promise<void>;
  /** The scene's time at second 0. */
  readonly zeroMs: number;
}

async function caseClock(scene: RoomScene): Promise<CaseClock> {
  await scene.elapse(500);
  const zeroMs = scene.now();
  return {
    zeroMs,
    async at(seconds) {
      const ms = zeroMs + Math.round(seconds * 1_000) - scene.now();
      if (ms < 0) {
        throw new Error(
          `The case's clock is already past second ${String(seconds)}.`,
        );
      }
      await scene.elapse(ms);
    },
  };
}

/** The text of `name`'s message number `n`, unlike any word the server logs. */
function line(name: string, n: number): string {
  return `${name} says line ${String(n)}`;
}

const DELIVERED = { ok: true, data: {} };
const TOO_FAST = { ok: false, code: "TOO_FAST" };

/** `name` sends one message a second from `from` for `count` seconds, each expected delivered; returns the texts. */
async function sendEverySecond(
  scene: RoomScene,
  clock: CaseClock,
  message: { readonly name: string; readonly roomId: string },
  from: number,
  count: number,
): Promise<string[]> {
  const texts: string[] = [];
  for (let i = 0; i < count; i += 1) {
    await clock.at(from + i);
    const text = line(message.name, from + i);
    texts.push(text);
    expect
      .soft(await scene.send(message.name, message.roomId, text), text)
      .toEqual(DELIVERED);
  }
  return texts;
}

/** The texts delivered to each of `names` since `since`, by name. */
async function textsSince(
  scene: RoomScene,
  names: readonly string[],
  since: Awaited<ReturnType<RoomScene["mark"]>>,
): Promise<Record<string, string[]>> {
  const found: Record<string, string[]> = {};
  for (const name of names) {
    found[name] = (await scene.messagesSince(name, since)).map((m) => m.text);
  }
  return found;
}

/**
 * `name` asks the room a poll, which goes through the polls feature's own
 * request and never through the message check; returns the reply.
 */
function askPoll(scene: RoomScene, name: string, roomId: string) {
  const question = `${name} asks pizza or tacos`;
  const answers = ["pizza slice", "taco plate"];
  scene.keepText(question);
  for (const answer of answers) {
    scene.keepText(answer);
  }
  return scene
    .client(name)
    .request("poll:create", { roomId, question, answers });
}

/** The counts of every line the server logged as forgetting users, in order. */
function forgetLines(
  scene: RoomScene,
): { forgotten: unknown; kept: unknown }[] {
  const found: { forgotten: unknown; kept: unknown }[] = [];
  for (const raw of scene.server.logLines) {
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "msg" in parsed &&
      parsed.msg === SEND_LIMIT_FORGOT
    ) {
      const fields = parsed as Record<string, unknown>;
      found.push({ forgotten: fields["forgotten"], kept: fields["kept"] });
    }
  }
  return found;
}

/** Every one of `names` received exactly `texts`. */
function everyone(names: readonly string[], texts: readonly string[]) {
  return Object.fromEntries(names.map((name) => [name, texts]));
}

const TWELVE = [
  "Ana",
  "Ben",
  "Cy",
  "Dee",
  "Eve",
  "Fay",
  "Gus",
  "Hal",
  "Ivy",
  "Jo",
  "Kit",
  "Lu",
];

/**
 * Case 1: Ana, in a room of `names`, has 10 delivered at seconds 0 to 9, and
 * her message at second 12 is refused as too fast, delivered to nobody.
 */
async function caseOne(scene: RoomScene, names: readonly string[]) {
  expect(scene.rooms.sendLimit).toBe(SPEC_LIMIT);
  expect(scene.rooms.sendWindowMs).toBe(SPEC_WINDOW_MS);
  const formed = await scene.roomAt(names, ORIGIN);
  const roomId = formed.room?.id ?? "";
  const since = await scene.mark();
  const clock = await caseClock(scene);
  const ana = { name: "Ana", roomId };
  const ten = await sendEverySecond(scene, clock, ana, 0, 10);

  await clock.at(12);
  const atTwelve = await scene.mark();
  expect
    .soft(await scene.send("Ana", roomId, line("Ana", 12)))
    .toEqual(TOO_FAST);
  expect
    .soft(await textsSince(scene, names, atTwelve))
    .toEqual(everyone(names, []));
  expect
    .soft(await textsSince(scene, names, since))
    .toEqual(everyone(names, ten));
  return { roomId, clock };
}

describe("spec 007: send limit", () => {
  it(
    "spec 007 case 1: ten in ten seconds, then one too fast",
    async () => {
      const scene = await start();
      await caseOne(scene, TWELVE);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 2: delivered again once the window has passed",
    async () => {
      const scene = await start();
      const { roomId, clock } = await caseOne(scene, TWELVE);
      await clock.at(31);
      const since = await scene.mark();
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 31)))
        .toEqual(DELIVERED);
      expect
        .soft(await textsSince(scene, TWELVE, since))
        .toEqual(everyone(TWELVE, [line("Ana", 31)]));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 3: a room of 2, where the other is not slowed",
    async () => {
      const scene = await start();
      const pair = ["Ana", "Ben"];
      const { roomId, clock } = await caseOne(scene, pair);
      // Too fast for a message is not too fast for a poll, nor for a vote on it.
      const poll = await askPoll(scene, "Ana", roomId);
      expect.soft(poll.ok).toBe(true);
      const pollId = poll.ok ? poll.data.pollId : "";
      expect
        .soft(
          await scene
            .client("Ben")
            .request("poll:vote", { roomId, pollId, answer: 0 }),
        )
        .toEqual(DELIVERED);
      await clock.at(13);
      const since = await scene.mark();
      expect
        .soft(await scene.send("Ben", roomId, line("Ben", 13)))
        .toEqual(DELIVERED);
      expect
        .soft(await textsSince(scene, pair, since))
        .toEqual(everyone(pair, [line("Ben", 13)]));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it("spec 007 case 4: a room of 200, every member sending in the same second", async () => {
    const scene = await start();
    const names = Array.from(
      { length: 200 },
      (_, i) => `U${String(i).padStart(3, "0")}`,
    );
    const formed = await scene.roomAt(names, ORIGIN);
    const roomId = formed.room?.id ?? "";
    expect(formed.room?.members).toHaveLength(200);
    const since = await scene.mark();
    await caseClock(scene);

    // One after another, each answer awaited, at one instant of the scene's
    // clock: the same second of the spec's case.
    const atMs = scene.now();
    for (const name of names) {
      expect
        .soft(await scene.send(name, roomId, line(name, 0)), name)
        .toEqual(DELIVERED);
    }
    expect(scene.now()).toBe(atMs);
    const sent = new Set(names.map((name) => line(name, 0)));
    for (const name of names) {
      const texts = (await scene.messagesSince(name, since)).map((m) => m.text);
      expect.soft(texts.length, name).toBe(200);
      expect.soft(new Set(texts), name).toEqual(sent);
    }
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  }, 120_000);

  it(
    "spec 007 case 5: the count carries on into another room",
    async () => {
      const scene = await start();
      const far = spot(5_000, 0);
      const other = await scene.roomAt(["Cy", "Dee"], far);
      const first = await scene.roomAt(["Ana", "Ben"], ORIGIN);
      const otherId = other.room?.id ?? "";
      const firstId = first.room?.id ?? "";
      expect(other.room?.beganAtMs ?? 0).toBeLessThan(
        first.room?.beganAtMs ?? 0,
      );
      // Ana walks to Cy and Dee's older room; the hold moves her into it a
      // hold and a tick after this report.
      await scene.move({ Ana: positionAt(far, 10, 270) });
      await scene.advance(scene.rooms.roomHoldMs - 10_000);
      const since = await scene.mark();
      const clock = await caseClock(scene);
      await sendEverySecond(
        scene,
        clock,
        { name: "Ana", roomId: firstId },
        0,
        10,
      );
      expect.soft(await scene.statesSince("Ana", since)).toEqual([]);

      await clock.at(15);
      const moved = single(await scene.statesSince("Ana", since), "state");
      expect.soft(moved.reason).toBe("entered");
      expect.soft(moved.room?.id).toBe(otherId);
      await clock.at(20);
      const atTwenty = await scene.mark();
      expect
        .soft(await scene.send("Ana", otherId, line("Ana", 20)))
        .toEqual(TOO_FAST);
      expect
        .soft(await textsSince(scene, ["Ana", "Cy", "Dee"], atTwenty))
        .toEqual(everyone(["Ana", "Cy", "Dee"], []));

      await clock.at(30);
      expect
        .soft(await scene.send("Ana", otherId, line("Ana", 30)))
        .toEqual(DELIVERED);
      expect
        .soft(await textsSince(scene, ["Cy", "Dee"], atTwenty))
        .toEqual(everyone(["Cy", "Dee"], [line("Ana", 30)]));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 6: no room, refused as no room every time",
    async () => {
      const scene = await start();
      await scene.arrive({ Cy: FAR_AWAY });
      await scene.tick();
      const clock = await caseClock(scene);
      for (let i = 0; i < 15; i += 1) {
        await clock.at(i / 3);
        expect
          .soft(await scene.send("Cy", "made-up", line("Cy", i)), String(i))
          .toEqual({ ok: false, code: "NO_ROOM" });
      }
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 7: a refused message counts toward nothing",
    async () => {
      const scene = await start();
      const pair = ["Ana", "Ben"];
      const formed = await scene.roomAt(pair, ORIGIN);
      const roomId = formed.room?.id ?? "";
      const since = await scene.mark();
      const clock = await caseClock(scene);
      const nine = await sendEverySecond(
        scene,
        clock,
        { name: "Ana", roomId },
        0,
        9,
      );
      for (let i = 0; i < 5; i += 1) {
        expect
          .soft(await scene.send("Ana", roomId, "a".repeat(501)), String(i))
          .toEqual({ ok: false, code: "TOO_LONG" });
      }
      // Opening and closing a poll is not a message, and counts toward nothing.
      const poll = await askPoll(scene, "Ana", roomId);
      expect.soft(poll.ok).toBe(true);
      const pollId = poll.ok ? poll.data.pollId : "";
      expect
        .soft(
          await scene.client("Ana").request("poll:close", { roomId, pollId }),
        )
        .toEqual(DELIVERED);
      await clock.at(9.5);
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 10)))
        .toEqual(DELIVERED);
      expect
        .soft(await textsSince(scene, pair, since))
        .toEqual(everyone(pair, [...nine, line("Ana", 10)]));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 8: two at the same instant, the first delivered",
    async () => {
      const scene = await start();
      const pair = ["Ana", "Ben"];
      const formed = await scene.roomAt(pair, ORIGIN);
      const roomId = formed.room?.id ?? "";
      const since = await scene.mark();
      const clock = await caseClock(scene);
      const nine = await sendEverySecond(
        scene,
        clock,
        { name: "Ana", roomId },
        0,
        9,
      );
      await clock.at(9);

      const [tenth, eleventh] = await Promise.all([
        scene.send("Ana", roomId, line("Ana", 10)),
        scene.send("Ana", roomId, line("Ana", 11)),
      ]);

      expect.soft(tenth).toEqual(DELIVERED);
      expect.soft(eleventh).toEqual(TOO_FAST);
      expect
        .soft(await textsSince(scene, pair, since))
        .toEqual(everyone(pair, [...nine, line("Ana", 10)]));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 9: pressing again does not make the wait grow",
    async () => {
      const scene = await start();
      const { roomId, clock } = await caseOne(scene, TWELVE);
      const since = await scene.mark();
      for (let i = 0; i < 20; i += 1) {
        await clock.at(12 + Math.floor(i / 2.5));
        expect
          .soft(
            await scene.send("Ana", roomId, line("Ana", 100 + i)),
            String(i),
          )
          .toEqual(TOO_FAST);
      }
      expect(scene.now() - clock.zeroMs).toBeLessThanOrEqual(20_000);
      expect
        .soft(await textsSince(scene, TWELVE, since))
        .toEqual(everyone(TWELVE, []));
      await clock.at(30);
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 30)))
        .toEqual(DELIVERED);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 10: another refusal comes before too fast",
    async () => {
      const scene = await start();
      const far = await scene.roomAt(["Eve", "Fay"], spot(300, 0));
      const otherId = far.room?.id ?? "";
      const pair = ["Ana", "Ben"];
      const { roomId } = await caseOne(scene, pair);
      expect(otherId).not.toBe(roomId);
      const since = await scene.mark();
      expect
        .soft(await scene.send("Ana", roomId, "a".repeat(501)))
        .toEqual({ ok: false, code: "TOO_LONG" });
      expect
        .soft(await scene.send("Ana", otherId, line("Ana", 12)))
        .toEqual({ ok: false, code: "WRONG_ROOM" });
      expect
        .soft(await scene.send("Ana", roomId, ""))
        .toEqual({ ok: false, code: "EMPTY" });
      expect
        .soft(await textsSince(scene, [...pair, "Eve", "Fay"], since))
        .toEqual(everyone([...pair, "Eve", "Fay"], []));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007 case 11: delivered at exactly the window after the first",
    async () => {
      const scene = await start();
      const pair = ["Ana", "Ben"];
      const { roomId, clock } = await caseOne(scene, pair);
      await clock.at(29.999);
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 29)))
        .toEqual(TOO_FAST);
      await clock.at(30);
      const since = await scene.mark();
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 30)))
        .toEqual(DELIVERED);
      expect
        .soft(await textsSince(scene, pair, since))
        .toEqual(everyone(pair, [line("Ana", 30)]));
      // The window now holds seconds 1 to 9 and 30: second 1 passes at 31.
      await clock.at(30.5);
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 31)))
        .toEqual(TOO_FAST);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007: the count is the person's across a reconnection and a replacing connection",
    async () => {
      const scene = await start();
      const { roomId, clock } = await caseOne(scene, ["Ana", "Ben"]);
      await clock.at(13);
      await scene.close("Ana");
      await scene.open("Ana");
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 13)))
        .toEqual(TOO_FAST);
      await clock.at(14);
      await scene.open("Ana");
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 14)))
        .toEqual(TOO_FAST);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007: a tick forgets a person who stopped sending, once their window has passed",
    async () => {
      const scene = await start();
      const pair = ["Ana", "Ben"];
      const formed = await scene.roomAt(pair, ORIGIN);
      const roomId = formed.room?.id ?? "";
      const clock = await caseClock(scene);
      // Second 0 is 1.5 s past a tick, so ticks fall at seconds 3.5, 8.5 and
      // so on. No message follows Ben's, so only a tick can forget anyone.
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 0)))
        .toEqual(DELIVERED);
      await clock.at(10);
      expect
        .soft(await scene.send("Ben", roomId, line("Ben", 10)))
        .toEqual(DELIVERED);
      await clock.at(33);
      expect.soft(forgetLines(scene)).toEqual([]);
      await clock.at(34);
      expect.soft(forgetLines(scene)).toEqual([{ forgotten: 1, kept: 1 }]);
      await clock.at(44);
      expect.soft(forgetLines(scene)).toEqual([
        { forgotten: 1, kept: 1 },
        { forgotten: 1, kept: 0 },
      ]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "spec 007: the limit and the window are the settings handed in",
    async () => {
      const scene = await start({
        rooms: { ...STARTING_ROOM_CONFIG, sendLimit: 3, sendWindowMs: 7_000 },
      });
      const pair = ["Ana", "Ben"];
      const formed = await scene.roomAt(pair, ORIGIN);
      const roomId = formed.room?.id ?? "";
      const since = await scene.mark();
      const clock = await caseClock(scene);
      const three = await sendEverySecond(
        scene,
        clock,
        { name: "Ana", roomId },
        0,
        3,
      );
      await clock.at(6.999);
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 6)))
        .toEqual(TOO_FAST);
      await clock.at(7);
      expect
        .soft(await scene.send("Ana", roomId, line("Ana", 7)))
        .toEqual(DELIVERED);
      expect
        .soft(await textsSince(scene, pair, since))
        .toEqual(everyone(pair, [...three, line("Ana", 7)]));
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
