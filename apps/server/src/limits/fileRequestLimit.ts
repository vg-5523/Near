/**
 * How many requests for the page's files one address may make in a minute
 * (`MAX_FILE_REQUESTS_PER_ADDRESS_PER_MINUTE`, `docs/DEPLOY.md`, "Limits").
 *
 * Every request counts, a refused one included, so a client that keeps asking
 * while refused waits for its window to end like any other. One loading of
 * the page asks for a few dozen files, so the limit lets a room behind one
 * address load it many times over.
 *
 * Owns: each address's count in its window.
 * Delegates: the windows, to `WindowCounter`, which keeps at most
 * `MAX_TRACKED_ADDRESSES` addresses.
 */

import { MAX_TRACKED_ADDRESSES } from "./connectionLimits.ts";
import { WindowCounter } from "./windowCounter.ts";

/** The window the limit counts over. */
export const FILE_REQUEST_WINDOW_MS = 60_000;

/** Whether a file request may be answered: yes, or no with the whole seconds to wait. */
export type FileRequestAdmission =
  | { readonly isAdmitted: true }
  | { readonly isAdmitted: false; readonly retryAfterS: number };

/** The limit on file requests, for one server. */
export interface FileRequestLimit {
  /** Counts a request from `key` now, and says whether it may be answered. */
  admit(key: string, nowMs: number): FileRequestAdmission;
  /** How many addresses are kept now. */
  readonly keyCount: number;
}

/** Makes the limit; with `limit` `null`, every request is admitted and nothing is kept. */
export function createFileRequestLimit(limit: number | null): FileRequestLimit {
  if (limit === null) {
    return { admit: () => ({ isAdmitted: true }), keyCount: 0 };
  }
  const counter = new WindowCounter({
    limit,
    windowMs: FILE_REQUEST_WINDOW_MS,
    maxKeys: MAX_TRACKED_ADDRESSES,
  });
  return {
    admit(key, nowMs) {
      const retryAfterMs = counter.wait(key, nowMs);
      counter.record(key, nowMs);
      return retryAfterMs === null
        ? { isAdmitted: true }
        : {
            isAdmitted: false,
            retryAfterS: Math.max(1, Math.ceil(retryAfterMs / 1_000)),
          };
    },
    get keyCount() {
      return counter.keyCount;
    },
  };
}
