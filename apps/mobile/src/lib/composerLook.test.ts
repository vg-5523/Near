/**
 * Tests of the composer's look: the line written on, Send's look and the
 * hint, following `chooseSend`: Send on while reconnecting and off once
 * offline.
 */

import { describe, expect, it } from "vitest";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import { composerLook } from "./composerLook";

const ROOM = "1794387600000-12";

describe("composerLook", () => {
  it("is ready with a draft in a room over an open connection, quiet with none", () => {
    expect(
      composerLook({ draft: "hi", roomId: ROOM, connectionState: "connected" }),
    ).toEqual({
      line: "room",
      send: "ready",
      isSendPressable: true,
      hint: "chat.composer",
      isHintReason: false,
    });
    expect(
      composerLook({ draft: "", roomId: ROOM, connectionState: "connected" }),
    ).toEqual({
      line: "room",
      send: "quiet",
      isSendPressable: false,
      hint: "chat.composer",
      isHintReason: false,
    });
  });

  it("keeps Send on and the line whole while reconnecting", () => {
    expect(
      composerLook({
        draft: "hi",
        roomId: ROOM,
        connectionState: "reconnecting",
      }),
    ).toEqual({
      line: "room",
      send: "ready",
      isSendPressable: true,
      hint: "chat.composer",
      isHintReason: false,
    });
  });

  it("turns Send off and the line dashed once offline, the draft kept as it is", () => {
    expect(
      composerLook({ draft: "hi", roomId: ROOM, connectionState: "offline" }),
    ).toEqual({
      line: "dashed",
      send: "off",
      isSendPressable: false,
      hint: "chat.composer",
      isHintReason: false,
    });
  });

  it("turns Send off and says why when the connection is replaced or stopped", () => {
    for (const connectionState of ["replaced", "stopped"] as const) {
      expect(
        composerLook({ draft: "hi", roomId: ROOM, connectionState }),
      ).toEqual({
        line: "dashed",
        send: "off",
        isSendPressable: false,
        hint: "composer.stopped",
        isHintReason: true,
      });
    }
  });

  it("draws the dotted thread with no room, and says why", () => {
    expect(
      composerLook({ draft: "hi", roomId: null, connectionState: "connected" }),
    ).toEqual({
      line: "dotted",
      send: "off",
      isSendPressable: false,
      hint: "composer.noRoom",
      isHintReason: true,
    });
    expect(
      composerLook({ draft: "", roomId: null, connectionState: "stopped" }),
    ).toMatchObject({ line: "dotted", hint: "composer.stopped" });
  });

  it("says nothing can be sent when the app has no server", () => {
    expect(
      composerLook({ draft: "hi", roomId: null, connectionState: null }),
    ).toEqual({
      line: "dotted",
      send: "off",
      isSendPressable: false,
      hint: "composer.stopped",
      isHintReason: true,
    });
  });

  it("is ready for a draft over the transport bound, which a press marks too long", () => {
    expect(
      composerLook({
        draft: "x".repeat(MAX_TEXT_TRANSPORT_LENGTH + 1),
        roomId: ROOM,
        connectionState: "connected",
      }),
    ).toMatchObject({ send: "ready", isSendPressable: true });
  });
});
