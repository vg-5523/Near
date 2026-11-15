/**
 * What the room page gives up for the keyboard on a phone: nothing. The root
 * layout's keyboard avoiding view already keeps every screen above the
 * keyboard there, so the page's frame is left as it is.
 */

import {
  NO_KEYBOARD_INSET,
  type KeyboardInsetHook,
} from "../lib/keyboardInset";

/** Nothing: on a phone the root layout keeps the page above the keyboard. */
export const useKeyboardInset: KeyboardInsetHook = () => NO_KEYBOARD_INSET;
