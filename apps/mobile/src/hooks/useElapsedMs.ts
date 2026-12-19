/** How long something that started at a time has lasted, for a component that counts it. */

import { useEffect, useState } from "react";

/** How often the count is brought up to date. */
const STEP_MS = 250;

/** The milliseconds since `startedAtMs`, by the phone's clock, kept up to date while the calling component is mounted. */
export function useElapsedMs(startedAtMs: number): number {
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, STEP_MS);
    return () => {
      clearInterval(timer);
    };
  }, []);
  return Math.max(0, nowMs - startedAtMs);
}
