/**
 * Whether the room page is showing a room forming: for a moment after a
 * reader who was told that nobody is near is put in a room, while its
 * people's bricks come. There is no such moment for a reader who was in a room
 * from the first, nor when the phone asks apps to keep still.
 */

import { useEffect, useState } from "react";
import { FORMING } from "../theme/parts/motion";

/** Where the reader stands: told that nobody is near, in a room, or neither yet. */
export type Standpoint = "alone" | "inRoom" | "unknown";

/** Whether a room is being shown as it forms. */
export function useForming(standpoint: Standpoint, isStill: boolean): boolean {
  const [before, setBefore] = useState(standpoint);
  const [isForming, setIsForming] = useState(false);
  if (standpoint !== before) {
    setBefore(standpoint);
    setIsForming(!isStill && before === "alone" && standpoint === "inRoom");
  }
  useEffect(() => {
    if (!isForming) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setIsForming(false);
    }, FORMING.standsMs);
    return () => {
      clearTimeout(timer);
    };
  }, [isForming]);
  return isForming;
}
