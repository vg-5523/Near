/**
 * Tests of the position feature on the real server.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  TEST_START_MS,
  startTestServer,
  type TestServer,
} from "../testing/testServer.ts";

let server: TestServer | null = null;

afterEach(async () => {
  await server?.close();
  server = null;
});

describe("position:report", () => {
  it("acknowledges two users at two positions with the clock's time", async () => {
    server = await startTestServer();
    const a = await server.connect("user-a");
    const b = await server.connect("user-b");
    const replyA = await a.request("position:report", {
      position: { lat: 48.8566, lng: 2.3522 },
    });
    await server.clock.advance(1_234);
    const replyB = await b.request("position:report", {
      position: { lat: -33.8688, lng: 151.2093 },
    });
    expect(replyA).toEqual({ ok: true, data: { receivedAtMs: TEST_START_MS } });
    expect(replyB).toEqual({
      ok: true,
      data: { receivedAtMs: TEST_START_MS + 1_234 },
    });
  });
});
