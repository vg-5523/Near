/**
 * Who voted for something: one small figure for each vote, all alike because
 * nobody is told who, and the reader's own tile first among them, which hops
 * into its place when they vote.
 */

import { memo, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useDropIn } from "../../hooks/useDropIn";
import { HOP, TILE, VOTERS, VOTERS_ROW } from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { PersonTile, Voter } from "./PersonTile";

/** Props of `Voters`. */
export interface VotersProps {
  readonly count: number;
  /** The reader's figure when one of the votes is theirs; `null` when none is. */
  readonly readerFigure: number | null;
  /** The most figures drawn; the count itself is told beside them. */
  readonly most: number;
  /** The figures' colour. */
  readonly color: string;
  /** Whether the reader's tile is marked "you". */
  readonly isNamed?: boolean;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: VOTERS.gap,
    overflow: "hidden",
  },
  reader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: VOTERS_ROW.readerGap,
  },
});

/** The reader's tile, hopping in when the vote is made while it is looked at. */
function Reader({
  figure,
  isHopping,
  isNamed,
}: {
  readonly figure: number;
  readonly isHopping: boolean;
  readonly isNamed: boolean;
}) {
  const hop = useDropIn(isHopping, HOP);
  return (
    <Animated.View style={[styles.reader, hop]}>
      <PersonTile figure={figure} isReader size={TILE.voter} />
      {isNamed ? (
        <BrickText role="keySmall" color={BRICK_FIXED.ink}>
          {say("polls.you")}
        </BrickText>
      ) : null}
    </Animated.View>
  );
}

/** The votes for something, as people. A screen reader is told the count instead. */
export const Voters = memo(function Voters({
  count,
  readerFigure,
  most,
  color,
  isNamed = false,
}: VotersProps) {
  const [wasIn] = useState(readerFigure !== null);
  const others = Math.min(count, most) - (readerFigure === null ? 0 : 1);
  return (
    <View
      style={styles.row}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {readerFigure === null ? null : (
        <Reader figure={readerFigure} isHopping={!wasIn} isNamed={isNamed} />
      )}
      {Array.from({ length: Math.max(0, others) }, (_, i) => (
        <Voter key={i} size={VOTERS.size} color={color} />
      ))}
    </View>
  );
});
