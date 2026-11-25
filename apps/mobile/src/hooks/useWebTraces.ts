/**
 * DIAG(web-keyboard), DIAG(web-session): the keyboard record and the session
 * record, kept current, for the debug screen.
 */

import { useCallback, useSyncExternalStore } from "react";
import type { KeyboardSample } from "../lib/keyboardTrace";
import type { SessionSnapshot } from "../lib/sessionTrace";
import { useAppServices } from "./appServices";

/** The kept keyboard measures, newest first. */
export function useKeyboardSamples(): readonly KeyboardSample[] {
  const { keyboardTrace } = useAppServices();
  const subscribe = useCallback(
    (listener: () => void) => keyboardTrace.subscribe(listener),
    [keyboardTrace],
  );
  return useSyncExternalStore(subscribe, () => keyboardTrace.samples());
}

/** The session record as it stands. */
export function useSessionSnapshot(): SessionSnapshot {
  const { sessionTrace } = useAppServices();
  const subscribe = useCallback(
    (listener: () => void) => sessionTrace.subscribe(listener),
    [sessionTrace],
  );
  return useSyncExternalStore(subscribe, () => sessionTrace.snapshot());
}
