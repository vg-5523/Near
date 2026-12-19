/**
 * How things move on the room page: one component that brings a thing in, and
 * the styles of a key going down, a band growing and a block sliding. Nothing
 * moves that was there when the page opened, and nothing at all when the phone
 * asks apps to keep still.
 */

import { use, useState, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Animated, {
  cubicBezier,
  Easing,
  FadeOut,
  SlideInDown,
  SlideInRight,
  SlideOutDown,
  SlideOutRight,
  type CSSAnimationProperties,
} from "react-native-reanimated";
import { MotionContext } from "../../hooks/useReducedMotion";
import { MOTION_FROM, MOTION_MS, SEARCH_FAINT } from "../../theme/parts/motion";

/** Falling: slow, then fast. */
const GRAVITY = cubicBezier(0.5, 0, 0.9, 0.6);
/** Getting there at once, then a hair too far, then still. */
const SPRING = cubicBezier(0.2, 1.5, 0.4, 1);
/** Getting there at once, then slowing. */
const SETTLE = cubicBezier(0.2, 0.8, 0.2, 1);

/** A distance up or down: density-independent pixels, or a share of the thing's own height. */
type Distance = number | `${number}%`;

/** Where a thing is, `y` from its place, `wide` and `high` as shares of its size. */
function at(y: Distance, wide = 1, high = 1) {
  return {
    transform: [{ translateY: y }, { scaleX: wide }, { scaleY: high }],
  };
}

/** A brick falling from `from`: it lands at 55% of the way, gives, and stands up again. */
function falling(from: Distance, give: number) {
  // A share goes to a share: the two kinds of distance do not mix.
  const there = typeof from === "string" ? "0%" : 0;
  return {
    "0%": { ...at(from), opacity: 0, animationTimingFunction: GRAVITY },
    "25%": { opacity: 1 },
    "55%": { ...at(there), opacity: 1, animationTimingFunction: "ease-out" },
    "70%": {
      ...at(there, 1 + give / 3, 1 - give),
      animationTimingFunction: "ease-in-out",
    },
    "86%": {
      ...at(there, 1, 1 + give / 4),
      animationTimingFunction: "ease-out",
    },
    "100%": { ...at(there), opacity: 1 },
  } as const;
}

/** The ways a thing can come in. */
const WAYS = {
  /** A message, a line, a strip: a short fall. */
  fall: {
    animationName: falling(MOTION_FROM.fall, 0.06),
    animationDuration: MOTION_MS.fall,
  },
  /** A heavier thing, from higher: a band, a key, a tile. */
  drop: {
    animationName: falling(MOTION_FROM.drop, 0.14),
    animationDuration: MOTION_MS.drop,
  },
  /** One square of a figure. */
  square: {
    animationName: falling(MOTION_FROM.square, 0.2),
    animationDuration: MOTION_MS.drop,
  },
  /** A person jumping to where they stand: they land, bounce once, and stand. */
  hop: {
    animationName: {
      "0%": {
        ...at(MOTION_FROM.hop),
        opacity: 0,
        animationTimingFunction: GRAVITY,
      },
      "15%": { opacity: 1 },
      "42%": { ...at(0), opacity: 1, animationTimingFunction: "ease-out" },
      "50%": { ...at(0, 1.14, 0.78), animationTimingFunction: "ease-out" },
      "66%": { ...at(-12, 0.96, 1.06), animationTimingFunction: "ease-in" },
      "82%": { ...at(0), animationTimingFunction: "ease-out" },
      "89%": { ...at(0, 1.06, 0.92), animationTimingFunction: "ease-out" },
      "100%": { ...at(0), opacity: 1 },
    },
    animationDuration: MOTION_MS.hop,
  },
  /** What comes from the message box: the reader's own line, a card, the recording. */
  rise: {
    animationName: {
      "0%": { ...at(MOTION_FROM.rise), opacity: 0 },
      "100%": { ...at(0), opacity: 1 },
    },
    animationDuration: MOTION_MS.rise,
    animationTimingFunction: SPRING,
  },
  /** A key or a sign that takes another's place. */
  pop: {
    animationName: {
      "0%": { transform: [{ scale: 0.6 }], opacity: 0 },
      "100%": { transform: [{ scale: 1 }], opacity: 1 },
    },
    animationDuration: MOTION_MS.pop,
    animationTimingFunction: SPRING,
  },
  /** A number that changed. */
  bump: {
    animationName: {
      "0%": { transform: [{ scale: 1.35 }] },
      "100%": { transform: [{ scale: 1 }] },
    },
    animationDuration: MOTION_MS.bump,
    animationTimingFunction: SETTLE,
  },
} as const;

/** A way a thing can come in. */
export type Way = keyof typeof WAYS;

/** What falls gives at its foot, and what pops grows from its middle. */
const FROM_THE_FOOT: ReadonlySet<Way> = new Set([
  "fall",
  "drop",
  "square",
  "hop",
]);

/** Props of `Move`. */
export interface MoveProps {
  readonly way: Way;
  /** Whether it comes in, rather than standing there from the first. Read once, when it is first drawn. */
  readonly isNew?: boolean;
  /** How long it waits first. Read once, as `isNew` is. */
  readonly delayMs?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: ReactNode;
  readonly testID?: string;
}

/** A box that comes in by its `way` when it is first drawn. Give it another `key` to bring it in again. */
export function Move({
  way,
  isNew = true,
  delayMs = 0,
  style,
  children,
  testID,
}: MoveProps) {
  const isStill = use(MotionContext);
  const [isComing] = useState(isNew);
  const [waitsMs] = useState(delayMs);
  if (!isComing) {
    return (
      <View style={style} testID={testID}>
        {children}
      </View>
    );
  }
  return (
    <Animated.View
      style={[
        style,
        isStill === null ? UNSEEN : null,
        isStill === false
          ? [
              WAYS[way],
              FROM_THE_FOOT.has(way) ? ON_ITS_FOOT : null,
              { animationDelay: waitsMs, animationFillMode: "backwards" },
            ]
          : null,
      ]}
      testID={testID}
    >
      {children}
    </Animated.View>
  );
}

/** What is to come in, before the phone has said whether apps keep still. */
const UNSEEN: ViewStyle = { opacity: 0 };

/** Where a thing that falls gives from. */
const ON_ITS_FOOT: ViewStyle = { transformOrigin: "bottom" };

/** The style of a key's face, `edge` lower while it is pressed. */
export function useKeyTravel(isPressed: boolean, edge: number) {
  const isStill = use(MotionContext) !== false;
  return {
    transform: [{ translateY: isPressed ? edge : 0 }],
    transitionProperty: "transform" as const,
    transitionDuration: isStill
      ? 0
      : isPressed
        ? MOTION_MS.keyDown
        : MOTION_MS.keyUp,
    transitionTimingFunction: isPressed ? ("ease-out" as const) : SPRING,
  };
}

/** The style of a sign that gives under a finger. */
export function useGive(isPressed: boolean) {
  const isStill = use(MotionContext) !== false;
  return {
    transform: [{ scale: isPressed ? 0.86 : 1 }],
    transitionProperty: "transform" as const,
    transitionDuration: isStill
      ? 0
      : isPressed
        ? MOTION_MS.keyDown
        : MOTION_MS.keyUp,
    transitionTimingFunction: isPressed ? ("ease-out" as const) : SPRING,
  };
}

/** The properties that go smoothly to a new value. */
type GlidingProperty =
  | "flexGrow"
  | "opacity"
  | "left"
  | "top"
  | "backgroundColor"
  | "borderColor"
  | "transform";

/** The style under which `properties` go to a new value over `ms`, with a hair of spring if `isSprung`. */
export function useGliding(
  properties: GlidingProperty[],
  ms: number,
  isSprung = false,
) {
  const isStill = use(MotionContext) !== false;
  return {
    transitionProperty: properties,
    transitionDuration: isStill ? 0 : ms,
    transitionTimingFunction: isSprung ? SPRING : SETTLE,
  };
}

/** A place in the wall lighting up as the search passes it. */
const PASSING = {
  animationName: {
    "0%": { opacity: SEARCH_FAINT },
    "14%": { opacity: 1 },
    "52%": { opacity: SEARCH_FAINT },
    "100%": { opacity: SEARCH_FAINT },
  },
  animationDuration: MOTION_MS.search,
  animationIterationCount: "infinite",
  animationTimingFunction: "ease-out",
  animationFillMode: "backwards",
} as const;

/** The style of a place in the wall while the app looks for a room, `delayMs` after the reader's own; `null` while it does not look. */
export function useSearch(
  isLooking: boolean,
): (ViewStyle & CSSAnimationProperties) | null {
  const isStill = use(MotionContext) !== false;
  return isLooking && !isStill ? PASSING : null;
}

const pageEasing = Easing.bezier(0.2, 0.9, 0.2, 1);
const leaveEasing = Easing.bezier(0.5, 0, 0.9, 0.5);

const PAGE = {
  entering: SlideInDown.duration(MOTION_MS.pageIn).easing(pageEasing),
  exiting: SlideOutDown.duration(MOTION_MS.pageOut).easing(leaveEasing),
};

const PUSHED = {
  entering: SlideInRight.duration(MOTION_MS.pushIn).easing(pageEasing),
  exiting: SlideOutRight.duration(MOTION_MS.pageOut).easing(leaveEasing),
};

/** What a page that comes over the room is given: up from the foot and back down, or in from the side when it `isPushed` over another. */
export function usePageMove(
  isPushed = false,
): typeof PAGE | typeof PUSHED | null {
  const isStill = use(MotionContext) !== false;
  return isStill ? null : isPushed ? PUSHED : PAGE;
}

/** How the wall goes when the room has formed: it clears from over the conversation. */
export const FORMED = FadeOut.duration(MOTION_MS.fade);
