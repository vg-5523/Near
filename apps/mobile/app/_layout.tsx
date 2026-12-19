/**
 * The root layout: builds the app's services once and hands them down, starts
 * loading the font and gives every screen the theme, keeps every screen above
 * the keyboard, shows the override bar above every screen, and catches a
 * failure in the error boundary.
 *
 * Wiring only. The services are built by `useAppWiring`; a start that fails is
 * thrown here so the error boundary shows it. Expo Router's root already
 * provides the safe-area context, so this layout adds none. The theme is held
 * to the light appearance whatever the phone's setting, for every screen but
 * the room page, which takes the phone's own; behind the phone's status bar
 * is the room page's ink. Nothing waits on the font: text is set in the
 * system face until it has loaded.
 */

import { Stack, type ErrorBoundaryProps } from "expo-router";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "../src/components/AppButton";
import { AppText } from "../src/components/AppText";
import { BrickText } from "../src/components/brick/BrickText";
import { OverrideBar } from "../src/components/OverrideBar";
import { ScreenFrame } from "../src/components/ScreenFrame";
import { AppServicesContext } from "../src/hooks/appServices";
import { useAppFonts } from "../src/hooks/useAppFonts";
import { useAppWiring } from "../src/hooks/useAppWiring";
import { useFootInset } from "../src/hooks/useFootInset";
import { useLogFailure } from "../src/hooks/useLogFailure";
import { themedStyles } from "../src/theme/themedStyles";
import { ThemeProvider } from "../src/theme/ThemeProvider";
import { STARTING } from "../src/theme/parts/brick";
import { BRICK_FIXED } from "../src/theme/tokens";
import { say } from "../src/wording";

/** The app's theme, held light, with the font's status as it loads. */
function AppTheme({ children }: { readonly children: ReactNode }) {
  const fontStatus = useAppFonts();
  return (
    <ThemeProvider appearance="light" fontStatus={fontStatus}>
      {children}
    </ThemeProvider>
  );
}

/**
 * The area every screen sits in: under the status bar, above the keyboard.
 *
 * A screen frame keeps its content clear of the bottom inset itself, and the
 * keyboard covers that inset, so the inset is taken off the keyboard's padding
 * through `keyboardVerticalOffset`; otherwise the two would add up.
 */
function RootFrame({ children }: { readonly children: ReactNode }) {
  const foot = useFootInset();
  const styles = useStyles();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={-foot}
      style={styles.root}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.root} edges={["top"]}>
        {children}
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

/** The root layout. */
export default function RootLayout() {
  return (
    <AppTheme>
      <RootScreens />
    </AppTheme>
  );
}

/** Every screen, once the services are built. */
function RootScreens() {
  const wiring = useAppWiring();
  const styles = useStyles();
  if (wiring.kind === "failed") {
    throw wiring.error;
  }
  if (wiring.kind === "building") {
    return (
      <RootFrame>
        <View style={styles.starting}>
          <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
            {say("app.loading")}
          </BrickText>
        </View>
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
    <AppTheme>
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
    </AppTheme>
  );
}

const useStyles = themedStyles(() => ({
  root: { flex: 1, backgroundColor: BRICK_FIXED.ink },
  screens: { flex: 1 },
  starting: { padding: STARTING.pad },
}));
