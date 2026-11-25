/**
 * The location permission on a phone: Android and iOS ask through the system,
 * by `expo-location`. The web build loads `devicePermission.web.ts` in its
 * place.
 *
 * Import it as `./devicePermission`, with no extension and no suffix.
 */

import * as Location from "expo-location";
import type { DevicePermission } from "./browserCheckRecorder";
import { permissionAnswer } from "./roughReading";

/** The system's permission; a phone records no browser check, and a failed reading changes nothing here. */
export const DEVICE_PERMISSION: DevicePermission = {
  ask: async () =>
    permissionAnswer(await Location.requestForegroundPermissionsAsync()),
  read: async () =>
    permissionAnswer(await Location.getForegroundPermissionsAsync()),
  readingFailed: () => undefined,
};

/** On a phone the refused page offers no Try again: the system's own answer stands. */
export const canAskLocationAgain: boolean = false;
