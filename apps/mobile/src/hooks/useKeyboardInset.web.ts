/**
 * What the room page gives up at its top and its foot in a browser while the
 * on-screen keyboard is up, so that it stands in the part of the window the
 * browser shows, above the keyboard (`keyboardInsetOf`).
 *
 * It reads `window.visualViewport`, which shrinks for the keyboard where the
 * page does not, the layout viewport's height from the document's root, and
 * the frame's edges from `getBoundingClientRect` of the element the frame's
 * ref is attached to, all measured from the top of the layout viewport. A
 * browser without `visualViewport` (`visualViewportOf` gives `null`) gives
 * no inset and does whatever it does by itself.
 *
 * Owns: the inset as last measured.
 * Lifecycle: listens from mount to unmount to the shown part's resize and
 * scroll and to the document's scroll, and measures at most once a frame
 * after each.
 */

import { useEffect, useState } from "react";
import {
  NO_KEYBOARD_INSET,
  isSameInset,
  keyboardInsetOf,
  visualViewportOf,
  type KeyboardInset,
  type KeyboardInsetHook,
} from "../lib/keyboardInset";

/** What the page gives up for the keyboard, measured against the frame `frame` is attached to. */
export const useKeyboardInset: KeyboardInsetHook = (frame) => {
  const [inset, setInset] = useState<KeyboardInset>(NO_KEYBOARD_INSET);
  useEffect(() => {
    const shown = visualViewportOf(window);
    if (shown === null) {
      return undefined;
    }
    let request: number | null = null;
    const measure = () => {
      request = null;
      const node = frame.current;
      if (node === null) {
        return;
      }
      const edges = node.getBoundingClientRect();
      const next = keyboardInsetOf({
        shown: {
          offsetTop: shown.offsetTop,
          height: shown.height,
          scale: shown.scale,
        },
        layoutHeight: document.documentElement.clientHeight,
        frame: { top: edges.top, bottom: edges.bottom },
      });
      setInset((was) => (isSameInset(was, next) ? was : next));
    };
    const schedule = () => {
      request ??= requestAnimationFrame(measure);
    };
    shown.addEventListener("resize", schedule);
    shown.addEventListener("scroll", schedule);
    window.addEventListener("scroll", schedule);
    schedule();
    return () => {
      shown.removeEventListener("resize", schedule);
      shown.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      if (request !== null) {
        cancelAnimationFrame(request);
      }
    };
  }, [frame]);
  return inset;
};
