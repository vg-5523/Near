/**
 * A page that opens over the room: ink from edge to edge, its title, a key
 * that closes it, and what it holds. The phone's back closes it too.
 */

import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useBackToClose } from "../../hooks/useBackToClose";
import { BRICK_PAGE, FULL_PAGE } from "../../theme/parts/brick";
import { BRICK_FIXED, PRESS_MIN, pressedOpacity } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { PixelIcon } from "./PixelIcon";
import { useGround } from "./useGround";

/** Props of `FullPage`. */
export interface FullPageProps {
  readonly title: string;
  readonly close: () => void;
  /** Held clear at the page's foot, for the phone's own bar. */
  readonly bottomInset: number;
  readonly children: ReactNode;
}

const styles = StyleSheet.create({
  page: { ...StyleSheet.absoluteFill },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: FULL_PAGE.headGap,
    paddingVertical: FULL_PAGE.headPadY,
    paddingLeft: BRICK_PAGE.wideSide,
    paddingRight: FULL_PAGE.headPadRight,
  },
  title: { flexShrink: 1, paddingTop: FULL_PAGE.titlePadTop },
  close: {
    width: PRESS_MIN,
    height: PRESS_MIN,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: pressedOpacity },
  body: { flex: 1 },
});

/** A page over the room. */
export function FullPage({
  title,
  close,
  bottomInset,
  children,
}: FullPageProps) {
  useBackToClose(close);
  return (
    <View
      style={[
        styles.page,
        { backgroundColor: useGround().bar, paddingBottom: bottomInset },
      ]}
      role="dialog"
      aria-modal
      accessibilityViewIsModal
      aria-label={title}
      testID="sheet"
    >
      <View style={styles.head}>
        <View style={styles.title}>
          <BrickText role="pageTitle" color={BRICK_FIXED.white} isHeading>
            {title}
          </BrickText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={say("sheet.close")}
          onPress={close}
          style={({ pressed }) => [
            styles.close,
            pressed ? styles.pressed : null,
          ]}
          testID="sheet-close"
        >
          <PixelIcon name="close" height={18} color={BRICK_FIXED.white} />
        </Pressable>
      </View>
      <View style={styles.body}>{children}</View>
    </View>
  );
}
