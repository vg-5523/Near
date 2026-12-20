/**
 * Whether a time of the server's has come, drawn again as it does.
 *
 * Invariant: it waits for no more than one timer, which ends with the
 * component.
 */

import { useEffect, useState } from "react";
import { serverNowMs } from "../lib/serverClock";
import { useConnection } from "./useConnection";

/** Whether `atMs`, in the server's epoch milliseconds, is now or past; `true` for `null`, which waits for nothing. */
export function useHasCome(atMs: number | null): boolean {
  const lastWelcome = useConnection()?.lastWelcome ?? null;
  const [phoneNowMs, setPhoneNowMs] = useState(() => Date.now());
  const leftMs =
    atMs === null ? 0 : atMs - serverNowMs(lastWelcome, phoneNowMs);
  useEffect(() => {
    if (atMs === null) {
      return undefined;
    }
    // A wait that began after the last drawing is measured from now.
    const left = atMs - serverNowMs(lastWelcome, Date.now());
    const timer = setTimeout(
      () => {
        setPhoneNowMs(Date.now());
      },
      Math.max(0, left),
    );
    return () => {
      clearTimeout(timer);
    };
  }, [atMs, lastWelcome]);
  return leftMs <= 0;
}
