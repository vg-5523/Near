/**
 * The connection's own events: what the server tells a connection about itself.
 *
 * A connection gives its user id when it opens and is refused at the handshake
 * if the id fails `userIdSchema`, or with `SERVER_BUSY_CODE` when the server's
 * limits on clients refuse it. A user id has at most one connection: a new one
 * replaces the older one.
 */

import { z } from "zod";
import { defineEvent, userIdSchema } from "./common.ts";

/**
 * Sent once to each accepted connection, as soon as it is accepted, with the
 * server's time in epoch milliseconds.
 */
export const connectionWelcome = defineEvent({
  name: "connection:welcome",
  payload: z.object({ serverTimeMs: z.number() }).readonly(),
});

/**
 * Sent to a connection just before the server closes it, because the same user
 * id has connected again. The app stops reconnecting once it receives this.
 */
export const connectionReplaced = defineEvent({
  name: "connection:replaced",
  payload: z.object({}).readonly(),
});

/**
 * What a connection gives when it opens, as socket.io's `auth`. A connection
 * whose `auth` fails this is refused at the handshake with
 * `HANDSHAKE_REFUSED_CODE`.
 */
export const handshakeAuthSchema = z
  .object({ userId: userIdSchema })
  .readonly();

/** The handshake's `auth`, as the app gives it. */
export type HandshakeAuth = z.input<typeof handshakeAuthSchema>;

/** The message a refused handshake carries: the `auth` did not hold a valid user id. */
export const HANDSHAKE_REFUSED_CODE = "INVALID_USER_ID";

/**
 * The message a handshake refused by the server's limits carries: the server
 * is full, or this client is connecting too fast or from an address already
 * holding as many connections or ids as one may. It names no limit and no
 * number. The app keeps trying, as it does when the server cannot be reached.
 */
export const SERVER_BUSY_CODE = "SERVER_BUSY";

/** Every message a refused handshake carries. */
export const HANDSHAKE_REFUSAL_CODES = [
  HANDSHAKE_REFUSED_CODE,
  SERVER_BUSY_CODE,
] as const;

/** A message a refused handshake carries. */
export type HandshakeRefusalCode = (typeof HANDSHAKE_REFUSAL_CODES)[number];
