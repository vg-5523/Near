/**
 * The band at the foot of the members page that asks the room to light up
 * (`docs/specs/018-light-up.md`, rule 1). Its key says first what the room
 * will be asked, and asks on a second press.
 */

import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useHasCome } from "../../hooks/useHasCome";
import { usePanelClock } from "../../hooks/useRoomPolls";
import type { LightPart } from "../../lib/roomLife";
import { BRICK_PAGE, PAUSE_BAND } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";

/** Props of `LightBand`. */
export interface LightBandProps {
  readonly light: LightPart;
  readonly ask: () => void;
}

const styles = StyleSheet.create({
  band: {
    gap: PAUSE_BAND.gap,
    backgroundColor: BRICK_FIXED.closed,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingVertical: PAUSE_BAND.padY,
  },
  keys: { flexDirection: "row", gap: PAUSE_BAND.keysGap },
  key: { flex: 1 },
});

/** How long is left until the room may be asked again, counting down. */
function Rest({ nextAtMs }: { readonly nextAtMs: number }) {
  const waitMs = Math.max(0, nextAtMs - usePanelClock());
  return (
    <BrickText role="body" color={BRICK_FIXED.onInkSoft} testID="light-rest">
      {say("light.rest", { waitMs })}
    </BrickText>
  );
}

/** The key to light up together, or why there is none now. */
export function LightBand({
  light: { now, nextAtMs, litMs },
  ask,
}: LightBandProps) {
  const [isAsking, setIsAsking] = useState(false);
  const isRested = useHasCome(nextAtMs);
  return (
    <View style={styles.band} testID="light-band">
      {now !== null ? (
        <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
          {say("light.standing")}
        </BrickText>
      ) : nextAtMs !== null && !isRested ? (
        <Rest nextAtMs={nextAtMs} />
      ) : isAsking ? (
        <>
          <BrickText role="body" color={BRICK_FIXED.white}>
            {say("light.about", { litMs })}
          </BrickText>
          <View style={styles.keys}>
            <View style={styles.key}>
              <BrickKey
                look="quiet"
                word={say("light.notNow")}
                onPress={() => {
                  setIsAsking(false);
                }}
                testID="light-not-now"
              />
            </View>
            <View style={styles.key}>
              <BrickKey
                look="go"
                word={say("light.askNow")}
                onPress={ask}
                testID="light-ask"
              />
            </View>
          </View>
        </>
      ) : (
        <BrickKey
          look="go"
          word={say("light.open")}
          sign="light"
          onPress={() => {
            setIsAsking(true);
          }}
          testID="light-open"
        />
      )}
    </View>
  );
}
