/**
 * Tests of whether a text may go to the user's room, and as what.
 */

import { describe, expect, it } from "vitest";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { canPressSend, canSendOver, chooseSend } from "./sendChoice";

const EMOJI = String.fromCodePoint(0x1f600);

describe("chooseSend", () => {
  const base = {
    text: "hi",
    roomId: "1-7",
    connectionState: "connected" as const,
  };

  it("sends a text in a room over an open connection", () => {
    expect(chooseSend(base)).toBe("send");
    expect(canPressSend(chooseSend(base))).toBe(true);
  });

  it("sends a text while the connection is reconnecting, its first seconds down", () => {
    const choice = chooseSend({ ...base, connectionState: "reconnecting" });
    expect(choice).toBe("send");
    expect(canPressSend(choice)).toBe(true);
  });

  it("sends nothing once the connection is offline, and Send is off for any text", () => {
    const offline = { ...base, connectionState: "offline" as const };
    expect(chooseSend(offline)).toBe("unavailable");
    expect(canPressSend(chooseSend(offline))).toBe(false);
    expect(chooseSend({ ...offline, text: "" })).toBe("unavailable");
    expect(
      chooseSend({
        ...offline,
        text: "x".repeat(MAX_TEXT_TRANSPORT_LENGTH + 1),
      }),
    ).toBe("unavailable");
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

describe("canSendOver", () => {
  it("lets a message go while connected or reconnecting, and not offline, replaced, stopped or with no server", () => {
    expect(
      (
        ["connected", "reconnecting", "offline", "replaced", "stopped"] as const
      ).filter(canSendOver),
    ).toEqual(["connected", "reconnecting"]);
    expect(canSendOver(null)).toBe(false);
  });
});
