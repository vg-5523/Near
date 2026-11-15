/**
 * The gallery's part reader on a phone: there is none. A phone has no page
 * to offer a function on, so a scene there is read by eye; the browser twin,
 * `readParts.web.ts`, measures.
 */

/** Does nothing until the function returned is called, which does nothing either. */
export function installPartReader(): () => void {
  return function removePartReader() {
    // Nothing was offered, so nothing is taken away.
  };
}
