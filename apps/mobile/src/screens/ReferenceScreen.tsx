/**
 * The reference screen: the connection's state, and a button that reports the
 * position and shows the outcome.
 *
 * It is the pattern every screen follows: it uses only the tokens, the shared
 * components, the wording module and hooks, and holds no logic of its own.
 */

import { AppButton } from "../components/AppButton";
import { AppText } from "../components/AppText";
import { ScreenFrame } from "../components/ScreenFrame";
import { connectionWords, useConnection } from "../hooks/useConnection";
import { useOpenDebug } from "../hooks/useOpenDebug";
import {
  usePositionReport,
  type ReportOutcome,
} from "../hooks/usePositionReport";
import { say } from "../wording";

function outcomeWords(outcome: ReportOutcome): string {
  switch (outcome.kind) {
    case "idle":
      return say("reference.idle");
    case "reporting":
      return say("reference.reporting");
    case "notDelivered":
      return say("report.notDelivered");
    case "permissionRefused":
      return say("report.permissionRefused");
    case "unavailable":
      return say("report.unavailable");
    case "notConfigured":
      return say("report.notConfigured");
    case "replied": {
      const { reply } = outcome;
      if (reply.ok) {
        return say("report.acknowledged", reply.data);
      }
      switch (reply.code) {
        case "INVALID_PAYLOAD":
          return say("report.refused.INVALID_PAYLOAD");
        case "INTERNAL":
          return say("report.refused.INTERNAL");
        case "UNKNOWN_REQUEST":
          return say("report.refused.UNKNOWN_REQUEST");
      }
    }
  }
}

/** The reference screen. */
export function ReferenceScreen() {
  const connection = useConnection();
  const { outcome, report } = usePositionReport();
  const openDebug = useOpenDebug();
  const status = connectionWords(connection);
  const isStopped =
    connection?.state === "replaced" || connection?.state === "stopped";

  return (
    <ScreenFrame title={say("reference.title")}>
      <AppText variant={status.variant} testID="connection-state">
        {status.text}
      </AppText>
      <AppButton
        label={say("reference.report")}
        onPress={report}
        isDisabled={outcome.kind === "reporting" || isStopped}
        testID="report-button"
      />
      <AppText testID="report-outcome">{outcomeWords(outcome)}</AppText>
      <AppButton
        label={say("reference.debug")}
        onPress={openDebug}
        testID="debug-link"
      />
    </ScreenFrame>
  );
}
