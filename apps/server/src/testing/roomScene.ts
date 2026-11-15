/**
 * A scene for spec 002's cases and spec 004's cases: named users on the
 * real test server, each with a long distinctive user id and a position,
 * reporting as an open app does, with time moved only by the test clock.
 *
 * Time starts one second after the server's start, and moves a whole number of
 * the scene's ticks at a time, so every report lands between two ticks and
 * never on one. While a user is open and has a position, `advance` reports
 * again for them every `REPORT_INTERVAL`, as their app would (rule 1).
 *
 * Every client a scene ever opened, with the user it was opened for, every
 * position it reported and every text it sent are kept, so that
 * `endOfCaseProblems` can read everything the server sent and logged (case 24),
 * and every room state each user's connections received (case 26), and checks
 * every reach a room state carries (spec 003). The scene knows each user's
 * member key without asking the server: the nth user whose report is answered
 * first is `m<n>`. The server names users, so the scene finds a user in a room
 * state by that key, never by a nickname, and the privacy scan searches the log
 * for every nickname the scene's clients were sent.
 *
 * A feature that follows rooms is tested in a scene too: `features` and
 * `config` start the server with it, `eventsOf` reads its events, `elapse`
 * moves time to its timers without a tick, and `keepText` hands the scan a
 * text sent through its own request. The end of a case fails on any listener,
 * room change or scheduled task the server logged as failed.
 */

import { positionAt, roomReachM, type Position } from "@proximity/shared";
import {
  REPORT_INTERVAL_MS,
  messageDelivered,
  messageSend,
  positionReport,
  roomStateEvent,
  roomStateOf,
  roomStateSchema,
  type EventDefinition,
  type EventPayload,
  type EventPayloadOf,
  type RequestReply,
  type Room,
  type RoomMember,
  type RoomState,
} from "@proximity/shared/protocol";
import {
  STARTING_ROOM_CONFIG,
  type RoomConfig,
  type ServerConfig,
} from "../config.ts";
import type { FeatureFactory } from "../feature.ts";
import {
  ROOM_CHANGE_NOT_TOLD,
  ROOM_LISTENER_FAILED,
} from "../rooms/roomsOffer.ts";
import { SCHEDULED_TASK_FAILED } from "../transport.ts";
import type { Random } from "../random.ts";
import type { TestClient } from "./testClient.ts";
import {
  TEST_START_MS,
  startTestServer,
  type TestServer,
} from "./testServer.ts";

/** How far after a tick the scene's time sits, so that no report lands on one. */
export const OFF_TICK_MS = 1_000;

/** The middle of the scene's made-up world. */
export const ORIGIN: Position = { lat: 48.8566, lng: 2.3522 };

/** A delivered message, as a client received it. */
export type Delivered = EventPayload<"message:delivered">;

/** A spot `distanceM` from `ORIGIN` at `bearingDeg`. How far apart two spots are is each case's own. */
export function spot(distanceM: number, bearingDeg: number): Position {
  return positionAt(ORIGIN, distanceM, bearingDeg);
}

/** The spot a hundred kilometres away, out of everyone's reach. */
export const FAR_AWAY = spot(100_000, 135);

/** Where each client's transcript stood, so a test reads only what arrived after. */
export type Mark = ReadonlyMap<TestClient, number>;

/** What a scene is started with. */
export interface SceneOptions {
  readonly startMs?: number;
  /** The room settings, the specs' starting values when not given. */
  readonly rooms?: RoomConfig;
  /**
   * Names in the order they will arrive, whose user ids are made to sort the
   * other way, so that arrival order, member-key order and user-id order
   * differ.
   */
  readonly idsAgainstArrival?: readonly string[];
  /** The server's source of randomness, the test server's walk when not given. */
  readonly random?: Random;
  /**
   * Features to run after those on the handler index, which every test server
   * runs already: a feature that is not on the index, such as the probe. A
   * feature on the index passed here too is built twice and refused.
   */
  readonly features?: readonly FeatureFactory[];
  /** Settings besides the rooms', such as a feature's own. */
  readonly config?: Partial<Omit<ServerConfig, "rooms">>;
}

/** The scene's users and their server. */
export interface RoomScene {
  readonly server: TestServer;
  /** The tick the scene's server recalculates on, from its settings. */
  readonly tickMs: number;
  /** The scene's room settings. */
  readonly rooms: RoomConfig;
  /** The time now, by the scene's clock. */
  now(): number;
  /**
   * The reach the pure function gives `name` over `others`, from the positions
   * the scene last reported for each: what the server tells `name` once a
   * calculation has used those positions.
   */
  expectedReachM(name: string, others: readonly string[]): number | null;
  /** The user id this scene gives the user of this name: long and distinctive, so a leak is found by searching for it. */
  userIdOf(name: string): string;
  /** The member key the server gave the user of this name; throws before their first answered report. */
  keyOf(name: string): string;
  /** The member key of the user of this name, who must be a member of the state's room; throws when they are not. */
  keyIn(state: { readonly room: Room | null }, name: string): string;
  /** The nickname the user of this name has in the state's room; throws when they are not a member of it. */
  nicknameIn(state: { readonly room: Room | null }, name: string): string;
  /** The names of the state's room's members, in its order, found by member key; `null` for no room. */
  namesIn(state: { readonly room: Room | null }): string[] | null;
  /** The name of the user whose member key is `memberKey`, or `?<memberKey>` for a key the scene gave nobody. */
  nameOf(memberKey: string): string;
  /**
   * Notes that the server has forgotten the member key of the user of this
   * name, whose every room has ended and who has no report and no hold: their
   * next answered report gives them a new key. Their connections opened
   * before are checked against the old key, and those opened after against
   * the new one. Throws when they have no key.
   */
  forgetKey(name: string): void;
  /** The user's open connection. */
  client(name: string): TestClient;
  /** Opens the user's app: a new connection as their user id, which replaces any older one. */
  open(name: string): Promise<TestClient>;
  /**
   * Opens the user's app with a message written before it connected, as one
   * written while reconnecting: socket.io-client sends it as the connection
   * opens, before anything the app sends once told it is connected. Keeps the
   * text for the privacy scan, and resolves once connected, with the reply to
   * come.
   */
  openSending(
    name: string,
    roomId: string,
    text: string,
  ): Promise<{ readonly reply: Promise<RequestReply<"message:send">> }>;
  /** Opens each user's app and reports their position, in the order given. */
  arrive(places: Readonly<Record<string, Position>>): Promise<void>;
  /** Reports the user's position (and keeps it as theirs), and returns the reply's room state. */
  report(name: string, position?: Position): Promise<RoomState>;
  /** Moves each user and reports: `places` maps a name to where they now are. */
  move(places: Readonly<Record<string, Position>>): Promise<void>;
  /** Asks for another nickname for the user, in the room `roomId`. */
  askAnother(
    name: string,
    roomId: string,
  ): Promise<RequestReply<"nickname:another">>;
  /** Sends a message from the user, keeping its text for the privacy scan. */
  send(
    name: string,
    roomId: string,
    text: string,
  ): Promise<RequestReply<"message:send">>;
  /** Closes the user's app: their connection closes and they report no more. */
  close(name: string): Promise<void>;
  /** Moves time on by `ms`, a whole number of ticks, one tick at a time, reporting for open users as their apps would. */
  advance(ms: number): Promise<void>;
  /** Moves time on by one tick. */
  tick(): Promise<void>;
  /** `names` arrive in a row at `at` and get a room at the next tick; returns the room state the first of them was pushed. */
  roomAt(names: readonly string[], at: Position): Promise<RoomState>;
  /** Where every client's transcript stands, once everything already sent has arrived. */
  mark(): Promise<Mark>;
  /** The room states pushed to the user's open connection since `since`, or since it opened. */
  statesSince(name: string, since: Mark | null): Promise<RoomState[]>;
  /** The messages delivered to the user's open connection since `since`, or since it opened. */
  messagesSince(name: string, since: Mark | null): Promise<Delivered[]>;
  /**
   * The payloads of one declared event the user's open connection received
   * since `since`, or since it opened, each parsed by the event's schema. It
   * takes the definition, not a name, so a misspelt event cannot match nothing.
   */
  eventsOf<E extends EventDefinition>(
    name: string,
    event: E,
    since: Mark | null,
  ): Promise<EventPayloadOf<E>[]>;
  /**
   * Moves time on by `ms`, 0 included, running every timer that falls due and
   * sending no report. Throws when the scene would then sit on a tick, where a
   * later report would land on one.
   */
  elapse(ms: number): Promise<void>;
  /** Hands the privacy scan a text sent through a feature's own request, which the scene did not send. */
  keepText(text: string): void;
  /** Waits until everything the server has sent to every open connection has arrived. */
  settle(): Promise<void>;
  /**
   * What cases 24 and 26 find wrong in everything this scene received and its
   * server logged; none is the answer it wants. Every case ends with it.
   */
  endOfCaseProblems(): Promise<string[]>;
  /** Closes the server and every connection. */
  stop(): Promise<void>;
}

interface Actor {
  readonly name: string;
  readonly userId: string;
  client: TestClient | null;
  position: Position | null;
  lastReportMs: number | null;
  /** The member key the server gave this user, known from the order of first answered reports; `null` before their first. */
  memberKey: string | null;
  /** The keys the server gave this user and has forgotten, oldest first. */
  readonly forgottenKeys: string[];
}

/** The name a connection of `who` is checked under: their name, with which of their keys it holds once one was forgotten. */
function readerLabel(who: Actor): string {
  const forgotten = who.forgottenKeys.length;
  return forgotten === 0
    ? who.name
    : `${who.name} (key ${String(forgotten + 1)})`;
}

/** The key each label of `who` is checked against. */
function keysOfLabels(who: Actor): [string, string][] {
  const labelled: [string, string][] = who.forgottenKeys.map((key, index) => [
    index === 0 ? who.name : `${who.name} (key ${String(index + 1)})`,
    key,
  ]);
  if (who.memberKey !== null) {
    labelled.push([readerLabel(who), who.memberKey]);
  }
  return labelled;
}

/** Moves `who`'s key to their forgotten keys; throws when they have none. */
function forgetKeyOf(who: Actor): void {
  if (who.memberKey === null) {
    throw new Error(`${who.name} has no member key to forget.`);
  }
  who.forgottenKeys.push(who.memberKey);
  who.memberKey = null;
}

/** The user id of `name`, with `prefix` placed to set how it sorts. */
function makeUserId(name: string, prefix: string): string {
  return `usr_${prefix}${name}_q7Zx9Lm2Pw4Rt6Vb8Nc3`;
}

/**
 * The user id a scene gives the user of this name, given the scene's
 * `idsAgainstArrival`: known before the scene starts, so a case can work out
 * what depends on it, such as the seed under which one half keeps a room.
 */
export function sceneUserIdOf(
  name: string,
  idsAgainstArrival: readonly string[] = [],
): string {
  return makeUserId(name, prefixesAgainst(idsAgainstArrival).get(name) ?? "");
}

/** A user of a scene, not yet connected. */
function newActor(name: string, idPrefix: string): Actor {
  return {
    name,
    userId: makeUserId(name, idPrefix),
    client: null,
    position: null,
    lastReportMs: null,
    memberKey: null,
    forgottenKeys: [],
  };
}

/** The prefix that makes the ids of `names`, in arrival order, sort the other way. */
function prefixesAgainst(names: readonly string[]): Map<string, string> {
  return new Map(
    names.map((name, i) => [name, String.fromCharCode("z".charCodeAt(0) - i)]),
  );
}

/** The payloads of the events of this name that `open` received since `since`, or since it opened, once all sent has arrived. */
async function eventsSince(
  open: TestClient,
  event: string,
  since: Mark | null,
): Promise<unknown[]> {
  await open.settled();
  const from = since?.get(open) ?? 0;
  return open
    .transcript()
    .slice(from)
    .filter((entry) => entry.kind === "event" && entry.name === event)
    .map((entry) => (entry.kind === "event" ? entry.payload : null));
}

/** The reach `roomReachM` gives `name` over `others`, from each one's last reported position. */
function reachOver(
  actorOf: (name: string) => Actor,
  rooms: RoomConfig,
  name: string,
  others: readonly string[],
): number | null {
  const positionOf = (who: string): Position => {
    const at = actorOf(who).position;
    if (at === null) {
      throw new Error(`${who} has no position.`);
    }
    return at;
  };
  return roomReachM(positionOf(name), others.map(positionOf), rooms);
}

/** The scene's ways to find a user by the member key the server gave them, over its users. */
function memberLookups(
  actors: ReadonlyMap<string, Actor>,
  actor: (name: string) => Actor,
): Pick<RoomScene, "keyOf" | "keyIn" | "nicknameIn" | "namesIn" | "nameOf"> {
  function keyOf(name: string): string {
    const key = actor(name).memberKey;
    if (key === null) {
      throw new Error(
        `${name} has had no report answered, so has no member key.`,
      );
    }
    return key;
  }

  function memberIn(
    state: { readonly room: Room | null },
    name: string,
  ): RoomMember {
    const key = keyOf(name);
    const member = state.room?.members.find((m) => m.memberKey === key);
    if (member === undefined) {
      throw new Error(`${name} (${key}) is not in this room state.`);
    }
    return member;
  }

  function nameOf(memberKey: string): string {
    for (const each of actors.values()) {
      if (each.memberKey === memberKey) {
        return each.name;
      }
    }
    return `?${memberKey}`;
  }

  return {
    keyOf,
    keyIn: (state, name) => memberIn(state, name).memberKey,
    nicknameIn: (state, name) => memberIn(state, name).nickname,
    namesIn: (state) =>
      state.room?.members.map((member) => nameOf(member.memberKey)) ?? null,
    nameOf,
  };
}

/** Starts a scene's server with its settings, refusing a tick every report would land on, and moves one second past its start. */
async function startSceneServer(options: SceneOptions) {
  const rooms = options.rooms ?? STARTING_ROOM_CONFIG;
  const tickMs = rooms.recalcIntervalMs;
  if (OFF_TICK_MS % tickMs === 0) {
    throw new Error(
      `A scene's tick of ${String(tickMs)} ms divides ${String(OFF_TICK_MS)} ms, so every report would land on a tick.`,
    );
  }
  const startMs = options.startMs ?? TEST_START_MS;
  const server = await startTestServer({
    startMs,
    config: { ...options.config, rooms },
    ...(options.features === undefined ? {} : { features: options.features }),
    ...(options.random === undefined ? {} : { random: options.random }),
  });
  await server.clock.advance(OFF_TICK_MS);
  return { server, rooms, tickMs, startMs };
}

/** Moves a scene's time on by `ms`, a whole number of ticks, one tick at a time, reporting for each open user whose app would report by then. */
async function advanceTicks(
  scene: {
    readonly server: TestServer;
    readonly actors: ReadonlyMap<string, Actor>;
    readonly tickMs: number;
    readonly report: (name: string) => Promise<RoomState>;
  },
  ms: number,
): Promise<void> {
  const { server, actors, tickMs } = scene;
  if (ms % tickMs !== 0) {
    throw new Error(`advance takes whole ticks of ${String(tickMs)} ms.`);
  }
  for (let done = 0; done < ms; done += tickMs) {
    await server.clock.advance(tickMs);
    for (const each of actors.values()) {
      if (
        each.client !== null &&
        each.lastReportMs !== null &&
        server.clock.now() - each.lastReportMs >= REPORT_INTERVAL_MS
      ) {
        await scene.report(each.name);
      }
    }
  }
}

/** Starts a server for a scene, and moves one second past its start. */
export async function startScene(
  options: SceneOptions = {},
): Promise<RoomScene> {
  const { server, rooms, tickMs, startMs } = await startSceneServer(options);
  const prefixes = prefixesAgainst(options.idsAgainstArrival ?? []);
  const actors = new Map<string, Actor>();
  const clients: TestClient[] = [];
  const owners = new Map<TestClient, string>();
  let firstReports = 0;
  const reported: Position[] = [];
  const texts: string[] = [];
  const now = () => server.clock.now();
  const record = { server, actors, clients, owners, reported, texts, rooms };

  function actor(name: string): Actor {
    const found = actors.get(name) ?? newActor(name, prefixes.get(name) ?? "");
    actors.set(name, found);
    return found;
  }

  function client(name: string): TestClient {
    const open = actor(name).client;
    if (open === null) {
      throw new Error(`${name} has no open connection.`);
    }
    return open;
  }

  async function settle(): Promise<void> {
    for (const each of actors.values()) {
      await each.client?.settled();
    }
  }

  async function report(name: string, position?: Position) {
    const who = actor(name);
    const at = position ?? who.position;
    if (at === null) {
      throw new Error(`${name} has no position to report.`);
    }
    who.position = at;
    who.lastReportMs = now();
    reported.push(at);
    const reply = await client(name).request("position:report", {
      position: at,
    });
    if (!reply.ok) {
      throw new Error(`${name}'s report was refused with ${reply.code}.`);
    }
    if (who.memberKey === null) {
      firstReports += 1;
      who.memberKey = `m${String(firstReports)}`;
    }
    return reply.data;
  }

  const lookups = memberLookups(actors, actor);

  async function open(
    name: string,
    queueBeforeConnect?: (client: TestClient) => void,
  ): Promise<TestClient> {
    const who = actor(name);
    const opened = await server.connect(who.userId, queueBeforeConnect);
    clients.push(opened);
    owners.set(opened, readerLabel(who));
    who.client = opened;
    return opened;
  }

  const advance = (ms: number) =>
    advanceTicks({ server, actors, tickMs, report }, ms);

  const scene: Omit<RoomScene, "roomAt"> = {
    server,
    tickMs,
    rooms,
    now,
    expectedReachM: (name, others) => reachOver(actor, rooms, name, others),
    userIdOf: (name) => actor(name).userId,
    ...lookups,
    askAnother: (name, roomId) =>
      client(name).request("nickname:another", { roomId }),
    client,
    forgetKey: (name) => {
      forgetKeyOf(actor(name));
    },
    open: (name) => open(name),
    openSending: (name, roomId, text) =>
      openSending(open, texts, { name, roomId, text }),
    report,
    async arrive(places) {
      for (const [name, position] of Object.entries(places)) {
        await open(name);
        await report(name, position);
      }
    },
    async move(places) {
      for (const [name, position] of Object.entries(places)) {
        await report(name, position);
      }
    },
    send(name, roomId, text) {
      texts.push(text);
      return client(name).request("message:send", {
        roomId,
        text,
        token: `tok${name}`,
      });
    },
    async close(name) {
      const who = actor(name);
      await who.client?.disconnect();
      who.client = null;
    },
    advance,
    tick: () => advance(tickMs),
    async mark() {
      await settle();
      return new Map(clients.map((c) => [c, c.transcript().length]));
    },
    async statesSince(name, since) {
      const raw = await eventsSince(client(name), roomStateEvent.name, since);
      return raw.map((payload) => roomStateSchema.parse(payload));
    },
    async messagesSince(name, since) {
      const raw = await eventsSince(client(name), messageDelivered.name, since);
      return raw.map((payload) => messageDelivered.payload.parse(payload));
    },
    eventsOf: (name, event, since) => eventsOf(client(name), event, since),
    elapse: (ms) => elapse(server, { tickMs, startMs }, ms),
    keepText(text) {
      texts.push(text);
    },
    settle,
    endOfCaseProblems: () => settle().then(() => endOfCase(record)),
    stop: () => server.close(),
  };
  return { ...scene, roomAt: (names, at) => formRoom(scene, names, at) };
}

/** The payloads of `event` that `open` received since `since`, each parsed by its schema. */
async function eventsOf<E extends EventDefinition>(
  open: TestClient,
  event: E,
  since: Mark | null,
): Promise<EventPayloadOf<E>[]> {
  const raw = await eventsSince(open, event.name, since);
  return raw.map(
    (payload) => event.payload.parse(payload) as EventPayloadOf<E>,
  );
}

/** Moves the scene's time on by `ms` with no report; throws when it would then sit on a tick. */
async function elapse(
  server: TestServer,
  ticks: { readonly tickMs: number; readonly startMs: number },
  ms: number,
): Promise<void> {
  const nowMs = server.clock.now() + ms;
  if ((nowMs - ticks.startMs) % ticks.tickMs === 0) {
    throw new Error(
      `elapse(${String(ms)}) would leave the scene on a tick of ${String(ticks.tickMs)} ms.`,
    );
  }
  await server.clock.advance(ms);
}

/** Opens `message.name`'s app through `open` with `message` queued before it connects, and keeps its text in `texts`. */
async function openSending(
  open: (
    name: string,
    queueBeforeConnect: (client: TestClient) => void,
  ) => Promise<TestClient>,
  texts: string[],
  message: {
    readonly name: string;
    readonly roomId: string;
    readonly text: string;
  },
): Promise<{ readonly reply: Promise<RequestReply<"message:send">> }> {
  const { name, roomId, text } = message;
  texts.push(text);
  const queued: { reply?: Promise<RequestReply<"message:send">> } = {};
  await open(name, (client) => {
    queued.reply = client.request(messageSend.name, {
      roomId,
      text,
      token: `tok${name}`,
    });
  });
  const { reply } = queued;
  if (reply === undefined) {
    throw new Error(`${name}'s message was not queued.`);
  }
  return { reply };
}

/** `names` arrive in a row at `at` and get a room at the next tick; returns the room state the first of them was pushed. */
async function formRoom(
  scene: Omit<RoomScene, "roomAt">,
  names: readonly string[],
  at: Position,
): Promise<RoomState> {
  const since = await scene.mark();
  await scene.arrive(placesInRow(names, at));
  await scene.tick();
  return single(await scene.statesSince(names[0] ?? "", since), "room state");
}

/** Everything a scene keeps for the checks that end a case. */
interface SceneRecord {
  readonly server: TestServer;
  readonly actors: ReadonlyMap<string, Actor>;
  readonly clients: readonly TestClient[];
  /** The name of the user each client was opened for, with which of their keys once one was forgotten (`readerLabel`). */
  readonly owners: ReadonlyMap<TestClient, string>;
  readonly reported: readonly Position[];
  readonly texts: readonly string[];
  readonly rooms: RoomConfig;
}

/** What cases 24 and 26, and spec 003's reach check, find wrong in a scene's record. */
function endOfCase(record: SceneRecord): string[] {
  const { server, actors, clients, owners } = record;
  const keys = new Map<string, string>();
  for (const each of actors.values()) {
    for (const [label, key] of keysOfLabels(each)) {
      keys.set(label, key);
    }
  }
  return [
    ...scanForPrivateData({
      transcripts: clients.map((c) => c.transcript()),
      logLines: server.logLines,
      userIds: [...actors.values()].map((each) => each.userId),
      positions: record.reported,
      texts: record.texts,
    }),
    ...readerProblems({
      received: clients.map((c) => ({
        owner: owners.get(c) ?? "",
        transcript: c.transcript(),
      })),
      keys,
    }),
    ...reachProblems({
      transcripts: clients.map((c) => c.transcript()),
      reachStepM: record.rooms.reachStepM,
      reachCapM: record.rooms.reachCapM,
    }),
    ...failureProblems(server.logLines),
  ];
}

/** The log messages that say a feature was not told something, or did not finish it. */
export const FAILURE_MESSAGES: readonly string[] = [
  ROOM_LISTENER_FAILED,
  ROOM_CHANGE_NOT_TOLD,
  SCHEDULED_TASK_FAILED,
];

/** One line per log line whose message is one of `FAILURE_MESSAGES`. */
export function failureProblems(logLines: readonly string[]): string[] {
  const problems: string[] = [];
  for (const line of logLines) {
    let message: unknown;
    try {
      const parsed: unknown = JSON.parse(line);
      message =
        typeof parsed === "object" && parsed !== null && "msg" in parsed
          ? parsed.msg
          : null;
    } catch {
      message = null;
    }
    if (typeof message === "string" && FAILURE_MESSAGES.includes(message)) {
      problems.push(`the server logged ${message}`);
    }
  }
  return problems;
}

/** Field names that carry a secret or a position, which nothing sent to a phone may hold. */
const PRIVATE_KEYS: ReadonlySet<string> = new Set([
  "lat",
  "lng",
  "position",
  "userid",
]);

/** Every key and every number anywhere in `value`. */
function walk(
  value: unknown,
  onKey: (key: string) => void,
  onNumber: (number: number) => void,
): void {
  if (typeof value === "number") {
    onNumber(value);
  } else if (Array.isArray(value)) {
    for (const item of value as unknown[]) {
      walk(item, onKey, onNumber);
    }
  } else if (typeof value === "object" && value !== null) {
    for (const [key, item] of Object.entries(value)) {
      onKey(key);
      walk(item, onKey, onNumber);
    }
  }
}

/** What a scene hands the privacy scan: everything it received and logged, and what is private in it. */
export interface Scanned {
  readonly transcripts: readonly (readonly unknown[])[];
  readonly logLines: readonly string[];
  readonly userIds: readonly string[];
  readonly positions: readonly Position[];
  readonly texts: readonly string[];
}

/** The events and replies the rooms feature itself sends. */
const FEATURE_MESSAGES: ReadonlySet<string> = new Set([
  roomStateEvent.name,
  messageDelivered.name,
  positionReport.name,
  messageSend.name,
]);

/** How many entries of `transcripts` are replies to `request`. */
function repliesTo(
  transcripts: readonly (readonly unknown[])[],
  request: string,
): number {
  return transcripts
    .flat()
    .filter(
      (entry) =>
        isEntry(entry) && entry.kind === "reply" && entry.name === request,
    ).length;
}

function isEntry(
  entry: unknown,
): entry is { readonly kind: unknown; readonly name: unknown } {
  return (
    typeof entry === "object" &&
    entry !== null &&
    "kind" in entry &&
    "name" in entry
  );
}

/** Every string anywhere in `value`, its keys included. */
function stringsIn(value: unknown): string[] {
  if (typeof value === "string") {
    return [value];
  }
  if (Array.isArray(value)) {
    return (value as unknown[]).flatMap(stringsIn);
  }
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, item]) => [
      key,
      ...stringsIn(item),
    ]);
  }
  return [];
}

/** The strings of one log line: its keys and values when it is JSON, else the line itself. */
function logStrings(line: string): string[] {
  try {
    return stringsIn(JSON.parse(line));
  } catch {
    return [line];
  }
}

/** Whether `word` stands in `text` as a whole word: not inside a longer run of letters, digits or underscores. */
function holdsWord(text: string, word: string): boolean {
  const escaped = word.replace(/[.*+?^${}()|[\]\\/]/gu, "\\$&");
  return new RegExp(
    `(?<![\\p{L}\\p{N}_])${escaped}(?![\\p{L}\\p{N}_])`,
    "u",
  ).test(text);
}

/** What is wrong with what a scene handed over, before anything is searched. */
function handoverProblems(seen: Scanned): string[] {
  const problems: string[] = [];
  if (seen.transcripts.length === 0) {
    problems.push("no transcript to scan");
  }
  const featureEntries = seen.transcripts
    .flat()
    .filter(
      (entry) =>
        isEntry(entry) &&
        typeof entry.name === "string" &&
        FEATURE_MESSAGES.has(entry.name),
    );
  if (featureEntries.length === 0) {
    problems.push(
      "no room state, message or reply of the rooms feature to scan",
    );
  }
  if (seen.userIds.length === 0) {
    problems.push("no user id to search for");
  }
  if (
    nicknamesSeen(seen.transcripts).length === 0 &&
    isRoomSeen(seen.transcripts)
  ) {
    problems.push("a room was seen and no nickname collected to search for");
  }
  if (
    seen.positions.length < repliesTo(seen.transcripts, positionReport.name)
  ) {
    problems.push("fewer positions than answered reports to search for");
  }
  if (seen.texts.length < repliesTo(seen.transcripts, messageSend.name)) {
    problems.push("fewer texts than answered messages to search for");
  }
  if (seen.logLines.length === 0) {
    problems.push("no log line to scan");
  }
  return problems;
}

/**
 * What case 24 finds wrong, one line per find:
 * - in what was handed over: no feature message to scan; no user id; no
 *   nickname though a room was seen; and fewer positions or texts than the
 *   transcripts show were used;
 * - in the transcripts: a user id; either coordinate of a reported position,
 *   in full or to four decimals; a number that is not whole, since nothing a
 *   phone is sent is a fraction; and a key named `lat`, `lng`, `position` or
 *   `userId`;
 * - in the log: a user id, a coordinate, and, in any string a line holds, a
 *   nickname or a message's text as a whole word. The nicknames are the scan's
 *   own find: every one the transcripts hold (`nicknamesSeen`).
 */
export function scanForPrivateData(seen: Scanned): string[] {
  const problems = handoverProblems(seen);
  const coordinates = seen.positions.flatMap((p) => [
    String(p.lat),
    String(p.lng),
    p.lat.toFixed(4),
    p.lng.toFixed(4),
  ]);
  const secrets = [...new Set([...seen.userIds, ...coordinates])];
  seen.transcripts.forEach((transcript, i) => {
    const where = `client ${String(i)}`;
    const text = JSON.stringify(transcript);
    for (const secret of secrets) {
      if (text.includes(secret)) {
        problems.push(`${where} holds ${secret}`);
      }
    }
    walk(
      transcript,
      (key) => {
        if (PRIVATE_KEYS.has(key.toLowerCase())) {
          problems.push(`${where} holds a key named ${key}`);
        }
      },
      (number) => {
        if (!Number.isInteger(number)) {
          problems.push(`${where} holds the fraction ${String(number)}`);
        }
      },
    );
  });
  const log = seen.logLines.join("\n");
  for (const secret of secrets) {
    if (log.includes(secret)) {
      problems.push(`the server log holds ${secret}`);
    }
  }
  const nicknames = nicknamesSeen(seen.transcripts);
  const words = [...new Set([...nicknames, ...seen.texts])].filter(
    (word) => word !== "",
  );
  const strings = seen.logLines.flatMap(logStrings);
  for (const word of words) {
    if (strings.some((text) => holdsWord(text, word))) {
      problems.push(`the server log holds ${JSON.stringify(word)}`);
    }
  }
  return problems;
}

/** What the reader check is handed: each connection's transcript with the name of the user it was opened for, and each user's member key. */
export interface ReaderScan {
  readonly received: readonly {
    readonly owner: string;
    readonly transcript: readonly unknown[];
  }[];
  readonly keys: ReadonlyMap<string, string>;
}

/** The room state an entry of a transcript carries: a pushed `room:state`, or an answered report's data; `undefined` for any other entry. */
function roomStateCarried(entry: unknown): unknown {
  if (!isEntry(entry)) {
    return undefined;
  }
  if (entry.kind === "event" && entry.name === roomStateEvent.name) {
    return "payload" in entry ? entry.payload : null;
  }
  if (
    entry.kind === "reply" &&
    entry.name === positionReport.name &&
    "reply" in entry &&
    typeof entry.reply === "object" &&
    entry.reply !== null &&
    "ok" in entry.reply &&
    entry.reply.ok === true
  ) {
    return "data" in entry.reply ? entry.reply.data : null;
  }
  return undefined;
}

/**
 * What case 26 finds wrong, one line per find: a room state, pushed or the
 * answer to a report, that is not a room state or whose `you` is not the member
 * key of the user whose connection received it; a room state whose room has
 * two members with one nickname (spec 004's "must not happen"); and no room
 * state at all to check, since a check of nothing proves nothing.
 */
export function readerProblems(seen: ReaderScan): string[] {
  const problems: string[] = [];
  let checked = 0;
  for (const { owner, transcript } of seen.received) {
    for (const entry of transcript) {
      const carried = roomStateCarried(entry);
      if (carried === undefined) {
        continue;
      }
      checked += 1;
      const parsed = roomStateSchema.safeParse(carried);
      const expected = seen.keys.get(owner);
      if (!parsed.success) {
        problems.push(`${owner} received a room state that is not one`);
      } else if (expected === undefined) {
        problems.push(
          `${owner} received a room state with no member key known`,
        );
      } else if (parsed.data.you !== expected) {
        problems.push(
          `${owner} was told they are ${parsed.data.you}, not ${expected}`,
        );
      }
      const members = parsed.success ? (parsed.data.room?.members ?? []) : [];
      if (new Set(members.map((m) => m.nickname)).size < members.length) {
        problems.push(
          `${owner} was shown a room with two members of one nickname`,
        );
      }
    }
  }
  if (checked === 0) {
    problems.push("no room state to check whose reader it names");
  }
  return problems;
}

/** What the reach check is handed: every transcript, and the step and cap the server was started with. */
export interface ReachScan {
  readonly transcripts: readonly (readonly unknown[])[];
  readonly reachStepM: number;
  readonly reachCapM: number;
}

/**
 * What spec 003's reach check finds wrong, one line per find, in every
 * room state a transcript holds, pushed or the answer to a report: a reach
 * that is not a whole multiple of the step, or is below one step or above the
 * cap; a reach where the state has no room or a room of one member; no reach
 * where it has a room of more; and no room state at all to check.
 *
 * A state that fails its schema is skipped and not counted, so a reach of 0,
 * a fraction or a missing field is found by `readerProblems`, which reports
 * such a state as not a room state, and not here.
 */
export function reachProblems(seen: ReachScan): string[] {
  const problems: string[] = [];
  let checked = 0;
  seen.transcripts.forEach((transcript, i) => {
    const where = `client ${String(i)}`;
    for (const entry of transcript) {
      const carried = roomStateCarried(entry);
      if (carried === undefined) {
        continue;
      }
      const parsed = roomStateSchema.safeParse(carried);
      if (!parsed.success) {
        continue;
      }
      checked += 1;
      const { reachM, room } = parsed.data;
      const hasOthers = room !== null && room.members.length > 1;
      if (reachM === null) {
        if (hasOthers) {
          problems.push(
            `${where} was told no reach in a room of ${String(room.members.length)}`,
          );
        }
        continue;
      }
      if (!hasOthers) {
        problems.push(
          `${where} was told a reach of ${String(reachM)} with ${room === null ? "no room" : "a room of one"}`,
        );
      }
      if (reachM % seen.reachStepM !== 0) {
        problems.push(
          `${where} was told a reach of ${String(reachM)}, not a multiple of ${String(seen.reachStepM)}`,
        );
      }
      if (reachM < seen.reachStepM || reachM > seen.reachCapM) {
        problems.push(
          `${where} was told a reach of ${String(reachM)}, outside ${String(seen.reachStepM)} to ${String(seen.reachCapM)}`,
        );
      }
    }
  });
  if (checked === 0) {
    problems.push("no room state to check the reach of");
  }
  return problems;
}

/** Whether any transcript holds a room state with a room, or a delivered message. */
function isRoomSeen(transcripts: readonly (readonly unknown[])[]): boolean {
  return transcripts.flat().some((entry) => {
    if (isEntry(entry) && entry.name === messageDelivered.name) {
      return true;
    }
    const carried = roomStateCarried(entry);
    return (
      typeof carried === "object" &&
      carried !== null &&
      "room" in carried &&
      carried.room !== null
    );
  });
}

/**
 * Every nickname anywhere in `transcripts`: every string under a key named
 * `nickname`, at any depth, in any entry: a pushed room state, a reply or a
 * delivered message.
 */
export function nicknamesSeen(
  transcripts: readonly (readonly unknown[])[],
): string[] {
  const found = new Set<string>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      for (const item of value as unknown[]) {
        visit(item);
      }
    } else if (typeof value === "object" && value !== null) {
      for (const [key, item] of Object.entries(value)) {
        if (key === "nickname" && typeof item === "string") {
          found.add(item);
        }
        visit(item);
      }
    }
  };
  visit(transcripts);
  return [...found];
}

/** The most positions `row` puts in one line: past it the row goes on 10 m north, so that a room of any size stays well inside the room width limit. */
const ROW_LENGTH = 50;

/**
 * `count` positions 10 m apart in a row going east from `at`, each 50 more
 * in another row 10 m north of the last: one group under spec 001. The first
 * row is placed from `at` itself.
 */
export function row(at: Position, count: number): Position[] {
  return Array.from({ length: count }, (_, i) => {
    const line = Math.floor(i / ROW_LENGTH);
    const start = line === 0 ? at : positionAt(at, 10 * line, 0);
    return positionAt(start, 10 * (i % ROW_LENGTH), 90);
  });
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

/** The reply to a report from the user whose member key is `you`, who has no room. */
export function noRoomReply(you: string): RoomState {
  return roomStateOf({ reason: "reply", you, room: null, reachM: null });
}

/** The fields of a room state that are the reader's own: their member key, how far the room reaches from them, and the rooms they were merged out of. */
type ReaderFields = "you" | "reachM" | "mergedFrom";

/**
 * A room state without `you`, `reachM` and `mergedFrom`, to compare two users'
 * states, which differ only there when both are told the same. The scene's
 * reader check and reach check read the first two; a case asserts
 * `mergedFrom` itself.
 */
export function withoutReader(state: RoomState): Omit<RoomState, ReaderFields> {
  const rest: Omit<RoomState, ReaderFields> & {
    -readonly [K in ReaderFields]?: RoomState[K];
  } = { ...state };
  delete rest.you;
  delete rest.reachM;
  delete rest.mergedFrom;
  return rest;
}
