/**
 * The connection's own events: what the server tells a connection about itself.
 *
 * A connection gives its user id when it opens and is refused at the handshake
 * if the id fails `userIdSchema`. A user id has at most one connection: a new one
 * replaces the older one.
 */

import { z } from "zod";
import { defineEvent } from "./common.ts";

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
