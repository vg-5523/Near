/**
 * DIAG(android-position): reads what `expo-location` says around one attempt
 * to read the device's position, for the record in `positionDiagnostics.ts`.
 *
 * Every read here is one the library makes without prompting and without a
 * new reading: the permission as it stands, the providers, whether location
 * services are on, and the last known position. Each is sent after the
 * reading has been asked, so none can delay it, and a failure is recorded,
 * never thrown.
 */

import * as Location from "expo-location";
import { providerSnapshot } from "./deviceReading";
import {
  failedProbe,
  recordFix,
  recordPermission,
  type AttemptHandle,
} from "./positionDiagnostics";

/** Reads the permission, providers, services and last known position into `attempt`, each as it answers. */
export function readAttemptContext(
  attempt: AttemptHandle,
  now: () => number,
): void {
  void Location.getForegroundPermissionsAsync().then(
    (answer) => {
      attempt.noteContext("permission", {
        kind: "read",
        value: recordPermission(answer),
      });
    },
    (error: unknown) => {
      attempt.noteContext("permission", failedProbe(error));
    },
  );
  void Location.getProviderStatusAsync().then(
    (answer) => {
      attempt.noteContext("providers", {
        kind: "read",
        value: providerSnapshot(answer),
      });
    },
    (error: unknown) => {
      attempt.noteContext("providers", failedProbe(error));
    },
  );
  void Location.hasServicesEnabledAsync().then(
    (isEnabled) => {
      attempt.noteContext("servicesEnabled", {
        kind: "read",
        value: isEnabled,
      });
    },
    (error: unknown) => {
      attempt.noteContext("servicesEnabled", failedProbe(error));
    },
  );
  void Location.getLastKnownPositionAsync().then(
    (fix) => {
      attempt.noteContext("lastKnown", {
        kind: "read",
        value: fix === null ? null : recordFix(fix, now()),
      });
    },
    (error: unknown) => {
      attempt.noteContext("lastKnown", failedProbe(error));
    },
  );
}
