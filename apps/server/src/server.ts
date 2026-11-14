/**
 * Builds the server: a Node HTTP server answering `/whoami`, with the socket
 * transport and every feature attached. `main.ts` and the test harness both call
 * `createServer`, so a test runs the same server that `main.ts` starts.
 *
 * Lifecycle: `createServer` starts nothing. `listen` binds the port and starts
 * the features' recurring tasks; `close` stops the tasks, closes every
 * connection and then the port.
 */

import { createServer as createHttpServer } from "node:http";
import type { AddressInfo } from "node:net";
import { WHOAMI_PATH, type Whoami } from "@proximity/shared/protocol";
import type { Clock, Scheduler } from "./clock.ts";
import type { ServerConfig } from "./config.ts";
import type { Feature } from "./feature.ts";
import type { Logger } from "./log.ts";
import { attachTransport } from "./transport.ts";

/** What `/whoami` answers with, apart from the slot, which comes from the config. */
export type ServerIdentity = Omit<Whoami, "slot">;

/** A built server, not yet listening. */
export interface Server {
  /** Binds `port` on `host` and starts the recurring tasks. Resolves to the port actually bound. */
  listen(port: number, host: string): Promise<number>;
  /** Stops the tasks and closes every connection and the port. */
  close(): Promise<void>;
}

/** Builds the server with the given settings, time, identity and features. */
export function createServer(options: {
  readonly config: ServerConfig;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly logger: Logger;
  readonly identity: ServerIdentity;
  readonly features: readonly Feature[];
}): Server {
  const { config, identity } = options;
  const whoami: Whoami = { ...identity, slot: config.slot };
  const body = JSON.stringify(whoami);

  const http = createHttpServer((request, response) => {
    const path = new URL(request.url ?? "/", "http://server").pathname;
    if (request.method === "GET" && path === WHOAMI_PATH) {
      response.writeHead(200, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      });
      response.end(body);
      return;
    }
    response.writeHead(404, { "Content-Type": "text/plain" });
    response.end("Not found");
  });

  const transport = attachTransport({ ...options, http });

  return {
    listen(port, host) {
      return new Promise((resolve, reject) => {
        http.once("error", reject);
        http.listen(port, host, () => {
          http.off("error", reject);
          transport.startTasks();
          resolve((http.address() as AddressInfo).port);
        });
      });
    },
    close() {
      return transport.close();
    },
  };
}
