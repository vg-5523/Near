/**
 * The server's time now, as the phone works it out from the last welcome.
 *
 * Times the server sends are its own clock's. The app counts from them with
 * the server time its last welcome carried and how long ago, by the phone's
 * clock, that welcome arrived, so a phone whose clock is off still measures
 * from the server's times correctly. Before any welcome there is no server
 * time, and the phone's own stands in.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 */

import type { ConnectionSnapshot } from "./socketClient";

/** The server's time now, from the last welcome; the phone's own time before any. */
export function serverNowMs(
  lastWelcome: ConnectionSnapshot["lastWelcome"],
  phoneNowMs: number,
): number {
  return lastWelcome === null
    ? phoneNowMs
    : lastWelcome.serverTimeMs + (phoneNowMs - lastWelcome.receivedAtMs);
}
