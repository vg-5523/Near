/**
 * How many other people with the app are about, for a reader with no room: a
 * band in words, and a small wall that grows with it. The lowest band's
 * bricks are hollow, since it may be nobody at all.
 */

import { StyleSheet, View } from "react-native";
import type { NearbyBand as Band } from "@proximity/shared/protocol";
import { pairOf } from "../../lib/personLook";
import { NEARBY_BAND } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";

const styles = StyleSheet.create({
  band: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: NEARBY_BAND.gap,
    backgroundColor: BRICK_FIXED.closed,
    paddingHorizontal: NEARBY_BAND.padX,
    paddingVertical: NEARBY_BAND.padY,
  },
  words: { flex: 1, gap: NEARBY_BAND.wordsGap },
  wall: {
    height:
      NEARBY_BAND.high * (NEARBY_BAND.brick + NEARBY_BAND.brickGap) -
      NEARBY_BAND.brickGap,
    flexWrap: "wrap",
    gap: NEARBY_BAND.brickGap,
  },
  brick: { width: NEARBY_BAND.brick, height: NEARBY_BAND.brick },
  hollow: {
    borderWidth: NEARBY_BAND.brickBorder,
    borderColor: BRICK_FIXED.onInkLine,
  },
});

/** The band. */
export function NearbyBand({ nearby }: { readonly nearby: Band }) {
  return (
    <View style={styles.band} accessible testID="nearby">
      <View style={styles.words}>
        <BrickText
          role="headlineLong"
          color={BRICK_FIXED.white}
          testID="nearby-count"
        >
          {say(`nearby.${nearby}`)}
        </BrickText>
        <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
          {say("nearby.note")}
        </BrickText>
      </View>
      <View style={styles.wall} aria-hidden>
        {Array.from({ length: NEARBY_BAND.bricks[nearby] }, (_, i) => (
          <View
            key={i}
            style={[
              styles.brick,
              nearby === "few"
                ? styles.hollow
                : { backgroundColor: pairOf(i, false).face },
            ]}
          />
        ))}
      </View>
    </View>
  );
}
