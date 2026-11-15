/**
 * The limits on clients as the server's HTTP listener and socket transport ask
 * them: it reads each client's key from its request, asks the limits with the
 * server's clock, and logs each refusal.
 *
 * A refusal is logged by its limit's name, how many that limit has refused
 * since the server started, and the client's tag (`addressTagger`), never its
 * address. Every refusal is logged at `debug`; at `warn` only the first of
 * each limit and then at each power of ten and each thousand, so a flood does
 * not flood the log.
 *
 * Owns: each open connection's key, and the count of refusals per limit.
 * Delegates: what is refused, to `ConnectionLimits` and `FileRequestLimit`;
 * a client's key, to `clientKeyOf`.
 * Invariants: an address goes into no log line and out of this module only
 * as a tag.
 */

import type { IncomingMessage } from "node:http";
import type { Clock } from "../clock.ts";
import type { LimitConfig } from "../config.ts";
import type { Logger } from "../log.ts";
import type { Random } from "../random.ts";
import { addressTagger, clientKeyOf } from "./clientAddress.ts";
import {
  ConnectionLimits,
  type LimitName,
  type Release,
} from "./connectionLimits.ts";
import {
  createFileRequestLimit,
  type FileRequestAdmission,
} from "./fileRequestLimit.ts";

/** What the gate logs for a refused client, with its limit, the count so far and its tag. */
export const CLIENT_REFUSED = "client refused";

/** The name a refused file request is logged under, beside the connection limits' names. */
export const FILE_REQUEST_LIMIT_NAME = "addressFileRequests";

/** The little of an engine.io connection the gate needs: the request that opened it, and its close. */
export interface EngineConnection {
  readonly request: IncomingMessage;
  once(event: "close", listener: () => void): unknown;
}

/** One admitted socket's part of the limits, with the clock bound. */
export interface GateTicket {
  /** Ends the socket's count. Calling it again does nothing. */
  readonly release: Release;
  /** Whether a report the socket sent now may be stored; records it when it may. */
  admitReport(): boolean;
}

/** The limits on clients, as the listener and the transport ask them. */
export interface ClientGate {
  /** Whether a new connection, before it asks for a socket, may open. */
  allowConnection(request: IncomingMessage): boolean;
  /** Counts an opened connection until it closes. */
  connectionOpened(connection: EngineConnection): void;
  /** Admits a socket of `connection` for `userId`; `null` when a limit refuses it. */
  admitSocket(connection: EngineConnection, userId: string): GateTicket | null;
  /**
   * DIAG(client-address): the tag of the client that sent `request`, the same
   * its refusals are logged with. Returns `null` unless the client's address
   * is read from a proxy's header, the one case the tag is for.
   */
  callerTag(request: IncomingMessage): string | null;
  /** Counts a request for the page's files and says whether it may be answered. */
  admitFileRequest(request: IncomingMessage): FileRequestAdmission;
  /** The limits, for a test of what they keep. */
  readonly limits: ConnectionLimits;
}

/** A salt for the tags of one run: 64 bits drawn from `random`, as hexadecimal. */
export function drawAddressSalt(random: Random): string {
  const half = 2 ** 32;
  return [random.below(half), random.below(half)]
    .map((part) => part.toString(16).padStart(8, "0"))
    .join("");
}

/** Whether the `count`th refusal of a limit is logged at `warn`. */
export function isWarnedRefusal(count: number): boolean {
  if (count % 1_000 === 0) {
    return true;
  }
  let power = 1;
  while (power < count) {
    power *= 10;
  }
  return power === count;
}

/** Makes the gate for one server. */
export function createClientGate(options: {
  readonly config: LimitConfig;
  readonly activeWindowMs: number;
  readonly clock: Clock;
  readonly logger: Logger;
  /** The salt of this run's tags (`drawAddressSalt`). */
  readonly addressSalt: string;
}): ClientGate {
  const { config, clock } = options;
  const log = options.logger.child({ module: "clientGate" });
  const limits = new ConnectionLimits(config, options.activeWindowMs);
  const files = createFileRequestLimit(
    config.maxFileRequestsPerAddressPerMinute,
  );
  const tagOf = addressTagger(options.addressSalt);
  const keys = new WeakMap<EngineConnection, string>();
  const refusals = new Map<string, number>();

  function keyOf(request: IncomingMessage): string {
    return clientKeyOf({
      header: config.clientAddressHeader,
      headers: request.headers,
      socketAddress: request.socket.remoteAddress,
    });
  }

  function refused(
    limit: LimitName | typeof FILE_REQUEST_LIMIT_NAME,
    key: string,
  ): void {
    const count = (refusals.get(limit) ?? 0) + 1;
    refusals.set(limit, count);
    const fields = { limit, refusedSoFar: count, addressTag: tagOf(key) };
    if (isWarnedRefusal(count)) {
      log.warn(CLIENT_REFUSED, fields);
    } else {
      log.debug(CLIENT_REFUSED, fields);
    }
  }

  return {
    limits,
    allowConnection(request) {
      const key = keyOf(request);
      const limit = limits.refuseConnection(key);
      if (limit !== null) {
        refused(limit, key);
        return false;
      }
      return true;
    },
    connectionOpened(connection) {
      const key = keyOf(connection.request);
      keys.set(connection, key);
      connection.once("close", limits.connectionOpened(key));
    },
    admitSocket(connection, userId) {
      const key = keys.get(connection) ?? keyOf(connection.request);
      const admission = limits.admitSocket(key, userId, clock.now());
      if (!admission.isAdmitted) {
        refused(admission.limit, key);
        return null;
      }
      const { ticket } = admission;
      return {
        release: ticket.release,
        admitReport: () => ticket.admitReport(clock.now()),
      };
    },
    callerTag(request) {
      return config.clientAddressHeader === null ? null : tagOf(keyOf(request));
    },
    admitFileRequest(request) {
      const key = keyOf(request);
      const admission = files.admit(key, clock.now());
      if (!admission.isAdmitted) {
        refused(FILE_REQUEST_LIMIT_NAME, key);
      }
      return admission;
    },
  };
}
