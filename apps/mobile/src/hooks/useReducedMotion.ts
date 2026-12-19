/**
 * Whether the phone asks apps to keep still, for the room page, whose bricks
 * otherwise drop into place. The page reads it once and hands it down with
 * `MotionContext`.
 */

import { createContext, useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** Whether to keep still; `null` until the phone has said. */
export type Stillness = boolean | null;

/** The page's stillness, for the parts of it that move. */
export const MotionContext = createContext<Stillness>(true);

/** Whether the phone asks apps to keep still, followed while the page stands. */
export function useReducedMotion(): Stillness {
  const [isStill, setIsStill] = useState<Stillness>(null);
  useEffect(() => {
    let isOver = false;
    const tell = (value: boolean) => {
      if (!isOver) setIsStill(value);
    };
    AccessibilityInfo.isReduceMotionEnabled().then(tell, () => {
      tell(true);
    });
    const listener = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      tell,
    );
    return () => {
      isOver = true;
      listener.remove();
    };
  }, []);
  return isStill;
}
