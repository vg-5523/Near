/**
 * The location permission in a browser, decided by the browser's own
 * geolocation call (`browserLocation.ts`), never by `expo-location`'s web
 * permission code, which trusts the Permissions API. The phones load
 * `devicePermission.native.ts` in its place.
 *
 * Owns: this page's one `BrowserPermission`, which remembers whether the
 * browser has given the page a position.
 */

import type {
  BrowserCheckRecorder,
  DevicePermission,
} from "./browserCheckRecorder";
import {
  createBrowserPermission,
  type BrowserCheck,
  type BrowserPermission,
} from "./browserLocation";
import {
  WEB_READING_MAX_AGE_MS,
  WEB_READING_TIMEOUT_MS,
} from "./deviceReading";
import type { PermissionAnswer } from "./roughReading";

let page: BrowserPermission | null = null;

function browserPermission(): BrowserPermission {
  if (page === null) {
    // Either may be missing in a browser, whatever the DOM types say: an in-app browser may have no Permissions API.
    const browser: Partial<Pick<Navigator, "permissions" | "geolocation">> =
      navigator;
    const permissions = browser.permissions ?? null;
    const geolocation = browser.geolocation ?? null;
    page = createBrowserPermission(
      {
        queryPermission:
          permissions === null
            ? null
            : async () =>
                (await permissions.query({ name: "geolocation" })).state,
        geolocation,
      },
      // The app's own options for a browser reading (`browserFixRequest`).
      {
        enableHighAccuracy: true,
        maximumAge: WEB_READING_MAX_AGE_MS,
        timeout: WEB_READING_TIMEOUT_MS,
      },
    );
  }
  return page;
}

function answerOf(check: BrowserCheck): PermissionAnswer {
  return { isGranted: check.answer !== "refused", precision: "unknown" };
}

async function recorded(
  record: BrowserCheckRecorder,
  call: "ask" | "checkWithoutAsking",
  run: (permission: BrowserPermission) => Promise<BrowserCheck>,
): Promise<PermissionAnswer> {
  const ended = record(call);
  const check = await run(browserPermission());
  ended(check);
  return answerOf(check);
}

/**
 * Asking makes the browser's call, which may show its question, and only
 * `PERMISSION_DENIED` is refused. Without asking, granted when the
 * Permissions API says so or this page already had a position. A refused
 * reading takes back the page's allowance.
 */
export const DEVICE_PERMISSION: DevicePermission = {
  ask: (record) => recorded(record, "ask", (permission) => permission.ask()),
  read: (record) =>
    recorded(record, "checkWithoutAsking", (permission) =>
      permission.checkWithoutAsking(),
    ),
  readingFailed: (error) => {
    browserPermission().readingFailed(error);
  },
};

/** In a browser the refused page offers Try again, a press, which may show the browser's question. */
export const canAskLocationAgain: boolean = true;
