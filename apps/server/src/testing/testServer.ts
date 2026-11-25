/**
 * The test harness: the real server, built by the same `createServer` that
 * `main.ts` calls, listening inside the test process on `127.0.0.1` at a port
 * the system picks, with a clock the test drives, randomness the test chooses
 * and scripted clients.
 *
 * Each test server builds every feature afresh, so no state passes from one
 * test to the next. Every log line the server writes is kept in `logLines`, so a
 * test can check what was logged, and nothing reaches the console.
 *
 * Extend: a test passes `features` of its own to register handlers, hooks or
 * schedules after every real feature, and `config` values that replace the
 * defaults, such as a feature's settings.
 */

import { STARTING_ROOM_CONFIG, type ServerConfig } from "../config.ts";
import type { FeatureFactory } from "../feature.ts";
import { FEATURES } from "../handlers/index.ts";
import { createLogger, type LogLevel } from "../log.ts";
import type { Random } from "../random.ts";
import { createServer, type ServerIdentity } from "../server.ts";
import { createHarnessFeature } from "./harnessFeature.ts";
import {
  connectTestClient,
  type ConnectFrom,
  type TestClient,
} from "./testClient.ts";
import { createTestClock, type TestClock } from "./testClock.ts";
import { createWalkRandom } from "./testRandom.ts";

/** The time a test server's clock starts at, unless the test gives another. */
export const TEST_START_MS = Date.UTC(2026, 0, 1);

/**
 * The even split's seed a test server runs with when its config gives none.
 * A fixed seed, never one drawn from the server's `Random`: a draw would move
 * every later draw by one, and the nickname cases lay their draws out by
 * position.
 */
export const TEST_EVEN_SPLIT_SEED = 1;

/** The salt of every test server's address tags. */
export const TEST_ADDRESS_SALT = "0123456789abcdef";

/** The made-up identity every test server answers `/whoami` with. */
export const TEST_IDENTITY: ServerIdentity = {
  worktree: "test-worktree",
  branch: "test-branch",
  commit: "0000000000000000000000000000000000000000",
  isDirty: false,
  pid: 0,
  startedAtMs: TEST_START_MS,
};

/** A running test server. */
export interface TestServer {
  /** The server's address, such as `http://127.0.0.1:54321`. */
  readonly url: string;
  readonly clock: TestClock;
  /** Every log line written so far, in order. */
  readonly logLines: readonly string[];
  /** Opens a scripted connection as `userId`, handing it first to `queueBeforeConnect` when given (`connectTestClient`), from where `from` says. Rejects if the server refuses it. */
  connect(
    userId: string,
    queueBeforeConnect?: (client: TestClient) => void,
    from?: ConnectFrom,
  ): Promise<TestClient>;
  /** Disconnects every client this harness opened and closes the server. */
  close(): Promise<void>;
}

/** Starts a server for one test, with every real feature and then `features`. */
export async function startTestServer(
  options: {
    readonly features?: readonly FeatureFactory[];
    readonly startMs?: number;
    readonly logLevel?: LogLevel;
    /** The source of randomness, a deterministic walk when not given. */
    readonly random?: Random;
    /** Settings that replace the test defaults, as a case that needs chosen values passes them. */
    readonly config?: Partial<ServerConfig>;
  } = {},
): Promise<TestServer> {
  const clock = createTestClock(options.startMs ?? TEST_START_MS);
  const logLines: string[] = [];
  const logLevel = options.logLevel ?? "trace";
  const logger = createLogger({
    clock,
    level: logLevel,
    sink: (line) => logLines.push(line),
  });
  const harness = createHarnessFeature();
  const rooms = options.config?.rooms ?? STARTING_ROOM_CONFIG;
  const server = createServer({
    config: {
      port: 0,
      host: "127.0.0.1",
      slot: null,
      logLevel,
      ...options.config,
      rooms: {
        ...rooms,
        evenSplitSeed: rooms.evenSplitSeed ?? TEST_EVEN_SPLIT_SEED,
      },
    },
    clock,
    scheduler: clock,
    random: options.random ?? createWalkRandom(),
    logger,
    identity: TEST_IDENTITY,
    features: [...FEATURES, ...(options.features ?? []), harness.factory],
    addressSalt: TEST_ADDRESS_SALT,
  });
  const port = await server.listen(0, "127.0.0.1");
  const url = `http://127.0.0.1:${String(port)}`;
  const clients: TestClient[] = [];

  return {
    url,
    clock,
    logLines,
    async connect(userId, queueBeforeConnect, from) {
      const client = await connectTestClient(
        url,
        userId,
        () => harness.nextDisconnect(userId),
        queueBeforeConnect,
        from,
      );
      clients.push(client);
      return client;
    },
    async close() {
      await server.close();
      for (const client of clients) {
        client.abandon();
      }
    },
  };
}
