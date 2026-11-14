/**
 * The made-up position in use, kept current, for the override bar and the
 * debug screen.
 */

import { useCallback, useSyncExternalStore } from "react";
import type { MadeUpPosition } from "../lib/positionSource";
import { useAppServices } from "./appServices";

/** The made-up position in use. Returns `null` when the device's own position is used. */
export function useMadeUpPosition(): MadeUpPosition | null {
  const { positions } = useAppServices();
  const subscribe = useCallback(
    (listener: () => void) => positions.subscribe(listener),
    [positions],
  );
  return useSyncExternalStore(subscribe, () => positions.madeUp());
}
