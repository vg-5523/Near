/**
 * The reference screen: the connection's state, and a button that reports the
 * position and shows the outcome.
 *
 * It is the pattern every screen follows: it uses only the tokens, the shared
 * components, the wording module and hooks, and holds no logic of its own.
 */

import { AppButton } from "../components/AppButton";
import { AppText, type TextVariant } from "../components/AppText";
import { ScreenFrame } from "../components/ScreenFrame";
import { useConnection, type Connection } from "../hooks/useConnection";
import { useScreenLinks } from "../hooks/useScreenLinks";
import {
  usePositionReport,
  type ReportOutcome,
} from "../hooks/usePositionReport";
import { say } from "../wording";

/** What the connection line says, and in which variant. */
export function connectionWords(connection: Connection): {
  readonly text: string;
  readonly variant: TextVariant;
} {
  if (connection === null) {
    return { text: say("connection.notConfigured"), variant: "danger" };
  }
  switch (connection.state) {
    case "connected":
      return { text: say("connection.connected"), variant: "body" };
    case "reconnecting":
      return { text: say("connection.reconnecting"), variant: "caption" };
    case "offline":
      return { text: say("connection.offline"), variant: "warning" };
    case "replaced":
      return { text: say("connection.replaced"), variant: "danger" };
  }
}

function outcomeWords(outcome: ReportOutcome): string {
  switch (outcome.kind) {
    case "idle":
      return say("reference.idle");
    case "reporting":
      return say("reference.reporting");
    case "notDelivered":
      return say("report.notDelivered");
    case "refused":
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
      }
    }
  }
}

/** The reference screen. */
export function ReferenceScreen() {
  const connection = useConnection();
  const { outcome, report } = usePositionReport();
  const status = connectionWords(connection);
  const isReplaced = connection?.state === "replaced";
  const links = useScreenLinks();

  return (
    <ScreenFrame title={say("reference.title")}>
      <AppText variant={status.variant} testID="connection-state">
        {status.text}
      </AppText>
      <AppButton
        label={say("reference.report")}
        onPress={report}
        isDisabled={outcome.kind === "reporting" || isReplaced}
        testID="report-button"
      />
      <AppText testID="report-outcome">{outcomeWords(outcome)}</AppText>
      <AppButton
        label={say("reference.debug")}
        onPress={links.openDebug}
        testID="debug-link"
      />
    </ScreenFrame>
  );
}
