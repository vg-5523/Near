/**
 * The reader's cuss filter for the chat screen: the choice, the way to turn
 * it on or off, and the rule that gives a text as this reader is shown it
 * (`docs/specs/006-cuss-filter.md`).
 *
 * What is hidden is `cussFilter.ts`'s rule, over the list in `cussList.ts`;
 * every decision about the choice is `cussFilterChoice.ts`'s. This only wires
 * them to storage and React state. `hide` is a new function whenever the rule
 * changes, so a change takes effect at once on every text drawn with it.
 *
 * Each call holds its own copy of the choice, which does not follow a change
 * made through another call. The chat screen calls it once and hands `hide`
 * down to everything that draws text a member wrote.
 *
 * Lifecycle: no read or save that answers after the screen unmounts changes
 * anything.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { createWordHider, type WordHider } from "../lib/cussFilter";
import {
  UNREAD_CHOICE,
  afterSave,
  afterStoredRead,
  afterToggle,
  ruleFor,
  storedFilterChoice,
  type FilterChoice,
} from "../lib/cussFilterChoice";
import { CUSS_LIST } from "../lib/cussList";
import { STORAGE_KEYS, readStored, writeStored } from "../lib/storage";

/** The reader's cuss filter. */
export interface CussFilter {
  readonly choice: FilterChoice;
  readonly toggle: () => void;
  /** The rule a text is drawn with: listed words hidden unless the filter is off. */
  readonly hide: WordHider;
}

/** The reader's cuss filter, its choice kept on the device. */
export function useCussFilter(): CussFilter {
  const [choice, setChoice] = useState(UNREAD_CHOICE);
  const [hider] = useState(() => createWordHider(CUSS_LIST));
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    void readStored(STORAGE_KEYS.cussFilter).then((stored) => {
      if (isMounted.current) {
        setChoice((current) => afterStoredRead(current, stored));
      }
    });
    return () => {
      isMounted.current = false;
    };
  }, []);

  const toggle = useCallback(() => {
    const next = afterToggle(choice);
    if (next.isOn === null || next === choice) {
      return;
    }
    setChoice(next);
    void writeStored(
      STORAGE_KEYS.cussFilter,
      storedFilterChoice(next.isOn),
    ).then((isStored) => {
      if (isMounted.current) {
        setChoice((current) => afterSave(current, next.changeCount, isStored));
      }
    });
  }, [choice]);

  return { choice, toggle, hide: ruleFor(choice, hider) };
}
