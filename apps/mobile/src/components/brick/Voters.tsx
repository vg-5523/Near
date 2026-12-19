/**
 * Who voted for something: one small figure for each vote, all alike because
 * nobody is told who, and the reader's own tile first among them. Whoever
 * votes while it is looked at hops into their place.
 */

import { memo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { TILE, VOTERS, VOTERS_ROW } from "../../theme/parts/brick";
import { MOTION_EVERY_MS } from "../../theme/parts/motion";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { Move } from "./Move";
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
  },
  reader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: VOTERS_ROW.readerGap,
  },
});

/** The reader's tile. */
function Reader({
  figure,
  isHopping,
  isNamed,
}: {
  readonly figure: number;
  readonly isHopping: boolean;
  readonly isNamed: boolean;
}) {
  return (
    <Move way="hop" isNew={isHopping} style={styles.reader}>
      <PersonTile figure={figure} isReader size={TILE.voter} />
      {isNamed ? (
        <BrickText role="keySmall" color={BRICK_FIXED.ink}>
          {say("polls.you")}
        </BrickText>
      ) : null}
    </Move>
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
  const [seen, setSeen] = useState({ before: count, now: count });
  if (seen.now !== count) {
    setSeen({ before: seen.now, now: count });
  }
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
        <Move
          key={i}
          way="hop"
          isNew={i >= seen.before}
          delayMs={(i - seen.before) * MOTION_EVERY_MS.square}
        >
          <Voter size={VOTERS.size} color={color} />
        </Move>
      ))}
    </View>
  );
});
