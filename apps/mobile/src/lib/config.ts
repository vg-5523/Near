/**
 * The app's settings: the server address and the worktree the bundle was served
 * for.
 *
 * This is the only module in the app that reads `process.env.EXPO_PUBLIC_*` or
 * Expo's constants. Each `EXPO_PUBLIC_*` value is read with a plain
 * `process.env.NAME`, the only form Expo writes into the bundle.
 *
 * Where the dev server's host is read on a phone is a known risk, measured on no
 * phone yet: it is `Constants.expoConfig.hostUri`, then
 * `Constants.expoGoConfig.debuggerHost`. If both turn out wrong in Expo Go, the
 * one place to change is `nativeBundleHost` below.
 *
 * Owns: the environment names the app reads, and where the bundle's host comes from.
 * Delegates: working out the address, to `serverAddress.ts`.
 */

import Constants from "expo-constants";
import { Platform } from "react-native";
import {
  resolveServerAddress,
  type BundleHost,
  type ServerAddress,
} from "./serverAddress";

/** The worktree, slot and branch the dev server served this bundle for, as given to it. */
export interface DevIdentity {
  readonly worktree: string | null;
  readonly slot: string | null;
  readonly branch: string | null;
}

/** The app's settings. */
export interface AppConfig {
  readonly server: ServerAddress;
  readonly dev: DevIdentity;
}

function present(value: string | undefined): string | null {
  return value === undefined || value === "" ? null : value;
}

function nativeBundleHost(): BundleHost | null {
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri !== undefined && hostUri !== "") {
    return { property: "Constants.expoConfig.hostUri", raw: hostUri };
  }
  const goConfig: unknown = Constants.expoGoConfig;
  if (
    typeof goConfig === "object" &&
    goConfig !== null &&
    "debuggerHost" in goConfig &&
    typeof goConfig.debuggerHost === "string"
  ) {
    return {
      property: "Constants.expoGoConfig.debuggerHost",
      raw: goConfig.debuggerHost,
    };
  }
  return null;
}

function bundleHost(): BundleHost | null {
  if (Platform.OS === "web") {
    return {
      property: "window.location.hostname",
      raw: typeof window === "undefined" ? null : window.location.hostname,
    };
  }
  return nativeBundleHost();
}

/** The app's settings, read once when the app loads. */
export const appConfig: AppConfig = {
  server: resolveServerAddress({
    serverUrl: present(process.env.EXPO_PUBLIC_SERVER_URL),
    serverPort: present(process.env.EXPO_PUBLIC_SERVER_PORT),
    bundleHost: bundleHost(),
  }),
  dev: {
    worktree: present(process.env.EXPO_PUBLIC_DEV_WORKTREE),
    slot: present(process.env.EXPO_PUBLIC_DEV_SLOT),
    branch: present(process.env.EXPO_PUBLIC_DEV_BRANCH),
  },
};
