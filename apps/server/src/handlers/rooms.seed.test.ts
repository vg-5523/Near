/**
 * Tests that the rooms feature draws the seed of the even split itself, once,
 * as it starts, when its config gives none, as every real server's does; and
 * draws none when a test gives one. The test server always gives one, so
 * only a server built here runs the draw.
 */

import { afterEach, describe, expect, it } from "vitest";
import { STARTING_ROOM_CONFIG, type RoomConfig } from "../config.ts";
import { createLogger } from "../log.ts";
import type { Random } from "../random.ts";
import { createServer, type Server } from "../server.ts";
import { createTestClock } from "../testing/testClock.ts";
import {
  TEST_ADDRESS_SALT,
  TEST_IDENTITY,
  TEST_START_MS,
} from "../testing/testServer.ts";
import { FEATURES } from "./index.ts";

let servers: Server[] = [];

afterEach(async () => {
  for (const server of servers) {
    await server.close();
  }
  servers = [];
});

/** Builds a server with every real feature and `rooms`, and returns the bounds it drew with. */
function boundsDrawnAtStart(rooms: RoomConfig): number[] {
  const bounds: number[] = [];
  const random: Random = {
    below(n) {
      bounds.push(n);
      return 0;
    },
  };
  const clock = createTestClock(TEST_START_MS);
  servers.push(
    createServer({
      config: {
        port: 0,
        host: "127.0.0.1",
        slot: null,
        logLevel: "error",
        rooms,
      },
      clock,
      scheduler: clock,
      random,
      logger: createLogger({ clock, level: "error", sink: () => undefined }),
      identity: TEST_IDENTITY,
      features: FEATURES,
      addressSalt: TEST_ADDRESS_SALT,
    }),
  );
  return bounds;
}

describe("the even split's seed", () => {
  it("is drawn once, below 2 ** 32, as the server starts with the starting config", () => {
    expect(STARTING_ROOM_CONFIG.evenSplitSeed).toBeNull();
    expect(
      boundsDrawnAtStart(STARTING_ROOM_CONFIG).filter((n) => n === 2 ** 32),
    ).toHaveLength(1);
  });

  it("is not drawn when the config gives one", () => {
    expect(
      boundsDrawnAtStart({ ...STARTING_ROOM_CONFIG, evenSplitSeed: 7 }).filter(
        (n) => n === 2 ** 32,
      ),
    ).toEqual([]);
  });
});
