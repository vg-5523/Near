/**
 * The polls key in the top bar: the word "Polls" and, beside it, how many
 * polls are open in the room when any are, a press that opens the polls
 * sheet. It is as wide as what it holds, and never narrower than
 * `PRESS_MIN`.
 *
 * The mockup draws no such key, so its look is the top bar's other keys':
 * the raised key's surface, its word and count set as the members key's
 * counts are. Before the server has told the room's polls, and while none is
 * open, the word stands alone. Open, or pressed, the key fills with ink and
 * what it holds is drawn in paper.
 *
 * The top bar places it between the name key and the members key, fills its
 * height, and measures its width for `barFit`; the key's width changes with
 * its count, and the bar measures it again.
 *
 * Delegates: the key's surface to `KeySurface`, its word to the wording
 * module.
 */

import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { isSameFields } from "../lib/keep";
import type { PollsKeyPart, RoomPageActions } from "../lib/roomPage";
import { POLLS_KEY } from "../theme/parts/pollsKey";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { PRESS_MIN, TYPE } from "../theme/tokens";
import { say } from "../wording";
import { KeySurface } from "./KeySurface";

/** Props of `PollsKey`. */
export interface PollsKeyProps {
  readonly pollsKey: PollsKeyPart;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  // It fills the height of the box the top bar places it in.
  key: { flexGrow: 1, minWidth: PRESS_MIN },
  words: { flexDirection: "row", gap: POLLS_KEY.countGap },
  word: typeStyle(TYPE.keyCount, theme),
  ink: { color: theme.palette.ink },
  paper: { color: theme.palette.paper },
}));

function PollsKeyView({ pollsKey, actions }: PollsKeyProps) {
  const styles = useStyles();
  const { openCount, isOpen } = pollsKey;
  const shownCount = openCount !== null && openCount > 0 ? openCount : null;
  return (
    <Pressable
      style={styles.key}
      onPress={() => {
        actions.openSheet("polls");
      }}
      accessibilityRole="button"
      aria-expanded={isOpen}
      testID="polls-key"
    >
      {({ pressed }) => {
        const tone = pressed || isOpen ? styles.paper : styles.ink;
        return (
          <KeySurface isOpen={pressed || isOpen}>
            <View style={styles.words}>
              <Text style={[styles.word, tone]}>{say("polls.key")}</Text>
              {shownCount === null ? null : (
                <Text style={[styles.word, tone]} testID="polls-key-count">
                  {String(shownCount)}
                </Text>
              )}
            </View>
          </KeySurface>
        );
      }}
    </Pressable>
  );
}

/** Whether two sets of the polls key's props draw the same: the part's fields the same, and the same actions. */
function isSamePollsKey(was: PollsKeyProps, now: PollsKeyProps): boolean {
  return (
    isSameFields(was.pollsKey, now.pollsKey) && was.actions === now.actions
  );
}

/** The polls key, drawn again only when what it shows or the actions change. */
export const PollsKey = memo(PollsKeyView, isSamePollsKey);
