/**
 * The web page's address parameters, `?user=<id>&lat=<lat>&lng=<lng>`, for the
 * web build.
 *
 * When the page's address carries any of them, they are checked and kept in the
 * tab's session storage, so they survive a reload and in-app navigation that
 * drops the query, and are not shared with another tab. When it carries none,
 * the tab's kept parameters are used.
 *
 * Owns: the session storage key.
 */

import {
  NO_ADDRESS_PARAMS,
  parseAddressParams,
  type AddressParams,
} from "./addressParams";
import { log as rootLog } from "./log";

const log = rootLog.child({ module: "address" });

const SESSION_KEY = "proximity.addressParams";
const PARAM_NAMES = ["user", "lat", "lng"] as const;

function readSession(): string | null {
  try {
    return window.sessionStorage.getItem(SESSION_KEY);
  } catch (error: unknown) {
    log.warn("session storage read failed", { error });
    return null;
  }
}

function writeSession(search: string): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, search);
  } catch (error: unknown) {
    log.warn("session storage write failed", { error });
  }
}

/** The address parameters of this tab: from the page's address, else the ones the tab kept. */
export function readAddressParams(): AddressParams {
  if (typeof window === "undefined") {
    return NO_ADDRESS_PARAMS;
  }
  const current = new URLSearchParams(window.location.search);
  const kept = new URLSearchParams();
  // Counted by hand: `URLSearchParams.size` is missing on Safari before 17.
  let keptCount = 0;
  for (const name of PARAM_NAMES) {
    const value = current.get(name);
    if (value !== null) {
      kept.set(name, value);
      keptCount += 1;
    }
  }
  if (keptCount > 0) {
    writeSession(kept.toString());
    return parseAddressParams(kept.toString());
  }
  const stored = readSession();
  return stored === null ? NO_ADDRESS_PARAMS : parseAddressParams(stored);
}
