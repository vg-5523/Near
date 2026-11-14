/**
 * The reader's own choice of whether the cuss filter is on, as it is kept on
 * the device (`docs/specs/006-cuss-filter.md`, rules 3 and 5).
 *
 * The choice never leaves the device: nothing here is sent anywhere.
 *
 * Owns: the setting `filter_default` and how the choice is spelled in storage.
 */

/** Whether the filter is on for a reader who has never changed it: the spec's `filter_default`. */
export const FILTER_DEFAULT_IS_ON = true;

const STORED_ON = "on";
const STORED_OFF = "off";

/** Whether the filter is on, from what is stored; `filter_default` when nothing valid is stored. */
export function filterChoiceFrom(stored: string | null): boolean {
  if (stored === STORED_ON) {
    return true;
  }
  if (stored === STORED_OFF) {
    return false;
  }
  return FILTER_DEFAULT_IS_ON;
}

/** How the choice `isOn` is stored. */
export function storedFilterChoice(isOn: boolean): string {
  return isOn ? STORED_ON : STORED_OFF;
}
