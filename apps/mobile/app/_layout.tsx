/**
 * The root layout: builds the app's services once and hands them down, shows
 * the override bar above every screen, and catches a screen's failure in the
 * error boundary.
 *
 * Wiring only. The services are built by `useAppWiring`.
 */

import { Stack, type ErrorBoundaryProps } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { AppButton } from "../src/components/AppButton";
import { AppText } from "../src/components/AppText";
import { OverrideBar } from "../src/components/OverrideBar";
import { ScreenFrame } from "../src/components/ScreenFrame";
import { AppServicesContext } from "../src/hooks/appServices";
import { useAppWiring } from "../src/hooks/useAppWiring";
import { useLogFailure } from "../src/hooks/useLogFailure";
import { colors } from "../src/theme/tokens";
import { say } from "../src/wording";

/** The root layout. */
export default function RootLayout() {
  const services = useAppWiring();
  if (services === null) {
    return (
      <SafeAreaProvider>
        <ScreenFrame>
          <AppText>{say("app.loading")}</AppText>
        </ScreenFrame>
      </SafeAreaProvider>
    );
  }
  return (
    <SafeAreaProvider>
      <AppServicesContext value={services}>
        <SafeAreaView style={styles.root} edges={["top"]}>
          <OverrideBar />
          <View style={styles.screens}>
            <Stack screenOptions={{ headerShown: false }} />
          </View>
        </SafeAreaView>
      </AppServicesContext>
    </SafeAreaProvider>
  );
}

/** Shown in place of a screen that failed while rendering, with a way to try again. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  useLogFailure(error);
  return (
    <SafeAreaProvider>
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
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  screens: { flex: 1 },
});
