/**
 * Works out the address of the server the app talks to, from values handed in.
 *
 * In order: an explicit `EXPO_PUBLIC_SERVER_URL`; otherwise the host this bundle
 * was loaded from with `EXPO_PUBLIC_SERVER_PORT`; otherwise "not configured",
 * which the screens show. It never throws. A phone, an emulator and a browser
 * each load the bundle from the dev machine, so each reaches the server on that
 * machine without a setting.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `config.ts` reads the inputs.
 */

/** Where the bundle's host was read from, as the debug screen shows it. */
export interface BundleHost {
  /** The name of the property the value came from, such as `window.location.hostname`. */
  readonly property: string;
  /** The value as read, before the host was taken out of it. `null` when the property was empty. */
  readonly raw: string | null;
}

/** What the server address is worked out from. */
export interface ServerAddressInputs {
  readonly serverUrl: string | null;
  readonly serverPort: string | null;
  readonly bundleHost: BundleHost | null;
}

/** Why there is no server address. */
export type NotConfiguredReason =
  "NO_PORT" | "BAD_PORT" | "NO_HOST" | "BAD_URL";

/** The server address in use, or why there is none. */
export type ServerAddress =
  | {
      readonly isConfigured: true;
      readonly url: string;
      readonly source: "EXPO_PUBLIC_SERVER_URL" | "bundle host";
      readonly bundleHost: BundleHost | null;
    }
  | {
      readonly isConfigured: false;
      readonly reason: NotConfiguredReason;
      readonly bundleHost: BundleHost | null;
    };

const MAX_PORT = 65_535;
const HOST_PATTERN =
  /^(?:[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*|\[[0-9A-Fa-f:.]+\])$/u;

/**
 * The host name out of a value such as `192.168.1.5:8101`,
 * `http://192.168.1.5:8101/path`, `[::1]:8101` or `localhost`, with `localhost`
 * replaced by `127.0.0.1`. Returns `null` when no host can be read from it.
 */
export function hostFrom(raw: string | null): string | null {
  if (raw === null) {
    return null;
  }
  let rest = raw.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//iu, "");
  rest = rest.split(/[/?#]/u)[0] ?? "";
  let host: string;
  if (rest.startsWith("[")) {
    const end = rest.indexOf("]");
    host = end === -1 ? "" : rest.slice(0, end + 1);
  } else {
    const colons = rest.split(":").length - 1;
    host = colons === 1 ? (rest.split(":")[0] ?? "") : rest;
  }
  if (!HOST_PATTERN.test(host)) {
    return null;
  }
  return host.toLowerCase() === "localhost" ? "127.0.0.1" : host;
}

/** Works out the server address from its inputs. */
export function resolveServerAddress(
  inputs: ServerAddressInputs,
): ServerAddress {
  const { serverUrl, serverPort, bundleHost } = inputs;
  if (serverUrl !== null && serverUrl.trim() !== "") {
    if (!/^https?:\/\/[^\s/]+/iu.test(serverUrl.trim())) {
      return { isConfigured: false, reason: "BAD_URL", bundleHost };
    }
    return {
      isConfigured: true,
      url: serverUrl.trim().replace(/\/+$/u, ""),
      source: "EXPO_PUBLIC_SERVER_URL",
      bundleHost,
    };
  }
  if (serverPort === null || serverPort.trim() === "") {
    return { isConfigured: false, reason: "NO_PORT", bundleHost };
  }
  const port = Number(serverPort);
  if (!/^[0-9]+$/u.test(serverPort) || port < 1 || port > MAX_PORT) {
    return { isConfigured: false, reason: "BAD_PORT", bundleHost };
  }
  const host = hostFrom(bundleHost?.raw ?? null);
  if (host === null) {
    return { isConfigured: false, reason: "NO_HOST", bundleHost };
  }
  return {
    isConfigured: true,
    url: `http://${host}:${String(port)}`,
    source: "bundle host",
    bundleHost,
  };
}
