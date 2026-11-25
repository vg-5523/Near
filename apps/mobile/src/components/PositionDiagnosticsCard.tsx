/**
 * DIAG(android-position): the debug screen's record of each attempt to read
 * the device's position, and the control for the accuracy the app asks for.
 */

import { Platform, StyleSheet, View } from "react-native";
import { usePositionDiagnostics } from "../hooks/usePositionDiagnostics";
import type { DeviceAccuracy } from "../lib/deviceReading";
import {
  DEVICE_ACCURACIES,
  type DeviceAttempt,
} from "../lib/positionDiagnostics";
import { colors, radius, space } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";

/** The control's options: no choice, which leaves it to the app's rule, then each accuracy. */
const CONTROL_OPTIONS: readonly (DeviceAccuracy | null)[] = [
  null,
  ...DEVICE_ACCURACIES,
];

function AttemptRow({ attempt }: { attempt: DeviceAttempt }) {
  const stopped = say("debug.diag.stoppedWaiting", { attempt });
  const setAside = say("debug.diag.setAside", { attempt });
  return (
    <View style={styles.attempt} testID={`diag-attempt-${String(attempt.id)}`}>
      <AppText variant="caption">
        {say("debug.diag.heading", { attempt })}
      </AppText>
      <AppText isSelectable>{say("debug.diag.asked", { attempt })}</AppText>
      {attempt.browser === null ? (
        <AppText isSelectable>
          {say("debug.diag.providerReport", { attempt })}
        </AppText>
      ) : null}
      <AppText isSelectable>{say("debug.diag.ended", { attempt })}</AppText>
      {stopped === "" ? null : <AppText variant="warning">{stopped}</AppText>}
      {setAside === "" ? null : <AppText variant="warning">{setAside}</AppText>}
      {attempt.browser === null ? (
        <>
          <AppText isSelectable>
            {say("debug.diag.permission", { attempt })}
          </AppText>
          <AppText isSelectable>
            {say("debug.diag.providers", { attempt })}
          </AppText>
          <AppText isSelectable>
            {say("debug.diag.services", { attempt })}
          </AppText>
          <AppText isSelectable>
            {say("debug.diag.lastKnown", { attempt })}
          </AppText>
        </>
      ) : (
        <AppText isSelectable>
          {say("debug.diag.browser", { check: attempt.browser })}
        </AppText>
      )}
    </View>
  );
}

/** The record of device readings and the accuracy control. */
export function PositionDiagnosticsCard() {
  const { attempts, accuracy, chooseAccuracy } = usePositionDiagnostics();
  return (
    <View style={styles.card}>
      <AppText variant="title">{say("debug.section.deviceReadings")}</AppText>
      <AppText variant="caption">{say("debug.diag.intro")}</AppText>
      {Platform.OS === "web" ? (
        <AppText variant="caption">{say("debug.diag.webNote")}</AppText>
      ) : null}
      <AppText variant="caption">{say("debug.diag.accuracy")}</AppText>
      {CONTROL_OPTIONS.map((option) => (
        <AppButton
          key={option ?? "rule"}
          label={say("debug.diag.accuracyOption", {
            accuracy: option,
            isChosen: option === accuracy,
          })}
          onPress={() => {
            chooseAccuracy(option);
          }}
          isDisabled={option === accuracy}
          testID={`diag-accuracy-${option ?? "rule"}`}
        />
      ))}
      {attempts.length === 0 ? (
        <AppText>{say("debug.diag.noAttempt")}</AppText>
      ) : (
        attempts.map((attempt) => (
          <AttemptRow key={attempt.id} attempt={attempt} />
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
  attempt: {
    gap: space.xs,
    padding: space.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
  },
});
