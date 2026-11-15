/**
 * Hides a text field's scrollbar in the web build: a text area that scrolls
 * draws the browser's own bar beside its text, in the browser's colours
 * whatever the page's appearance, and on a computer the bar takes room from
 * the text.
 *
 * The style types of React Native have no scrollbar's width, so it is set on
 * the text area itself, which the web library hands the field's ref. The
 * field still scrolls by the wheel, a drag or its caret.
 */

import { useEffect, type RefObject } from "react";

/** Hides the scrollbar of the field `field` refers to. */
export function useHiddenScrollbar(field: RefObject<unknown>): void {
  useEffect(() => {
    const node = field.current;
    if (node instanceof HTMLElement) {
      node.style.setProperty("scrollbar-width", "none");
    }
  }, [field]);
}
