/**
 * Tests of a press of Try again: which line it sends, that it sends each line
 * once however often it is pressed, and that it sends only when Send would.
 */

import { describe, expect, it } from "vitest";
import { MAX_TEXT_TRANSPORT_LENGTH } from "@proximity/shared/protocol";
import type { LogEntry } from "./messageLog";
import { claimTryAgain } from "./tryAgain";

const LINES: readonly LogEntry[] = [
  { kind: "notDelivered", token: "lost", text: "lost text", roomId: "1-7" },
  {
    kind: "refused",
    token: "fast",
    text: "fast text",
    code: "TOO_FAST",
    roomId: "1-7",
  },
  {
    kind: "refused",
    token: "long",
    text: "long text",
    code: "TOO_LONG",
    roomId: "1-7",
  },
  { kind: "pending", token: "going", text: "going text", roomId: "1-7" },
];

/** A press on `token` in the room 1-7 over an open connection, with `change` applied. */
function press(
  token: string,
  change: Partial<Parameters<typeof claimTryAgain>[1]> = {},
): Parameters<typeof claimTryAgain>[1] {
  return {
    entries: LINES,
    token,
    roomId: "1-7",
    connectionState: "connected",
    ...change,
  };
}

describe("claimTryAgain", () => {
  it("sends the line's text to the reader's room now, and records its token", () => {
    const tried = new Set<string>();
    expect(claimTryAgain(tried, press("lost"))).toEqual({
      roomId: "1-7",
      text: "lost text",
    });
    expect(claimTryAgain(tried, press("fast"))).toEqual({
      roomId: "1-7",
      text: "fast text",
    });
    expect([...tried]).toEqual(["lost", "fast"]);
  });

  it("sends a line once: a second press sends nothing, though the lines it reads still hold the line", () => {
    const tried = new Set<string>();
    expect(claimTryAgain(tried, press("lost"))).not.toBeNull();
    expect(claimTryAgain(tried, press("lost"))).toBeNull();
    expect(claimTryAgain(tried, press("lost"))).toBeNull();
    expect([...tried]).toEqual(["lost"]);
  });

  it("sends nothing for a line it may not send again, or a token the lines do not hold", () => {
    const tried = new Set<string>();
    expect(claimTryAgain(tried, press("long"))).toBeNull();
    expect(claimTryAgain(tried, press("going"))).toBeNull();
    expect(claimTryAgain(tried, press("nobody"))).toBeNull();
    expect(tried.size).toBe(0);
  });

  it("sends only when Send would: not offline, replaced or stopped, with no server or with no room, and records nothing then", () => {
    const tried = new Set<string>();
    for (const connectionState of ["offline", "replaced", "stopped"] as const) {
      expect(claimTryAgain(tried, press("lost", { connectionState }))).toBe(
        null,
      );
    }
    expect(
      claimTryAgain(tried, press("lost", { connectionState: null })),
    ).toBeNull();
    expect(claimTryAgain(tried, press("lost", { roomId: null }))).toBeNull();
    expect(tried.size).toBe(0);
    expect(
      claimTryAgain(tried, press("lost", { connectionState: "reconnecting" })),
    ).toEqual({ roomId: "1-7", text: "lost text" });
  });

  it("sends nothing for a text Send would not send as it is, and records nothing", () => {
    const tried = new Set<string>();
    const overBound: LogEntry = {
      kind: "notDelivered",
      token: "huge",
      text: "x".repeat(MAX_TEXT_TRANSPORT_LENGTH + 1),
      roomId: "1-7",
    };
    const empty: LogEntry = {
      kind: "notDelivered",
      token: "empty",
      text: "",
      roomId: "1-7",
    };
    const entries = [overBound, empty];
    expect(claimTryAgain(tried, press("huge", { entries }))).toBeNull();
    expect(claimTryAgain(tried, press("empty", { entries }))).toBeNull();
    expect(tried.size).toBe(0);
  });

  it("sends to the room the reader is in now, whatever room the line was written in", () => {
    expect(claimTryAgain(new Set(), press("lost", { roomId: "1-9" }))).toEqual({
      roomId: "1-9",
      text: "lost text",
    });
  });
});
