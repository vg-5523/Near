/**
 * The name key in the top bar (`.e-name-ctl`): the reader's figure and "You
 * are … here." with the name in bold, a press that opens the name sheet. It
 * takes the width the keys' row leaves it.
 *
 * Its words take the form `nameKeyForm` chooses from what the key measured:
 * the sentence on one line, broken before the name, or the name alone, on up
 * to two lines, with the sentence as its spoken label. While another name is
 * asked for, a line under the words says so, and the name alone takes one
 * line.
 *
 * The width is measured, never counted in characters: the sentence, and the
 * part of it from the name on, are laid out unseen at the words' own width,
 * and each height, in lines of `keySentence` as drawn, says how many lines it
 * fills. Each is measured at once after every commit, which the platform
 * lays out before the screen is painted (a browser's element and React
 * Native's element both answer `getBoundingClientRect` there), and again on
 * every layout after, which is how a later change of width or face arrives.
 * A count is kept with its text; until both are known for the text drawn, no
 * words are shown rather than a wrong form.
 *
 * Open, or pressed, the key fills with ink and what it holds is drawn in
 * paper.
 *
 * Owns: the two counts as last measured.
 * Delegates: the form to `nameKeyForm`, the key's surface to `KeySurface`,
 * the figure to `Figure`, the sentences to the wording module.
 */

import { memo, useLayoutEffect, useRef, useState, type RefObject } from "react";
import {
  Pressable,
  Text,
  View,
  type HostInstance,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { isSameFields } from "../lib/keep";
import {
  linesFor,
  linesIn,
  nameKeyForm,
  sentenceParts,
  type MeasuredLines,
  type NameForm,
  type SentenceParts,
} from "../lib/nameKeyForm";
import type { NameKeyPart, RoomPageActions } from "../lib/roomPage";
import { KEY_FIGURE, NAME_KEY_LINES } from "../theme/parts/topBar";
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

/** A text's colour, from the key's styles. */
type Tone = StyleProp<TextStyle>;

/** A text laid out unseen, and the lines it fills. */
interface Measuring {
  readonly ref: RefObject<HostInstance | null>;
  /** The lines the text drawn now fills; `null` while unknown. */
  readonly lines: number | null;
  /** Measures again, after the text's box was laid out anew. */
  readonly measure: () => void;
}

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

/**
 * The lines `text`, laid out in the box the returned `ref` is given, fills at
 * lines `line` high: measured after every commit, before the screen is
 * painted, and again when `measure` is called on a later layout. A count is
 * kept with the text it was measured for, so the count of other text reads
 * as unknown.
 */
function useMeasuredLines(text: string, line: number): Measuring {
  const ref = useRef<HostInstance>(null);
  const drawn = useRef({ text, line });
  const [measured, setMeasured] = useState<MeasuredLines | null>(null);
  const measure = () => {
    const node = ref.current;
    if (node === null) {
      return;
    }
    const now = drawn.current;
    const lines = linesIn(node.getBoundingClientRect().height, now.line);
    setMeasured((was) =>
      was !== null && was.text === now.text && was.lines === lines
        ? was
        : { text: now.text, lines },
    );
  };
  useLayoutEffect(() => {
    drawn.current = { text, line };
    measure();
  });
  return { ref, lines: linesFor(measured, text), measure };
}

/** The words as `form` draws them; nothing while no form is chosen. */
function Words({
  form,
  parts,
  name,
  isAsking,
  ink,
}: {
  readonly form: NameForm | null;
  readonly parts: SentenceParts;
  readonly name: string;
  readonly isAsking: boolean;
  readonly ink: Tone;
}) {
  const styles = useStyles();
  switch (form) {
    case null:
      return null;
    case "nameAlone":
      return (
        <Text
          style={[styles.nameAlone, ink]}
          numberOfLines={
            isAsking ? NAME_KEY_LINES.nameAloneAsking : NAME_KEY_LINES.nameAlone
          }
          testID="name-key-words"
        >
          {name}
        </Text>
      );
    case "oneLine":
    case "broken":
      return (
        <Text
          style={[styles.sentence, ink]}
          numberOfLines={NAME_KEY_LINES.sentence}
          testID="name-key-words"
        >
          {form === "broken" ? `${parts.before.trimEnd()}\n` : parts.before}
          {parts.isNamed ? (
            <Text style={[styles.name, ink]}>{name}</Text>
          ) : null}
          {parts.after}
        </Text>
      );
  }
}

function NameKeyView({ nameKey, actions, isNameAlone }: NameKeyProps) {
  const styles = useStyles();
  const theme = useTheme();
  const { name, figure, isAsking, isOpen } = nameKey;
  const parts = sentenceParts(say("room.youAre", { nickname: name }), name);
  // The line as drawn: the web build sets the role's line times the text
  // factor, and a phone scales the role's line by its own scale itself.
  const line = TYPE.keySentence.line * theme.fontScale;
  const sentence = useMeasuredLines(parts.sentence, line);
  const fromName = useMeasuredLines(parts.fromName, line);
  const asking = isAsking ? say("name.asking") : null;
  const form = nameKeyForm({
    isNameAlone,
    isAsking,
    parts,
    sentenceLines: sentence.lines,
    fromNameLines: fromName.lines,
  });
  // The name drawn alone, or no words yet, is spoken as the whole sentence.
  const isSentenceDrawn = form === "oneLine" || form === "broken";
  const label = isSentenceDrawn
    ? undefined
    : asking === null
      ? parts.sentence
      : `${parts.sentence} ${asking}`;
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
                  ref={sentence.ref}
                  style={styles.sentence}
                  onLayout={sentence.measure}
                >
                  {parts.before}
                  {parts.isNamed ? (
                    <Text style={styles.name}>{name}</Text>
                  ) : null}
                  {parts.after}
                </Text>
                <Text
                  ref={fromName.ref}
                  style={styles.sentence}
                  onLayout={fromName.measure}
                >
                  {parts.isNamed ? (
                    <Text style={styles.name}>{name}</Text>
                  ) : null}
                  {parts.after}
                </Text>
              </View>
              <Words
                form={form}
                parts={parts}
                name={name}
                isAsking={isAsking}
                ink={ink}
              />
              {asking === null || form === null ? null : (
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
