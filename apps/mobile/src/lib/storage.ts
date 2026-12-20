/**
 * The app's one storage module: what is kept on the device across launches,
 * over AsyncStorage, which also works in the web build.
 *
 * Every key is in `STORAGE_KEYS`. A read that fails is logged and gives `null`;
 * a write that fails is logged and reported as `false`. Nothing here throws.
 *
 * Owns: the storage keys.
 * Extend: add the key to `STORAGE_KEYS`.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import { log as rootLog } from "./log";

const log = rootLog.child({ module: "storage" });

/** Every key the app stores under. */
export const STORAGE_KEYS = {
  userId: "proximity.userId",
  savedPosition: "proximity.savedPosition",
  cussFilter: "proximity.cussFilter",
  pausedAt: "proximity.pausedAt",
} as const;

/** A key the app stores under. */
export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

/** The value stored under `key`. Returns `null` when nothing is stored or the read failed. */
export async function readStored(key: StorageKey): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error: unknown) {
    log.warn("storage read failed", { key, error });
    return null;
  }
}

/** Stores `value` under `key`, and reports whether it was stored. */
export async function writeStored(
  key: StorageKey,
  value: string,
): Promise<boolean> {
  try {
    await AsyncStorage.setItem(key, value);
    return true;
  } catch (error: unknown) {
    log.warn("storage write failed", { key, error });
    return false;
  }
}

/** Removes what is stored under `key`, and reports whether it was removed. */
export async function removeStored(key: StorageKey): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error: unknown) {
    log.warn("storage remove failed", { key, error });
    return false;
  }
}
