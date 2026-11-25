/**
 * The server's answer to `GET /whoami`: which worktree, branch and process this
 * server is, so that a result is trusted only once it is known to come from the
 * server it was meant to.
 *
 * Every git value is `null` where git could not answer. `slot` is `null` when the
 * server was started without one.
 */

import { z } from "zod";

/** The path the server answers on, over plain HTTP. */
export const WHOAMI_PATH = "/whoami";

/** The JSON body of the answer. */
export const whoamiSchema = z
  .object({
    worktree: z.string().nullable(),
    slot: z.number().int().nullable(),
    branch: z.string().nullable(),
    commit: z.string().nullable(),
    isDirty: z.boolean().nullable(),
    pid: z.number().int(),
    startedAtMs: z.number(),
    /**
     * DIAG(client-address): the caller's own tag, as the limits on clients
     * key it (`docs/DEPLOY.md`, "The client's address"), present only when
     * the server reads the client's address from a proxy's header. It tells
     * whether that header can be trusted; it names no address.
     */
    addressTag: z
      .string()
      .regex(/^[0-9a-f]{8}$/u)
      .optional(),
  })
  .readonly();

/** The answer to `GET /whoami`. */
export type Whoami = z.output<typeof whoamiSchema>;
