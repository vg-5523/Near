/** A conversation is not shown until the row it opens at is in view, so nobody sees it scroll there. */

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ListViewToken } from "react-native";
import { TRANSCRIPT_LIST } from "../theme/parts/transcript";

/**
 * Whether the list is shown yet, and the callback that is told which rows
 * are in view. A list whose rows are all among the first it draws is shown at
 * once; a longer one once the row it is going to, keyed `targetKey`, is in
 * view, or when `TRANSCRIPT_LIST.revealWithinMs` has passed, by that alone
 * for a `targetKey` of `null`. Once shown it stays shown.
 */
export function useShownAtTarget(rowCount: number, targetKey: string | null) {
  const [isShown, setShown] = useState(
    () => rowCount <= TRANSCRIPT_LIST.firstRows,
  );
  const lastKeyNow = useRef(targetKey);
  useLayoutEffect(() => {
    lastKeyNow.current = targetKey;
  }, [targetKey]);
  useEffect(() => {
    if (isShown) {
      return;
    }
    const timer = setTimeout(() => {
      setShown(true);
    }, TRANSCRIPT_LIST.revealWithinMs);
    return () => {
      clearTimeout(timer);
    };
  }, [isShown]);
  // The list refuses a new callback once it is drawn, so this one never changes.
  const noteViewable = useCallback(
    ({
      viewableItems,
    }: {
      readonly viewableItems: readonly ListViewToken[];
    }) => {
      if (viewableItems.some((token) => token.key === lastKeyNow.current)) {
        setShown(true);
      }
    },
    [],
  );
  return { isShown, noteViewable };
}
