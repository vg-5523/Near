/**
 * How the app asks the device for one reading of its position: which
 * accuracy, given the platform and what the location library reports about
 * the device's providers.
 *
 * On Android a reading asked at Balanced is served by Google's fused
 * provider. On one emulator, with the network provider disabled and Google's
 * location accuracy dialog offered, such a reading did not come in seven
 * attempts, so gps was apparently not turned on for it: the library answered
 * after about 30 s that the current location is unavailable. It came only just after High readings,
 * apparently from the gps fix those left behind. Asked at High, the same
 * device answered from gps in about 4 s (`docs/android-position-trial.md`;
 * not run on a real phone). So on Android, with the network provider off
 * and gps on, the app asks for High.
 *
 * In a browser the app asks for High, bounds the age of a cached position
 * and gives the browser a wait of its own. The library's web code calls the
 * browser with `enableHighAccuracy` only above Balanced, `maximumAge:
 * Infinity` and no `timeout`, then spreads the app's options over them, so
 * at Balanced the browser is never asked for gps and may hand back its first
 * reading at every later ask
 * (`node_modules/expo-location/build/ExpoLocation.web.js`,
 * `getCurrentPositionAsync`). A request on the web therefore carries the
 * browser's own three options as well.
 *
 * In every other case, and on iOS, it asks at `APP_ACCURACY`.
 *
 * The provider report is read with its own short wait. A report that fails
 * or does not come in time gives `APP_ACCURACY`, so the report never costs a
 * reading. Off Android it is not read at all.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `position.ts` hands in the library's calls and values.
 */

import { REPORT_INTERVAL_MS } from "@proximity/shared/protocol";
import type { Logger } from "./log";

/** The accuracies the library offers, from the app's own up. */
export type DeviceAccuracy =
  "balanced" | "high" | "highest" | "bestForNavigation";

/** The accuracy the app asks for unless the rule says otherwise. */
export const APP_ACCURACY: DeviceAccuracy = "balanced";

/** How long the provider report is waited for before a reading. */
export const PROVIDER_REPORT_WAIT_MS = 1_000;

/** How much shorter than the report interval a browser's cached position and its own wait are. */
const WEB_READING_MARGIN_MS = 5_000;

/**
 * The oldest position a browser may hand back from its cache for a reading:
 * the report interval less `WEB_READING_MARGIN_MS`.
 *
 * Indoors a browser's first high-accuracy fix can take longer than the app's
 * own wait for a reading (`DEVICE_WAIT_MS` in `positionSource.ts`, 10 s).
 * The app then reports nothing that time, but the browser keeps going and
 * keeps the fix it finds, so the next report, one interval later, is
 * answered from that cache while the fix is younger than this. A first
 * report can still fail while the fix is being found. A position handed back
 * can be this old, so someone walking may be reported up to this far behind.
 * Nobody has seen how long a phone's browser takes: not run on a phone.
 */
export const WEB_READING_MAX_AGE_MS =
  REPORT_INTERVAL_MS - WEB_READING_MARGIN_MS;

/**
 * How long a browser itself works on one reading before it gives up with its
 * timeout error: the same as `WEB_READING_MAX_AGE_MS`, so a reading that
 * never comes ends before the next report asks again, and asks do not pile
 * up. The app stops waiting sooner; a fix that arrives after the app stopped
 * still fills the browser's cache.
 */
export const WEB_READING_TIMEOUT_MS = WEB_READING_MAX_AGE_MS;

/** The library's value for each accuracy. */
export type AccuracyValues<V> = Readonly<Record<DeviceAccuracy, V>>;

/**
 * The options handed to the library's one-reading call.
 *
 * On the web they also carry the browser's own three options, which the
 * library hands to `navigator.geolocation.getCurrentPosition` over its own;
 * off the web they carry none of them.
 */
export interface FixRequest<V> {
  readonly accuracy: V;
  readonly mayShowUserSettingsDialog: boolean;
  /** The browser's own option: whether it is asked for its sharpest position. Web only. */
  readonly enableHighAccuracy?: boolean;
  /** The browser's own option: the oldest cached position it may hand back, in milliseconds. Web only. */
  readonly maximumAge?: number;
  /** The browser's own option: how long it works on the reading before it gives up, in milliseconds. Web only. */
  readonly timeout?: number;
}

/** The options for one reading at `accuracy`, with nothing else in them. */
export function fixRequest<V>(
  accuracy: DeviceAccuracy,
  values: AccuracyValues<V>,
  mayShowUserSettingsDialog: boolean,
): FixRequest<V> {
  return { accuracy: values[accuracy], mayShowUserSettingsDialog };
}

/**
 * The options for one reading at `accuracy` in a browser: those of
 * `fixRequest`, plus the browser's high accuracy for every accuracy sharper
 * than Balanced, as the library's own comparison makes it, a cached
 * position no older than `WEB_READING_MAX_AGE_MS`, and the browser's own
 * wait of `WEB_READING_TIMEOUT_MS`.
 */
export function browserFixRequest<V>(
  accuracy: DeviceAccuracy,
  values: AccuracyValues<V>,
  mayShowUserSettingsDialog: boolean,
): FixRequest<V> {
  return {
    ...fixRequest(accuracy, values, mayShowUserSettingsDialog),
    enableHighAccuracy: accuracy !== "balanced",
    maximumAge: WEB_READING_MAX_AGE_MS,
    timeout: WEB_READING_TIMEOUT_MS,
  };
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
export type AccuracyReason =
  "networkOff" | "usual" | "noReport" | "web" | "notAndroid";

/** The accuracy the rule chose, and why. */
export interface RuledAccuracy {
  readonly accuracy: DeviceAccuracy;
  readonly reason: AccuracyReason;
}

/**
 * The accuracy to ask for: High in a browser, High on Android when the report
 * says the network provider is off and gps is on, else `APP_ACCURACY`.
 */
export function accuracyFor(
  platform: string,
  report: ProviderReport,
): RuledAccuracy {
  if (platform === "web") {
    return { accuracy: "high", reason: "web" };
  }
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

/** What was decided for one reading. */
export interface FixDecision {
  /** The accuracy asked for. */
  readonly accuracy: DeviceAccuracy;
  readonly ruled: RuledAccuracy;
  /** DIAG(android-position): whether the debug screen's choice was asked for in place of the rule's. */
  readonly isOverridden: boolean;
  readonly providerReport: ProviderReport;
}

/** What one reading needs: the platform, the library's calls and values, and the log. */
export interface FixAsk<V, F> {
  readonly platform: string;
  readonly mayShowUserSettingsDialog: boolean;
  readonly values: AccuracyValues<V>;
  readonly readProviders: () => Promise<ProviderAnswer>;
  readonly now: () => number;
  readonly log: Logger;
  /** DIAG(android-position): the debug screen's choice, asked for in place of the rule's; `null` for none. */
  readonly override: DeviceAccuracy | null;
  /** Makes the reading with `request`, and is told what was decided. */
  readonly read: (request: FixRequest<V>, decision: FixDecision) => Promise<F>;
}

/**
 * Makes one reading: reads the provider report on Android, asks for the
 * accuracy the rule gives (or the debug screen's choice), and logs the
 * rule's choice in one debug line.
 */
export async function askForFix<V, F>(ask: FixAsk<V, F>): Promise<F> {
  const providerReport = await readProviderReport(
    ask.platform,
    ask.readProviders,
    ask.now,
    PROVIDER_REPORT_WAIT_MS,
  );
  const ruled = accuracyFor(ask.platform, providerReport);
  ask.log.debug("device reading accuracy chosen", {
    accuracy: ruled.accuracy,
    reason: ruled.reason,
    report: providerReport.kind,
    reportTookMs:
      providerReport.kind === "notAsked" ? null : providerReport.tookMs,
    reportCode: providerReport.kind === "failed" ? providerReport.code : null,
  });
  let accuracy = ruled.accuracy;
  // DIAG(android-position): the debug screen's choice, in place of the rule's.
  accuracy = ask.override ?? accuracy;
  const request =
    ask.platform === "web"
      ? browserFixRequest(accuracy, ask.values, ask.mayShowUserSettingsDialog)
      : fixRequest(accuracy, ask.values, ask.mayShowUserSettingsDialog);
  return ask.read(request, {
    accuracy,
    ruled,
    // DIAG(android-position)
    isOverridden: ask.override !== null,
    providerReport,
  });
}

/** Logs a failed permission question or reading: one warning with the library's code and message. */
export function logDeviceFailure(log: Logger, error: unknown): void {
  log.warn("device position failed", { ...describeError(error) });
}
