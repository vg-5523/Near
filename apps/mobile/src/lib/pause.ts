/**
 * The reader's pause (`docs/specs/013-pause.md`): when they may go on, what
 * is kept of it on the device, and telling the server.
 *
 * The wait is the app's own. A clock set back makes it nothing, so nobody is
 * held paused by their phone's clock.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own.
 *
 * Owns: how long is left of the wait, the stored form, and when the server is
 * told again.
 */

import { RESUME_WAIT_MS } from "@proximity/shared/protocol";
import type { SocketClient } from "./socketClient";

/** The text a pause that began at `atMs` is kept as. */
export function storedPause(atMs: number): string {
  return String(atMs);
}

/** When the pause kept as `text` began, in the phone's epoch milliseconds; `null` when none is kept or it does not read. */
export function readPause(text: string | null): number | null {
  if (text === null || !/^\d{1,16}$/u.test(text)) {
    return null;
  }
  return Number(text);
}

/** How long until a reader who paused at `atMs` may go on; 0 when they may. */
export function resumeWaitMs(atMs: number, nowMs: number): number {
  const passedMs = nowMs - atMs;
  return passedMs < 0 ? 0 : Math.max(0, RESUME_WAIT_MS - passedMs);
}

/** How long after a pause the server did not answer it is told again. */
export const TELL_AGAIN_MS = 5_000;

/**
 * Tells the server the reader is paused, now and each time the connection
 * comes back, and again after `TELL_AGAIN_MS` while it does not answer.
 * Returns the way to stop, after which nothing more is sent.
 */
export function keepPaused(
  client: Pick<SocketClient, "snapshot" | "subscribe" | "request">,
): () => void {
  let isStopped = false;
  let wasConnected = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tell = () => {
    clearTimeout(timer);
    void client.request("room:pause", {}).then((outcome) => {
      const isHeard = outcome.isDelivered && outcome.reply.ok;
      if (!isHeard && !isStopped && wasConnected) {
        clearTimeout(timer);
        timer = setTimeout(tell, TELL_AGAIN_MS);
      }
    });
  };
  const follow = () => {
    const isConnected = client.snapshot().state === "connected";
    if (isConnected && !wasConnected) {
      wasConnected = true;
      tell();
    } else if (!isConnected) {
      wasConnected = false;
      clearTimeout(timer);
    }
  };
  const stopListening = client.subscribe(follow);
  follow();
  return () => {
    isStopped = true;
    clearTimeout(timer);
    stopListening();
  };
}
