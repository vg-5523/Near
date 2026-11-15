/**
 * DIAG(web-keyboard): a record of what the browser reports while the
 * on-screen keyboard opens and closes, for the debug screen.
 *
 * Each sample holds what the web twin of `useKeyboardInset` measured: the
 * shown part of the window (`visualViewport`), the window's and the
 * document's heights, the page's scroll, the room page's frame, whether a
 * text field had focus and where the focused element stood, and the inset
 * `keyboardInsetOf` would have given. The
 * inset is not applied. A sample the same as the newest kept, but for its
 * time, is not kept. The newest `KEYBOARD_SAMPLE_LIMIT` are kept, newest
 * first, in memory only, and nothing is sent anywhere.
 *
 * It reads no browser: the hook hands each sample in. A subscriber that
 * throws is passed over, so a fault in the debug screen never reaches the
 * page the hook measures.
 *
 * Owns: the samples, and telling subscribers of a new one.
 */

import type { KeyboardInset } from "./keyboardInset";

/** How many samples are kept. */
export const KEYBOARD_SAMPLE_LIMIT = 40;

/** One measure, as the browser gave it. */
export interface KeyboardSample {
  readonly atMs: number;
  /** `visualViewport.height`. */
  readonly shownHeight: number;
  /** `visualViewport.offsetTop`. */
  readonly shownOffsetTop: number;
  /** `visualViewport.pageTop`. */
  readonly shownPageTop: number;
  /** `visualViewport.scale`. */
  readonly shownScale: number;
  /** `window.innerHeight`. */
  readonly innerHeight: number;
  /** `document.documentElement.clientHeight`. */
  readonly clientHeight: number;
  /** `window.scrollY`. */
  readonly scrollY: number;
  /** The frame's `getBoundingClientRect().top`. */
  readonly frameTop: number;
  /** The frame's `getBoundingClientRect().bottom`. */
  readonly frameBottom: number;
  readonly hasTextFocus: boolean;
  /** The focused element's `getBoundingClientRect()`, top and bottom; `null` with nothing focused but the page. */
  readonly focused: { readonly top: number; readonly bottom: number } | null;
  /** What `keyboardInsetOf` gives for this measure; not applied. */
  readonly wouldInset: KeyboardInset;
}

/** The record of samples. */
export interface KeyboardTrace {
  /** The kept samples, newest first. The same array until a sample is added. */
  samples(): readonly KeyboardSample[];
  /** Keeps `sample`, unless it is the same as the newest but for its time. */
  add(sample: KeyboardSample): void;
  subscribe(listener: () => void): () => void;
}

/** Whether two samples hold the same measure, whatever their times. */
export function isSameMeasure(a: KeyboardSample, b: KeyboardSample): boolean {
  return (
    a.shownHeight === b.shownHeight &&
    a.shownOffsetTop === b.shownOffsetTop &&
    a.shownPageTop === b.shownPageTop &&
    a.shownScale === b.shownScale &&
    a.innerHeight === b.innerHeight &&
    a.clientHeight === b.clientHeight &&
    a.scrollY === b.scrollY &&
    a.frameTop === b.frameTop &&
    a.frameBottom === b.frameBottom &&
    a.hasTextFocus === b.hasTextFocus &&
    a.focused?.top === b.focused?.top &&
    a.focused?.bottom === b.focused?.bottom &&
    a.wouldInset.top === b.wouldInset.top &&
    a.wouldInset.bottom === b.wouldInset.bottom
  );
}

/** An empty record. */
export function createKeyboardTrace(): KeyboardTrace {
  let kept: readonly KeyboardSample[] = [];
  const listeners = new Set<() => void>();
  return {
    samples: () => kept,
    add(sample) {
      const newest = kept[0];
      if (newest !== undefined && isSameMeasure(newest, sample)) {
        return;
      }
      kept = [sample, ...kept].slice(0, KEYBOARD_SAMPLE_LIMIT);
      for (const listener of listeners) {
        try {
          listener();
        } catch {
          // A diagnostic never breaks what it watches; the subscriber is passed over.
        }
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
