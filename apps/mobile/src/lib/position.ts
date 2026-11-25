/**
 * The position the app reports, and the made-up positions that replace the
 * real one.
 *
 * A made-up position comes from the tab's address (web only) or is saved from
 * the debug screen and kept through the storage module. While either is set, it
 * is reported in place of the device's position, and the override bar shows it.
 *
 * The accuracy a reading asks for comes from `askForFix` in
 * `deviceReading.ts`, from the platform and, on Android, the provider report
 * read just before. A failed permission question or reading is logged with
 * the library's code and message, and the choice is then "unavailable".
 *
 * A reading too rough to use is set aside by `positionSource.ts`; the phone's
 * figure is never sent to the server.
 *
 * Whether the system's location question is still ahead is read once, as the
 * store loads, so the first screen is known before the room page is first
 * drawn; nothing is read for it while a made-up position is set. It stays
 * ahead until the first `choose`, which asks.
 *
 * Owns: the saved made-up position, telling subscribers when it changes, and
 * whether the location question is still ahead.
 *
 * Delegates: the order of the sources, to `positionSource.ts`; which accuracy
 * to ask for, to `deviceReading.ts`; the device's position, to
 * `expo-location`; the record of each attempt to read it and the debug
 * screen's accuracy choice, to `positionDiagnostics.ts`
 * (DIAG(android-position)).
 */

import * as Location from "expo-location";
import { Platform } from "react-native";
import { positionSchema } from "@proximity/shared/protocol";
import type { AddressParams } from "./addressParams";
import {
  askForFix,
  logDeviceFailure,
  type AccuracyValues,
} from "./deviceReading";
import type { DevicePermission } from "./browserCheckRecorder";
import { log as rootLog } from "./log";
import { permissionAnswer } from "./roughReading";
// DIAG(android-position): the record of device readings and the accuracy choice.
import {
  browserCheckRecorder,
  createPositionDiagnostics,
  type AttemptHandle,
  type ChoiceHandle,
  type PositionDiagnostics,
} from "./positionDiagnostics";
// DIAG(android-position)
import { readAttemptContext } from "./positionDiagnosticsDevice";
import {
  DEVICE_WAIT_MS,
  choosePosition,
  choosePositionWithoutAsking,
  isQuestionAhead,
  madeUpPosition,
  parseSavedPosition,
  savedPositionText,
  wouldSystemAsk,
  type DeviceReading,
  type DeviceSource,
  type MadeUpPosition,
  type PositionChoice,
  type SavedPosition,
} from "./positionSource";
import { STORAGE_KEYS, readStored, removeStored, writeStored } from "./storage";

const log = rootLog.child({ module: "position" });

/** The made-up positions and the position to report. */
export interface PositionStore {
  /** The made-up position in use. Returns `null` when the device's own position is used. The same object until it changes. */
  madeUp(): MadeUpPosition | null;
  /** The position saved from the debug screen, with its made-up figure. Returns `null` when none is saved. */
  saved(): SavedPosition | null;
  /** Calls `listener` whenever the made-up position changes. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /** Saves a made-up position and its made-up figure, and reports whether it was stored. It is used even when storing fails. */
  save(saved: SavedPosition): Promise<boolean>;
  /** Clears the saved made-up position, and reports whether it was removed from storage. */
  clearSaved(): Promise<boolean>;
  /** The position to report now, or why there is none, asking for the location permission if it is needed. */
  choose(): Promise<PositionChoice>;
  /** The position to report now, or why there is none, without asking for the location permission. */
  chooseWithoutAsking(): Promise<PositionChoice>;
  /**
   * Whether the system's location question is still ahead of the user: as
   * read when the store loaded, true when no made-up position was set and the
   * system would still put the question; false from the first `choose` on.
   */
  isQuestionAhead(): boolean;
  /** DIAG(android-position): each attempt to read the device's position, and the accuracy asked for. */
  readonly diagnostics: PositionDiagnostics;
}

/** The library's value for each accuracy. */
const ACCURACY_VALUES: AccuracyValues<Location.Accuracy> = {
  balanced: Location.Accuracy.Balanced,
  high: Location.Accuracy.High,
  highest: Location.Accuracy.Highest,
  bestForNavigation: Location.Accuracy.BestForNavigation,
};

/** The device's location permission: its own calls, which read no position. */
const PERMISSION: Pick<
  DeviceSource,
  "hasPermission" | "requestPermission" | "wouldAsk" | "failed"
> = {
  async hasPermission() {
    return permissionAnswer(await Location.getForegroundPermissionsAsync());
  },
  async requestPermission() {
    return permissionAnswer(await Location.requestForegroundPermissionsAsync());
  },
  async wouldAsk() {
    return wouldSystemAsk(
      await Location.getForegroundPermissionsAsync(),
      Platform.OS,
    );
  },
  failed(error) {
    logDeviceFailure(log, error);
  },
};

// DIAG(android-position): `diagnostics`, `choice`, `maxPositionErrorM` and
// the attempt kept here are for the record only.
function deviceSourceWith(
  permission: DevicePermission,
  diagnostics: PositionDiagnostics,
  choice: ChoiceHandle,
  maxPositionErrorM: number,
): DeviceSource {
  let attempt: AttemptHandle | null = null;
  const record = browserCheckRecorder(diagnostics, choice, () => Date.now());
  const noteAttempt = (begun: AttemptHandle): void => {
    attempt = begun;
  };
  return {
    ...PERMISSION,
    // In a browser the browser's own call decides (`devicePermission.web.ts`).
    hasPermission: () => permission.read(record),
    requestPermission: () => permission.ask(record),
    readFix: () =>
      readLocation(
        { mayShowUserSettingsDialog: true },
        diagnostics,
        choice,
        noteAttempt,
      ),
    // On Android a fix may otherwise raise the system's "turn on location accuracy" dialog.
    readFixWithoutDialog: () =>
      readLocation(
        { mayShowUserSettingsDialog: false },
        diagnostics,
        choice,
        noteAttempt,
      ),
    failed(error) {
      permission.readingFailed(error);
      logDeviceFailure(log, error);
    },
    // DIAG(android-position)
    setAside(verdict) {
      attempt?.noteContext("setAside", {
        verdict,
        maxErrorM: maxPositionErrorM,
      });
    },
  };
}

async function readLocation(
  options: { readonly mayShowUserSettingsDialog: boolean },
  diagnostics: PositionDiagnostics,
  choice: ChoiceHandle,
  noteAttempt: (attempt: AttemptHandle) => void,
): Promise<DeviceReading | null> {
  const now = (): number => Date.now();
  const fix = await askForFix({
    platform: Platform.OS,
    mayShowUserSettingsDialog: options.mayShowUserSettingsDialog,
    values: ACCURACY_VALUES,
    readProviders: () => Location.getProviderStatusAsync(),
    now,
    log,
    // DIAG(android-position)
    override: diagnostics.accuracy(),
    read: (request, decision) => {
      const call = Location.getCurrentPositionAsync(request);
      // DIAG(android-position): recorded once the reading is asked, so that
      // nothing here can delay it.
      const attempt = diagnostics.begin(
        {
          call: "getCurrentPositionAsync",
          accuracy: decision.accuracy,
          chosenBy: decision.isOverridden ? "control" : decision.ruled.reason,
          providerReport: decision.providerReport,
          accuracyValue: String(request.accuracy),
          mayShowUserSettingsDialog: request.mayShowUserSettingsDialog,
        },
        choice,
      );
      readAttemptContext(attempt, now);
      noteAttempt(attempt);
      return attempt.track(call);
    },
  });
  const parsed = positionSchema.safeParse({
    lat: fix.coords.latitude,
    lng: fix.coords.longitude,
  });
  return parsed.success
    ? { position: parsed.data, accuracyM: fix.coords.accuracy }
    : null;
}

async function logged(
  choosing: Promise<PositionChoice>,
): Promise<PositionChoice> {
  const choice = await choosing;
  log.debug("position chosen", {
    kind: choice.kind,
    source: choice.kind === "position" ? choice.source : null,
  });
  return choice;
}

/**
 * Builds the store, reading the saved made-up position from storage and
 * whether the location question is still ahead. The permission used for a
 * report is supplied by the platform (`devicePermission.native.ts` or
 * `devicePermission.web.ts`). A reading, real or made up, whose figure is
 * over `maxPositionErrorM` metres is not reported.
 */
export async function loadPositionStore(
  addressParams: AddressParams,
  maxPositionErrorM: number,
  permission: DevicePermission,
): Promise<PositionStore> {
  const address = addressParams.position;
  let saved = parseSavedPosition(await readStored(STORAGE_KEYS.savedPosition));
  let snapshot = madeUpPosition(address, saved);
  let isAhead = await isQuestionAhead({ address, saved, device: PERMISSION });
  const listeners = new Set<() => void>();
  // DIAG(android-position)
  const diagnostics = createPositionDiagnostics({
    now: () => Date.now(),
    platform: Platform.OS,
    appWaitMs: DEVICE_WAIT_MS,
    log,
  });

  function changed(): void {
    snapshot = madeUpPosition(address, saved);
    for (const listener of listeners) {
      listener();
    }
  }

  return {
    madeUp: () => snapshot,
    saved: () => saved,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    async save(next) {
      saved = next;
      changed();
      return writeStored(STORAGE_KEYS.savedPosition, savedPositionText(next));
    },
    async clearSaved() {
      saved = null;
      changed();
      return removeStored(STORAGE_KEYS.savedPosition);
    },
    // DIAG(android-position): `watchChoice` and the choice handed to the
    // device are for the record only.
    choose: () => {
      isAhead = false;
      return logged(
        diagnostics.watchChoice((choice) =>
          choosePosition({
            address,
            saved,
            device: deviceSourceWith(
              permission,
              diagnostics,
              choice,
              maxPositionErrorM,
            ),
            maxPositionErrorM,
          }),
        ),
      );
    },
    chooseWithoutAsking: () =>
      logged(
        diagnostics.watchChoice((choice) =>
          choosePositionWithoutAsking({
            address,
            saved,
            device: deviceSourceWith(
              permission,
              diagnostics,
              choice,
              maxPositionErrorM,
            ),
            maxPositionErrorM,
          }),
        ),
      ),
    isQuestionAhead: () => isAhead,
    // DIAG(android-position)
    diagnostics,
  };
}
