/**
 * Hides a text field's scrollbar in the web build; on a phone it does
 * nothing, since a phone's field draws a bar that takes no room from the
 * text and fades when the field is still.
 */

import type { RefObject } from "react";

/** Does nothing on a phone. */
export const useHiddenScrollbar: (field: RefObject<unknown>) => void = () => {
  // A phone's field needs nothing hidden.
};
