/**
 * The reader's cuss filter for the chat screen: whether it is on, the way to
 * turn it on or off, and the rule that gives a text as this reader is shown it
 * (`docs/specs/006-cuss-filter.md`).
 *
 * What is hidden is `cussFilter.ts`'s rule, over the list in `cussList.ts`;
 * how the choice is stored is `cussFilterChoice.ts`'s. This keeps the choice
 * in React state and on the device. Until the stored choice is read it is
 * `filter_default`. A change takes effect at once on every text drawn with
 * `hide`, since `hide` is a new function whenever the choice changes.
 *
 * Lifecycle: a stored choice read after the reader has already changed it, or
 * after the screen unmounts, is ignored.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  createWordHider,
  SHOW_EVERYTHING,
  type WordHider,
} from "../lib/cussFilter";
import {
  FILTER_DEFAULT_IS_ON,
  filterChoiceFrom,
  storedFilterChoice,
} from "../lib/cussFilterChoice";
import { CUSS_LIST } from "../lib/cussList";
import { STORAGE_KEYS, readStored, writeStored } from "../lib/storage";

/** The reader's cuss filter. */
export interface CussFilter {
  readonly isOn: boolean;
  readonly toggle: () => void;
  /** A text as this reader is shown it: with listed words hidden while the filter is on, unchanged while it is off. */
  readonly hide: WordHider;
}

/** The reader's cuss filter, its choice kept on the device. */
export function useCussFilter(): CussFilter {
  const [isOn, setIsOn] = useState(FILTER_DEFAULT_IS_ON);
  const [hider] = useState(() => createWordHider(CUSS_LIST));
  // Set once the reader changes the choice, so a stored choice read later does not undo it.
  const isChanged = useRef(false);

  useEffect(() => {
    let isCurrent = true;
    void readStored(STORAGE_KEYS.cussFilter).then((stored) => {
      if (isCurrent && !isChanged.current) {
        setIsOn(filterChoiceFrom(stored));
      }
    });
    return () => {
      isCurrent = false;
    };
  }, []);

  const toggle = useCallback(() => {
    isChanged.current = true;
    const next = !isOn;
    setIsOn(next);
    // A failed write is logged by the storage module; the choice still holds until the app closes.
    void writeStored(STORAGE_KEYS.cussFilter, storedFilterChoice(next));
  }, [isOn]);

  return { isOn, toggle, hide: isOn ? hider : SHOW_EVERYTHING };
}
