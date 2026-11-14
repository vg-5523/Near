/**
 * The reader's own choice of whether the cuss filter is on: how it is read
 * from the device, changed and saved, and which rule it draws texts with
 * (`docs/specs/006-cuss-filter.md`, rules 2 to 5).
 *
 * The choice never leaves the device: nothing here is sent anywhere. Until
 * the stored choice has been read, texts are drawn with the filter's rule and
 * no control is drawn, so a reader never sees a choice that is not theirs.
 *
 * Owns: the setting `filter_default`, how the choice is spelled in storage,
 * and every decision about the choice. `useCussFilter` only wires these to
 * storage and React state.
 */

import { SHOW_EVERYTHING, type WordHider } from "./cussFilter";

/** Whether the filter is on for a reader who has never changed it: the spec's `filter_default`. */
export const FILTER_DEFAULT_IS_ON = true;

const STORED_ON = "on";
const STORED_OFF = "off";

/** The reader's choice, as the app holds it. */
export interface FilterChoice {
  /** Whether the filter is on; `null` until the stored choice has been read. */
  readonly isOn: boolean | null;
  /** Whether the reader has changed the choice since the app opened. */
  readonly isChanged: boolean;
  /** How many changes the reader has made, so that only the last one's save is heard. */
  readonly changeCount: number;
  /** Whether the last change could not be stored, so it lasts only until the app closes. */
  readonly isSaveFailed: boolean;
}

/** The choice before the stored one has been read. */
export const UNREAD_CHOICE: FilterChoice = {
  isOn: null,
  isChanged: false,
  changeCount: 0,
  isSaveFailed: false,
};

/** How the choice `isOn` is stored. */
export function storedFilterChoice(isOn: boolean): string {
  return isOn ? STORED_ON : STORED_OFF;
}

/**
 * The choice once `stored` has been read: on or off as stored, and
 * `filter_default` when nothing valid is stored. A read that comes after the
 * reader has changed the choice is ignored, and `choice` is returned.
 */
export function afterStoredRead(
  choice: FilterChoice,
  stored: string | null,
): FilterChoice {
  if (choice.isChanged) {
    return choice;
  }
  const isOn =
    stored === STORED_ON
      ? true
      : stored === STORED_OFF
        ? false
        : FILTER_DEFAULT_IS_ON;
  return { ...choice, isOn };
}

/** The choice turned the other way, its save not yet answered. A choice not yet read is returned as it is, since no control is drawn for it. */
export function afterToggle(choice: FilterChoice): FilterChoice {
  if (choice.isOn === null) {
    return choice;
  }
  return {
    isOn: !choice.isOn,
    isChanged: true,
    changeCount: choice.changeCount + 1,
    isSaveFailed: false,
  };
}

/**
 * The choice once the save of change number `changeCount` has answered
 * `isStored`. The answer of a save a later change has overtaken is ignored,
 * and `choice` is returned.
 */
export function afterSave(
  choice: FilterChoice,
  changeCount: number,
  isStored: boolean,
): FilterChoice {
  if (changeCount !== choice.changeCount) {
    return choice;
  }
  return { ...choice, isSaveFailed: !isStored };
}

/** The rule texts are drawn with under `choice`: `hider` unless the filter is off. */
export function ruleFor(choice: FilterChoice, hider: WordHider): WordHider {
  return choice.isOn === false ? SHOW_EVERYTHING : hider;
}
