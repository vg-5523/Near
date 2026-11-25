/**
 * Tests of what the room page gives up for the on-screen keyboard in a
 * browser: nothing while the keyboard is down, and otherwise the part of the
 * frame outside what the browser shows, however the browser keeps the field
 * in sight.
 */

import { describe, expect, it } from "vitest";
import {
  NO_KEYBOARD_INSET,
  isSameInset,
  keyboardInsetOf,
  visualViewportOf,
  type KeyboardMeasure,
} from "./keyboardInset";

/** A phone's page 800 high, its frame filling it, with a keyboard 300 high up and nothing panned. */
const KEYBOARD_UP: KeyboardMeasure = {
  shown: { offsetTop: 0, height: 500, scale: 1 },
  layoutHeight: 800,
  frame: { top: 0, bottom: 800 },
};

describe("keyboardInsetOf, with the keyboard down", () => {
  it("gives nothing when the browser shows the whole height, as a desktop browser does", () => {
    expect(
      keyboardInsetOf({
        ...KEYBOARD_UP,
        shown: { offsetTop: 0, height: 800, scale: 1 },
      }),
    ).toBe(NO_KEYBOARD_INSET);
  });

  it("gives nothing while the person has zoomed the page", () => {
    expect(
      keyboardInsetOf({
        ...KEYBOARD_UP,
        shown: { offsetTop: 120, height: 400, scale: 2 },
      }),
    ).toBe(NO_KEYBOARD_INSET);
  });

  it("gives nothing for a frame wholly inside what is shown", () => {
    expect(
      keyboardInsetOf({ ...KEYBOARD_UP, frame: { top: 100, bottom: 450 } }),
    ).toBe(NO_KEYBOARD_INSET);
  });

  it("takes less than one unit shown short as the whole height shown", () => {
    expect(
      keyboardInsetOf({
        ...KEYBOARD_UP,
        shown: { offsetTop: 0, height: 799.6, scale: 1 },
      }),
    ).toBe(NO_KEYBOARD_INSET);
  });
});

describe("keyboardInsetOf, with the keyboard up", () => {
  it("gives up the keyboard's height at the foot when the browser pans nothing", () => {
    expect(keyboardInsetOf(KEYBOARD_UP)).toEqual({ top: 0, bottom: 300 });
  });

  it("gives up the top when the browser pans what it shows to the page's foot", () => {
    expect(
      keyboardInsetOf({
        ...KEYBOARD_UP,
        shown: { offsetTop: 300, height: 500, scale: 1 },
      }),
    ).toEqual({ top: 300, bottom: 0 });
  });

  it("gives up both ends when the browser pans part of the way", () => {
    expect(
      keyboardInsetOf({
        ...KEYBOARD_UP,
        shown: { offsetTop: 120, height: 500, scale: 1 },
      }),
    ).toEqual({ top: 120, bottom: 180 });
  });

  it("gives up the top when the browser scrolls the page up instead", () => {
    expect(
      keyboardInsetOf({ ...KEYBOARD_UP, frame: { top: -300, bottom: 500 } }),
    ).toEqual({ top: 300, bottom: 0 });
  });

  it("measures from the frame's own top, below a bar over the page", () => {
    const underBar = { ...KEYBOARD_UP, frame: { top: 40, bottom: 800 } };
    expect(
      keyboardInsetOf({
        ...underBar,
        shown: { offsetTop: 300, height: 500, scale: 1 },
      }),
    ).toEqual({ top: 260, bottom: 0 });
    expect(
      keyboardInsetOf({
        ...underBar,
        shown: { offsetTop: 20, height: 500, scale: 1 },
      }),
    ).toEqual({ top: 0, bottom: 280 });
  });

  it("gives whole units", () => {
    expect(
      keyboardInsetOf({
        ...KEYBOARD_UP,
        shown: { offsetTop: 10.4, height: 499.3, scale: 1 },
        frame: { top: 0, bottom: 800.1 },
      }),
    ).toEqual({ top: 10, bottom: 290 });
  });
});

describe("visualViewportOf", () => {
  it("gives null for a browser without a visual viewport, the property missing or null", () => {
    expect(visualViewportOf({})).toBeNull();
    expect(visualViewportOf({ visualViewport: undefined })).toBeNull();
    expect(visualViewportOf({ visualViewport: null })).toBeNull();
  });

  it("gives the visual viewport where the browser has one", () => {
    const shown = { offsetTop: 0, height: 500, scale: 1 };
    expect(visualViewportOf({ visualViewport: shown })).toBe(shown);
  });
});

describe("isSameInset", () => {
  it("compares both ends", () => {
    expect(isSameInset({ top: 1, bottom: 2 }, { top: 1, bottom: 2 })).toBe(
      true,
    );
    expect(isSameInset({ top: 1, bottom: 2 }, { top: 2, bottom: 2 })).toBe(
      false,
    );
    expect(isSameInset({ top: 1, bottom: 2 }, { top: 1, bottom: 3 })).toBe(
      false,
    );
  });
});
