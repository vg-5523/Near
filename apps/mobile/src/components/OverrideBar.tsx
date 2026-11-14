/**
 * The bar shown above every screen while the position in use is made up, with
 * its coordinates and where it came from. It renders nothing while the device's
 * own position is used.
 */

import { StyleSheet, View } from "react-native";
import { useMadeUpPosition } from "../hooks/useMadeUpPosition";
import { borderWidth, colors, space } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";

/** The override bar. */
export function OverrideBar() {
  const madeUp = useMadeUpPosition();
  if (madeUp === null) {
    return null;
  }
  return (
    <View style={styles.bar} accessibilityRole="alert" testID="override-bar">
      <AppText variant="warning">{say("override.on", madeUp)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.warningSurface,
    borderBottomColor: colors.warning,
    borderBottomWidth: borderWidth.thin,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
});
