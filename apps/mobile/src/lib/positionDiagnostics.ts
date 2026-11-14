/**
 * DIAG(android-position): a record of each attempt to read the device's
 * position, and the accuracy the app asks the device for.
 *
 * Each attempt holds what was asked (the call, the accuracy, whether a system
 * dialog may show, the time the app allows), how it ended (a reading, the
 * library's error, or the app no longer waiting), and what the library said
 * around it: the permission, the location providers, whether location
 * services are on, and the last known position. The newest `ATTEMPT_LIMIT`
 * attempts are kept, newest first, for the debug screen.
 *
 * The accuracy choice lasts until the app is closed and is never saved. With
 * `DEFAULT_DEVICE_ACCURACY` chosen, `fixRequest` gives exactly the request the
 * app makes without this module.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `positionDiagnosticsDevice.ts` reads the library and hands the results in.
 *
 * Owns: the attempts, the accuracy choice, and telling subscribers of either.
 */

import type { Position } from "@proximity/shared";
import type { Logger } from "./log";

/** The accuracies the debug screen offers: the app's own, then each sharper one the library has. */
export type DeviceAccuracy =
  "balanced" | "high" | "highest" | "bestForNavigation";

/** Every accuracy the debug screen offers, the app's own first. */
export const DEVICE_ACCURACIES: readonly DeviceAccuracy[] = [
  "balanced",
  "high",
  "highest",
  "bestForNavigation",
];

/** The accuracy the app asks for unless the debug screen says otherwise. */
export const DEFAULT_DEVICE_ACCURACY: DeviceAccuracy = "balanced";

/** How many attempts are kept. */
export const ATTEMPT_LIMIT = 8;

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

/** A reading's shape as the library gives it, as far as the record needs. */
export interface FixShape {
  readonly coords: {
    readonly latitude: number;
    readonly longitude: number;
    readonly accuracy: number | null;
  };
  readonly timestamp: number;
  readonly mocked?: boolean;
}

/** A reading as recorded: where, how sure the device was, and how old it was when it arrived. */
export interface RecordedFix {
  readonly position: Position;
  readonly accuracyM: number | null;
  readonly ageMs: number;
  /** Whether the library said the reading came from a mock provider; `null` when it said nothing. */
  readonly isMocked: boolean | null;
}

/** How the library's call ended, as far as it has. */
export type AttemptOutcome =
  | { readonly kind: "waiting" }
  | { readonly kind: "reading"; readonly fix: RecordedFix }
  | {
      readonly kind: "error";
      readonly code: string | null;
      readonly message: string;
    };

/** Something read from the library beside the attempt. */
export type Probe<T> =
  | { readonly kind: "waiting" }
  | { readonly kind: "read"; readonly value: T }
  | {
      readonly kind: "failed";
      readonly code: string | null;
      readonly message: string;
    };

/** The location permission, as the library reports it. */
export interface PermissionSnapshot {
  readonly status: string;
  readonly isGranted: boolean;
  readonly canAskAgain: boolean;
  /** Android's `fine`, `coarse` or `none`; `null` when the library gave none. */
  readonly android: string | null;
  /** iOS's `full` or `reduced`; `null` when the library gave none. */
  readonly ios: string | null;
}

/** The location providers, as the library reports them. `null` means the library gave no value. */
export interface ProviderSnapshot {
  readonly isLocationServicesEnabled: boolean | null;
  readonly isBackgroundModeEnabled: boolean | null;
  readonly isGpsAvailable: boolean | null;
  readonly isNetworkAvailable: boolean | null;
  readonly isPassiveAvailable: boolean | null;
}

/** One attempt to read the device's position. */
export interface DeviceAttempt {
  readonly id: number;
  readonly platform: string;
  readonly startedAtMs: number;
  readonly call: string;
  readonly accuracy: DeviceAccuracy;
  /** The library's own value for `accuracy`, as handed to it. */
  readonly accuracyValue: string;
  readonly mayShowUserSettingsDialog: boolean;
  /** How long the app waits for the permission check and the reading together. */
  readonly appWaitMs: number;
  readonly outcome: AttemptOutcome;
  /** How long the call took to end; `null` while it has not. */
  readonly endedAfterMs: number | null;
  /** When the app stopped waiting while the call had not ended, after the start; `null` otherwise. */
  readonly appStoppedWaitingAfterMs: number | null;
  readonly permission: Probe<PermissionSnapshot>;
  readonly providers: Probe<ProviderSnapshot>;
  readonly servicesEnabled: Probe<boolean>;
  /** The last known position; a read `null` means the library had none. */
  readonly lastKnown: Probe<RecordedFix | null>;
}

/** The parts of an attempt read beside it. */
export type AttemptContext = Pick<
  DeviceAttempt,
  "permission" | "providers" | "servicesEnabled" | "lastKnown"
>;

/** The handle of one attempt in progress. */
export interface AttemptHandle {
  /** Records how `call` ends, and returns it unchanged. */
  track<T extends FixShape>(call: Promise<T>): Promise<T>;
  /** Records one thing read beside the attempt. */
  noteContext<K extends keyof AttemptContext>(
    key: K,
    value: AttemptContext[K],
  ): void;
}

/** What is asked of the device for one attempt. */
export interface AttemptRequest {
  readonly call: string;
  readonly accuracyValue: string;
  readonly mayShowUserSettingsDialog: boolean;
}

/** The attempts and the accuracy choice. */
export interface PositionDiagnostics {
  /** The accuracy the app asks for now. */
  accuracy(): DeviceAccuracy;
  /** Chooses the accuracy the app asks for, until the app is closed. */
  chooseAccuracy(accuracy: DeviceAccuracy): void;
  /** The kept attempts, newest first. The same array until something changes. */
  attempts(): readonly DeviceAttempt[];
  /** Calls `listener` whenever the attempts or the choice change. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /** Starts recording one attempt at the accuracy chosen now. */
  begin(request: AttemptRequest): AttemptHandle;
  /**
   * Runs `choose` and notes when the app stops waiting on it: an attempt
   * begun since `choose` was called that has not ended is marked as no
   * longer waited for. Returns `choose`'s own result.
   */
  watchChoice<T>(choose: () => Promise<T>): Promise<T>;
}

/** What the record is given. */
export interface PositionDiagnosticsSources {
  readonly now: () => number;
  readonly platform: string;
  readonly appWaitMs: number;
  readonly log: Logger;
}

function codeOf(error: unknown): string | null {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code: unknown = error.code;
    if (typeof code === "string" || typeof code === "number") {
      return String(code);
    }
  }
  return null;
}

function messageOf(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    const message: unknown = error.message;
    if (typeof message === "string") {
      return message;
    }
  }
  return String(error);
}

/** A failure as recorded: the library's code, if it gave one, and its message. */
export function failedProbe(error: unknown): {
  readonly kind: "failed";
  readonly code: string | null;
  readonly message: string;
} {
  return { kind: "failed", code: codeOf(error), message: messageOf(error) };
}

/** A reading as recorded, its age taken at `nowMs`. */
export function recordFix(fix: FixShape, nowMs: number): RecordedFix {
  return {
    position: { lat: fix.coords.latitude, lng: fix.coords.longitude },
    accuracyM: fix.coords.accuracy,
    ageMs: nowMs - fix.timestamp,
    isMocked: fix.mocked ?? null,
  };
}

/** The permission as recorded, from the library's answer. */
export function recordPermission(answer: {
  readonly status: string;
  readonly granted: boolean;
  readonly canAskAgain: boolean;
  readonly android?: { readonly accuracy: string };
  readonly ios?: { readonly accuracy: string };
}): PermissionSnapshot {
  return {
    status: answer.status,
    isGranted: answer.granted,
    canAskAgain: answer.canAskAgain,
    android: answer.android?.accuracy ?? null,
    ios: answer.ios?.accuracy ?? null,
  };
}

/** The providers as recorded, from the library's answer. */
export function recordProviders(answer: {
  readonly locationServicesEnabled?: boolean;
  readonly backgroundModeEnabled?: boolean;
  readonly gpsAvailable?: boolean;
  readonly networkAvailable?: boolean;
  readonly passiveAvailable?: boolean;
}): ProviderSnapshot {
  return {
    isLocationServicesEnabled: answer.locationServicesEnabled ?? null,
    isBackgroundModeEnabled: answer.backgroundModeEnabled ?? null,
    isGpsAvailable: answer.gpsAvailable ?? null,
    isNetworkAvailable: answer.networkAvailable ?? null,
    isPassiveAvailable: answer.passiveAvailable ?? null,
  };
}

function withoutPosition(fix: RecordedFix | null): object | null {
  if (fix === null) {
    return null;
  }
  return {
    hasPosition: true,
    accuracyM: fix.accuracyM,
    ageMs: fix.ageMs,
    isMocked: fix.isMocked,
  };
}

/** An attempt as a log line's fields: everything but the coordinates, which are private. */
export function loggableAttempt(attempt: DeviceAttempt): object {
  const { outcome, lastKnown } = attempt;
  return {
    ...attempt,
    outcome:
      outcome.kind === "reading"
        ? { kind: "reading", fix: withoutPosition(outcome.fix) }
        : outcome,
    lastKnown:
      lastKnown.kind === "read"
        ? { kind: "read", value: withoutPosition(lastKnown.value) }
        : lastKnown,
  };
}

const WAITING = { kind: "waiting" } as const;

/** An empty record, asking at `DEFAULT_DEVICE_ACCURACY`. */
export function createPositionDiagnostics(
  sources: PositionDiagnosticsSources,
): PositionDiagnostics {
  let accuracy = DEFAULT_DEVICE_ACCURACY;
  let attempts: readonly DeviceAttempt[] = [];
  let nextId = 1;
  const listeners = new Set<() => void>();

  function changed(): void {
    for (const listener of listeners) {
      try {
        listener();
      } catch (error) {
        sources.log.warn("position diagnostics listener failed", { error });
      }
    }
  }

  function update(
    id: number,
    change: (attempt: DeviceAttempt) => DeviceAttempt,
  ): DeviceAttempt | null {
    const index = attempts.findIndex((attempt) => attempt.id === id);
    const old = attempts[index];
    if (old === undefined) {
      return null;
    }
    const updated = change(old);
    attempts = attempts.map((attempt, at) =>
      at === index ? updated : attempt,
    );
    changed();
    return updated;
  }

  function ended(id: number, outcome: AttemptOutcome): void {
    const now = sources.now();
    const attempt = update(id, (old) => ({
      ...old,
      outcome,
      endedAfterMs: now - old.startedAtMs,
    }));
    if (attempt !== null) {
      sources.log.info("device position attempt ended", {
        attempt: loggableAttempt(attempt),
      });
    }
  }

  return {
    accuracy: () => accuracy,
    chooseAccuracy(chosen) {
      if (chosen === accuracy) {
        return;
      }
      accuracy = chosen;
      sources.log.info("device position accuracy chosen", { accuracy });
      changed();
    },
    attempts: () => attempts,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    begin(request) {
      const id = nextId;
      nextId += 1;
      const attempt: DeviceAttempt = {
        id,
        platform: sources.platform,
        startedAtMs: sources.now(),
        call: request.call,
        accuracy,
        accuracyValue: request.accuracyValue,
        mayShowUserSettingsDialog: request.mayShowUserSettingsDialog,
        appWaitMs: sources.appWaitMs,
        outcome: WAITING,
        endedAfterMs: null,
        appStoppedWaitingAfterMs: null,
        permission: WAITING,
        providers: WAITING,
        servicesEnabled: WAITING,
        lastKnown: WAITING,
      };
      attempts = [attempt, ...attempts].slice(0, ATTEMPT_LIMIT);
      sources.log.debug("device position attempt started", {
        attempt: loggableAttempt(attempt),
      });
      changed();
      return {
        track(call) {
          void call.then(
            (fix) => {
              ended(id, {
                kind: "reading",
                fix: recordFix(fix, sources.now()),
              });
            },
            (error: unknown) => {
              ended(id, { ...failedProbe(error), kind: "error" });
            },
          );
          return call;
        },
        noteContext(key, value) {
          update(id, (old) => ({ ...old, [key]: value }));
        },
      };
    },
    watchChoice(choose) {
      const firstId = nextId;
      return choose().finally(() => {
        const now = sources.now();
        for (const attempt of attempts) {
          if (attempt.id >= firstId && attempt.outcome.kind === "waiting") {
            const stopped = update(attempt.id, (old) => ({
              ...old,
              appStoppedWaitingAfterMs: now - old.startedAtMs,
            }));
            if (stopped !== null) {
              sources.log.info("device position attempt no longer waited for", {
                attempt: loggableAttempt(stopped),
              });
            }
          }
        }
      });
    },
  };
}
