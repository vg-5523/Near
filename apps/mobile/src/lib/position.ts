/**
 * The position the app reports, and the made-up positions that replace the
 * real one.
 *
 * A made-up position comes from the tab's address (web only) or is saved from
 * the debug screen and kept through the storage module. While either is set, it
 * is reported in place of the device's position, and the override bar shows it.
 *
 * Owns: the saved made-up position, and telling subscribers when it changes.
 * Delegates: the order of the sources, to `positionSource.ts`; the device's
 * position, to `expo-location`.
 */

import * as Location from "expo-location";
import type { Position } from "@proximity/shared";
import { positionSchema } from "@proximity/shared/protocol";
import type { AddressParams } from "./addressParams";
import { log as rootLog } from "./log";
import {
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
}

const deviceSource: DeviceSource = {
  async hasPermission() {
    const permission = await Location.getForegroundPermissionsAsync();
    return permission.granted;
  },
  async requestPermission() {
    const permission = await Location.requestForegroundPermissionsAsync();
    return permission.granted;
  },
  readFix: () => readLocation({ mayShowUserSettingsDialog: true }),
  // On Android a fix may otherwise raise the system's "turn on location accuracy" dialog.
  readFixWithoutDialog: () =>
    readLocation({ mayShowUserSettingsDialog: false }),
};

async function readLocation(options: {
  readonly mayShowUserSettingsDialog: boolean;
}): Promise<Position | null> {
  const fix = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
    mayShowUserSettingsDialog: options.mayShowUserSettingsDialog,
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
    choose: () =>
      logged(choosePosition({ address, saved, device: deviceSource })),
    chooseWithoutAsking: () =>
      logged(
        choosePositionWithoutAsking({ address, saved, device: deviceSource }),
      ),
  };
}
