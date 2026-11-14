/**
 * Starts the server: `node apps/server/src/main.ts`.
 *
 * Wiring only. It makes the logger, reads the config and the server's identity,
 * builds the server with the real clock, scheduler and randomness and every feature, and
 * listens on `SERVER_PORT` at `SERVER_HOST`. The one `listening` line carries
 * the port actually bound.
 */

import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { systemClock, systemScheduler } from "./clock.ts";
import {
  ConfigError,
  loadConfig,
  loadListenHost,
  type ListenHost,
  type ServerConfig,
} from "./config.ts";
import { FEATURES } from "./handlers/index.ts";
import { readGitIdentity } from "./identity.ts";
import { createLogger, stdoutSink } from "./log.ts";
import { systemRandom } from "./random.ts";
import { createServer } from "./server.ts";

const startedAtMs = systemClock.now();
const bootLog = createLogger({
  clock: systemClock,
  level: "info",
  sink: stdoutSink,
});

let config: ServerConfig;
let host: ListenHost;
try {
  config = loadConfig();
  host = loadListenHost();
} catch (error: unknown) {
  if (!(error instanceof ConfigError)) {
    throw error;
  }
  bootLog.error("config refused", { error });
  process.exit(1);
}

const log = createLogger({
  clock: systemClock,
  level: config.logLevel,
  sink: stdoutSink,
});

process.on("uncaughtException", (error) => {
  log.error("uncaught exception", { error });
  process.exit(1);
});
process.on("unhandledRejection", (error) => {
  log.error("unhandled rejection", { error });
});

const server = createServer({
  config,
  clock: systemClock,
  scheduler: systemScheduler,
  random: systemRandom,
  logger: log,
  identity: {
    ...readGitIdentity(dirname(fileURLToPath(import.meta.url))),
    pid: process.pid,
    startedAtMs,
  },
  features: FEATURES,
});

const port = await server.listen(config.port, host);
log.info("listening", { port, host, pid: process.pid });
