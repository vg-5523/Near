/**
 * Tests of the room line's wording: the room's size, framed as how far the
 * room reaches, from the number the server sends or none.
 */

import { describe, expect, it } from "vitest";
import { formatDistance } from "./lib/format";
import { say } from "./wording";

/** The room line for a room of 12 that began at the epoch, with `reachM`. */
function roomLine(reachM: number | null): string {
  return say("chat.room", { beganAtMs: 0, memberCount: 12, reachM });
}

describe("chat.room", () => {
  it("says how far the room reaches, as the room's size", () => {
    expect(roomLine(150)).toMatch(
      /^In a room of 12 that reaches about 150 m from you, since /u,
    );
  });

  it("says the cap as that far or more", () => {
    expect(roomLine(1_000)).toMatch(
      /^In a room of 12 that reaches 1 km or more from you, since /u,
    );
  });

  it("says a number above the cap as the cap or more", () => {
    expect(roomLine(1_500)).toMatch(
      /^In a room of 12 that reaches 1 km or more from you, since /u,
    );
  });

  it("says nothing about size with no number", () => {
    expect(roomLine(null)).toMatch(/^In a room of 12 since /u);
    expect(roomLine(null)).not.toMatch(/reach|m from/u);
  });
});

describe("formatDistance", () => {
  it("writes metres below a kilometre and kilometres from one on", () => {
    expect(formatDistance(50)).toBe("50 m");
    expect(formatDistance(950)).toBe("950 m");
    expect(formatDistance(1_000)).toBe("1 km");
    expect(formatDistance(1_500)).toBe("1.5 km");
  });
});

describe("chat.title", () => {
  it("names the app", () => {
    expect(say("chat.title")).toBe("Blip");
  });
});
