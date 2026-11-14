/**
 * What a feature gives the server, and what the server gives a feature.
 *
 * A feature lives in its own handler file under `handlers/`, named on one line
 * of `handlers/index.ts`. It declares its request handlers with `handle`, and
 * optionally hooks for a user becoming connected or no longer connected, and
 * recurring tasks. No transport type appears here: a feature sees user ids and
 * the protocol's names and payloads, never a socket.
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
import type { Clock } from "./clock.ts";
import type { ServerConfig } from "./config.ts";
import type { Logger } from "./log.ts";

/** What every handler, hook and task is given. */
export interface FeatureContext {
  readonly config: ServerConfig;
  readonly clock: Clock;
  readonly log: Logger;
  /**
   * Sends a declared event to the user's one connection. Returns `false`, and
   * sends nothing, when the user has no connection.
   *
   * Events sent to one user arrive in the order they were sent.
   */
  sendToUser<N extends EventName>(
    userId: UserId,
    event: N,
    payload: EventPayload<N>,
  ): boolean;
  /** Whether the user has a connection open now. */
  isConnected(userId: UserId): boolean;
}

/** What a request handler is given: the feature context, for the connection it serves. */
export interface RequestContext extends FeatureContext {
  /** The user id of the connection that sent the request. A secret: never log it. */
  readonly userId: UserId;
  /** The server's short id for that connection, which may be logged. */
  readonly connectionId: string;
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
  readonly name: string;
  accept(
    raw: unknown,
  ): ((context: RequestContext) => Awaitable<Reply<unknown, string>>) | null;
}

/** A task the server runs on a fixed interval while it is listening. */
export interface RecurringTask {
  readonly name: string;
  readonly intervalMs: number;
  run(context: FeatureContext): Awaitable<void>;
}

/** One feature's part of the server. */
export interface Feature {
  readonly name: string;
  readonly requests: readonly RequestHandler[];
  /** Called when a user who had no connection opens one. A replacement connection does not call it. */
  readonly onUserConnected?: (
    context: FeatureContext,
    userId: UserId,
  ) => Awaitable<void>;
  /** Called when a user's one connection closes. A connection closed because it was replaced does not call it. */
  readonly onUserDisconnected?: (
    context: FeatureContext,
    userId: UserId,
  ) => Awaitable<void>;
  readonly tasks?: readonly RecurringTask[];
}

/**
 * Binds a handler to the request it answers.
 *
 * The handler receives the payload only after it has passed the request's
 * schema, and its reply is sent by the transport's wrapper, exactly once.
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
    name: request.name,
    accept(raw) {
      const checked = checkPayload(request.payload, raw);
      if (!checked.ok) {
        return null;
      }
      return (context) => handler(context, checked.payload);
    },
  };
}
