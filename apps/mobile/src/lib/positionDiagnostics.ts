/**
 * DIAG(android-position): a record of each attempt to read the device's
 * position, and the accuracy the app asks the device for.
 *
 * Each attempt holds what was asked (the call, the accuracy, whether a system
 * dialog may show, the time the app allows), how it ended (a reading, the
 * library's error, or the app no longer waiting), and what the library said
 * around it: the permission, the location providers, whether location
 * services are on, and the last known position; and whether the app set the
 * reading aside as too rough, and why. The newest `ATTEMPT_LIMIT`
 * attempts are kept, newest first, for the debug screen.
 *
 * The accuracy choice lasts until the app is closed and is never saved. With
 * no choice made, the app asks for the accuracy `accuracyFor` in
 * `deviceReading.ts` gives, the same request it makes without this module; a
 * choice overrides that rule. Each attempt says which accuracy was asked and why,
 * and what the provider report gave before it.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `positionDiagnosticsDevice.ts` reads the library and hands the results in.
 *
 * Owns: the attempts, the accuracy choice, and telling subscribers of either.
 */

import type { Position } from "@proximity/shared";
import {
  describeError,
  type AccuracyReason,
  type DeviceAccuracy,
  type ProviderReport,
  type ProviderSnapshot,
} from "./deviceReading";
import type {
  BrowserCheckCall,
  BrowserCheckRecorder,
} from "./browserCheckRecorder";
import type { BrowserCheck } from "./browserLocation";
import type { Logger } from "./log";
import type { RoughVerdict } from "./roughReading";

/** Every accuracy the debug screen offers, the app's own first. */
export const DEVICE_ACCURACIES: readonly DeviceAccuracy[] = [
  "balanced",
  "high",
  "highest",
  "bestForNavigation",
];

/** How many attempts are kept. */
export const ATTEMPT_LIMIT = 8;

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
  /** A check of the browser's permission that made no call. */
  | { readonly kind: "notCalled" }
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

/** Why an attempt asked the accuracy it did: the rule, with its reason, or the debug screen's choice. */
export type AccuracyChosenBy = AccuracyReason | "control";

/** One attempt to read the device's position. */
export interface DeviceAttempt {
  readonly id: number;
  readonly platform: string;
  readonly startedAtMs: number;
  readonly call: string;
  readonly accuracy: DeviceAccuracy;
  readonly chosenBy: AccuracyChosenBy;
  /** What the provider report gave before the reading, for the rule. */
  readonly providerReport: ProviderReport;
  /** The library's own value for `accuracy`, as handed to it. */
  readonly accuracyValue: string;
  readonly mayShowUserSettingsDialog: boolean;
  /** How long the app waits for the permission check and the reading together. */
  readonly appWaitMs: number;
  readonly outcome: AttemptOutcome;
  /** How long the call took to end; `null` while it has not. */
  readonly endedAfterMs: number | null;
  /**
   * When the app stopped waiting on this attempt's choice while the call had
   * not ended, after the call began: negative when the choice had ended
   * before the call began. `null` when the app was still waiting at the end.
   */
  readonly appStoppedWaitingAfterMs: number | null;
  /** The choice this attempt was made for; `null` when it was made for none. */
  readonly choiceId: number | null;
  readonly permission: Probe<PermissionSnapshot>;
  readonly providers: Probe<ProviderSnapshot>;
  readonly servicesEnabled: Probe<boolean>;
  /** The last known position; a read `null` means the library had none. */
  readonly lastKnown: Probe<RecordedFix | null>;
  /** Why the reading was set aside as too rough, and the limit it was over; `null` when it was not. */
  readonly setAside: SetAside | null;
  /** In a browser, a check of its permission: what its Permissions API said and whether its own call was made; `null` for a reading. */
  readonly browser: BrowserCheck | null;
}

/** A reading set aside as too rough: the verdict, and the limit the reading's figure was over. */
export interface SetAside {
  readonly verdict: RoughVerdict;
  readonly maxErrorM: number;
}

/** The parts of an attempt read beside it. */
export type AttemptContext = Pick<
  DeviceAttempt,
  | "permission"
  | "providers"
  | "servicesEnabled"
  | "lastKnown"
  | "setAside"
  | "browser"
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
  /** Records how an attempt with no library call ended. */
  end(outcome: AttemptOutcome): void;
}

/** One choice of the position the app is waiting on, handed to the attempts made for it. */
export interface ChoiceHandle {
  readonly id: number;
  /** When the app stopped waiting on the choice. Returns `null` while it still waits. */
  endedAtMs(): number | null;
}

/** What is asked of the device for one attempt. */
export interface AttemptRequest {
  readonly call: string;
  readonly accuracy: DeviceAccuracy;
  readonly chosenBy: AccuracyChosenBy;
  readonly providerReport: ProviderReport;
  readonly accuracyValue: string;
  readonly mayShowUserSettingsDialog: boolean;
}

/** The attempts and the accuracy choice. */
export interface PositionDiagnostics {
  /** The accuracy chosen on the debug screen. Returns `null` when none is, and the app's rule decides. */
  accuracy(): DeviceAccuracy | null;
  /** Chooses the accuracy the app asks for, until the app is closed; `null` leaves it to the rule. */
  chooseAccuracy(accuracy: DeviceAccuracy | null): void;
  /** The kept attempts, newest first. The same array until something changes. */
  attempts(): readonly DeviceAttempt[];
  /** Calls `listener` whenever the attempts or the choice change. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /**
   * Starts recording one attempt, made for `choice`. When the app has
   * already stopped waiting on that choice, the attempt is marked so at once.
   */
  begin(request: AttemptRequest, choice: ChoiceHandle | null): AttemptHandle;
  /**
   * Runs `choose` with the handle of its choice, and notes when the app stops
   * waiting on it: an attempt made for that choice that has not ended is
   * marked as no longer waited for. Returns `choose`'s own result.
   */
  watchChoice<T>(choose: (choice: ChoiceHandle) => Promise<T>): Promise<T>;
}

/** What the record is given. */
export interface PositionDiagnosticsSources {
  readonly now: () => number;
  readonly platform: string;
  readonly appWaitMs: number;
  readonly log: Logger;
}

/** A failure as recorded: the library's code, if it gave one, and its message. */
export function failedProbe(error: unknown): {
  readonly kind: "failed";
  readonly code: string | null;
  readonly message: string;
} {
  return { kind: "failed", ...describeError(error) };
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
  const { outcome, lastKnown, browser } = attempt;
  return {
    ...attempt,
    browser:
      browser === null
        ? null
        : {
            ...browser,
            fix:
              browser.fix === null
                ? null
                : { hasPosition: true, accuracyM: browser.fix.coords.accuracy },
          },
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

/** What an attempt has read beside it when it begins: nothing yet. */
const NOTHING_BESIDE: AttemptContext = {
  permission: WAITING,
  providers: WAITING,
  servicesEnabled: WAITING,
  lastKnown: WAITING,
  setAside: null,
  browser: null,
};

/** An empty record, with no accuracy chosen. */
export function createPositionDiagnostics(
  sources: PositionDiagnosticsSources,
): PositionDiagnostics {
  let accuracy: DeviceAccuracy | null = null;
  let attempts: readonly DeviceAttempt[] = [];
  let nextId = 1;
  let nextChoiceId = 1;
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
    begin(request, choice) {
      const id = nextId;
      nextId += 1;
      const startedAtMs = sources.now();
      const choiceEndedAtMs = choice === null ? null : choice.endedAtMs();
      const attempt: DeviceAttempt = {
        id,
        platform: sources.platform,
        startedAtMs,
        call: request.call,
        accuracy: request.accuracy,
        chosenBy: request.chosenBy,
        providerReport: request.providerReport,
        accuracyValue: request.accuracyValue,
        mayShowUserSettingsDialog: request.mayShowUserSettingsDialog,
        appWaitMs: sources.appWaitMs,
        outcome: WAITING,
        endedAfterMs: null,
        appStoppedWaitingAfterMs:
          choiceEndedAtMs === null ? null : choiceEndedAtMs - startedAtMs,
        choiceId: choice === null ? null : choice.id,
        ...NOTHING_BESIDE,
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
        end(outcome) {
          ended(id, outcome);
        },
      };
    },
    watchChoice(choose) {
      let endedAtMs: number | null = null;
      const choice: ChoiceHandle = {
        id: nextChoiceId,
        endedAtMs: () => endedAtMs,
      };
      nextChoiceId += 1;
      return choose(choice).finally(() => {
        const now = sources.now();
        endedAtMs = now;
        for (const attempt of attempts) {
          if (
            attempt.choiceId === choice.id &&
            attempt.outcome.kind === "waiting"
          ) {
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

/** How a check of the browser's permission ended: the call's position or error, or no call. */
export function browserCheckOutcome(
  check: BrowserCheck,
  nowMs: number,
): AttemptOutcome {
  if (check.fix !== null) {
    return { kind: "reading", fix: recordFix(check.fix, nowMs) };
  }
  if (check.error !== null) {
    return { kind: "error", ...check.error };
  }
  return { kind: "notCalled" };
}

/** What the record says was asked for a check of the browser's permission. */
const BROWSER_CHECK_CALLS: Readonly<Record<BrowserCheckCall, string>> = {
  ask: "browser permission, asking: navigator.geolocation.getCurrentPosition",
  checkWithoutAsking: "browser permission, without asking: no call",
};

/** Records each check of the browser's permission as an attempt made for `choice`. */
export function browserCheckRecorder(
  diagnostics: PositionDiagnostics,
  choice: ChoiceHandle,
  now: () => number,
): BrowserCheckRecorder {
  return (call) => {
    const attempt = diagnostics.begin(
      {
        call: BROWSER_CHECK_CALLS[call],
        accuracy: "high",
        chosenBy: "web",
        providerReport: { kind: "notAsked" },
        accuracyValue: "none",
        mayShowUserSettingsDialog: false,
      },
      choice,
    );
    return (check) => {
      attempt.noteContext("browser", check);
      attempt.end(browserCheckOutcome(check, now()));
    };
  };
}
