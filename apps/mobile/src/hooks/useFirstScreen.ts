/**
 * Whether the room page's first screen stands, and the way on from it.
 *
 * It follows `firstScreenStands`: it stands from the page's first draw when
 * the location question was still ahead as the app started (`isQuestionAhead`
 * on the position store: no made-up position, and the system would still
 * ask), while no made-up position is in use, and until the reader goes on.
 * The page holds its position keeper while it stands, so nothing is asked of
 * the phone before Continue. A person who has allowed location, or whose
 * question can no longer be put, never sees it.
 *
 * Owns: whether the reader has gone on from the first screen.
 */

import { useCallback, useState } from "react";
import { firstScreenStands } from "../lib/introPage";
import { useAppServices } from "./appServices";
import { useMadeUpPosition } from "./useMadeUpPosition";

/** The first screen: whether it stands, and the way on. */
export interface FirstScreen {
  readonly stands: boolean;
  /** Goes on from the first screen; the page's keeper then opens and may ask. */
  readonly goOn: () => void;
}

/** The room page's first screen, before the location question. */
export function useFirstScreen(): FirstScreen {
  const { positions } = useAppServices();
  const madeUp = useMadeUpPosition();
  const [wasQuestionAhead] = useState(() => positions.isQuestionAhead());
  const [hasGoneOn, setHasGoneOn] = useState(false);
  const goOn = useCallback(() => {
    setHasGoneOn(true);
  }, []);
  return {
    stands: firstScreenStands({
      wasQuestionAhead,
      hasGoneOn,
      isMadeUp: madeUp !== null,
    }),
    goOn,
  };
}
