/**
 * Tests that in a browser the room page gives up nothing for the on-screen
 * keyboard, whatever the frame.
 */

import { describe, expect, it } from "vitest";
import { NO_KEYBOARD_INSET } from "../lib/keyboardInset";
import { useKeyboardInset } from "./useKeyboardInset.web";

describe("useKeyboardInset in a browser", () => {
  it("gives no inset with no frame", () => {
    expect(useKeyboardInset({ current: null })).toEqual(NO_KEYBOARD_INSET);
  });
});
