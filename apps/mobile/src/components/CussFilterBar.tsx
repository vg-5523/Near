/**
 * The cuss filter's control: what the reader's choice is now, and a button
 * that changes it. It describes the filter as a choice about what the reader
 * sees, never as a protection (`docs/specs/006-cuss-filter.md`).
 */

import { StyleSheet, View } from "react-native";
import type { CussFilter } from "../hooks/useCussFilter";
import { space } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

/** Props of `CussFilterBar`. */
export type CussFilterBarProps = Pick<CussFilter, "isOn" | "toggle">;

/** The reader's cuss filter choice, and the button that changes it. */
export function CussFilterBar({ isOn, toggle }: CussFilterBarProps) {
  return (
    <View style={styles.bar}>
      <AppText variant="caption" testID="cuss-filter-state">
        {say("cussFilter.state", { isOn })}
      </AppText>
      <AppButton
        label={say("cussFilter.toggle", { isOn })}
        onPress={toggle}
        testID="cuss-filter-toggle"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    flexWrap: "wrap",
  },
});
