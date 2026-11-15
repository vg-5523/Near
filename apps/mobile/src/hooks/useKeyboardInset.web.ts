/**
 * What the room page gives up for the on-screen keyboard in a browser:
 * nothing. The browser does whatever it does by itself for its keyboard.
 *
 * `keyboardInsetOf` is not applied here: applied, it collapsed the page to a
 * strip above the keyboard on an iPhone's Safari and hid the conversation,
 * for a cause not confirmed (`docs/KNOWN-ERRORS.md`). What the browser
 * reports is kept for the debug screen instead (DIAG(web-keyboard)).
 */

import {
  NO_KEYBOARD_INSET,
  type KeyboardInsetHook,
} from "../lib/keyboardInset";
// DIAG(web-keyboard)
import { useKeyboardTrace } from "./useKeyboardTrace";

/** Nothing: in a browser the page is left as it is while the keyboard is up. */
export const useKeyboardInset: KeyboardInsetHook = (frame) => {
  // DIAG(web-keyboard)
  useKeyboardTrace(frame);
  return NO_KEYBOARD_INSET;
};
