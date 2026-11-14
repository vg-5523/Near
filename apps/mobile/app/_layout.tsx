/**
 * The root layout: builds the app's services once and hands them down, keeps
 * every screen above the keyboard, shows the override bar above every screen,
 * and catches a failure in the error boundary.
 *
 * Wiring only. The services are built by `useAppWiring`; a start that fails is
 * thrown here so the error boundary shows it. Expo Router's root already
 * provides the safe-area context, so this layout adds none.
 */

import { Stack, type ErrorBoundaryProps } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, StyleSheet, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { AppButton } from "../src/components/AppButton";
import { AppText } from "../src/components/AppText";
import { OverrideBar } from "../src/components/OverrideBar";
import { ScreenFrame } from "../src/components/ScreenFrame";
import { AppServicesContext } from "../src/hooks/appServices";
import { useAppWiring } from "../src/hooks/useAppWiring";
import { useLogFailure } from "../src/hooks/useLogFailure";
import { colors } from "../src/theme/tokens";
import { say } from "../src/wording";

/**
 * The area every screen sits in: under the status bar, above the keyboard.
 *
 * A screen frame keeps its content clear of the bottom inset itself, and the
 * keyboard covers that inset, so the inset is taken off the keyboard's padding
 * through `keyboardVerticalOffset`; otherwise the two would add up.
 */
function RootFrame({ children }: { readonly children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={-insets.bottom}
      style={styles.root}
    >
      <SafeAreaView style={styles.root} edges={["top"]}>
        {children}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

/** The root layout. */
export default function RootLayout() {
  const wiring = useAppWiring();
  if (wiring.kind === "failed") {
    throw wiring.error;
  }
  if (wiring.kind === "building") {
    return (
      <RootFrame>
        <ScreenFrame>
          <AppText>{say("app.loading")}</AppText>
        </ScreenFrame>
      </RootFrame>
    );
  }
  return (
    <AppServicesContext value={wiring.services}>
      <RootFrame>
        <OverrideBar />
        <View style={styles.screens}>
          <Stack screenOptions={{ headerShown: false }} />
        </View>
      </RootFrame>
    </AppServicesContext>
  );
}

/** Shown in place of a screen, or of the whole app, that failed, with a way to try again. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useLogFailure(error);
  return (
    <RootFrame>
      <ScreenFrame title={say("app.crashed")}>
        <AppText variant="danger" isSelectable>
          {error.message}
        </AppText>
        <AppButton
          label={say("app.retry")}
          onPress={() => {
            void retry();
          }}
        />
      </ScreenFrame>
    </RootFrame>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  screens: { flex: 1 },
});
