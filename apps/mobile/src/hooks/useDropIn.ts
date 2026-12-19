/**
 * The room page's one movement: something new falls a little way into its
 * place, once. Nothing moves that was there when the page opened, and nothing
 * at all when the phone asks apps to keep still.
 */

import { use, useEffect, useState, type ComponentProps } from "react";
import { Animated, Easing, Platform } from "react-native";
import { MotionContext } from "./useReducedMotion";

/** How something falls into place. */
export interface Fall {
  /** Where it starts, in density-independent pixels from its place; under 0 is above. */
  readonly from: number;
  readonly ms: number;
  /** How long it waits first. */
  readonly delayMs?: number;
  /** Whether it bounces as it lands. */
  readonly isBouncing?: boolean;
}

/** The style of what falls; `null` for what stands where it is. */
export type FallStyle = ComponentProps<typeof Animated.View>["style"] | null;

/** How far along something is that bounces as it lands. */
const bounce = (time: number) => Easing.bounce(time);

/** How far along something is that slows as it lands. */
const settle = Easing.out((time) => Easing.quad(time));

/** The web has no native driver. */
const useNativeDriver = Platform.OS !== "web";

/** The style of an `Animated.View` that falls into its place by `fall` when it is first drawn, if it `isNew` then. */
export function useDropIn(isNew: boolean, fall: Fall): FallStyle {
  const isStill = use(MotionContext);
  const [isFalling] = useState(isNew);
  const [way] = useState(() => new Animated.Value(0));
  const { from, ms, delayMs = 0, isBouncing = false } = fall;
  useEffect(() => {
    if (!isFalling || isStill === null) {
      return undefined;
    }
    const run = Animated.timing(way, {
      toValue: 1,
      duration: isStill ? 0 : ms,
      delay: isStill ? 0 : delayMs,
      easing: isBouncing ? bounce : settle,
      useNativeDriver,
    });
    run.start();
    return () => {
      run.stop();
      way.setValue(1);
    };
  }, [isFalling, isStill, way, ms, delayMs, isBouncing]);
  return isFalling
    ? {
        opacity: way.interpolate({
          inputRange: [0, 0.4, 1],
          outputRange: [0, 1, 1],
        }),
        transform: [
          {
            translateY: way.interpolate({
              inputRange: [0, 1],
              outputRange: [from, 0],
            }),
          },
        ],
      }
    : null;
}
