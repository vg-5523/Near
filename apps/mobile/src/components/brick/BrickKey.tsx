/**
 * A key on the room page: it stands on its darker lower edge and goes down
 * when pressed. Yellow is the one to press next.
 */

import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { RAISED, RAISED_KEY } from "../../theme/parts/brick";
import { BRICK_FIXED, BRICK_YOU, PRESS_MIN } from "../../theme/tokens";
import { BrickText } from "./BrickText";
import { useKeyTravel } from "./Move";
import { PixelIcon, type SignName } from "./PixelIcon";
import { useGround } from "./useGround";

/** How a key looks: yellow, white, grey on ink, or ink on yellow with a white or a yellow word. */
export type KeyLook = "go" | "white" | "quiet" | "ink" | "inkGo";

/** A key's size: its least height, its edge and its word. */
const SIZES = {
  small: { height: RAISED.minHeightSmall, edge: RAISED.edge, role: "keySmall" },
  normal: { height: RAISED.minHeight, edge: RAISED.edge, role: "key" },
  large: {
    height: RAISED.minHeightLarge,
    edge: RAISED.edgeLarge,
    role: "keyLarge",
  },
} as const;

/** How high a sign stands on a key of each size. */
const SIGN_HEIGHT = { small: 12, normal: 20, large: 16 } as const;

/** Props of `BrickKey`. */
export interface BrickKeyProps {
  readonly look: KeyLook;
  readonly size?: keyof typeof SIZES;
  /** The word on it. A key with none needs a `label`. */
  readonly word?: string;
  readonly sign?: SignName;
  /** A number after the word. */
  readonly count?: number | null;
  /** What a screen reader says, when it is not the word. */
  readonly label?: string | undefined;
  readonly isDisabled?: boolean;
  /** Whether it lies flat, as a strip the width of the page. */
  readonly isFlat?: boolean;
  readonly onPress: () => void;
  readonly testID?: string;
}

const styles = StyleSheet.create({
  edge: { position: "absolute", left: 0, right: 0, bottom: 0 },
  face: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: RAISED_KEY.faceGap,
    minWidth: PRESS_MIN,
    flexGrow: 1,
  },
  words: { paddingHorizontal: RAISED.padX },
  word: { paddingTop: RAISED.wordTop, flexShrink: 1 },
  count: {
    backgroundColor: BRICK_FIXED.ink,
    paddingHorizontal: RAISED_KEY.countPadX,
    paddingTop: RAISED_KEY.countPadTop,
    paddingBottom: 1,
  },
});

/** The colours of a key: its face, its edge and its word. */
function useKeyColours(look: KeyLook, isDisabled: boolean) {
  const { quietKeyEdge } = useGround();
  if (isDisabled) {
    return [
      BRICK_FIXED.offKey,
      BRICK_FIXED.offKeyEdge,
      BRICK_FIXED.onOffKey,
    ] as const;
  }
  switch (look) {
    case "go":
      return [BRICK_YOU.face, BRICK_YOU.shade, BRICK_FIXED.ink] as const;
    case "white":
      return [
        BRICK_FIXED.white,
        BRICK_FIXED.whiteKeyEdge,
        BRICK_FIXED.ink,
      ] as const;
    case "quiet":
      return [BRICK_FIXED.quietKey, quietKeyEdge, BRICK_FIXED.white] as const;
    case "ink":
      return [BRICK_FIXED.ink, BRICK_YOU.shade, BRICK_FIXED.white] as const;
    case "inkGo":
      return [BRICK_FIXED.ink, BRICK_YOU.shade, BRICK_YOU.face] as const;
  }
}

/** A key's face, on its edge, `edge` lower while it `isPressed`. */
function Face({
  isPressed,
  edge,
  hasWord,
  minHeight,
  color,
  children,
}: {
  readonly isPressed: boolean;
  readonly edge: number;
  readonly hasWord: boolean;
  readonly minHeight: number;
  readonly color: string;
  readonly children: ReactNode;
}) {
  return (
    <Animated.View
      style={[
        styles.face,
        hasWord ? styles.words : null,
        { minHeight, backgroundColor: color },
        useKeyTravel(isPressed, edge),
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** A key. */
export function BrickKey({
  look,
  size = "normal",
  word,
  sign,
  count = null,
  label,
  isDisabled = false,
  isFlat = false,
  onPress,
  testID,
}: BrickKeyProps) {
  const [face, edgeColour, ink] = useKeyColours(look, isDisabled);
  const { height, edge: raisedBy, role } = SIZES[size];
  const edge = isFlat ? 0 : raisedBy;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? word}
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={{ paddingBottom: edge }}
      hitSlop={size === "small" ? (PRESS_MIN - height) / 2 : 0}
      testID={testID}
    >
      {({ pressed }) => (
        <>
          <View
            style={[styles.edge, { top: edge, backgroundColor: edgeColour }]}
          />
          <Face
            isPressed={pressed}
            edge={edge}
            hasWord={word !== undefined}
            minHeight={height}
            color={face}
          >
            {word === undefined ? null : (
              <View style={styles.word}>
                <BrickText role={role} color={ink} align="center">
                  {word}
                </BrickText>
              </View>
            )}
            {count === null ? null : (
              <View style={styles.count} testID="key-count">
                <BrickText role="keySmall" color={BRICK_FIXED.white}>
                  {String(count)}
                </BrickText>
              </View>
            )}
            {sign === undefined ? null : (
              <PixelIcon name={sign} height={SIGN_HEIGHT[size]} color={ink} />
            )}
          </Face>
        </>
      )}
    </Pressable>
  );
}
