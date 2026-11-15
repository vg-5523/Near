/**
 * The gallery's part reader in the browser: while a scene is open, the page
 * offers `window.readParts()`, which returns every drawn part inside the
 * phone's screen, each by its test id (written by the web library as
 * `data-testid`), with its rectangle inside the screen and its computed size,
 * line height, weight and colours, so a scene can be measured against the
 * mockup's frame.
 *
 * The phone twin offers nothing: a phone is read by eye.
 */

import { PHONE_TEST_ID } from "./PhoneFrame";

/** The name of the reader on `window`. */
const READER_NAME = "readParts";

/** One drawn part as the browser lays it out and styles it. */
export interface PartReading {
  readonly testId: string;
  /** Its rectangle, in layout units, from the phone screen's top left. */
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly fontSize: string;
  readonly lineHeight: string;
  readonly fontWeight: string;
  readonly fontFamily: string;
  readonly color: string;
  readonly backgroundColor: string;
  readonly borderColor: string;
}

/** Every drawn part inside the phone's screen, in the order the page holds them; `null` when no screen is drawn. */
function readParts(): readonly PartReading[] | null {
  const screen = document.querySelector(`[data-testid="${PHONE_TEST_ID}"]`);
  if (screen === null) {
    return null;
  }
  const origin = screen.getBoundingClientRect();
  return Array.from(screen.querySelectorAll("[data-testid]"), (element) => {
    const box = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    return {
      testId: element.getAttribute("data-testid") ?? "",
      left: box.left - origin.left,
      top: box.top - origin.top,
      width: box.width,
      height: box.height,
      fontSize: style.fontSize,
      lineHeight: style.lineHeight,
      fontWeight: style.fontWeight,
      fontFamily: style.fontFamily,
      color: style.color,
      backgroundColor: style.backgroundColor,
      borderColor: style.borderColor,
    };
  });
}

/** Offers `window.readParts()` until the function returned is called. */
export function installPartReader(): () => void {
  Reflect.set(window, READER_NAME, readParts);
  return () => {
    if (Reflect.get(window, READER_NAME) === readParts) {
      Reflect.deleteProperty(window, READER_NAME);
    }
  };
}
