/**
 * How the position store asks for the location permission
 * (`devicePermission.native.ts` and `devicePermission.web.ts`), and how a
 * check of the browser's permission is handed to the record of device
 * readings (DIAG(android-position)): the check is begun, then told how it
 * ended.
 */

import type { BrowserCheck } from "./browserLocation";
import type { PermissionAnswer } from "./roughReading";

/** Which check: an ask, which makes the browser's call, or a check without asking. */
export type BrowserCheckCall = "ask" | "checkWithoutAsking";

/** Begins recording one check; the function it returns is told how the check ended. */
export type BrowserCheckRecorder = (
  call: BrowserCheckCall,
) => (check: BrowserCheck) => void;

/** The location permission, on a phone through the system and in a browser by the browser's own call. */
export interface DevicePermission {
  /** Asks for the "while using" permission; resolves to the answer. */
  ask(record: BrowserCheckRecorder): Promise<PermissionAnswer>;
  /** The permission as it already is, without asking. */
  read(record: BrowserCheckRecorder): Promise<PermissionAnswer>;
  /** Told of a reading that failed. */
  readingFailed(error: unknown): void;
}
