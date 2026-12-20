/**
 * The cases of the rooms offer, named `rooms offer case <n>`: what a feature
 * that follows rooms is told, in what order, what it may read and send, its
 * one-off timer, how it is wired, and that nothing it is told holds a user id
 * or a position.
 *
 * They run on the real server, in the scene of spec 002's cases, with a probe
 * feature (`testing/roomProbe.ts`) listed after the real ones. A probe that
 * marks where it sent something sends `connection:welcome` with a counter.
 */

import { afterEach, describe, expect, it } from "vitest";
import type { Position } from "@proximity/shared";
import {
  connectionWelcome,
  messageDelivered,
  messageSend,
  roomStateEvent,
  type EventPayload,
} from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG } from "../config.ts";
import type { Cancel } from "../clock.ts";
import type { FeatureFactory } from "../feature.ts";
import type { RoomsChange } from "../featureRooms.ts";
import { createLogger } from "../log.ts";
import { createServer } from "../server.ts";
import {
  FeatureWiringError,
  SCHEDULED_TASK_FAILED,
  WirePayloadError,
  guardedScheduler,
} from "../transport.ts";
import {
  ROOM_CHANGE_NOT_TOLD,
  ROOM_LISTENER_FAILED,
} from "../rooms/roomsOffer.ts";
import { createRoomProbe, markRoom, probeAsk } from "../testing/roomProbe.ts";
import {
  FAR_AWAY,
  ORIGIN,
  failureProblems,
  placesInRow,
  spot,
  startScene,
  type Mark,
  type RoomScene,
  type SceneOptions,
} from "../testing/roomScene.ts";
import { createTestClock } from "../testing/testClock.ts";
import { createWalkRandom } from "../testing/testRandom.ts";
import {
  TEST_ADDRESS_SALT,
  TEST_IDENTITY,
  TEST_START_MS,
  startTestServer,
} from "../testing/testServer.ts";

const CASE_MS = 30_000;
const P2 = spot(300, 0);
const P3 = spot(300, 120);
/** An active window short enough that a closed app times out within a case. */
const SHORT_ACTIVE = { ...STARTING_ROOM_CONFIG, activeWindowMs: 120_000 };
/** What case 4 is about: the delivery, the probe's mark and the reply. */
const DELIVERY_NAMES = [
  messageDelivered.name,
  connectionWelcome.name,
  messageSend.name,
];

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

/**
 * The events and replies of the wire names `only` that `name`'s open
 * connection received since `since`, as `<kind> <name>`, in order. A case
 * names what it is about, so another feature's events at the same moment do
 * not break it.
 */
async function receivedSince(
  scene: RoomScene,
  name: string,
  since: Mark,
  only: readonly string[],
): Promise<string[]> {
  await scene.settle();
  const client = scene.client(name);
  return client
    .transcript()
    .slice(since.get(client) ?? 0)
    .filter((entry) => only.includes(entry.name))
    .map((entry) => `${entry.kind} ${entry.name}`);
}

/**
 * What is wrong with the order `name` was told a calculation in since
 * `since`: one or more room states, then exactly one probe mark, and no room
 * state after it.
 */
async function markAfterStates(
  scene: RoomScene,
  name: string,
  since: Mark,
): Promise<string[]> {
  const events = await receivedSince(scene, name, since, [
    roomStateEvent.name,
    connectionWelcome.name,
  ]);
  const marks = events.filter((entry) => entry === "event connection:welcome");
  const lastState = events.lastIndexOf("event room:state");
  const mark = events.indexOf("event connection:welcome");
  if (marks.length !== 1 || lastState === -1 || lastState > mark) {
    return [`${name} was told ${events.join(", ")}`];
  }
  return [];
}

/** Every room a change names, left or entered. */
function roomsNamed(change: RoomsChange): Set<string> {
  return new Set(
    change.moves.flatMap((move) =>
      [move.from, move.to].filter((roomId) => roomId !== null),
    ),
  );
}

/** A probe that marks every room a change names, from inside its listener. */
function markingProbe(name = "probe") {
  const probe = createRoomProbe(name);
  probe.onChange = (change, rooms) => {
    for (const roomId of roomsNamed(change)) {
      markRoom(probe, rooms, roomId);
    }
  };
  return probe;
}

/** A change's moves as `<key> <from>><to>`, with room ids by counter alone. */
function movesOf(change: RoomsChange | undefined): string[] {
  const short = (roomId: string | null) =>
    roomId === null ? "-" : roomId.slice(roomId.indexOf("-") + 1);
  return (change?.moves ?? []).map(
    (move) => `${move.memberKey} ${short(move.from)}>${short(move.to)}`,
  );
}

/** The room id with this counter on a test server. */
function roomIdOf(counter: number): string {
  return `${String(TEST_START_MS)}-${String(counter)}`;
}

/** What is wrong with `told`: a user id, a coordinate, a fraction, or a key named like a position or a user id anywhere in it. */
function toldProblems(
  told: unknown,
  userIds: readonly string[],
  positions: readonly Position[],
): string[] {
  const text = JSON.stringify(told);
  const problems: string[] = [];
  const secrets = [
    ...userIds,
    ...positions.flatMap((p) => [
      String(p.lat),
      String(p.lng),
      p.lat.toFixed(4),
      p.lng.toFixed(4),
    ]),
  ];
  for (const secret of secrets) {
    if (text.includes(secret)) {
      problems.push(`told ${secret}`);
    }
  }
  for (const key of text.matchAll(/"([^"]+)":/gu)) {
    if (
      ["lat", "lng", "position", "userid"].includes(key[1]?.toLowerCase() ?? "")
    ) {
      problems.push(`told a key named ${key[1] ?? ""}`);
    }
  }
  for (const number of text.matchAll(/-?\d+\.\d+/gu)) {
    problems.push(`told the fraction ${number[0]}`);
  }
  return problems;
}

describe("the rooms offer", () => {
  it(
    "rooms offer case 1: two meet, a third arrives, one times out: each move told once, after every room state",
    async () => {
      const probe = markingProbe();
      const scene = await start({
        features: [probe.factory],
        rooms: SHORT_ACTIVE,
      });
      const problems: string[] = [];

      await scene.arrive(placesInRow(["Ada", "Ben"], ORIGIN));
      let since = await scene.mark();
      await scene.tick();
      const roomId = roomIdOf(1);
      for (const name of ["Ada", "Ben"]) {
        problems.push(...(await markAfterStates(scene, name, since)));
      }
      const room = probe.rooms().room(roomId);
      expect.soft(probe.changes()[0]?.atMs).toBe(room?.beganAtMs);
      expect.soft(probe.changes()[0]?.ended).toEqual([]);

      await scene.arrive({ Cy: spot(20, 90) });
      since = await scene.mark();
      await scene.tick();
      for (const name of ["Ada", "Ben", "Cy"]) {
        problems.push(...(await markAfterStates(scene, name, since)));
      }

      await scene.report("Ben");
      await scene.close("Ben");
      since = await scene.mark();
      await scene.advance(SHORT_ACTIVE.activeWindowMs + scene.tickMs);
      for (const name of ["Ada", "Cy"]) {
        problems.push(...(await markAfterStates(scene, name, since)));
      }

      expect
        .soft(probe.changes().map(movesOf))
        .toEqual([["m1 ->1", "m2 ->1"], ["m3 ->1"], ["m2 1>-"]]);
      expect.soft(problems).toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 2: a merge ends one of the two rooms into the other",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({ features: [probe.factory] });
      const first = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const second = await scene.roomAt(["Fay", "Gus", "Hal"], P2);
      const ids = [first.room?.id, second.room?.id];
      const before = probe.changes().length;
      await scene.move(
        placesInRow(["Ada", "Ben", "Cy", "Fay", "Gus", "Hal"], ORIGIN),
      );
      await scene.advance(scene.rooms.roomHoldMs + 2 * scene.tickMs);

      const after = probe.changes().slice(before);
      const ended = after.flatMap((change) => change.ended);
      expect.soft(ended).toHaveLength(1);
      const gone = ended[0]?.roomId;
      const kept = ids.find((roomId) => roomId !== gone);
      // Which room carries on is the step's rule; only that one ends into the other is asserted.
      expect.soft(ids).toContain(gone);
      expect.soft(ended[0]?.into[0]).toBe(kept);
      const moved = after
        .flatMap((change) => change.moves)
        .map((move) => `${move.from ?? "-"}>${move.to ?? "-"}`);
      expect
        .soft(moved)
        .toEqual([
          `${gone ?? ""}>${kept ?? ""}`,
          `${gone ?? ""}>${kept ?? ""}`,
          `${gone ?? ""}>${kept ?? ""}`,
        ]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 3a: a split in three ends the room into the three new rooms, in room-id order",
    async () => {
      const probe = createRoomProbe();
      const names = ["Ada", "Ben", "Cy", "Dee", "Eve", "Fay"];
      const scene = await start({
        features: [probe.factory],
        idsAgainstArrival: names,
      });
      await scene.roomAt(names, ORIGIN);
      await scene.move({
        ...placesInRow(["Ada", "Ben"], ORIGIN),
        ...placesInRow(["Cy", "Dee"], P2),
        ...placesInRow(["Eve", "Fay"], P3),
      });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      const last = probe.changes().at(-1);
      expect.soft(last?.ended).toEqual([
        {
          roomId: roomIdOf(1),
          into: [roomIdOf(2), roomIdOf(3), roomIdOf(4)],
        },
      ]);
      // The moves are in member-key order, though the user ids sort the other way.
      expect
        .soft(movesOf(last))
        .toEqual(["m1 1>4", "m2 1>4", "m3 1>3", "m4 1>3", "m5 1>2", "m6 1>2"]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 3b: a room left alone for good ends into no room, and a send to it reaches nobody",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({
        features: [probe.factory],
        rooms: SHORT_ACTIVE,
      });
      await scene.roomAt(["Ada", "Ben"], ORIGIN);
      await scene.report("Ada");
      await scene.report("Ben");
      await scene.close("Ada");
      await scene.close("Ben");
      await scene.advance(SHORT_ACTIVE.activeWindowMs + scene.tickMs);
      expect
        .soft(probe.changes().at(-1)?.ended)
        .toEqual([{ roomId: roomIdOf(1), into: [] }]);
      expect
        .soft(movesOf(probe.changes().at(-1)))
        .toEqual(["m1 1>-", "m2 1>-"]);

      await scene.open("Ada");
      const since = await scene.mark();
      probe
        .rooms()
        .sendToRoom(roomIdOf(1), connectionWelcome.name, probe.nextMark());
      expect
        .soft(
          await receivedSince(scene, "Ada", since, [connectionWelcome.name]),
        )
        .toEqual([]);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 3c: a wobble and a change of liveness alone tell nobody",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({ features: [probe.factory] });
      const formed = await scene.roomAt(["Ada", "Ben", "Cy"], ORIGIN);
      const roomId = formed.room?.id ?? "";
      const told = probe.told.length;

      // Ben walks out of everyone's reach (a lone user within REACH_LIMIT joins the nearest group), is held in the room while away, and comes back before his hold frees him.
      await scene.move({ Ben: FAR_AWAY });
      await scene.advance(scene.rooms.roomHoldMs - scene.tickMs);
      expect.soft((await scene.report("Ben")).room?.id).toBe(roomId);
      await scene.move({ Ben: spot(10, 90) });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      expect.soft(probe.told.length).toBe(told);

      // The same walk, kept up past the hold, moves him: so he was held, not left in place.
      await scene.move({ Ben: FAR_AWAY });
      await scene.advance(scene.rooms.roomHoldMs + scene.tickMs);
      expect
        .soft(probe.changes().slice(told).map(movesOf))
        .toEqual([["m2 1>-"]]);
      const moved = probe.told.length;

      // Cy closes his app: the others are told he is away, and no feature is.
      const since = await scene.mark();
      await scene.close("Cy");
      await scene.advance(scene.rooms.liveWindowMs + scene.tickMs);
      expect.soft(await scene.statesSince("Ada", since)).not.toEqual([]);
      expect.soft(probe.told.length).toBe(moved);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 4: a delivered message is told once, after the delivery and before the reply; a refused one is not",
    async () => {
      const probe = createRoomProbe();
      probe.onMessage = (notice, rooms) => {
        markRoom(probe, rooms, notice.roomId);
      };
      const scene = await start({ features: [probe.factory] });
      const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const roomId = formed.room?.id ?? "";
      const told = probe.told.length;

      const since = await scene.mark();
      const sentAtMs = scene.now();
      const reply = await scene.send("Ada", roomId, "quietly");
      expect.soft(reply.ok).toBe(true);
      expect
        .soft(await receivedSince(scene, "Ada", since, DELIVERY_NAMES))
        .toEqual([
          "event message:delivered",
          "event connection:welcome",
          "reply message:send",
        ]);
      expect
        .soft(await receivedSince(scene, "Ben", since, DELIVERY_NAMES))
        .toEqual(["event message:delivered", "event connection:welcome"]);
      const notices = probe.told.slice(told);
      expect.soft(notices).toEqual([
        {
          kind: "message",
          notice: {
            id: expect.any(String) as string,
            roomId,
            memberKey: scene.keyOf("Ada"),
            sentAtMs,
          },
        },
      ]);
      expect.soft(JSON.stringify(notices)).not.toContain("quietly");

      const refused = await scene.send("Ada", roomIdOf(99), "elsewhere");
      expect.soft(refused).toEqual({ ok: false, code: "WRONG_ROOM" });
      expect.soft(probe.told.slice(told)).toHaveLength(1);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 5: a listener that throws and one that returns a promise are logged, and the rest are still told",
    async () => {
      const thrower: FeatureFactory = ({ rooms }) => {
        rooms.listen("thrower", {
          roomsChanged() {
            throw new Error("thrower fails");
          },
          messageDelivered() {
            throw new Error("thrower fails");
          },
        });
        return { name: "thrower", requests: [] };
      };
      const awaiting: FeatureFactory = ({ rooms }) => {
        // Listeners built whole and passed later: the shape the linter's no-misused-promises does not see.
        const listeners = {
          roomsChanged: async (): Promise<void> => {
            await Promise.resolve();
            throw new Error("awaiting fails after its await");
          },
        };
        rooms.listen("awaiting", listeners);
        return { name: "awaiting", requests: [] };
      };
      const probe = createRoomProbe();
      const scene = await start({
        features: [thrower, awaiting, probe.factory],
      });
      const since = await scene.mark();
      const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      await scene.send("Ada", formed.room?.id ?? "", "still sent");
      await scene.settle();

      expect
        .soft(probe.told.map((each) => each.kind))
        .toEqual(["change", "message"]);
      expect.soft(formed.room?.members).toHaveLength(2);
      expect.soft(await scene.statesSince("Ben", since)).toHaveLength(1);
      const failures = scene.server.logLines
        .map((line) => JSON.parse(line) as Record<string, unknown>)
        .filter((line) => line.msg === ROOM_LISTENER_FAILED)
        .map((line) => `${String(line.feature)} ${String(line.listener)}`);
      expect
        .soft(failures)
        .toEqual([
          "thrower roomsChanged",
          "awaiting roomsChanged",
          "awaiting roomsChanged",
          "thrower messageDelivered",
        ]);
      // The scene's end of case fails on them, so a feature's own tests would.
      expect
        .soft(await scene.endOfCaseProblems())
        .toEqual(
          Array.from(
            { length: 4 },
            () => "the server logged room listener failed",
          ),
        );
    },
    CASE_MS,
  );

  it(
    "rooms offer case 6: a request written before a tick and handled after it reads the rooms and the feature as moved",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({ features: [probe.factory] });
      await scene.arrive(placesInRow(["Ada", "Ben"], ORIGIN));
      const asked = scene
        .client("Ada")
        .requestAs(probeAsk, { roomId: roomIdOf(1) });
      await scene.tick();
      expect.soft(await asked).toEqual({
        ok: true,
        data: { asker: "m1", members: ["m1", "m2"], changesTold: 1 },
      });
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 7: after a change of nickname the rooms show the new one",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({ features: [probe.factory] });
      const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const roomId = formed.room?.id ?? "";
      const old = scene.nicknameIn(formed, "Ada");
      const since = await scene.mark();
      expect.soft((await scene.askAnother("Ada", roomId)).ok).toBe(true);
      const pushed = (await scene.statesSince("Ada", since)).at(-1);
      const now = pushed === undefined ? old : scene.nicknameIn(pushed, "Ada");
      expect.soft(now).not.toBe(old);
      const shown = (room: { readonly room: typeof formed.room }) =>
        scene.nicknameIn(room, "Ada");
      expect.soft(shown({ room: probe.rooms().room(roomId) })).toBe(now);
      expect
        .soft(shown({ room: probe.rooms().roomOf(scene.keyOf("Ada")) }))
        .toBe(now);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 8: askerIn is null with no report, no room, another room and no such room, and the asker in their own",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({ features: [probe.factory] });
      const first = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const second = await scene.roomAt(["Cy", "Dee"], P2);
      await scene.arrive({ Eve: FAR_AWAY });
      await scene.tick();
      const rooms = probe.rooms();
      const firstId = first.room?.id ?? "";
      const id = (name: string) => scene.userIdOf(name);

      expect.soft(rooms.askerIn(id("Zed"), firstId)).toBeNull();
      expect.soft(rooms.askerIn(id("Eve"), firstId)).toBeNull();
      expect.soft(rooms.askerIn(id("Ada"), second.room?.id ?? "")).toBeNull();
      expect.soft(rooms.askerIn(id("Ada"), roomIdOf(99))).toBeNull();
      expect.soft(rooms.askerIn(id("Ada"), firstId)).toEqual({
        memberKey: scene.keyOf("Ada"),
        room: first.room,
      });
      expect.soft(rooms.memberKeyOf(id("Zed"))).toBeNull();
      expect.soft(rooms.memberKeyOf(id("Eve"))).toBe(scene.keyOf("Eve"));
      expect.soft(rooms.roomOf(scene.keyOf("Eve"))).toBeNull();
      expect.soft(rooms.roomOf("m99")).toBeNull();
      expect.soft(rooms.roomOf(scene.keyOf("Dee"))).toEqual(second.room);
      expect.soft(rooms.room(roomIdOf(99))).toBeNull();
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 9: sends reach the connected, and a bad payload throws before anyone is told",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({ features: [probe.factory] });
      const formed = await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const roomId = formed.room?.id ?? "";
      const rooms = probe.rooms();
      // The welcome's schema takes any number but NaN.
      const bad: EventPayload<"connection:welcome"> = {
        serverTimeMs: Number.NaN,
      };

      await scene.close("Ben");
      let since = await scene.mark();
      rooms.sendToRoom(roomId, connectionWelcome.name, probe.nextMark());
      rooms.sendToMember(scene.keyOf("Ben"), connectionWelcome.name, bad);
      rooms.sendToMember("m99", connectionWelcome.name, probe.nextMark());
      rooms.sendToMember(
        scene.keyOf("Ada"),
        connectionWelcome.name,
        probe.nextMark(),
      );
      expect
        .soft(await scene.eventsOf("Ada", connectionWelcome, since))
        .toEqual([{ serverTimeMs: 1 }, { serverTimeMs: 3 }]);

      await scene.open("Ben");
      since = await scene.mark();
      expect(() => {
        rooms.sendToRoom(roomId, connectionWelcome.name, bad);
      }).toThrow(WirePayloadError);
      for (const name of ["Ada", "Ben"]) {
        expect
          .soft(
            await receivedSince(scene, name, since, [connectionWelcome.name]),
          )
          .toEqual([]);
      }

      await scene.close("Ada");
      await scene.close("Ben");
      expect(() => {
        rooms.sendToRoom(roomId, connectionWelcome.name, bad);
      }).not.toThrow();
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );

  it(
    "rooms offer case 10: a one-off timer runs once at its time, at 0, not when cancelled and not after close",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({ features: [probe.factory] });
      await scene.roomAt(["Ada", "Ben"], ORIGIN);
      const scheduler = probe.scheduler();
      const ran: string[] = [];
      const note = (what: string) => () => {
        ran.push(`${what} at +${String(scene.now() % scene.tickMs)}`);
        return Promise.resolve();
      };

      scheduler.after(2_000, note("later"));
      scheduler.after(0, note("now"));
      const cancel: Cancel = scheduler.after(1_000, note("cancelled"));
      cancel();
      await scene.elapse(0);
      expect.soft(ran).toEqual(["now at +1000"]);
      await scene.elapse(1_999);
      expect.soft(ran).toEqual(["now at +1000"]);
      await scene.elapse(1);
      await scene.advance(scene.tickMs);
      expect.soft(ran).toEqual(["now at +1000", "later at +3000"]);
      await expect(scene.elapse(2_000)).rejects.toThrow(/on a tick/u);

      scheduler.after(1_000, note("after close"));
      await scene.stop();
      await scene.server.clock.advance(10_000);
      scheduler.after(0, note("set after close"));
      await scene.server.clock.advance(10_000);
      expect.soft(ran).toEqual(["now at +1000", "later at +3000"]);
      scenes = scenes.filter((each) => each !== scene);
    },
    CASE_MS,
  );

  it("rooms offer case 10a: the guarded scheduler drops a one-off's cancel once it has run or been cancelled", async () => {
    const clock = createTestClock(0);
    const logger = createLogger({
      clock,
      level: "error",
      sink: () => undefined,
    });
    const cancels = new Set<Cancel>();
    const scheduler = guardedScheduler(
      clock,
      cancels,
      () => false,
      () => logger,
    );
    let runs = 0;
    scheduler.after(10, () => {
      runs += 1;
      return Promise.resolve();
    });
    const cancel = scheduler.after(20, () => Promise.resolve());
    expect.soft(cancels.size).toBe(2);
    await clock.advance(10);
    expect.soft(runs).toBe(1);
    expect.soft(cancels.size).toBe(1);
    cancel();
    expect.soft(cancels.size).toBe(0);
    expect.soft(clock.waiting()).toBe(0);
  });

  it("rooms offer case 11: a feature that reads the rooms before they are offered, a second offer, and a late or repeated listen are refused", async () => {
    const clock = createTestClock(TEST_START_MS);
    const reader: FeatureFactory = (startOf) => {
      startOf.rooms.room(roomIdOf(1));
      return { name: "reader", requests: [] };
    };
    expect(() =>
      createServer({
        config: {
          port: 0,
          host: "127.0.0.1",
          slot: null,
          logLevel: "error",
          rooms: STARTING_ROOM_CONFIG,
        },
        clock,
        scheduler: clock,
        random: createWalkRandom(),
        logger: createLogger({ clock, level: "error", sink: () => undefined }),
        identity: TEST_IDENTITY,
        features: [reader],
        addressSalt: TEST_ADDRESS_SALT,
      }),
    ).toThrow(FeatureWiringError);

    const second: FeatureFactory = (startOf) => ({
      name: "second",
      requests: [],
      rooms: startOf.rooms,
    });
    await expect(startTestServer({ features: [second] })).rejects.toThrow(
      FeatureWiringError,
    );

    const twice: FeatureFactory = ({ rooms }) => {
      rooms.listen("twice", {});
      rooms.listen("twice", {});
      return { name: "twice", requests: [] };
    };
    await expect(startTestServer({ features: [twice] })).rejects.toThrow(
      FeatureWiringError,
    );

    const probe = createRoomProbe();
    const scene = await start({ features: [probe.factory] });
    await scene.roomAt(["Ada", "Ben"], ORIGIN);
    expect(() => {
      probe.rooms().listen("late", {});
    }).toThrow(FeatureWiringError);
    expect.soft(await scene.endOfCaseProblems()).toEqual([]);
  });

  it("rooms offer case 13: the end of a case fails on each failure message as the server logs it", () => {
    const lines: string[] = [];
    const logger = createLogger({
      clock: createTestClock(0),
      level: "error",
      sink: (line) => lines.push(line),
    });
    for (const message of [
      ROOM_LISTENER_FAILED,
      ROOM_CHANGE_NOT_TOLD,
      SCHEDULED_TASK_FAILED,
    ]) {
      logger.error(message, {});
    }
    logger.error("room state could not be sent", {});
    expect(failureProblems(lines)).toEqual([
      `the server logged ${ROOM_LISTENER_FAILED}`,
      `the server logged ${ROOM_CHANGE_NOT_TOLD}`,
      `the server logged ${SCHEDULED_TASK_FAILED}`,
    ]);
  });

  it(
    "rooms offer case 12: nothing a feature is told holds a user id or a coordinate",
    async () => {
      const probe = createRoomProbe();
      const scene = await start({
        features: [probe.factory],
        rooms: SHORT_ACTIVE,
      });
      const places = {
        ...placesInRow(["Ada", "Ben", "Cy"], ORIGIN),
        ...placesInRow(["Dee", "Eve"], P2),
      };
      await scene.arrive(places);
      await scene.tick();
      await scene.send("Ada", roomIdOf(1), "between us");
      await scene.move({ Cy: spot(10, 0) });
      await scene.report("Dee");
      await scene.report("Eve");
      await scene.close("Dee");
      await scene.close("Eve");
      await scene.advance(SHORT_ACTIVE.activeWindowMs + scene.tickMs);
      const kinds = new Set(
        probe
          .changes()
          .flatMap((change) => [
            ...change.moves.map(() => "move"),
            ...change.ended.map(() => "ended"),
          ]),
      );
      expect.soft([...kinds].sort()).toEqual(["ended", "move"]);

      const names = ["Ada", "Ben", "Cy", "Dee", "Eve"];
      const userIds = names.map((name) => scene.userIdOf(name));
      const positions = [...Object.values(places), spot(10, 0)];
      expect.soft(toldProblems(probe.told, userIds, positions)).toEqual([]);
      // The check finds a planted user id, coordinate, fraction and key.
      const planted = [
        ...probe.told,
        { userId: userIds[0], at: positions[0]?.lat },
      ];
      expect
        .soft(toldProblems(planted, userIds, positions).length)
        .toBeGreaterThanOrEqual(3);
      expect.soft(await scene.endOfCaseProblems()).toEqual([]);
    },
    CASE_MS,
  );
});
