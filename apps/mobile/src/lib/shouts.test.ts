import { describe, expect, it } from "vitest";
import { oneLine, shoutFaultOf, shoutStanding } from "./shouts";

const FREE = { maxLength: 10, nextAtMs: null };

describe("shoutStanding", () => {
  it("counts characters as people see them, less the white space round them, and lets only a fitting text go", () => {
    expect(shoutStanding(FREE, "  ", 0)).toEqual({
      left: 10,
      waitMs: null,
      canGo: false,
    });
    expect(shoutStanding(FREE, " 🎉🎉 ", 0)).toMatchObject({
      left: 8,
      canGo: true,
    });
    expect(shoutStanding(FREE, "a".repeat(10), 0).canGo).toBe(true);
    expect(shoutStanding(FREE, "a".repeat(12), 0)).toMatchObject({
      left: -2,
      canGo: false,
    });
  });

  it("holds a shout until the server's time for the next one, and not after", () => {
    const waiting = { maxLength: 10, nextAtMs: 1_000 };
    expect(shoutStanding(waiting, "hi", 400)).toMatchObject({
      waitMs: 600,
      canGo: false,
    });
    expect(shoutStanding(waiting, "hi", 1_000)).toMatchObject({
      waitMs: null,
      canGo: true,
    });
  });
});

describe("oneLine", () => {
  it("makes one line of a text with line breaks", () => {
    expect(oneLine("one \n\n two\tthree\r\n")).toBe("one two three ");
  });
});

describe("shoutFaultOf", () => {
  it("tells why a shout did not go out, and nothing when it did", () => {
    expect(
      shoutFaultOf({ isDelivered: true, reply: { ok: true, data: {} } }),
    ).toBeNull();
    expect(shoutFaultOf({ isDelivered: false })).toBe("shout.notAnswered");
    const refused = (code: "TOO_SOON" | "WRONG_ROOM" | "OFF") =>
      shoutFaultOf({ isDelivered: true, reply: { ok: false, code } });
    expect(refused("TOO_SOON")).toBe("shout.tooSoon");
    expect(refused("WRONG_ROOM")).toBe("shout.roomChanged");
    expect(refused("OFF")).toBe("shout.notTaken");
  });
});
