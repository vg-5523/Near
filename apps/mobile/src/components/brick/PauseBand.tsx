/**
 * The way into a pause, on the reader's own page: what it does, and a key
 * that asks once more, since the conversation and the name are gone with it.
 */

import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { RESUME_WAIT_MS } from "@proximity/shared/protocol";
import { BRICK_PAGE, PAUSE_BAND } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";

const styles = StyleSheet.create({
  band: {
    flexDirection: "row",
    alignItems: "center",
    gap: PAUSE_BAND.gap,
    backgroundColor: BRICK_FIXED.closed,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingVertical: PAUSE_BAND.padY,
    marginBottom: PAUSE_BAND.marginBottom,
  },
  asking: { flexDirection: "column", alignItems: "stretch" },
  words: { flex: 1, gap: PAUSE_BAND.wordsGap },
  wordsAsking: { gap: PAUSE_BAND.wordsGap },
  keys: { flexDirection: "row", gap: PAUSE_BAND.keysGap },
  key: { flex: 1 },
});

/** The way into a pause. */
export function PauseBand({ pause }: { readonly pause: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <View
      style={[styles.band, isAsking ? styles.asking : null]}
      testID="pause-band"
    >
      <View
        style={isAsking ? styles.wordsAsking : styles.words}
        accessibilityLiveRegion="polite"
      >
        <BrickText role="strong" color={BRICK_FIXED.white}>
          {say("pause.title")}
        </BrickText>
        <BrickText role="note" color={BRICK_FIXED.onInkSoft}>
          {isAsking
            ? say("pause.warning", { waitMs: RESUME_WAIT_MS })
            : say("pause.note")}
        </BrickText>
      </View>
      {isAsking ? (
        <View style={styles.keys}>
          <View style={styles.key}>
            <BrickKey
              look="quiet"
              word={say("pause.stay")}
              onPress={() => {
                setIsAsking(false);
              }}
              testID="pause-stay"
            />
          </View>
          <View style={styles.key}>
            <BrickKey
              look="go"
              word={say("pause.now")}
              onPress={pause}
              testID="pause-now"
            />
          </View>
        </View>
      ) : (
        <BrickKey
          look="white"
          size="small"
          word={say("pause.key")}
          onPress={() => {
            setIsAsking(true);
          }}
          testID="pause-key"
        />
      )}
    </View>
  );
}
