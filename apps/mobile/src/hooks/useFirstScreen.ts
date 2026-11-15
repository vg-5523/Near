/**
 * Whether the room page's first screen stands, and the way on from it.
 *
 * It stands from the page's first draw when the location question is still
 * ahead (`isQuestionAhead` on the position store, read as the app started:
 * no made-up position, and the system would still ask), and goes for good
 * once the reader goes on. The page holds its position keeper while it
 * stands, so nothing is asked of the phone before Continue. A person who has
 * allowed location, or whose question can no longer be put, never sees it.
 *
 * Owns: whether the reader has gone on from the first screen.
 */

import { useCallback, useState } from "react";
import { useAppServices } from "./appServices";

/** The first screen: whether it stands, and the way on. */
export interface FirstScreen {
  readonly stands: boolean;
  /** Goes on from the first screen; the page's keeper then opens and may ask. */
  readonly goOn: () => void;
}

/** The room page's first screen, before the location question. */
export function useFirstScreen(): FirstScreen {
  const { positions } = useAppServices();
  const [stands, setStands] = useState(() => positions.isQuestionAhead());
  const goOn = useCallback(() => {
    setStands(false);
  }, []);
  return { stands, goOn };
}
