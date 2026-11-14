/**
 * The cuss filter's control: what the reader's choice is now, a button that
 * changes it, and a warning when the change could not be saved. It describes
 * the filter as a choice about what the reader sees, never as a protection
 * (`docs/specs/006-cuss-filter.md`). Nothing is drawn until the stored choice
 * has been read.
 */

import { StyleSheet, View } from "react-native";
import type { FilterChoice } from "../lib/cussFilterChoice";
import { space } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

/** Props of `CussFilterBar`. */
export interface CussFilterBarProps {
  readonly choice: FilterChoice;
  readonly toggle: () => void;
}

/** The reader's cuss filter choice, and the button that changes it. */
export function CussFilterBar({ choice, toggle }: CussFilterBarProps) {
  const { isOn, isSaveFailed } = choice;
  if (isOn === null) {
    return null;
  }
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
      {isSaveFailed ? (
        <AppText variant="warning" testID="cuss-filter-save-failed">
          {say("cussFilter.saveFailed")}
        </AppText>
      ) : null}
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
