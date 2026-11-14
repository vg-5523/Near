/**
 * Tests that the largest `poll:create` the protocol's schema accepts fits the
 * transport's limit, so that it is answered rather than closing the
 * connection, and that one past each bound is answered INVALID_PAYLOAD.
 */

import { afterEach, describe, expect, it } from "vitest";
import {
  MAX_POLL_ANSWERS_TRANSPORT,
  MAX_POLL_ANSWER_TRANSPORT_LENGTH,
  MAX_POLL_QUESTION_TRANSPORT_LENGTH,
  MAX_SENT_ROOM_ID_LENGTH,
} from "@proximity/shared/protocol";
import { startTestServer, type TestServer } from "../testing/testServer.ts";

let server: TestServer | null = null;

afterEach(async () => {
  await server?.close();
  server = null;
});

/** A character JSON writes as a six-byte escape: the costliest code point in the frame. */
const COSTLIEST = "\u0001";

/** The largest `poll:create` payload the schema accepts, with `change` applied. */
function largest(
  change: { question?: number; answer?: number; answers?: number } = {},
) {
  return {
    roomId: COSTLIEST.repeat(MAX_SENT_ROOM_ID_LENGTH),
    question: COSTLIEST.repeat(
      change.question ?? MAX_POLL_QUESTION_TRANSPORT_LENGTH,
    ),
    answers: Array.from(
      { length: change.answers ?? MAX_POLL_ANSWERS_TRANSPORT },
      () => COSTLIEST.repeat(change.answer ?? MAX_POLL_ANSWER_TRANSPORT_LENGTH),
    ),
  };
}

describe("the transport bounds of a poll", () => {
  it("lets the largest poll:create the schema accepts through, and answers it", async () => {
    server = await startTestServer();
    const client = await server.connect("usr_limits_q7Zx9Lm2Pw4Rt6Vb8Nc3");
    expect(await client.requestRaw("poll:create", largest())).toEqual({
      ok: false,
      code: "WRONG_ROOM",
    });
    await client.settled();
  });

  it("answers one past each bound INVALID_PAYLOAD", async () => {
    server = await startTestServer();
    const client = await server.connect("usr_limits_q7Zx9Lm2Pw4Rt6Vb8Nc3");
    const invalid = { ok: false, code: "INVALID_PAYLOAD" };
    expect(
      await client.requestRaw(
        "poll:create",
        largest({
          question: MAX_POLL_QUESTION_TRANSPORT_LENGTH + 1,
          answers: 2,
        }),
      ),
    ).toEqual(invalid);
    expect(
      await client.requestRaw(
        "poll:create",
        largest({ answer: MAX_POLL_ANSWER_TRANSPORT_LENGTH + 1, answers: 2 }),
      ),
    ).toEqual(invalid);
    expect(
      await client.requestRaw(
        "poll:create",
        largest({ answer: 1, answers: MAX_POLL_ANSWERS_TRANSPORT + 1 }),
      ),
    ).toEqual(invalid);
  });
});
