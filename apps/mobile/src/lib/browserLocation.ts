/**
 * Whether a browser lets the page have its position, decided by the
 * browser's own geolocation call and not by its Permissions API.
 *
 * The installed `expo-location`'s web code answers "refused" whenever
 * `navigator.permissions.query` says `denied`, answers "undetermined" for
 * `prompt` when not asking, and throws when the Permissions API is absent,
 * in each case without calling `navigator.geolocation.getCurrentPosition`
 * (`node_modules/expo-location/build/ExpoLocation.web.js`,
 * `getPermissionsAsync`). A browser whose Permissions API does not say
 * `granted` after the person allowed location left the page on the refused
 * page for its whole life (`docs/KNOWN-ERRORS.md`).
 *
 * So asking always makes the browser's own call, whatever the Permissions
 * API says, and only `PERMISSION_DENIED` from that call is a refusal. A
 * timeout or "position unavailable" is not a refusal: the reading after it
 * fails too, and the app says it could not find its position.
 *
 * Reading without asking never makes the call: a question must not appear
 * that the person did not start. It answers granted when the Permissions API
 * says `granted`, or when a call on this page has already given a position
 * and no call since was refused, since the browser has then allowed the page;
 * and refused otherwise.
 *
 * Each answer carries what the Permissions API said and whether the call was
 * made, for the record of device readings (DIAG(android-position)).
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `devicePermission.web.ts` hands in the browser.
 */

import { describeError, type ErrorDescription } from "./deviceReading";
import type { FixShape } from "./positionDiagnostics";

/** The browser's code for a refused geolocation call. */
export const PERMISSION_DENIED_CODE = 1;

/** What the Permissions API said for geolocation. */
export type PermissionsApiAnswer =
  | { readonly kind: "state"; readonly state: string }
  | { readonly kind: "absent" }
  | ({ readonly kind: "failed" } & ErrorDescription);

/** The browser's geolocation call, as far as the app uses it. */
export interface BrowserGeolocation {
  getCurrentPosition(
    success: (position: FixShape) => void,
    failure: (error: unknown) => void,
    options: BrowserReadingOptions,
  ): void;
}

/** The browser's own options for one reading. */
export interface BrowserReadingOptions {
  readonly enableHighAccuracy: boolean;
  readonly maximumAge: number;
  readonly timeout: number;
}

/** The browser, handed in. */
export interface BrowserLocationSources {
  /** `navigator.permissions.query` for geolocation's state; `null` when the browser has no Permissions API. */
  readonly queryPermission: (() => Promise<string>) | null;
  /** `navigator.geolocation`; `null` when the browser has none. */
  readonly geolocation: BrowserGeolocation | null;
}

/** How one check ended: allowed, refused, or neither, when the call failed another way. */
export type BrowserCheckAnswer = "granted" | "refused" | "notRefused";

/** One check of the browser's permission, as recorded. */
export interface BrowserCheck {
  readonly answer: BrowserCheckAnswer;
  readonly permissionsApi: PermissionsApiAnswer;
  /** Whether `navigator.geolocation.getCurrentPosition` was called. */
  readonly isBrowserCallMade: boolean;
  /** Whether this page had a position from the browser's call before this check. */
  readonly hadReadOnPage: boolean;
  /** The call's position; `null` when it gave none. */
  readonly fix: FixShape | null;
  /** The call's error; `null` when it gave none. */
  readonly error: ErrorDescription | null;
}

/** Whether `error` is the browser's refusal. */
export function isPermissionDenied(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === PERMISSION_DENIED_CODE
  );
}

async function readPermissionsApi(
  sources: BrowserLocationSources,
): Promise<PermissionsApiAnswer> {
  if (sources.queryPermission === null) {
    return { kind: "absent" };
  }
  try {
    return { kind: "state", state: await sources.queryPermission() };
  } catch (error) {
    return { kind: "failed", ...describeError(error) };
  }
}

function callBrowser(
  geolocation: BrowserGeolocation,
  options: BrowserReadingOptions,
): Promise<{ fix: FixShape } | { error: unknown }> {
  return new Promise((resolve) => {
    try {
      geolocation.getCurrentPosition(
        (fix) => {
          resolve({ fix });
        },
        (error) => {
          resolve({ error });
        },
        options,
      );
    } catch (error) {
      resolve({ error });
    }
  });
}

/** Whether a page has had a position from the browser, and the checks against it. */
export interface BrowserPermission {
  /** Asks: makes the browser's call, which may show the browser's question. */
  ask(): Promise<BrowserCheck>;
  /** Checks without asking: never makes the browser's call. */
  checkWithoutAsking(): Promise<BrowserCheck>;
  /** Told of a failed reading: a refusal means the page no longer has a position allowed. */
  readingFailed(error: unknown): void;
}

/** The checks for one page, each reading with `options`. */
export function createBrowserPermission(
  sources: BrowserLocationSources,
  options: BrowserReadingOptions,
): BrowserPermission {
  let hasReadOnPage = false;
  return {
    async ask() {
      const permissionsApi = await readPermissionsApi(sources);
      const hadReadOnPage = hasReadOnPage;
      if (sources.geolocation === null) {
        return {
          answer: "notRefused",
          permissionsApi,
          isBrowserCallMade: false,
          hadReadOnPage,
          fix: null,
          error: { code: null, message: "navigator.geolocation is absent" },
        };
      }
      const result = await callBrowser(sources.geolocation, options);
      if ("fix" in result) {
        hasReadOnPage = true;
        return {
          answer: "granted",
          permissionsApi,
          isBrowserCallMade: true,
          hadReadOnPage,
          fix: result.fix,
          error: null,
        };
      }
      const isRefused = isPermissionDenied(result.error);
      if (isRefused) {
        hasReadOnPage = false;
      }
      return {
        answer: isRefused ? "refused" : "notRefused",
        permissionsApi,
        isBrowserCallMade: true,
        hadReadOnPage,
        fix: null,
        error: describeError(result.error),
      };
    },
    async checkWithoutAsking() {
      const permissionsApi = await readPermissionsApi(sources);
      const isGranted =
        hasReadOnPage ||
        (permissionsApi.kind === "state" && permissionsApi.state === "granted");
      return {
        answer: isGranted ? "granted" : "refused",
        permissionsApi,
        isBrowserCallMade: false,
        hadReadOnPage: hasReadOnPage,
        fix: null,
        error: null,
      };
    },
    readingFailed(error) {
      if (isPermissionDenied(error)) {
        hasReadOnPage = false;
      }
    },
  };
}
