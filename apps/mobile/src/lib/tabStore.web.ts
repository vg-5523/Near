/**
 * What this browser tab keeps for itself across a reload, in the tab's
 * session storage, which ends with the tab and is not shared with another.
 * The app's long-lived storage (`storage.ts`) is not used for it.
 *
 * Every read and write is guarded: when storage is missing, full or blocked,
 * a read gives `null` and a write does nothing, and the app goes on as if
 * nothing were kept. A failure is logged without the value.
 *
 * Import it as `./tabStore`: the phone loads `tabStore.native.ts`, which
 * keeps nothing.
 *
 * Owns: the tab's keys.
 */

import { log as rootLog } from "./log";

const log = rootLog.child({ module: "tabStore" });

/** Every key the tab keeps under. */
export const TAB_KEYS = {
  messageLog: "proximity.keptMessageLog",
  seenNicknames: "proximity.keptSeenNicknames",
} as const;

/** A key the tab keeps under. */
export type TabKey = (typeof TAB_KEYS)[keyof typeof TAB_KEYS];

/** The text the tab keeps under `key`; `null` when there is none or it cannot be read. */
export function readTab(key: TabKey): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch (error: unknown) {
    log.warn("tab storage read failed", { key, error });
    return null;
  }
}

/** Keeps `text` under `key`, or removes what is kept when `text` is `null`. */
export function writeTab(key: TabKey, text: string | null): void {
  try {
    if (text === null) {
      window.sessionStorage.removeItem(key);
    } else {
      window.sessionStorage.setItem(key, text);
    }
  } catch (error: unknown) {
    log.warn("tab storage write failed", { key, error });
  }
}
