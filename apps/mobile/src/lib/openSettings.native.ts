/**
 * Opening the phone's settings for the app, on a phone: the system's own page
 * for the app that runs it, where location can be allowed. Inside Expo Go
 * that is Expo Go's page, which is where its location permission is kept.
 *
 * React Native's `Linking.openSettings` opens it: on Android the app's
 * details page (`ACTION_APPLICATION_DETAILS_SETTINGS`), on an iPhone the
 * page `UIApplicationOpenSettingsURLString` names. A failure to open it,
 * refused by the system or thrown at once for a native module that is
 * missing, is logged and changes nothing on the page: the key stays, and can
 * be pressed again.
 */

import { Linking } from "react-native";
import { log as rootLog } from "./log";

const log = rootLog.child({ module: "openSettings" });

/** Whether this platform can open the phone's settings for the app: a phone can. */
export const canOpenSettings = true;

/** Logs a failure to open the settings page. */
function warnNotOpened(error: unknown): void {
  log.warn("settings could not be opened", { error });
}

/** Opens the phone's settings page for the app; a failure is logged and nothing else happens. */
export function openSettings(): void {
  try {
    Linking.openSettings().catch(warnNotOpened);
  } catch (error: unknown) {
    warnNotOpened(error);
  }
}
