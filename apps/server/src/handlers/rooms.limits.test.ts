/**
 * Tests that the largest `message:send` the protocol's schema accepts fits the
 * transport's limit, so that it is answered rather than closing the
 * connection.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  MAX_SENT_ROOM_ID_LENGTH,
  MAX_TEXT_TRANSPORT_LENGTH,
} from "@proximity/shared/protocol";
import { startTestServer, type TestServer } from "../testing/testServer.ts";

let server: TestServer | null = null;

afterEach(async () => {
  await server?.close();
  server = null;
});

/** A character JSON writes as a six-byte escape: the costliest code point in the frame. */
const COSTLIEST = "\u0001";

describe("the transport bound of a message's text", () => {
  it("lets the largest request the schema accepts through, and answers it", async () => {
    server = await startTestServer();
    const client = await server.connect("usr_limits_q7Zx9Lm2Pw4Rt6Vb8Nc3");
    const reply = await client.requestRaw("message:send", {
      roomId: COSTLIEST.repeat(MAX_SENT_ROOM_ID_LENGTH),
      text: COSTLIEST.repeat(MAX_TEXT_TRANSPORT_LENGTH),
      token: "t".repeat(64),
    });
    expect(reply).toEqual({ ok: false, code: "NO_ROOM" });
    await client.settled();
  });

  it("answers a text one code point over the bound INVALID_PAYLOAD", async () => {
    server = await startTestServer();
    const client = await server.connect("usr_limits_q7Zx9Lm2Pw4Rt6Vb8Nc3");
    const reply = await client.requestRaw("message:send", {
      roomId: "1-1",
      text: COSTLIEST.repeat(MAX_TEXT_TRANSPORT_LENGTH + 1),
      token: "tok",
    });
    expect(reply).toEqual({ ok: false, code: "INVALID_PAYLOAD" });
  });
});
