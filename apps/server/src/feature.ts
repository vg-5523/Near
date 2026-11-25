/**
 * What a feature gives the server, and what the server gives a feature.
 *
 * A feature lives in its own handler file under `handlers/`, which exports one
 * `FeatureFactory`, listed on one line of `handlers/index.ts`. The server calls
 * each factory once when it is built, so every server, and every test's server,
 * has features of its own with state of their own. A factory declares the
 * feature's request handlers with `handle`, optionally hooks for a user becoming
 * connected or no longer connected, and schedules any one-off or recurring work
 * with the scheduler it is given. A feature that follows rooms is handed them
 * as `start.rooms` (`featureRooms.ts`). No transport type appears here: a feature sees user ids
 * and the protocol's names and payloads, never a socket.
 *
 * Extend: a new capability every feature may use is a field of `FeatureContext`,
 * supplied by `transport.ts`.
 */

import {
  checkPayload,
  type EventName,
  type EventPayload,
  type Reply,
  type RequestDefinition,
  type SchemaOutput,
  type SchemaType,
  type UserId,
} from "@proximity/shared/protocol";
import type { Clock, Scheduler } from "./clock.ts";
import type { ServerConfig } from "./config.ts";
import type { Rooms } from "./featureRooms.ts";
import type { Logger } from "./log.ts";
import type { Random } from "./random.ts";

/** What every handler and hook is given, and what a feature is given when it starts. */
export interface FeatureContext {
  readonly config: ServerConfig;
  readonly clock: Clock;
  readonly random: Random;
  readonly log: Logger;
  /**
   * Sends a declared event to the user's one connection. Returns `false`, and
   * sends nothing, when the user has no connection.
   *
   * The payload is checked against the event's schema first and undeclared keys
   * are dropped, so nothing a feature did not declare reaches the wire. Events
   * sent to one user arrive in the order they were sent.
   *
   * @throws WirePayloadError when the payload fails the event's schema.
   */
  sendToUser<N extends EventName>(
    userId: UserId,
    event: N,
    payload: EventPayload<N>,
  ): boolean;
  /** Whether the user has a connection open now. */
  isConnected(userId: UserId): boolean;
}

/**
 * What a feature is given when the server is built.
 *
 * `clock.now()` at that moment is the server's start time. A task given to
 * `scheduler` is guarded like a hook: one that throws is logged and the schedule
 * keeps going. Every schedule stops when the server closes.
 */
export interface FeatureStart extends FeatureContext {
  readonly scheduler: Scheduler;
  /**
   * The rooms, as a feature other than the rooms feature may know and use
   * them (`featureRooms.ts`).
   *
   * @throws FeatureWiringError when read by a feature listed before the one
   *   that offers the rooms, which stops the server from being built.
   */
  readonly rooms: Rooms;
}

/** What a request handler is given: the feature context, for the connection it serves. */
export interface RequestContext extends FeatureContext {
  /** The user id of the connection that sent the request. A secret: never log it. */
  readonly userId: UserId;
  /**
   * Whether a position report this connection sent now may be stored, by the
   * server's limits on clients (`limits/connectionLimits.ts`), and records it
   * when it may. Only the handler of `position:report` asks, once per report.
   */
  admitReport(): boolean;
}

/** A value, or a promise of one. */
export type Awaitable<T> = T | Promise<T>;

/**
 * One request's handler, as the transport's wrapper calls it.
 *
 * `accept` validates a raw payload against the request's schema, and returns
 * `null` when it fails, or the handler bound to the validated payload.
 */
export interface RequestHandler {
  readonly request: RequestDefinition;
  accept(
    raw: unknown,
  ): ((context: RequestContext) => Awaitable<Reply<unknown, string>>) | null;
}

/**
 * One feature's part of a running server.
 *
 * A hook must settle. One user's hooks run one after another, so a hook that
 * never settles stalls every later hook of that user, and the server's close
 * waits for it for ever. A hook still running after `HOOK_WARN_AFTER_MS` in
 * `transport.ts` is logged as a warning.
 */
export interface Feature {
  readonly name: string;
  readonly requests: readonly RequestHandler[];
  /** The rooms this feature offers every feature listed after it. Only the rooms feature sets it; a second feature that does is refused. */
  readonly rooms?: Rooms;
  /** Called when a user who had no connection opens one, after the connection's welcome. A replacement connection does not call it. */
  readonly onUserConnected?: (
    context: FeatureContext,
    userId: UserId,
  ) => Awaitable<void>;
  /** Called when a user's one connection closes. A connection closed because it was replaced, or because the server is closing, does not call it. */
  readonly onUserDisconnected?: (
    context: FeatureContext,
    userId: UserId,
  ) => Awaitable<void>;
}

/** Makes a feature for one server. Called once, when that server is built. */
export type FeatureFactory = (start: FeatureStart) => Feature;

/**
 * Binds a handler to the request it answers.
 *
 * The handler receives the payload only after it has passed the request's
 * schema, and its reply is checked and sent by the transport's wrapper, exactly
 * once.
 */
export function handle<
  Name extends string,
  Payload extends SchemaType,
  Data extends SchemaType,
  Code extends string,
>(
  request: RequestDefinition<Name, Payload, Data, Code>,
  handler: (
    context: RequestContext,
    payload: SchemaOutput<Payload>,
  ) => Awaitable<Reply<SchemaOutput<Data>, Code>>,
): RequestHandler {
  return {
    request,
    accept(raw) {
      const checked = checkPayload(request.payload, raw);
      if (!checked.ok) {
        return null;
      }
      return (context) => handler(context, checked.payload);
    },
  };
}
