/**
 * The members key in the top bar (`.e-members-ctl`): the figures of the first
 * others here, then how many are here and, when anyone is, how many are away,
 * a press that opens the members sheet. It is as wide as what it holds.
 *
 * The figures go when the bar sheds them at a large text scale
 * (`barShedding`'s `showsMemberFigures`), and when nobody else is here; the
 * counts stay. Open, or pressed, the key fills with ink and what it holds is
 * drawn in paper.
 *
 * Delegates: the key's surface to `KeySurface`, the figures to `Figure`, the
 * counts' words to the wording module.
 */

import { memo } from "react";
import { Pressable, Text, View } from "react-native";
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
  /** Whether the bar draws the members' figures at this text scale. */
  readonly showsFigures: boolean;
}

const useStyles = themedStyles((theme) => ({
  key: { flexShrink: 0 },
  figures: { flexDirection: "row", gap: MEMBER_FIGURES_GAP },
  here: typeStyle(TYPE.keyCount, theme),
  away: typeStyle(TYPE.keyCountAway, theme),
  ink: { color: theme.palette.ink },
  grey: { color: theme.palette.grey },
  paper: { color: theme.palette.paper },
}));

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
            <View>
              <Text
                style={[styles.here, isFilled ? styles.paper : styles.ink]}
                testID="members-key-here"
              >
                {say("room.here", { count: hereCount })}
              </Text>
              {awayCount === null ? null : (
                <Text
                  style={[styles.away, isFilled ? styles.paper : styles.grey]}
                  testID="members-key-away"
                >
                  {say("room.away", { count: awayCount })}
                </Text>
              )}
            </View>
          </KeySurface>
        );
      }}
    </Pressable>
  );
}

/** Whether two sets of the members key's props draw the same: the same counts, the same figures in order, open or not. */
function isSameMembersKey(was: MembersKeyProps, now: MembersKeyProps): boolean {
  const a = was.membersKey;
  const b = now.membersKey;
  return (
    a.hereCount === b.hereCount &&
    a.awayCount === b.awayCount &&
    a.isOpen === b.isOpen &&
    a.figures.length === b.figures.length &&
    a.figures.every((number, i) => number === b.figures[i]) &&
    was.actions === now.actions &&
    was.showsFigures === now.showsFigures
  );
}

/** The members key, drawn again only when what it shows, the actions or the bar's shedding change. */
export const MembersKey = memo(MembersKeyView, isSameMembersKey);
