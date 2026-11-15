/**
 * The frame the room page stands in: the paper ground, a column no wider
 * than the page's greatest width, the page kept clear of the top and bottom
 * insets, the press area at the page's top-left corner that opens the debug
 * screen, and a layer over everything for an open sheet.
 *
 * The corner is a long press, `PAGE.keysLeft` wide and `DEBUG_CORNER` high,
 * at the top-left of the page under the top inset, on every state of the
 * page, whatever is drawn under it. Nothing is drawn for it and a screen
 * reader is not told of it. It lies under the layer over the page, so while a
 * sheet is open a press there reaches the sheet's dim, which closes the
 * sheet, and never the corner.
 *
 * The insets are handed in: the safe area's on a phone, the gallery frame's
 * own in the gallery. The page, the corner and the layer also give up what
 * `useKeyboardInset` gives for the on-screen keyboard, which is nothing on
 * either platform: on a phone the root layout keeps them above the keyboard,
 * and in a browser the browser does whatever it does by itself.
 */

import { useRef, type ReactElement, type ReactNode } from "react";
import { Pressable, View, type HostInstance } from "react-native";
import { useKeyboardInset } from "../hooks/useKeyboardInset";
import type { PageInsets } from "../lib/roomPage";
import { DEBUG_CORNER, PAGE_GREATEST_WIDTH } from "../theme/parts/page";
import { themedStyles } from "../theme/themedStyles";
import { PAGE } from "../theme/tokens";

/** Props of `PageFrame`. */
export interface PageFrameProps {
  readonly insets: PageInsets;
  /** Opens the debug screen: the corner's long press. */
  readonly openDebug: () => void;
  /** The layer over the page and the corner, an open sheet, or `null` for none. */
  readonly over: ReactElement | null;
  /** The page. */
  readonly children: ReactNode;
}

const useStyles = themedStyles((theme) => ({
  ground: {
    flex: 1,
    alignItems: "center",
    backgroundColor: theme.palette.paper,
  },
  column: { flex: 1, width: "100%", maxWidth: PAGE_GREATEST_WIDTH },
  page: { flex: 1 },
  corner: {
    position: "absolute",
    left: 0,
    width: PAGE.keysLeft,
    height: DEBUG_CORNER.height,
  },
  over: { position: "absolute", left: 0, right: 0, bottom: 0 },
}));

/** The frame the room page stands in. */
export function PageFrame({
  insets,
  openDebug,
  over,
  children,
}: PageFrameProps) {
  const styles = useStyles();
  const ground = useRef<HostInstance>(null);
  const keyboard = useKeyboardInset(ground);
  const top = insets.top + keyboard.top;
  return (
    <View ref={ground} style={styles.ground}>
      <View style={styles.column}>
        <View
          style={[
            styles.page,
            {
              paddingTop: top,
              paddingBottom: Math.max(insets.bottom, keyboard.bottom),
            },
          ]}
        >
          {children}
        </View>
        <Pressable
          style={[styles.corner, { top }]}
          onLongPress={openDebug}
          accessible={false}
          focusable={false}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          aria-hidden
          testID="debug-corner"
        />
        {over === null ? null : (
          <View
            style={[styles.over, { top, bottom: keyboard.bottom }]}
            pointerEvents="box-none"
          >
            {over}
          </View>
        )}
      </View>
    </View>
  );
}
