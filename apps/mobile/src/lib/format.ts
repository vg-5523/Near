/**
 * How numbers the app shows are written: positions, times, ages and distances.
 */

import type { Position } from "@proximity/shared";

/** How many decimal places a coordinate is shown with: about 10 cm. */
const COORDINATE_DECIMALS = 6;

/** A position as `51.500000, -0.120000`. */
export function formatPosition(position: Position): string {
  return `${position.lat.toFixed(COORDINATE_DECIMALS)}, ${position.lng.toFixed(COORDINATE_DECIMALS)}`;
}

/** How many metres a kilometre is. */
const METRES_PER_KM = 1_000;

/** A whole number of metres as `150 m`, or from a kilometre on as kilometres: `1 km`, `1.5 km`. */
export function formatDistance(metres: number): string {
  return metres < METRES_PER_KM
    ? `${String(metres)} m`
    : `${String(metres / METRES_PER_KM)} km`;
}

/** An epoch time as the local time of day, with seconds. */
export function formatTime(epochMs: number): string {
  return new Date(epochMs).toLocaleTimeString();
}

/** How many milliseconds a minute is. */
const MINUTE_MS = 60_000;

/** A wait still to come as whole minutes from a minute on, else whole seconds, at least one. */
export function formatWait(ms: number): string {
  if (ms >= MINUTE_MS) {
    const minutes = Math.round(ms / MINUTE_MS);
    return `${String(minutes)} minute${minutes === 1 ? "" : "s"}`;
  }
  const seconds = Math.max(1, Math.ceil(ms / 1_000));
  return `${String(seconds)} second${seconds === 1 ? "" : "s"}`;
}

/** The locale and time zone a time is written in, when not the phone's own. */
export interface TimeForm {
  readonly locale: string;
  readonly timeZone: string;
}

/**
 * An epoch time as hours and minutes in the phone's own form: `19:05` on a
 * 24-hour phone, `7:05 PM` on a 12-hour one. `form` fixes the locale and time
 * zone, for a test or a drawn scene; left out, they are the phone's.
 */
export function formatShortTime(epochMs: number, form?: TimeForm): string {
  return new Date(epochMs).toLocaleTimeString(form?.locale, {
    timeStyle: "short",
    ...(form === undefined ? {} : { timeZone: form.timeZone }),
  });
}

/** `1 <one>` or `<n> <many>`. */
function count(n: number, one: string, many: string): string {
  return n === 1 ? `1 ${one}` : `${String(n)} ${many}`;
}

/** A larger unit, then a smaller one left out at 0: `3 days 4 hours`, `1 day`. */
function twoUnits(
  large: number,
  [largeOne, largeMany]: readonly [string, string],
  small: number,
  [smallOne, smallMany]: readonly [string, string],
): string {
  const head = count(large, largeOne, largeMany);
  return small === 0 ? head : `${head} ${count(small, smallOne, smallMany)}`;
}

const SECONDS: readonly [string, string] = ["second", "seconds"];
const MINUTES: readonly [string, string] = ["minute", "minutes"];
const HOURS: readonly [string, string] = ["hour", "hours"];
const DAYS: readonly [string, string] = ["day", "days"];
const WEEKS: readonly [string, string] = ["week", "weeks"];

const SECONDS_PER_MINUTE = 60;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const DAYS_PER_WEEK = 7;

/**
 * How long something has existed, in words. Under a minute, whole seconds
 * rounded down (`20 seconds`); under an hour, minutes rounded to the nearest
 * (`38 minutes`); from an hour, hours and minutes, the minutes rounded to the
 * nearest (`2 hours 35 minutes`, `1 hour`); from a day, days and hours, the
 * hours rounded to the nearest (`3 days 4 hours`); from a week, weeks and
 * days, the days rounded to the nearest (`1 week 2 days`). A smaller unit is
 * left out at 0, and an age below zero is 0 seconds. It is the mockup's rule.
 */
export function formatAge(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1_000));
  if (seconds < SECONDS_PER_MINUTE) {
    return count(seconds, ...SECONDS);
  }
  const minutes = Math.round(seconds / SECONDS_PER_MINUTE);
  if (minutes < MINUTES_PER_HOUR) {
    return count(minutes, ...MINUTES);
  }
  if (minutes < HOURS_PER_DAY * MINUTES_PER_HOUR) {
    const hours = Math.floor(minutes / MINUTES_PER_HOUR);
    return twoUnits(hours, HOURS, minutes - hours * MINUTES_PER_HOUR, MINUTES);
  }
  const totalHours = Math.round(minutes / MINUTES_PER_HOUR);
  if (totalHours < DAYS_PER_WEEK * HOURS_PER_DAY) {
    const days = Math.floor(totalHours / HOURS_PER_DAY);
    return twoUnits(days, DAYS, totalHours - days * HOURS_PER_DAY, HOURS);
  }
  const totalDays = Math.round(totalHours / HOURS_PER_DAY);
  const weeks = Math.floor(totalDays / DAYS_PER_WEEK);
  return twoUnits(weeks, WEEKS, totalDays - weeks * DAYS_PER_WEEK, DAYS);
}
