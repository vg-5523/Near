/**
 * DIAG(web-keyboard): measures, in a browser, what the window reports while
 * the on-screen keyboard opens and closes, and keeps each measure in the
 * app's keyboard record (`keyboardTrace.ts`) for the debug screen. It applies
 * nothing to the page.
 *
 * It reads `window.visualViewport`, the window's and the document's heights,
 * the page's scroll, the frame's edges from `getBoundingClientRect` of the
 * element `frame` is attached to, and whether a text field has focus. A
 * browser without `visualViewport` is not measured. Only the web twin of
 * `useKeyboardInset` calls it.
 *
 * Lifecycle: listens from mount to unmount to the shown part's resize and
 * scroll, the document's scroll and focus moving in or out of a field, and
 * measures at most once a frame after each. The record outlives it.
 */

import type { RefObject } from "react";
import { useEffect } from "react";
import type { HostInstance } from "react-native";
import { keyboardInsetOf, visualViewportOf } from "../lib/keyboardInset";
import { useAppServices } from "./appServices";

/** Whether the element with focus takes typed text. */
function hasTextFocus(): boolean {
  const focused = document.activeElement;
  return (
    focused instanceof HTMLInputElement ||
    focused instanceof HTMLTextAreaElement ||
    (focused instanceof HTMLElement && focused.isContentEditable)
  );
}

/** Keeps what the browser reports for the frame `frame` is attached to in the keyboard record. */
export function useKeyboardTrace(frame: RefObject<HostInstance | null>): void {
  const { keyboardTrace } = useAppServices();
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
      const layoutHeight = document.documentElement.clientHeight;
      keyboardTrace.add({
        atMs: Date.now(),
        shownHeight: shown.height,
        shownOffsetTop: shown.offsetTop,
        shownPageTop: shown.pageTop,
        shownScale: shown.scale,
        innerHeight: window.innerHeight,
        clientHeight: layoutHeight,
        scrollY: window.scrollY,
        frameTop: edges.top,
        frameBottom: edges.bottom,
        hasTextFocus: hasTextFocus(),
        wouldInset: keyboardInsetOf({
          shown: {
            offsetTop: shown.offsetTop,
            height: shown.height,
            scale: shown.scale,
          },
          layoutHeight,
          frame: { top: edges.top, bottom: edges.bottom },
        }),
      });
    };
    const schedule = () => {
      request ??= requestAnimationFrame(measure);
    };
    shown.addEventListener("resize", schedule);
    shown.addEventListener("scroll", schedule);
    window.addEventListener("scroll", schedule);
    document.addEventListener("focusin", schedule);
    document.addEventListener("focusout", schedule);
    schedule();
    return () => {
      shown.removeEventListener("resize", schedule);
      shown.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("focusin", schedule);
      document.removeEventListener("focusout", schedule);
      if (request !== null) {
        cancelAnimationFrame(request);
      }
    };
  }, [frame, keyboardTrace]);
}
