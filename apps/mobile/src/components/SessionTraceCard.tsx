/**
 * DIAG(web-session): the debug screen's record of this page's loads, its
 * connection, and each time the chat page's conversation was emptied. The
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
  return (
    <View style={styles.card} testID="diag-session">
      <AppText variant="title">{say("debug.section.session")}</AppText>
      <AppText variant="caption">{say("debug.session.intro")}</AppText>
      <AppText isSelectable>{say("debug.session.loaded", { session })}</AppText>
      <AppText isSelectable>{say("debug.session.loads", { session })}</AppText>
      <AppText isSelectable>{say("debug.session.socket", { session })}</AppText>
      <AppText isSelectable>{say("debug.session.lines", { session })}</AppText>
      {session.emptied.length === 0 ? (
        <AppText>{say("debug.session.emptiedNone")}</AppText>
      ) : (
        <>
          <AppText variant="caption">
            {say("debug.session.emptiedHeading")}
          </AppText>
          {session.emptied.map((emptying) => (
            <AppText
              key={`${emptying.kind}-${String(emptying.atMs)}`}
              isSelectable
            >
              {say("debug.session.emptying", { emptying })}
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
