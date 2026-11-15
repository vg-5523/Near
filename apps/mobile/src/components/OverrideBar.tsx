/**
 * The bar shown above every screen while the position in use is made up, with
 * its coordinates and where it came from, and while the debug screen has
 * chosen the accuracy the app asks the phone for and no made-up position
 * stands in for the phone (DIAG(android-position)). It renders nothing
 * otherwise.
 */

import { StyleSheet, View } from "react-native";
import { useMadeUpPosition } from "../hooks/useMadeUpPosition";
// DIAG(android-position)
import { usePositionDiagnostics } from "../hooks/usePositionDiagnostics";
import { OVERRIDE_BAR } from "../theme/parts/shared";
import { colors, STROKE } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";

/** The override bar. */
export function OverrideBar() {
  const madeUp = useMadeUpPosition();
  // DIAG(android-position): the accuracy chosen on the debug screen.
  const choice = usePositionDiagnostics().accuracy;
  // DIAG(android-position): a made-up position means the phone is not asked.
  const chosen = madeUp === null ? choice : null;
  if (madeUp === null && chosen === null) {
    return null;
  }
  return (
    <View style={styles.bar} accessibilityRole="alert" testID="override-bar">
      {madeUp === null ? null : (
        <AppText variant="warning">{say("override.on", madeUp)}</AppText>
      )}
      {/* DIAG(android-position) */}
      {chosen === null ? null : (
        <AppText variant="warning">
          {say("debug.diag.choiceBar", { accuracy: chosen })}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.warningSurface,
    borderBottomColor: colors.warning,
    borderBottomWidth: STROKE.hair,
    paddingHorizontal: OVERRIDE_BAR.padX,
    paddingVertical: OVERRIDE_BAR.padY,
  },
});
