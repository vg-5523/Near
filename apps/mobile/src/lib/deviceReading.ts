/**
 * How the app asks the device for one reading of its position: which
 * accuracy, given the platform and what the location library reports about
 * the device's providers.
 *
 * On Android a reading asked at Balanced is served by Google's fused
 * provider without gps. With the network provider off (Google's Location
 * Accuracy turned off) no such reading ever comes: the library answers after
 * about 30 s that the current location is unavailable. Asked at High, the
 * same device answers from gps. So on Android, with the network provider off
 * and gps on, the app asks for High; in every other case, and on every other
 * platform, it asks at `APP_ACCURACY`, as it always has.
 *
 * The provider report is read with its own short wait, and a report that
 * fails or does not come in time leaves the request as it always was: the
 * report never costs a reading. Off Android it is not read at all.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `position.ts` hands in the library's calls and values.
 */

/** The accuracies the library offers, from the app's own up. */
export type DeviceAccuracy =
  "balanced" | "high" | "highest" | "bestForNavigation";

/** The accuracy the app asks for unless the rule says otherwise. */
export const APP_ACCURACY: DeviceAccuracy = "balanced";

/** How long the provider report is waited for before a reading. */
export const PROVIDER_REPORT_WAIT_MS = 1_000;

/** The library's value for each accuracy. */
export type AccuracyValues<V> = Readonly<Record<DeviceAccuracy, V>>;

/** The options handed to the library's one-reading call. */
export interface FixRequest<V> {
  readonly accuracy: V;
  readonly mayShowUserSettingsDialog: boolean;
}

/** The options for one reading at `accuracy`, with nothing else in them. */
export function fixRequest<V>(
  accuracy: DeviceAccuracy,
  values: AccuracyValues<V>,
  mayShowUserSettingsDialog: boolean,
): FixRequest<V> {
  return { accuracy: values[accuracy], mayShowUserSettingsDialog };
}

/** The library's provider report, as far as the app reads it. */
export interface ProviderAnswer {
  readonly locationServicesEnabled?: boolean;
  readonly backgroundModeEnabled?: boolean;
  readonly gpsAvailable?: boolean;
  readonly networkAvailable?: boolean;
  readonly passiveAvailable?: boolean;
}

/** The providers as the library reported them. `null` means it gave no value. */
export interface ProviderSnapshot {
  readonly isLocationServicesEnabled: boolean | null;
  readonly isBackgroundModeEnabled: boolean | null;
  readonly isGpsAvailable: boolean | null;
  readonly isNetworkAvailable: boolean | null;
  readonly isPassiveAvailable: boolean | null;
}

/** The providers, from the library's answer. */
export function providerSnapshot(answer: ProviderAnswer): ProviderSnapshot {
  return {
    isLocationServicesEnabled: answer.locationServicesEnabled ?? null,
    isBackgroundModeEnabled: answer.backgroundModeEnabled ?? null,
    isGpsAvailable: answer.gpsAvailable ?? null,
    isNetworkAvailable: answer.networkAvailable ?? null,
    isPassiveAvailable: answer.passiveAvailable ?? null,
  };
}

/** A library error as the app records it: its code, if it gave one, and its message. */
export interface ErrorDescription {
  readonly code: string | null;
  readonly message: string;
}

/** The code and message of whatever the library threw or rejected with. */
export function describeError(error: unknown): ErrorDescription {
  let code: string | null = null;
  let message = String(error);
  if (typeof error === "object" && error !== null) {
    if ("code" in error) {
      const raw: unknown = error.code;
      if (typeof raw === "string" || typeof raw === "number") {
        code = String(raw);
      }
    }
    if ("message" in error) {
      const raw: unknown = error.message;
      if (typeof raw === "string") {
        message = raw;
      }
    }
  }
  return { code, message };
}

/** What the provider report gave before a reading, and how long it took. */
export type ProviderReport =
  | {
      readonly kind: "read";
      readonly value: ProviderSnapshot;
      readonly tookMs: number;
    }
  | ({ readonly kind: "failed"; readonly tookMs: number } & ErrorDescription)
  | { readonly kind: "timedOut"; readonly tookMs: number }
  | { readonly kind: "notAsked" };

/**
 * Reads the provider report on Android, waiting at most `waitMs`. Off
 * Android it resolves to "not asked" without asking. It never rejects.
 */
export function readProviderReport(
  platform: string,
  read: () => Promise<ProviderAnswer>,
  now: () => number,
  waitMs: number,
): Promise<ProviderReport> {
  if (platform !== "android") {
    return Promise.resolve({ kind: "notAsked" });
  }
  const startedAtMs = now();
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve({ kind: "timedOut", tookMs: now() - startedAtMs });
    }, waitMs);
    function settle(report: ProviderReport): void {
      clearTimeout(timer);
      resolve(report);
    }
    try {
      read().then(
        (answer) => {
          settle({
            kind: "read",
            value: providerSnapshot(answer),
            tookMs: now() - startedAtMs,
          });
        },
        (error: unknown) => {
          settle({
            kind: "failed",
            ...describeError(error),
            tookMs: now() - startedAtMs,
          });
        },
      );
    } catch (error) {
      settle({
        kind: "failed",
        ...describeError(error),
        tookMs: now() - startedAtMs,
      });
    }
  });
}

/** Why the rule chose the accuracy it did. */
export type AccuracyReason = "networkOff" | "usual" | "noReport" | "notAndroid";

/** The accuracy the rule chose, and why. */
export interface RuledAccuracy {
  readonly accuracy: DeviceAccuracy;
  readonly reason: AccuracyReason;
}

/**
 * The accuracy to ask for: High on Android when the report says the network
 * provider is off and gps is on, else `APP_ACCURACY`.
 */
export function accuracyFor(
  platform: string,
  report: ProviderReport,
): RuledAccuracy {
  if (platform !== "android") {
    return { accuracy: APP_ACCURACY, reason: "notAndroid" };
  }
  if (report.kind !== "read") {
    return { accuracy: APP_ACCURACY, reason: "noReport" };
  }
  const { isNetworkAvailable, isGpsAvailable } = report.value;
  if (isNetworkAvailable === false && isGpsAvailable === true) {
    return { accuracy: "high", reason: "networkOff" };
  }
  return { accuracy: APP_ACCURACY, reason: "usual" };
}
