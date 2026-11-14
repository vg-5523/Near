/**
 * The test harness: the real server, built by the same `createServer` that
 * `main.ts` calls, listening inside the test process on `127.0.0.1` at a port
 * the system picks, with a clock the test drives and scripted clients.
 *
 * Every log line the server writes is kept in `logLines`, so a test can check
 * what was logged, and nothing reaches the console.
 *
 * Extend: a test passes `features` of its own to register handlers, hooks or
 * tasks beside every real feature.
 */

import type { Feature } from "../feature.ts";
import { FEATURES } from "../handlers/all.ts";
import { createLogger, type LogLevel } from "../log.ts";
import { createServer, type ServerIdentity } from "../server.ts";
import { connectTestClient, type TestClient } from "./testClient.ts";
import { createTestClock, type TestClock } from "./testClock.ts";

/** The time a test server's clock starts at, unless the test gives another. */
export const TEST_START_MS = Date.UTC(2026, 0, 1);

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
  /** Opens a scripted connection as `userId`. Rejects if the server refuses it. */
  connect(userId: string): Promise<TestClient>;
  /** Disconnects every client this harness opened and closes the server. */
  close(): Promise<void>;
}

/** Starts a server for one test. */
export async function startTestServer(
  options: {
    readonly features?: readonly Feature[];
    readonly startMs?: number;
    readonly logLevel?: LogLevel;
  } = {},
): Promise<TestServer> {
  const clock = createTestClock(options.startMs ?? TEST_START_MS);
  const logLines: string[] = [];
  const logger = createLogger({
    clock,
    level: options.logLevel ?? "trace",
    sink: (line) => logLines.push(line),
  });
  const server = createServer({
    config: { port: 0, slot: null, logLevel: options.logLevel ?? "trace" },
    clock,
    scheduler: clock,
    logger,
    identity: TEST_IDENTITY,
    features: [...FEATURES, ...(options.features ?? [])],
  });
  const port = await server.listen(0, "127.0.0.1");
  const url = `http://127.0.0.1:${String(port)}`;
  const clients: TestClient[] = [];

  return {
    url,
    clock,
    logLines,
    async connect(userId) {
      const client = await connectTestClient(url, userId);
      clients.push(client);
      return client;
    },
    async close() {
      for (const client of clients) {
        client.disconnect();
      }
      await server.close();
    },
  };
}
