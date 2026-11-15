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
 * Owns: the saved made-up position, and telling subscribers when it changes.
 *
 * Delegates: the order of the sources, to `positionSource.ts`; which accuracy
 * to ask for, to `deviceReading.ts`; the device's position, to
 * `expo-location`; the record of each attempt to read it and the debug
 * screen's accuracy choice, to `positionDiagnostics.ts`
 * (DIAG(android-position)).
 */

import * as Location from "expo-location";
import { Platform } from "react-native";
import type { Position } from "@proximity/shared";
import { positionSchema } from "@proximity/shared/protocol";
import type { AddressParams } from "./addressParams";
import {
  askForFix,
  logDeviceFailure,
  type AccuracyValues,
} from "./deviceReading";
import { log as rootLog } from "./log";
// DIAG(android-position): the record of device readings and the accuracy choice.
import {
  createPositionDiagnostics,
  type ChoiceHandle,
  type PositionDiagnostics,
} from "./positionDiagnostics";
// DIAG(android-position)
import { readAttemptContext } from "./positionDiagnosticsDevice";
import {
  DEVICE_WAIT_MS,
  choosePosition,
  choosePositionWithoutAsking,
  madeUpPosition,
  type DeviceSource,
  type MadeUpPosition,
  type PositionChoice,
} from "./positionSource";
import { STORAGE_KEYS, readStored, removeStored, writeStored } from "./storage";

const log = rootLog.child({ module: "position" });

/** The made-up positions and the position to report. */
export interface PositionStore {
  /** The made-up position in use. Returns `null` when the device's own position is used. The same object until it changes. */
  madeUp(): MadeUpPosition | null;
  /** The position saved from the debug screen. Returns `null` when none is saved. */
  saved(): Position | null;
  /** Calls `listener` whenever the made-up position changes. Returns the way to stop. */
  subscribe(listener: () => void): () => void;
  /** Saves a made-up position, and reports whether it was stored. It is used even when storing fails. */
  save(position: Position): Promise<boolean>;
  /** Clears the saved made-up position, and reports whether it was removed from storage. */
  clearSaved(): Promise<boolean>;
  /** The position to report now, or why there is none, asking for the location permission if it is needed. */
  choose(): Promise<PositionChoice>;
  /** The position to report now, or why there is none, without asking for the location permission. */
  chooseWithoutAsking(): Promise<PositionChoice>;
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

// DIAG(android-position): `diagnostics` and `choice` are for the record only.
function deviceSourceWith(
  diagnostics: PositionDiagnostics,
  choice: ChoiceHandle,
): DeviceSource {
  return {
    async hasPermission() {
      const permission = await Location.getForegroundPermissionsAsync();
      return permission.granted;
    },
    async requestPermission() {
      const permission = await Location.requestForegroundPermissionsAsync();
      return permission.granted;
    },
    readFix: () =>
      readLocation({ mayShowUserSettingsDialog: true }, diagnostics, choice),
    // On Android a fix may otherwise raise the system's "turn on location accuracy" dialog.
    readFixWithoutDialog: () =>
      readLocation({ mayShowUserSettingsDialog: false }, diagnostics, choice),
    failed(error) {
      logDeviceFailure(log, error);
    },
  };
}

async function readLocation(
  options: { readonly mayShowUserSettingsDialog: boolean },
  diagnostics: PositionDiagnostics,
  choice: ChoiceHandle,
): Promise<Position | null> {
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
      return attempt.track(call);
    },
  });
  const parsed = positionSchema.safeParse({
    lat: fix.coords.latitude,
    lng: fix.coords.longitude,
  });
  return parsed.success ? parsed.data : null;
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

function parseSaved(raw: string | null): Position | null {
  if (raw === null) {
    return null;
  }
  try {
    const parsed = positionSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** Builds the store, reading the saved made-up position from storage. */
export async function loadPositionStore(
  addressParams: AddressParams,
): Promise<PositionStore> {
  const address = addressParams.position;
  let saved = parseSaved(await readStored(STORAGE_KEYS.savedPosition));
  let snapshot = madeUpPosition(address, saved);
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
    async save(position) {
      saved = position;
      changed();
      return writeStored(STORAGE_KEYS.savedPosition, JSON.stringify(position));
    },
    async clearSaved() {
      saved = null;
      changed();
      return removeStored(STORAGE_KEYS.savedPosition);
    },
    // DIAG(android-position): `watchChoice` and the choice handed to the
    // device are for the record only.
    choose: () =>
      logged(
        diagnostics.watchChoice((choice) =>
          choosePosition({
            address,
            saved,
            device: deviceSourceWith(diagnostics, choice),
          }),
        ),
      ),
    chooseWithoutAsking: () =>
      logged(
        diagnostics.watchChoice((choice) =>
          choosePositionWithoutAsking({
            address,
            saved,
            device: deviceSourceWith(diagnostics, choice),
          }),
        ),
      ),
    // DIAG(android-position)
    diagnostics,
  };
}
