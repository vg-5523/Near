/**
 * Tests of whether a text may go to the user's room, and as what.
 */

import { describe, expect, it } from "vitest";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { canPressSend, chooseSend } from "./sendChoice";
import { isConnectionStopped } from "./socketClient";

const EMOJI = String.fromCodePoint(0x1f600);

describe("chooseSend", () => {
  const base = {
    text: "hi",
    roomId: "1-7",
    connectionState: "connected" as const,
  };

  it("sends a text in a room over a usable connection", () => {
    expect(chooseSend(base)).toBe("send");
    expect(chooseSend({ ...base, connectionState: "reconnecting" })).toBe(
      "send",
    );
    expect(chooseSend({ ...base, connectionState: "offline" })).toBe("send");
  });

  it.each([
    ["the connection is replaced", { connectionState: "replaced" as const }],
    ["the connection is stopped", { connectionState: "stopped" as const }],
    ["the app has no server", { connectionState: null }],
    ["the user has no room", { roomId: null }],
  ])("sends nothing when %s", (_label, change) => {
    expect(chooseSend({ ...base, ...change })).toBe("unavailable");
    expect(canPressSend(chooseSend({ ...base, ...change }))).toBe(false);
  });

  it("has nothing to send for an empty text", () => {
    expect(chooseSend({ ...base, text: "" })).toBe("empty");
    expect(canPressSend("empty")).toBe(false);
  });

  it("marks a text over the transport bound too long, counted in code points", () => {
    expect(
      chooseSend({ ...base, text: EMOJI.repeat(MAX_TEXT_TRANSPORT_LENGTH) }),
    ).toBe("send");
    expect(
      chooseSend({
        ...base,
        text: EMOJI.repeat(MAX_TEXT_TRANSPORT_LENGTH + 1),
      }),
    ).toBe("tooLong");
    expect(canPressSend("tooLong")).toBe(true);
    expect(canPressSend("send")).toBe(true);
  });
});

describe("isConnectionStopped", () => {
  it("is true for replaced and stopped only", () => {
    expect(isConnectionStopped("replaced")).toBe(true);
    expect(isConnectionStopped("stopped")).toBe(true);
    expect(isConnectionStopped("connected")).toBe(false);
    expect(isConnectionStopped("reconnecting")).toBe(false);
    expect(isConnectionStopped("offline")).toBe(false);
  });
});
