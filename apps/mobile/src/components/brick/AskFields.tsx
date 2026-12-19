/** What a poll is written in: the question on a block of its own, and each answer on the band it will be. */

import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { BRICK_PAGE, ASK_FIELDS } from "../../theme/parts/brick";
import { typeStyle } from "../../theme/theme";
import { useTheme } from "../../theme/ThemeProvider";
import {
  BRICK_FIXED,
  BRICK_TYPE,
  PRESS_MIN,
  type BrickTypeRole,
} from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { PixelIcon } from "./PixelIcon";
import { bandPair } from "./PollView";
import { useGround } from "./useGround";

const styles = StyleSheet.create({
  question: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingTop: ASK_FIELDS.questionPadTop,
    paddingBottom: ASK_FIELDS.questionPadBottom,
  },
  outlined: { borderWidth: ASK_FIELDS.questionBorder },
  answer: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: BRICK_PAGE.wideSide,
    paddingRight: ASK_FIELDS.answerPadRight,
    minHeight: ASK_FIELDS.answerMinHeight,
  },
  field: { flex: 1, padding: 0, margin: 0, outlineWidth: 0 },
  answerField: { paddingTop: ASK_FIELDS.answerFieldPadTop },
  remove: {
    width: PRESS_MIN,
    height: PRESS_MIN,
    alignItems: "center",
    justifyContent: "center",
  },
  more: {
    flexDirection: "row",
    alignItems: "center",
    gap: ASK_FIELDS.moreGap,
    minHeight: ASK_FIELDS.moreMinHeight,
    paddingHorizontal: BRICK_PAGE.wideSide,
    borderWidth: ASK_FIELDS.moreBorder,
    borderColor: BRICK_FIXED.onInkLine,
  },
  moreWord: { paddingTop: ASK_FIELDS.moreWordPadTop },
});

/** A field in one of the page's type roles. */
function Field({
  role,
  hint,
  hintColor,
  color,
  value,
  maxLength,
  change,
  isQuestion,
  testID,
}: {
  readonly role: BrickTypeRole;
  readonly hint: string;
  readonly hintColor: string;
  readonly color: string;
  readonly value: string;
  readonly maxLength: number;
  readonly change: (text: string) => void;
  readonly isQuestion: boolean;
  readonly testID: string;
}) {
  const theme = useTheme();
  return (
    <TextInput
      value={value}
      onChangeText={change}
      maxLength={maxLength}
      placeholder={hint}
      placeholderTextColor={hintColor}
      accessibilityLabel={hint}
      autoCapitalize="sentences"
      style={[
        typeStyle(BRICK_TYPE[role], theme),
        styles.field,
        isQuestion ? null : styles.answerField,
        { color },
      ]}
      testID={testID}
    />
  );
}

/** Props the two kinds of field share. */
interface FieldProps {
  readonly value: string;
  readonly maxLength: number;
  readonly change: (text: string) => void;
}

/** The question. */
export function QuestionField(props: FieldProps) {
  const { fill, words, hint, edge } = useGround().field;
  return (
    <View
      style={[
        styles.question,
        { backgroundColor: fill },
        edge === null ? null : [styles.outlined, { borderColor: edge }],
      ]}
    >
      <Field
        {...props}
        role="askQuestion"
        hint={say("polls.yourQuestion")}
        hintColor={hint}
        color={words}
        isQuestion
        testID="poll-question"
      />
    </View>
  );
}

/** The answer in place `index`, with a key that removes it when there are enough others. */
export function AnswerField({
  index,
  remove,
  ...field
}: FieldProps & {
  readonly index: number;
  readonly remove: (() => void) | null;
}) {
  const { face, deep } = bandPair(index);
  return (
    <View style={[styles.answer, { backgroundColor: face }]}>
      <Field
        {...field}
        role="answer"
        hint={say("polls.answerField", { number: index + 1 })}
        hintColor={deep}
        color={BRICK_FIXED.ink}
        isQuestion={false}
        testID="poll-answer-field"
      />
      {remove === null ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={say("polls.removeThis", { number: index + 1 })}
          onPress={remove}
          style={styles.remove}
          testID="poll-remove-answer"
        >
          <PixelIcon name="close" height={14} color={deep} />
        </Pressable>
      )}
    </View>
  );
}

/** The key that adds an answer: a band still empty. */
export function MoreAnswers({ add }: { readonly add: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={add}
      style={styles.more}
      testID="poll-add-answer"
    >
      <PixelIcon name="add" height={15} color={BRICK_FIXED.white} />
      <View style={styles.moreWord}>
        <BrickText role="band" color={BRICK_FIXED.white}>
          {say("polls.addAnswer")}
        </BrickText>
      </View>
    </Pressable>
  );
}
