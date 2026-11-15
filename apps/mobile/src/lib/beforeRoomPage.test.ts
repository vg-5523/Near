/**
 * Tests of the connection's sentence, one for the page with no room and the
 * strip over a room's conversation. The page with no room itself is tested
 * through the room page's model, which decides when it stands
 * (`roomPage.test.ts`).
 */

import { describe, expect, it } from "vitest";
import { say } from "../wording";
import { beforeRoomOf, connectionSentence } from "./beforeRoomPage";
import type { ConnectionState } from "./socketClient";
import { standingOf } from "./standing";

const STATES: readonly (ConnectionState | null)[] = [
  null,
  "connected",
  "reconnecting",
  "offline",
  "replaced",
  "stopped",
];

describe("connectionSentence", () => {
  it.each([
    [null, "connection.notConfigured"],
    ["connected", "connection.connected"],
    ["reconnecting", "connection.reconnecting"],
    ["offline", "connection.offline"],
    ["replaced", "connection.replaced"],
    ["stopped", "connection.stopped"],
  ] as const)("tells a connection of %s as %s", (state, sentence) => {
    expect(connectionSentence(state)).toBe(sentence);
    expect(say(connectionSentence(state))).not.toBe("");
  });

  it("is the same sentence on the strip and on the page with no room", () => {
    for (const connectionState of STATES) {
      const line = beforeRoomOf({
        summary: "chat.waiting",
        reportStatus: { kind: "starting" },
        connectionState,
        canOpenSettings: false,
        canAskLocationAgain: false,
        isAskingLocationAgain: false,
      }).connection;
      const strip = standingOf({
        connectionState,
        reportStatus: { kind: "reported" },
      });
      expect(line?.sentence).toBe(connectionSentence(connectionState));
      if (connectionState !== "connected") {
        expect(strip?.sentence).toBe(connectionSentence(connectionState));
      }
    }
  });
});
