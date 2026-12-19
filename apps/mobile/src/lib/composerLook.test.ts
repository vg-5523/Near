/**
 * Tests of the composer's look: the line written on, Send's look and the
 * hint, following `chooseSend`: Send on while reconnecting and off once
 * offline.
 */

import { describe, expect, it } from "vitest";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { composerLook } from "./composerLook";

const ROOM = "1794387600000-12";

/** The look with no voice memos, as most cases have it. */
function look(input: Omit<Parameters<typeof composerLook>[0], "canRecord">) {
  return composerLook({ ...input, canRecord: false });
}

describe("composerLook", () => {
  it("is ready with a draft in a room over an open connection, quiet with none", () => {
    expect(
      look({ draft: "hi", roomId: ROOM, connectionState: "connected" }),
    ).toEqual({
      line: "room",
      send: "ready",
      hint: "chat.composer",
    });
    expect(
      look({ draft: "", roomId: ROOM, connectionState: "connected" }),
    ).toEqual({
      line: "room",
      send: "quiet",
      hint: "chat.composer",
    });
  });

  it("keeps Send on and the line whole while reconnecting", () => {
    expect(
      look({
        draft: "hi",
        roomId: ROOM,
        connectionState: "reconnecting",
      }),
    ).toEqual({
      line: "room",
      send: "ready",
      hint: "chat.composer",
    });
  });

  it("turns Send off and the line dashed once offline, the draft kept as it is", () => {
    expect(
      look({ draft: "hi", roomId: ROOM, connectionState: "offline" }),
    ).toEqual({
      line: "dashed",
      send: "off",
      hint: "chat.composer",
    });
  });

  it("turns Send off and says why when the connection is replaced or stopped", () => {
    for (const connectionState of ["replaced", "stopped"] as const) {
      expect(look({ draft: "hi", roomId: ROOM, connectionState })).toEqual({
        line: "dashed",
        send: "off",
        hint: "composer.stopped",
      });
    }
  });

  it("draws the dotted thread with no room, and says why", () => {
    expect(
      look({ draft: "hi", roomId: null, connectionState: "connected" }),
    ).toEqual({
      line: "dotted",
      send: "off",
      hint: "composer.noRoom",
    });
    expect(
      look({ draft: "", roomId: null, connectionState: "stopped" }),
    ).toMatchObject({ line: "dotted", hint: "composer.stopped" });
  });

  it("says nothing can be sent when the app has no server", () => {
    expect(look({ draft: "hi", roomId: null, connectionState: null })).toEqual({
      line: "dotted",
      send: "off",
      hint: "composer.stopped",
    });
  });

  it("is ready for a draft over the transport bound, which a press marks too long", () => {
    expect(
      look({
        draft: "x".repeat(MAX_TEXT_TRANSPORT_LENGTH + 1),
        roomId: ROOM,
        connectionState: "connected",
      }),
    ).toMatchObject({ send: "ready" });
  });

  it("offers Record in Send's place only with no draft, where a message could go", () => {
    const sendOf = (
      draft: string,
      roomId: string | null,
      connectionState: "connected" | "offline",
    ) => composerLook({ draft, roomId, connectionState, canRecord: true }).send;
    expect(sendOf("", ROOM, "connected")).toBe("record");
    expect(sendOf("hi", ROOM, "connected")).toBe("ready");
    expect(sendOf("", ROOM, "offline")).toBe("off");
    expect(sendOf("", null, "connected")).toBe("off");
  });
});
