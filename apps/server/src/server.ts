/**
 * Builds the server: a Node HTTP server answering `/whoami`, with the socket
 * transport and every feature attached. `main.ts` and the test harness both call
 * `createServer`, so a test runs the same server that `main.ts` starts.
 *
 * When the config names a web folder (`WEB_DIR`), every other GET and HEAD,
 * but those under socket.io's path, is answered from it (`webFiles.ts`), so
 * one process serves the app's web page and its socket at one address.
 * Without one, every other request is answered 404. A request for the
 * folder's files over the limits on clients is answered 429 with
 * `Retry-After`, in whole seconds.
 *
 * Lifecycle: `createServer` builds every feature, which may schedule recurring
 * work from then on, and binds no port. `listen` binds the port; `close` stops
 * every schedule, closes every connection and then the port.
 */

import { createServer as createHttpServer } from "node:http";
import type { AddressInfo } from "node:net";
import { WHOAMI_PATH, type Whoami } from "@proximity/shared/protocol";
import type { Clock, Scheduler } from "./clock.ts";
import { NO_LIMITS, type ServerConfig } from "./config.ts";
import type { FeatureFactory } from "./feature.ts";
import { createClientGate } from "./limits/clientGate.ts";
import type { Logger } from "./log.ts";
import type { Random } from "./random.ts";
import { attachTransport } from "./transport.ts";
import { webFilesIn } from "./webFiles.ts";

/** What `/whoami` answers with, apart from the slot, which comes from the config, and the caller's tag, which comes from the request. */
export type ServerIdentity = Omit<Whoami, "slot" | "addressTag">;

/** socket.io's own path, which `transport.ts` leaves at its default. */
const SOCKET_IO_PATH = "/socket.io";

/** Whether `path` is socket.io's, which the web folder never answers. */
function isSocketIoPath(path: string): boolean {
  return path === SOCKET_IO_PATH || path.startsWith(`${SOCKET_IO_PATH}/`);
}

/** A built server, not yet listening. */
export interface Server {
  /** Binds `port` on `host`. Resolves to the port actually bound. */
  listen(port: number, host: string): Promise<number>;
  /** Stops every schedule and closes every connection and the port. */
  close(): Promise<void>;
}

/** Builds the server with the given settings, time, randomness and identity, calling each feature's factory once, in order. */
export function createServer(options: {
  readonly config: ServerConfig;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly random: Random;
  readonly logger: Logger;
  readonly identity: ServerIdentity;
  readonly features: readonly FeatureFactory[];
  /** The salt of this run's address tags (`drawAddressSalt`), which no client is ever told. */
  readonly addressSalt: string;
}): Server {
  const { config, identity } = options;
  const gate = createClientGate({
    config: config.limits ?? NO_LIMITS,
    activeWindowMs: config.rooms.activeWindowMs,
    clock: options.clock,
    logger: options.logger,
    addressSalt: options.addressSalt,
  });
  const whoami: Whoami = { ...identity, slot: config.slot };
  const body = JSON.stringify(whoami);
  const webFiles =
    config.webDir === undefined
      ? null
      : webFilesIn(config.webDir, options.logger);

  const http = createHttpServer((request, response) => {
    // The path is read by hand: `new URL` throws on a request target such as `//`.
    const path = (request.url ?? "/").split("?")[0] ?? "/";
    const isHead = request.method === "HEAD";
    if ((request.method === "GET" || isHead) && path === WHOAMI_PATH) {
      response.writeHead(200, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      });
      // DIAG(client-address): the caller's own tag, only behind a proxy's header.
      const addressTag = gate.callerTag(request);
      response.end(
        isHead
          ? undefined
          : addressTag === null
            ? body
            : JSON.stringify({ ...whoami, addressTag }),
      );
      return;
    }
    if (
      webFiles !== null &&
      (request.method === "GET" || isHead) &&
      !isSocketIoPath(path)
    ) {
      const admission = gate.admitFileRequest(request);
      if (!admission.isAdmitted) {
        response.writeHead(429, {
          "Content-Type": "text/plain",
          "Retry-After": String(admission.retryAfterS),
        });
        response.end(isHead ? undefined : "Too many requests");
        return;
      }
      webFiles.answer(path, request, response);
      return;
    }
    response.writeHead(404, { "Content-Type": "text/plain" });
    response.end("Not found");
  });

  const transport = attachTransport({ ...options, http, gate });

  return {
    listen(port, host) {
      return new Promise((resolve, reject) => {
        http.once("error", reject);
        http.listen(port, host, () => {
          http.off("error", reject);
          resolve((http.address() as AddressInfo).port);
        });
      });
    },
    close() {
      return transport.close();
    },
  };
}
