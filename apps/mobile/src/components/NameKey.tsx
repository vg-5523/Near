/**
 * The name key in the top bar (`.e-name-ctl`): the reader's figure and "You
 * are … here." with the name in bold, a press that opens the name sheet. It
 * takes the width the keys' row leaves it.
 *
 * Its words take one of three forms, by the width they are given: the
 * sentence on one line when it fits there; else broken before the name, so
 * that the name and what follows it stay together on the second line, when
 * that part fits on one line and no other name is being asked for; else the
 * name alone, on up to two lines, with the sentence as its spoken label. From
 * the text scale at which the bar sheds (`barShedding`'s `isNameAlone`) the
 * name stands alone whatever the width. While another name is asked for, a
 * line under the words says so, and the name alone takes one line.
 *
 * The width is measured, never counted in characters: the sentence, and the
 * part of it from the name on, are laid out unseen at the words' own width,
 * and their heights say how many lines each fills. Until they have been laid
 * out the name stands alone, which fits any width.
 *
 * Open, or pressed, the key fills with ink and what it holds is drawn in
 * paper.
 *
 * Owns: which form the words take, from what was measured.
 * Delegates: the key's surface to `KeySurface`, the figure to `Figure`, the
 * sentences to the wording module.
 */

import { memo, useState } from "react";
import {
  Pressable,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { isSameFields } from "../lib/keep";
import type { NameKeyPart, RoomPageActions } from "../lib/roomPage";
import {
  KEY_FIGURE,
  NAME_KEY_FITS_LINES,
  NAME_KEY_LINES,
} from "../theme/parts/topBar";
import { typeStyle } from "../theme/theme";
import { themedStyles } from "../theme/themedStyles";
import { useTheme } from "../theme/ThemeProvider";
import { TYPE } from "../theme/tokens";
import { say } from "../wording";
import { Figure } from "./Figure";
import { KeySurface } from "./KeySurface";

/** Props of `NameKey`. */
export interface NameKeyProps {
  readonly nameKey: NameKeyPart;
  readonly actions: RoomPageActions;
  /** Whether the bar has shed the sentence at this text scale: the name stands alone. */
  readonly isNameAlone: boolean;
}

/** The form the name key's words take. */
type NameForm = "oneLine" | "broken" | "nameAlone";

/** The sentence, cut round the reader's name in it. */
interface SentenceParts {
  readonly sentence: string;
  /** What comes before the name; the whole sentence when the name is not in it. */
  readonly before: string;
  readonly after: string;
  /** Whether the name was found in the sentence. */
  readonly isNamed: boolean;
}

/** How many lines each measured text fills at the words' width; `null` until it has been laid out. */
interface Fit {
  readonly sentenceLines: number | null;
  readonly fromNameLines: number | null;
}

/** A text's colour, from the key's styles. */
type Tone = StyleProp<TextStyle>;

const useStyles = themedStyles((theme) => ({
  key: { flex: 1, minWidth: 0 },
  words: { flex: 1, minWidth: 0 },
  measure: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    opacity: 0,
  },
  sentence: typeStyle(TYPE.keySentence, theme),
  name: typeStyle(TYPE.keySentenceName, theme),
  nameAlone: typeStyle(TYPE.keyName, theme),
  asking: typeStyle(TYPE.asking, theme),
  ink: { color: theme.palette.ink },
  grey: { color: theme.palette.grey },
  paper: { color: theme.palette.paper },
}));

/** `sentence` cut round the first place `name` stands in it. */
function sentenceParts(sentence: string, name: string): SentenceParts {
  const at = name === "" ? -1 : sentence.indexOf(name);
  if (at < 0) {
    return { sentence, before: sentence, after: "", isNamed: false };
  }
  return {
    sentence,
    before: sentence.slice(0, at),
    after: sentence.slice(at + name.length),
    isNamed: true,
  };
}

/**
 * The form the words take, from the bar's shedding, whether another name is
 * asked for, and what was measured. The broken form needs words before the
 * name to stand on its first line.
 */
function formOf(
  isNameAlone: boolean,
  isAsking: boolean,
  parts: SentenceParts,
  fit: Fit,
): NameForm {
  if (isNameAlone) {
    return "nameAlone";
  }
  if (fit.sentenceLines === NAME_KEY_FITS_LINES) {
    return "oneLine";
  }
  if (
    !isAsking &&
    parts.isNamed &&
    parts.before.trim() !== "" &&
    fit.sentenceLines !== null &&
    fit.fromNameLines === NAME_KEY_FITS_LINES
  ) {
    return "broken";
  }
  return "nameAlone";
}

/** How many lines of `lineHeight` a laid-out text of this height fills. */
function linesOf(event: LayoutChangeEvent, lineHeight: number): number {
  return Math.round(event.nativeEvent.layout.height / lineHeight);
}

function NameKeyView({ nameKey, actions, isNameAlone }: NameKeyProps) {
  const styles = useStyles();
  const theme = useTheme();
  const [sentenceLines, setSentenceLines] = useState<number | null>(null);
  const [fromNameLines, setFromNameLines] = useState<number | null>(null);
  const { name, figure, isAsking, isOpen } = nameKey;
  const parts = sentenceParts(say("room.youAre", { nickname: name }), name);
  const asking = isAsking ? say("name.asking") : null;
  const form = formOf(isNameAlone, isAsking, parts, {
    sentenceLines,
    fromNameLines,
  });
  const lineHeight = typeStyle(TYPE.keySentence, theme).lineHeight;
  // The name drawn alone is spoken as the whole sentence.
  const label =
    form !== "nameAlone"
      ? undefined
      : asking === null
        ? parts.sentence
        : `${parts.sentence} ${asking}`;
  const nameInBold = (tone: Tone) => (
    <Text style={[styles.name, tone]}>{name}</Text>
  );
  return (
    <Pressable
      style={styles.key}
      onPress={() => {
        actions.openSheet("name");
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-expanded={isOpen}
      testID="name-key"
    >
      {({ pressed }) => {
        const isFilled = pressed || isOpen;
        const ink = isFilled ? styles.paper : styles.ink;
        const grey = isFilled ? styles.paper : styles.grey;
        return (
          <KeySurface isOpen={isFilled}>
            <Figure
              number={figure}
              size={KEY_FIGURE.reader}
              isOnInk={isFilled}
            />
            <View style={styles.words}>
              <View
                style={styles.measure}
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                aria-hidden
              >
                <Text
                  style={styles.sentence}
                  onLayout={(event) => {
                    setSentenceLines(linesOf(event, lineHeight));
                  }}
                >
                  {parts.before}
                  {parts.isNamed ? nameInBold(ink) : null}
                  {parts.after}
                </Text>
                <Text
                  style={styles.sentence}
                  onLayout={(event) => {
                    setFromNameLines(linesOf(event, lineHeight));
                  }}
                >
                  {nameInBold(ink)}
                  {parts.after}
                </Text>
              </View>
              {form === "nameAlone" ? (
                <Text
                  style={[styles.nameAlone, ink]}
                  numberOfLines={
                    isAsking
                      ? NAME_KEY_LINES.nameAloneAsking
                      : NAME_KEY_LINES.nameAlone
                  }
                  testID="name-key-words"
                >
                  {name}
                </Text>
              ) : (
                <Text
                  style={[styles.sentence, ink]}
                  numberOfLines={NAME_KEY_LINES.sentence}
                  testID="name-key-words"
                >
                  {form === "broken"
                    ? `${parts.before.trimEnd()}\n`
                    : parts.before}
                  {parts.isNamed ? nameInBold(ink) : null}
                  {parts.after}
                </Text>
              )}
              {asking === null ? null : (
                <Text
                  style={[styles.asking, grey]}
                  numberOfLines={NAME_KEY_LINES.asking}
                  testID="name-key-asking"
                >
                  {asking}
                </Text>
              )}
            </View>
          </KeySurface>
        );
      }}
    </Pressable>
  );
}

/** Whether two sets of the name key's props draw the same. */
function isSameNameKey(was: NameKeyProps, now: NameKeyProps): boolean {
  return (
    isSameFields(was.nameKey, now.nameKey) &&
    was.actions === now.actions &&
    was.isNameAlone === now.isNameAlone
  );
}

/** The name key, drawn again only when its part, the actions or the bar's shedding change. */
export const NameKey = memo(NameKeyView, isSameNameKey);
