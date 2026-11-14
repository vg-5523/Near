/**
 * The frame every screen sits in: the safe area, a scrolling column of
 * readable width, and the screen's title.
 *
 * Taps on the content reach a field or button while the keyboard is open, and
 * the content scrolls clear of it.
 */

import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, maxContentWidth, space } from "../theme/tokens";
import { AppText } from "./AppText";

/** Props of `ScreenFrame`. */
export interface ScreenFrameProps {
  readonly title?: string;
  readonly children: ReactNode;
}

/** A screen's frame, with its title above its content. */
export function ScreenFrame({ title, children }: ScreenFrameProps) {
  return (
    <SafeAreaView style={styles.safeArea} edges={["left", "right", "bottom"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View style={styles.column}>
          {title === undefined ? null : (
            <AppText variant="title">{title}</AppText>
          )}
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, alignItems: "center", padding: space.lg },
  column: { width: "100%", maxWidth: maxContentWidth, gap: space.md },
});
