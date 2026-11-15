/**
 * The members key in the top bar (`.e-members-ctl`): the figures of the first
 * others here, then how many are here and, when anyone is, how many are away,
 * a press that opens the members sheet. It is as wide as what it holds.
 *
 * The figures go when the bar says so (`barFit`'s `showsMemberFigures`: at a
 * large text scale, or on a narrow keys' row), and when nobody else is here;
 * the counts stay. Open, or pressed, the key fills with ink and what it holds
 * is drawn in paper.
 *
 * Delegates: the key's surface to `KeySurface`, the figures to `Figure`, the
 * counts' words to the wording module.
 */

import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { isSameFields } from "../lib/keep";
import type { MembersKeyPart, RoomPageActions } from "../lib/roomPage";
import { KEY_FIGURE, MEMBER_FIGURES_GAP } from "../theme/parts/topBar";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { TYPE } from "../theme/tokens";
import { say } from "../wording";
import { Figure } from "./Figure";
import { KeySurface } from "./KeySurface";

/** Props of `MembersKey`. */
export interface MembersKeyProps {
  readonly membersKey: MembersKeyPart;
  readonly actions: RoomPageActions;
  /** Whether the bar draws the members' figures. */
  readonly showsFigures: boolean;
}

/** Props of `MemberCounts`. */
export interface MemberCountsProps {
  readonly hereCount: number;
  /** Members away; `null` when nobody is, and no line is drawn for it. */
  readonly awayCount: number | null;
  /** Whether they stand on ink, in an open key: drawn in paper. */
  readonly isOnInk: boolean;
  /** The test ids of the two lines; `null` for a copy laid out unseen. */
  readonly testIDs: { readonly here: string; readonly away: string } | null;
}

/** The test ids of the key's own counts. */
const COUNT_TEST_IDS = {
  here: "members-key-here",
  away: "members-key-away",
} as const;

const useStyles = themedStyles((theme) => ({
  key: { flexShrink: 0 },
  figures: { flexDirection: "row", gap: MEMBER_FIGURES_GAP },
  here: typeStyle(TYPE.keyCount, theme),
  away: typeStyle(TYPE.keyCountAway, theme),
  ink: { color: theme.palette.ink },
  grey: { color: theme.palette.grey },
  paper: { color: theme.palette.paper },
}));

/**
 * The members key's counts, one over the other (`.e-counts`): how many are
 * here, and how many away. The top bar lays them out unseen at their widest
 * to make room for them, so the key and the bar set them alike.
 */
export function MemberCounts({
  hereCount,
  awayCount,
  isOnInk,
  testIDs,
}: MemberCountsProps) {
  const styles = useStyles();
  return (
    <View>
      <Text
        style={[styles.here, isOnInk ? styles.paper : styles.ink]}
        testID={testIDs?.here}
      >
        {say("room.here", { count: hereCount })}
      </Text>
      {awayCount === null ? null : (
        <Text
          style={[styles.away, isOnInk ? styles.paper : styles.grey]}
          testID={testIDs?.away}
        >
          {say("room.away", { count: awayCount })}
        </Text>
      )}
    </View>
  );
}

function MembersKeyView({
  membersKey,
  actions,
  showsFigures,
}: MembersKeyProps) {
  const styles = useStyles();
  const { hereCount, awayCount, figures, isOpen } = membersKey;
  const isFigured = showsFigures && figures.length > 0;
  return (
    <Pressable
      style={styles.key}
      onPress={() => {
        actions.openSheet("members");
      }}
      accessibilityRole="button"
      aria-expanded={isOpen}
      testID="members-key"
    >
      {({ pressed }) => {
        const isFilled = pressed || isOpen;
        return (
          <KeySurface isOpen={isFilled}>
            {isFigured ? (
              <View style={styles.figures}>
                {figures.map((number, i) => (
                  <Figure
                    // Two members can share a number: a figure's place is its identity.
                    key={i}
                    number={number}
                    size={KEY_FIGURE.member}
                    isOnInk={isFilled}
                  />
                ))}
              </View>
            ) : null}
            <MemberCounts
              hereCount={hereCount}
              awayCount={awayCount}
              isOnInk={isFilled}
              testIDs={COUNT_TEST_IDS}
            />
          </KeySurface>
        );
      }}
    </Pressable>
  );
}

/** Whether two sets of the members key's props draw the same: the part's fields the same, its figures the same in order, and the same actions and figures' choice. */
function isSameMembersKey(was: MembersKeyProps, now: MembersKeyProps): boolean {
  const { figures: wasFigures, ...wasRest } = was.membersKey;
  const { figures: nowFigures, ...nowRest } = now.membersKey;
  return (
    isSameFields(wasRest, nowRest) &&
    wasFigures.length === nowFigures.length &&
    wasFigures.every((number, i) => number === nowFigures[i]) &&
    was.actions === now.actions &&
    was.showsFigures === now.showsFigures
  );
}

/** The members key, drawn again only when what it shows, the actions or the bar's choice of figures change. */
export const MembersKey = memo(MembersKeyView, isSameMembersKey);
