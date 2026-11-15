/**
 * Tests of how an age and a short time are written. Every expected value is
 * typed by hand from the rule, never made by the function under test.
 */

import { describe, expect, it } from "vitest";
import { formatAge, formatShortTime, formatWait } from "./format";

const SECOND_MS = 1_000;
const MINUTE_MS = 60 * SECOND_MS;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

describe("formatAge", () => {
  it("writes under a minute in whole seconds, rounded down", () => {
    expect(formatAge(0)).toBe("0 seconds");
    expect(formatAge(1_000)).toBe("1 second");
    expect(formatAge(1_999)).toBe("1 second");
    expect(formatAge(20_000)).toBe("20 seconds");
    expect(formatAge(59_999)).toBe("59 seconds");
  });

  it("writes nothing below zero, as a clock behind the server's can give", () => {
    expect(formatAge(-5_000)).toBe("0 seconds");
  });

  it("writes under an hour in minutes, rounded to the nearest", () => {
    expect(formatAge(60_000)).toBe("1 minute");
    expect(formatAge(89_000)).toBe("1 minute");
    expect(formatAge(90_000)).toBe("2 minutes");
    expect(formatAge(38 * MINUTE_MS)).toBe("38 minutes");
    expect(formatAge(59 * MINUTE_MS + 29_000)).toBe("59 minutes");
  });

  it("writes a nearest minute of 60 as an hour", () => {
    expect(formatAge(59 * MINUTE_MS + 30_000)).toBe("1 hour");
  });

  it("writes from an hour in hours and minutes, leaving out 0 minutes", () => {
    expect(formatAge(HOUR_MS)).toBe("1 hour");
    expect(formatAge(HOUR_MS + MINUTE_MS)).toBe("1 hour 1 minute");
    expect(formatAge(2 * HOUR_MS + 35 * MINUTE_MS)).toBe("2 hours 35 minutes");
    expect(formatAge(23 * HOUR_MS + 59 * MINUTE_MS)).toBe(
      "23 hours 59 minutes",
    );
  });

  it("writes from a day in days and hours, the hours rounded to the nearest", () => {
    expect(formatAge(DAY_MS)).toBe("1 day");
    expect(formatAge(DAY_MS + 29 * MINUTE_MS)).toBe("1 day");
    expect(formatAge(DAY_MS + 30 * MINUTE_MS)).toBe("1 day 1 hour");
    expect(formatAge(3 * DAY_MS + 4 * HOUR_MS)).toBe("3 days 4 hours");
    expect(formatAge(6 * DAY_MS + 23 * HOUR_MS)).toBe("6 days 23 hours");
  });

  it("writes from a week in weeks and days, the days rounded to the nearest", () => {
    expect(formatAge(7 * DAY_MS)).toBe("1 week");
    expect(formatAge(9 * DAY_MS)).toBe("1 week 2 days");
    expect(formatAge(7 * DAY_MS + 11 * HOUR_MS)).toBe("1 week");
    expect(formatAge(7 * DAY_MS + 12 * HOUR_MS)).toBe("1 week 1 day");
    expect(formatAge(21 * DAY_MS)).toBe("3 weeks");
  });
});

/**
 * The time's text with every kind of space made a plain one. Recent ICU puts a
 * narrow no-break space before "PM"; which one a phone puts there is not this
 * rule's to say.
 */
function plainSpaces(text: string): string {
  return text.replace(/\s/gu, " ");
}

/** 19:05:42 on 2026-11-14, UTC. */
const EVENING_MS = Date.UTC(2026, 10, 14, 19, 5, 42);
/** 07:05:42 on 2026-11-14, UTC. */
const MORNING_MS = Date.UTC(2026, 10, 14, 7, 5, 42);

describe("formatShortTime", () => {
  it("writes hours and minutes on a 12-hour phone, with no seconds", () => {
    const form = { locale: "en-US", timeZone: "UTC" };
    expect(plainSpaces(formatShortTime(EVENING_MS, form))).toBe("7:05 PM");
    expect(plainSpaces(formatShortTime(MORNING_MS, form))).toBe("7:05 AM");
  });

  it("writes hours and minutes on a 24-hour phone, with no seconds", () => {
    const form = { locale: "en-GB", timeZone: "UTC" };
    expect(formatShortTime(EVENING_MS, form)).toBe("19:05");
    expect(formatShortTime(MORNING_MS, form)).toBe("07:05");
  });

  it("follows the time zone it is given", () => {
    const form = { locale: "en-GB", timeZone: "Asia/Kolkata" };
    expect(formatShortTime(EVENING_MS, form)).toBe("00:35");
  });

  it("writes no seconds in the phone's own form", () => {
    expect(formatShortTime(EVENING_MS)).not.toMatch(/42/u);
    expect(formatShortTime(EVENING_MS)).toMatch(/\d{1,2}\D\d{2}/u);
  });
});

describe("formatWait", () => {
  it("writes under a minute in whole seconds, rounded up, at least one", () => {
    expect(formatWait(0)).toBe("1 second");
    expect(formatWait(1_000)).toBe("1 second");
    expect(formatWait(1_001)).toBe("2 seconds");
    expect(formatWait(30_000)).toBe("30 seconds");
    expect(formatWait(59_001)).toBe("60 seconds");
  });

  it("writes from a minute in minutes, rounded to the nearest", () => {
    expect(formatWait(60_000)).toBe("1 minute");
    expect(formatWait(89_999)).toBe("1 minute");
    expect(formatWait(90_000)).toBe("2 minutes");
    expect(formatWait(180_000)).toBe("3 minutes");
  });
});
