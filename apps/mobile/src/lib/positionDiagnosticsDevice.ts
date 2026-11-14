/**
 * DIAG(android-position): reads what `expo-location` says around one attempt
 * to read the device's position, for the record in `positionDiagnostics.ts`.
 *
 * Every read here is one the library makes without prompting and without a
 * new reading: the permission as it stands, the providers, whether location
 * services are on, and the last known position. Each runs beside the
 * attempt, never before it, and a failure is recorded, never thrown.
 */

import * as Location from "expo-location";
import {
  failedProbe,
  recordFix,
  recordPermission,
  recordProviders,
  type AccuracyValues,
  type AttemptHandle,
} from "./positionDiagnostics";

/** The library's value for each accuracy the debug screen offers. */
export const ACCURACY_VALUES: AccuracyValues<Location.Accuracy> = {
  balanced: Location.Accuracy.Balanced,
  high: Location.Accuracy.High,
  highest: Location.Accuracy.Highest,
  bestForNavigation: Location.Accuracy.BestForNavigation,
};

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
        value: recordProviders(answer),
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
