/**
 * The room page's clock: the present by the server's clock, stepped as
 * `clockStepMs` says for the room the page shows, a second while the room's
 * age reads in seconds and fifteen after, and still with no room.
 *
 * The phone's time is read when the page mounts, at each step, whenever the
 * room changes, and when the app returns to the front, so a room just entered
 * or a phone just woken is never drawn from a time read long before. The
 * server's time is counted from the last welcome (`serverNowMs`), so it
 * follows a new welcome at once.
 *
 * Owns: when the page's present is read again.
 * Lifecycle: the step's timer ends when the page unmounts or the step changes.
 */

import { useEffect, useState } from "react";
import { clockStepMs } from "../lib/roomPage";
import { serverNowMs } from "../lib/serverClock";
import type { ConnectionSnapshot } from "../lib/socketClient";
import { useAppReturnedToFront } from "./useAppReturnedToFront";

/**
 * The present by the server's clock, for a page whose room began at
 * `beganAtMs` (`null` with no room), from the last welcome `lastWelcome`.
 */
export function usePageClock(
  beganAtMs: number | null,
  lastWelcome: ConnectionSnapshot["lastWelcome"],
): number {
  const [phoneNowMs, setPhoneNowMs] = useState(() => Date.now());
  const nowMs = serverNowMs(lastWelcome, phoneNowMs);
  const stepMs = clockStepMs(
    beganAtMs === null ? null : Math.max(0, nowMs - beganAtMs),
  );

  useEffect(() => {
    setPhoneNowMs(Date.now());
  }, [beganAtMs]);

  useEffect(() => {
    if (stepMs === null) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setPhoneNowMs(Date.now());
    }, stepMs);
    return () => {
      clearTimeout(timer);
    };
  }, [stepMs, phoneNowMs]);

  useAppReturnedToFront(() => {
    setPhoneNowMs(Date.now());
  });

  return nowMs;
}
