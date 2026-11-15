/**
 * DIAG(android-position): the record of device readings and the accuracy
 * choice, kept current, for the debug screen and the override bar.
 */

import { useCallback, useSyncExternalStore } from "react";
import type { DeviceAccuracy } from "../lib/deviceReading";
import type { DeviceAttempt } from "../lib/positionDiagnostics";
import { useAppServices } from "./appServices";

/** The kept attempts, the accuracy chosen (`null` when the app's rule decides), and the way to choose another. */
export interface PositionDiagnosticsView {
  readonly attempts: readonly DeviceAttempt[];
  readonly accuracy: DeviceAccuracy | null;
  readonly chooseAccuracy: (accuracy: DeviceAccuracy | null) => void;
}

/** The record of device readings, kept current. */
export function usePositionDiagnostics(): PositionDiagnosticsView {
  const { diagnostics } = useAppServices().positions;
  const subscribe = useCallback(
    (listener: () => void) => diagnostics.subscribe(listener),
    [diagnostics],
  );
  const attempts = useSyncExternalStore(subscribe, () =>
    diagnostics.attempts(),
  );
  const accuracy = useSyncExternalStore(subscribe, () =>
    diagnostics.accuracy(),
  );
  const chooseAccuracy = useCallback(
    (chosen: DeviceAccuracy | null) => {
      diagnostics.chooseAccuracy(chosen);
    },
    [diagnostics],
  );
  return { attempts, accuracy, chooseAccuracy };
}
