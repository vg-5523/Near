/**
 * What the phone's own bar takes at the foot of the screen, followed while the
 * screen stands, and never the on-screen keyboard's height (`footInsetOf`).
 */

import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { footInsetOf } from "../lib/footInset";

/** The phone's bar at the foot, in density-independent pixels. */
export function useFootInset(): number {
  const { bottom } = useSafeAreaInsets();
  const [held, setHeld] = useState(0);
  const inset = footInsetOf(bottom, held);
  if (inset !== held) {
    setHeld(inset);
  }
  return inset;
}
