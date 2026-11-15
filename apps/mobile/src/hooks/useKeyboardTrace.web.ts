/**
 * DIAG(web-keyboard): measures, in a browser, what the window reports while
 * the on-screen keyboard opens and closes, and keeps each measure in the
 * app's keyboard record (`keyboardTrace.ts`) for the debug screen. It applies
 * nothing to the page.
 *
 * It reads `window.visualViewport`, the window's and the document's heights,
 * the page's scroll, the frame's edges from `getBoundingClientRect` of the
 * element `frame` is attached to, whether a text field has focus, and the
 * focused element's own top and bottom. A browser without `visualViewport` is
 * not measured. Only the web twin of `useKeyboardInset` calls it, by its full name,
 * since it is used on the web only.
 *
 * It measures at most once a frame after each of: the shown part's resize
 * and scroll, the window's scroll, any scroll in the document (listened for in
 * the capture phase, so an inner box's scroll counts), and focus moving in or
 * out of a field. A browser may scroll or settle after its last event, so it
 * also measures `SETTLE_DELAYS_MS` after each focus change. A measure that
 * throws is passed over: the page it watches is never broken by it.
 *
 * Lifecycle: listens from mount to unmount; every listener, timer and frame
 * request is ended at unmount. The record outlives it.
 */

import type { RefObject } from "react";
import { useEffect } from "react";
import type { HostInstance } from "react-native";
import { keyboardInsetOf, visualViewportOf } from "../lib/keyboardInset";
import { useAppServices } from "./appServices";

/** How long after a focus change the page is measured again, in ms. */
export const SETTLE_DELAYS_MS: readonly number[] = [100, 300, 1000];

/** Whether the element with focus takes typed text. */
function hasTextFocus(): boolean {
  const focused = document.activeElement;
  return (
    focused instanceof HTMLInputElement ||
    focused instanceof HTMLTextAreaElement ||
    (focused instanceof HTMLElement && focused.isContentEditable)
  );
}

/** The focused element's top and bottom; `null` when only the page has focus. */
function focusedEdges(): { top: number; bottom: number } | null {
  const focused = document.activeElement;
  if (
    !(focused instanceof HTMLElement) ||
    focused === document.body ||
    focused === document.documentElement
  ) {
    return null;
  }
  const edges = focused.getBoundingClientRect();
  return { top: edges.top, bottom: edges.bottom };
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
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const measure = () => {
      request = null;
      const node = frame.current;
      if (node === null) {
        return;
      }
      try {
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
          focused: focusedEdges(),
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
      } catch {
        // A diagnostic never breaks what it watches; this measure is lost.
      }
    };
    const schedule = () => {
      request ??= requestAnimationFrame(measure);
    };
    const scheduleAndSettle = () => {
      schedule();
      for (const delayMs of SETTLE_DELAYS_MS) {
        const timer = setTimeout(() => {
          timers.delete(timer);
          schedule();
        }, delayMs);
        timers.add(timer);
      }
    };
    shown.addEventListener("resize", schedule);
    shown.addEventListener("scroll", schedule);
    window.addEventListener("scroll", schedule);
    document.addEventListener("scroll", schedule, true);
    document.addEventListener("focusin", scheduleAndSettle);
    document.addEventListener("focusout", scheduleAndSettle);
    schedule();
    return () => {
      shown.removeEventListener("resize", schedule);
      shown.removeEventListener("scroll", schedule);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("scroll", schedule, true);
      document.removeEventListener("focusin", scheduleAndSettle);
      document.removeEventListener("focusout", scheduleAndSettle);
      for (const timer of timers) {
        clearTimeout(timer);
      }
      timers.clear();
      if (request !== null) {
        cancelAnimationFrame(request);
      }
    };
  }, [frame, keyboardTrace]);
}
