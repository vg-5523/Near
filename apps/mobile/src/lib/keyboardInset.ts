/**
 * What the room page gives up at its top and its foot in a browser while the
 * on-screen keyboard is up, so that it stands wholly in the part of the
 * window the browser shows, above the keyboard.
 *
 * A phone's browser does not shrink the page for its keyboard: it shrinks
 * only the part of the window it shows (the visual viewport), and to keep the
 * focused field in sight it may pan that part down the page or scroll the
 * page up. Either way the page's top, its foot or both lie outside what is
 * shown, and a field at the foot can lie under the keyboard. On a phone,
 * React Native's keyboard avoiding view at the root does this work; in a
 * browser it does nothing.
 *
 * The keyboard is taken to be up while the page is not zoomed and the
 * browser shows less than the page's layout height. So a desktop browser,
 * which shows the whole height, never moves the page, and neither does a
 * person's own zoom: what is shown is then smaller by their choice. The
 * composer's text is set at 16, the size below which an iPhone zooms by
 * itself when a field gains focus.
 *
 * Which field has focus is not asked. A press on Send takes the focus from
 * the field before the press ends; had the page moved then, Send would have
 * moved from under the pointer and the press would not count. The page moves
 * only when what is shown changes, as the keyboard opens or closes.
 *
 * It reads no browser, and nothing applies it: the web hook gives no inset,
 * since applying this rule collapsed the page on an iPhone's Safari for a
 * cause not confirmed (`docs/KNOWN-ERRORS.md`).
 */

import type { RefObject } from "react";
import type { HostInstance } from "react-native";

/**
 * The part of the window the browser shows, in the page's own units: its top
 * measured from the top of the layout viewport, its height, and the zoom.
 */
export interface ShownArea {
  readonly offsetTop: number;
  readonly height: number;
  /** The person's zoom: 1 when the page is not zoomed. */
  readonly scale: number;
}

/** A frame's top and bottom edges, measured from the top of the layout viewport. */
export interface FrameEdges {
  readonly top: number;
  readonly bottom: number;
}

/** What a measurement found: what is shown, the page's layout height and the frame. */
export interface KeyboardMeasure {
  readonly shown: ShownArea;
  /** The height of the layout viewport, which the keyboard does not change. */
  readonly layoutHeight: number;
  readonly frame: FrameEdges;
}

/** What the page gives up at its top and its foot for the keyboard. */
export interface KeyboardInset {
  readonly top: number;
  readonly bottom: number;
}

/** No inset: the keyboard is down, or the platform keeps the page above it itself. */
export const NO_KEYBOARD_INSET: KeyboardInset = { top: 0, bottom: 0 };

/** How far the zoom may be from 1 and still count as no zoom. */
const NO_ZOOM_TOLERANCE = 0.01;

/**
 * The part of the frame outside what the browser shows, at its top and its
 * foot, in whole units; `NO_KEYBOARD_INSET` unless the keyboard is up.
 */
export function keyboardInsetOf(measure: KeyboardMeasure): KeyboardInset {
  const { shown, layoutHeight, frame } = measure;
  const isZoomed = Math.abs(shown.scale - 1) > NO_ZOOM_TOLERANCE;
  const isShownShorter = Math.round(layoutHeight - shown.height) > 0;
  if (isZoomed || !isShownShorter) {
    return NO_KEYBOARD_INSET;
  }
  const top = Math.max(0, Math.round(shown.offsetTop - frame.top));
  const bottom = Math.max(
    0,
    Math.round(frame.bottom - (shown.offsetTop + shown.height)),
  );
  return top === 0 && bottom === 0 ? NO_KEYBOARD_INSET : { top, bottom };
}

/**
 * The browser's visual viewport, from its window. Returns `null` when the
 * browser has none: the property is missing from a browser that predates it,
 * though the DOM's types say it is always there, and `null` where it is
 * defined so.
 */
export function visualViewportOf<V>(host: {
  readonly visualViewport?: V | null;
}): V | null {
  return host.visualViewport ?? null;
}

/** Whether two insets give up the same at both ends. */
export function isSameInset(a: KeyboardInset, b: KeyboardInset): boolean {
  return a.top === b.top && a.bottom === b.bottom;
}

/**
 * The hook each platform's `useKeyboardInset` is: given the frame the page
 * stands in, what the page gives up for the keyboard.
 */
export type KeyboardInsetHook = (
  frame: RefObject<HostInstance | null>,
) => KeyboardInset;
