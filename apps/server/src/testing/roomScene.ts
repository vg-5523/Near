/**
 * A scene for spec 002's cases: named users on the real test server, each with
 * a long distinctive user id, a nickname and a position, reporting as an open
 * app does, with time moved only by the test clock.
 *
 * Time starts one second after the server's start, and moves a whole number of
 * ticks at a time, so every report lands between two ticks and never on one.
 * While a user is open and has a position, `advance` reports again for them
 * every `REPORT_INTERVAL`, as their app would (rule 1).
 *
 * Every client a scene ever opened, and every position it ever reported, are
 * kept, so that `privacyProblems` can read everything the server sent for any
 * user id or coordinate (case 24).
 */

import { positionAt, type Position } from "@proximity/shared";
import {
  REPORT_INTERVAL_MS,
  messageDelivered,
  roomStateSchema,
  type EventPayload,
  type RoomState,
} from "@proximity/shared/protocol";
import { STARTING_ROOM_CONFIG, type RoomConfig } from "../config.ts";
import type { TestClient } from "./testClient.ts";
import {
  TEST_START_MS,
  startTestServer,
  type TestServer,
} from "./testServer.ts";

/** The tick the scene's server recalculates on. */
export const TICK_MS = STARTING_ROOM_CONFIG.recalcIntervalMs;

/** How far after a tick the scene's time sits, so that no report lands on one. */
export const OFF_TICK_MS = 1_000;

/** The middle of the scene's made-up world. */
export const ORIGIN: Position = { lat: 48.8566, lng: 2.3522 };

/** A delivered message, as a client received it. */
export type Delivered = EventPayload<"message:delivered">;

/**
 * A spot `distanceM` from `ORIGIN` at `bearingDeg`. Spots used as separate
 * places in one case are at least 300 m apart.
 */
export function spot(distanceM: number, bearingDeg: number): Position {
  return positionAt(ORIGIN, distanceM, bearingDeg);
}

/** The spot a hundred kilometres away, out of everyone's reach. */
export const FAR_AWAY = spot(100_000, 135);

interface Actor {
  readonly name: string;
  readonly userId: string;
  readonly nickname: string;
  client: TestClient | null;
  position: Position | null;
  lastReportMs: number | null;
}

/** Where each client's transcript stood, so a test reads only what arrived after. */
export type Mark = ReadonlyMap<TestClient, number>;

/** The user id a scene gives the user of this name: long and distinctive, so a leak is found by searching for it. */
export function userIdOf(name: string): string {
  return `usr_${name}_q7Zx9Lm2Pw4Rt6Vb8Nc3`;
}

/** The scene's users and their server. */
export class RoomScene {
  readonly server: TestServer;
  private readonly actors = new Map<string, Actor>();
  private readonly clients: TestClient[] = [];
  private readonly reported: Position[] = [];

  private constructor(server: TestServer) {
    this.server = server;
  }

  /** Starts a server for the scene, at `startMs`, and moves one second past its start. */
  static async start(
    options: { readonly startMs?: number; readonly rooms?: RoomConfig } = {},
  ): Promise<RoomScene> {
    const server = await startTestServer({
      startMs: options.startMs ?? TEST_START_MS,
      config: { rooms: options.rooms ?? STARTING_ROOM_CONFIG },
    });
    await server.clock.advance(OFF_TICK_MS);
    return new RoomScene(server);
  }

  /** The time now, by the scene's clock. */
  now(): number {
    return this.server.clock.now();
  }

  private actor(name: string): Actor {
    let actor = this.actors.get(name);
    if (actor === undefined) {
      actor = {
        name,
        userId: userIdOf(name),
        nickname: name,
        client: null,
        position: null,
        lastReportMs: null,
      };
      this.actors.set(name, actor);
    }
    return actor;
  }

  /** The user's open connection. */
  client(name: string): TestClient {
    const { client } = this.actor(name);
    if (client === null) {
      throw new Error(`${name} has no open connection.`);
    }
    return client;
  }

  /** Opens the user's app: a new connection as their user id, which replaces any older one. */
  async open(name: string): Promise<TestClient> {
    const actor = this.actor(name);
    const client = await this.server.connect(actor.userId);
    this.clients.push(client);
    actor.client = client;
    return client;
  }

  /** Opens each user's app and reports their position: `places` maps a name to where they are. */
  async arrive(places: Readonly<Record<string, Position>>): Promise<void> {
    for (const [name, position] of Object.entries(places)) {
      await this.open(name);
      await this.report(name, position);
    }
  }

  /** Reports the user's position (and keeps it as theirs), and returns the reply's room state. */
  async report(name: string, position?: Position): Promise<RoomState> {
    const actor = this.actor(name);
    const at = position ?? actor.position;
    if (at === null) {
      throw new Error(`${name} has no position to report.`);
    }
    actor.position = at;
    actor.lastReportMs = this.now();
    this.reported.push(at);
    const reply = await this.client(name).request("position:report", {
      position: at,
      nickname: actor.nickname,
    });
    if (!reply.ok) {
      throw new Error(`${name}'s report was refused with ${reply.code}.`);
    }
    return reply.data;
  }

  /** Moves each user and reports: `places` maps a name to where they now are. */
  async move(places: Readonly<Record<string, Position>>): Promise<void> {
    for (const [name, position] of Object.entries(places)) {
      await this.report(name, position);
    }
  }

  /** Closes the user's app: their connection closes and they report no more. */
  async close(name: string): Promise<void> {
    const actor = this.actor(name);
    await actor.client?.disconnect();
    actor.client = null;
  }

  /**
   * Moves time on by `ms`, a whole number of ticks, one tick at a time; after
   * each, every open user with a position whose last report is
   * `REPORT_INTERVAL` old reports again from where they are.
   */
  async advance(ms: number): Promise<void> {
    if (ms % TICK_MS !== 0) {
      throw new Error(`advance takes whole ticks of ${String(TICK_MS)} ms.`);
    }
    for (let done = 0; done < ms; done += TICK_MS) {
      await this.server.clock.advance(TICK_MS);
      for (const actor of this.actors.values()) {
        if (
          actor.client !== null &&
          actor.lastReportMs !== null &&
          this.now() - actor.lastReportMs >= REPORT_INTERVAL_MS
        ) {
          await this.report(actor.name);
        }
      }
    }
  }

  /** Moves time on by one tick. */
  tick(): Promise<void> {
    return this.advance(TICK_MS);
  }

  /** Where every client's transcript stands, once everything already sent has arrived. */
  async mark(): Promise<Mark> {
    await this.settle();
    return new Map(this.clients.map((c) => [c, c.transcript().length]));
  }

  private async eventsSince(
    name: string,
    event: string,
    since: Mark | null,
  ): Promise<unknown[]> {
    const client = this.client(name);
    await client.settled();
    const from = since?.get(client) ?? 0;
    return client
      .transcript()
      .slice(from)
      .filter((entry) => entry.kind === "event" && entry.name === event)
      .map((entry) => (entry.kind === "event" ? entry.payload : null));
  }

  /** The room states pushed to the user's open connection since `since`, or since it opened. */
  async statesSince(name: string, since: Mark | null): Promise<RoomState[]> {
    const raw = await this.eventsSince(name, "room:state", since);
    return raw.map((payload) => roomStateSchema.parse(payload));
  }

  /** The messages delivered to the user's open connection since `since`, or since it opened. */
  async messagesSince(name: string, since: Mark | null): Promise<Delivered[]> {
    const raw = await this.eventsSince(name, "message:delivered", since);
    return raw.map((payload) => messageDelivered.payload.parse(payload));
  }

  /** Waits until everything the server has sent to every open connection has arrived. */
  async settle(): Promise<void> {
    for (const actor of this.actors.values()) {
      await actor.client?.settled();
    }
  }

  /**
   * Everything any connection of this scene received, and every server log
   * line, searched for every user id and for either coordinate of every
   * position any user reported. Returns one line per find; none is the answer
   * case 24 wants.
   */
  async privacyProblems(): Promise<string[]> {
    await this.settle();
    const secrets = [
      ...[...this.actors.values()].map((actor) => actor.userId),
      ...this.reported.flatMap((p) => [String(p.lat), String(p.lng)]),
    ];
    const texts = [
      ...this.clients.map((c, i) => ({
        where: `client ${String(i)}`,
        text: JSON.stringify(c.transcript()),
      })),
      { where: "server log", text: this.server.logLines.join("\n") },
    ];
    return findSecrets(texts, secrets);
  }

  /** Closes the server and every connection. */
  stop(): Promise<void> {
    return this.server.close();
  }
}

/** The finds of any of `secrets` in any of `texts`, one line each. */
export function findSecrets(
  texts: readonly { readonly where: string; readonly text: string }[],
  secrets: readonly string[],
): string[] {
  const problems: string[] = [];
  for (const { where, text } of texts) {
    for (const secret of new Set(secrets)) {
      if (text.includes(secret)) {
        problems.push(`${where} holds ${secret}`);
      }
    }
  }
  return problems;
}

/** The nicknames of a room state's members, in its order; `null` for no room. */
export function nicknamesIn(state: RoomState): string[] | null {
  return state.room?.members.map((member) => member.nickname) ?? null;
}

/** The member key of the member with this nickname in a room state. */
export function keyIn(state: RoomState, nickname: string): string {
  const member = state.room?.members.find((m) => m.nickname === nickname);
  if (member === undefined) {
    throw new Error(`${nickname} is not in this room state.`);
  }
  return member.memberKey;
}

/** `count` positions 10 m apart in a row going east from `at`: one group under spec 001. */
export function row(at: Position, count: number): Position[] {
  return Array.from({ length: count }, (_, i) => positionAt(at, 10 * i, 90));
}

/** Gives each of `names` a place in a row at `at`, as `arrive` and `move` take them. */
export function placesInRow(
  names: readonly string[],
  at: Position,
): Record<string, Position> {
  const places = row(at, names.length);
  return Object.fromEntries(names.map((name, i) => [name, places[i] ?? at]));
}

/** The one item of `items`; throws, naming `what`, when there is not exactly one. */
export function single<T>(items: readonly T[], what: string): T {
  const [item] = items;
  if (items.length !== 1 || item === undefined) {
    throw new Error(
      `Expected exactly one ${what}, got ${String(items.length)}.`,
    );
  }
  return item;
}

/** The reply to a report from a user with no room. */
export const NO_ROOM_REPLY: RoomState = {
  reason: "reply",
  room: null,
  arrived: [],
  left: [],
  roomsEndedInto: 0,
};
