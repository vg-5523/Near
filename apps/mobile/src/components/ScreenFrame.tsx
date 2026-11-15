/**
 * The frames every screen sits in, each with the screen's title: `ScreenFrame`
 * scrolls a column of readable width, and `FixedScreenFrame` fills the screen
 * without scrolling, for a screen that lays out its own scrolling part, such as
 * a message list with a composer pinned below it.
 *
 * Neither handles the keyboard itself: the root layout wraps every screen in one
 * `KeyboardAvoidingView` with `behavior="padding"`, as Expo documents for SDK 58,
 * so a screen's bottom edge stays above the keyboard on both platforms. In
 * `ScreenFrame` that shortens the scrolling area, so any field can be scrolled
 * clear of the keyboard, and a tap reaches a field or button while the keyboard
 * is open.
 *
 * Both lie on the theme's paper ground.
 */

import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { FRAME } from "../theme/parts/shared";
import { themedStyles } from "../theme/themedStyles";
import { maxContentWidth } from "../theme/tokens";
import { AppText } from "./AppText";

/** Props of `ScreenFrame` and `FixedScreenFrame`. */
export interface ScreenFrameProps {
  readonly title?: string;
  readonly children: ReactNode;
}

function Title({ title }: { readonly title: string | undefined }) {
  return title === undefined ? null : (
    <AppText variant="title">{title}</AppText>
  );
}

/** A screen's frame that scrolls, with its title above its content. */
export function ScreenFrame({ title, children }: ScreenFrameProps) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.column}>
          <Title title={title} />
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * A screen's frame that does not scroll: its children fill the space under the
 * title, and the last of them sits on the frame's bottom edge, above the
 * keyboard when it is open.
 */
export function FixedScreenFrame({ title, children }: ScreenFrameProps) {
  const styles = useStyles();
  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
      <View style={styles.fixed}>
        <View style={styles.fixedColumn}>
          <Title title={title} />
          {children}
        </View>
      </View>
    </SafeAreaView>
  );
}

const useStyles = themedStyles((theme) => ({
  safeArea: { flex: 1, backgroundColor: theme.palette.paper },
  scroll: { flexGrow: 1, alignItems: "center", padding: FRAME.pad },
  column: { width: "100%", maxWidth: maxContentWidth, gap: FRAME.gap },
  fixed: { flex: 1, alignItems: "center", padding: FRAME.pad },
  fixedColumn: {
    flex: 1,
    width: "100%",
    maxWidth: maxContentWidth,
    gap: FRAME.gap,
  },
}));
