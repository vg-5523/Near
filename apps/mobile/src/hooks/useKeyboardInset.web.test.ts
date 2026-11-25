/**
 * Tests that in a browser the room page gives up nothing for the on-screen
 * keyboard, whatever the frame. The keyboard record's hook, which only
 * measures, is stood in for, so the inset hook is called on its own.
 */

import { describe, expect, it, vi } from "vitest";
import { NO_KEYBOARD_INSET } from "../lib/keyboardInset";
import { useKeyboardInset } from "./useKeyboardInset.web";

// DIAG(web-keyboard)
vi.mock("./useKeyboardTrace.web", () => ({
  useKeyboardTrace: () => undefined,
}));

describe("useKeyboardInset in a browser", () => {
  it("gives no inset with no frame", () => {
    expect(useKeyboardInset({ current: null })).toEqual(NO_KEYBOARD_INSET);
  });
});
