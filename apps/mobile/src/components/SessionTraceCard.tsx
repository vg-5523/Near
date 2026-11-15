/**
 * DIAG(web-session): the debug screen's record of this page's loads, its
 * connection, and each time a page's conversation was emptied, fell or was
 * restored. The
 * debug screen shows it on the web only.
 */

import { StyleSheet, View } from "react-native";
import { useSessionSnapshot } from "../hooks/useWebTraces";
import { space } from "../theme/tokens";
import { say } from "../wording";
import { AppText } from "./AppText";

/** The session record. */
export function SessionTraceCard() {
  const session = useSessionSnapshot();
  const isWaiting = session.keptWaiting.length > 0;
  return (
    <View style={styles.card} testID="diag-session">
      <AppText variant="title">{say("debug.section.session")}</AppText>
      <AppText variant="caption">{say("debug.session.intro")}</AppText>
      <AppText isSelectable>{say("debug.session.loaded", { session })}</AppText>
      <AppText isSelectable>{say("debug.session.loads", { session })}</AppText>
      <AppText isSelectable>{say("debug.session.socket", { session })}</AppText>
      <AppText isSelectable>{say("debug.session.lines", { session })}</AppText>
      {isWaiting ? (
        <AppText isSelectable>
          {say("debug.session.keptWaiting", { session })}
        </AppText>
      ) : null}
      {session.events.length === 0 ? (
        isWaiting ? null : (
          <AppText>{say("debug.session.eventsNone")}</AppText>
        )
      ) : (
        <>
          <AppText variant="caption">
            {say("debug.session.eventsHeading")}
          </AppText>
          {session.events.map((event, index) => (
            <AppText
              key={`${event.kind}-${String(event.atMs)}-${String(index)}`}
              isSelectable
            >
              {say("debug.session.event", { event })}
            </AppText>
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.sm },
});
