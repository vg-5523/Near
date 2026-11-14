/**
 * The room's polls on the chat screen: a control that shows or hides them,
 * each open poll with its question, who asked, when it closes and an answer
 * button per answer showing its count, the reader's own vote marked; the
 * final counts of polls closed lately; and a form to ask the room a question.
 *
 * A question and an answer are the members' own text, shown as they are. A
 * creator is shown by the nickname they have in the room now (default j).
 *
 * It is function only, the plainest panel that shows those, from the
 * foundation's components and tokens.
 */

import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  MAX_POLL_TEXT_TRANSPORT_LENGTH,
  MIN_POLL_ANSWERS,
  type ClosedPoll,
  type OpenPoll,
} from "@proximity/shared/protocol";
import type { RoomPolls } from "../hooks/useRoomPolls";
import type { SeenNicknames } from "../lib/memberList";
import { borderWidth, colors, radius, space } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";
import { AppTextField } from "./AppTextField";

/** The nickname a member has in the room now, as last seen; `null` once they have left it. */
function nicknameIn(
  seen: SeenNicknames,
  roomId: string,
  memberKey: string,
): string | null {
  return seen.roomId === roomId ? (seen.byKey.get(memberKey) ?? null) : null;
}

function PollCard({
  poll,
  polls,
  creator,
}: {
  readonly poll: OpenPoll;
  readonly polls: RoomPolls;
  readonly creator: string | null;
}) {
  return (
    <View style={styles.card} testID="poll-card">
      <AppText isSelectable>{poll.question}</AppText>
      <AppText variant="caption">
        {say("polls.by", {
          nickname: creator,
          closesInMs: Math.max(0, poll.closesAtMs - polls.nowMs),
        })}
      </AppText>
      {poll.answers.map((answer, i) => (
        <AppButton
          // Answers of one poll are distinct by rule 1, and their order never changes.
          key={answer.text}
          label={say("polls.answer", {
            text: answer.text,
            count: answer.count,
            isYours: poll.yourAnswer === i,
          })}
          onPress={() => {
            polls.vote(poll.pollId, i);
          }}
          isDisabled={!polls.canSend || poll.yourAnswer === i}
          testID="poll-answer"
        />
      ))}
      {poll.creator === polls.you ? (
        <AppButton
          label={say("polls.close")}
          onPress={() => {
            polls.close(poll.pollId);
          }}
          isDisabled={!polls.canSend}
          testID="poll-close"
        />
      ) : null}
    </View>
  );
}

function ClosedCard({ poll }: { readonly poll: ClosedPoll }) {
  return (
    <View style={styles.card} testID="poll-closed">
      <AppText isSelectable>
        {say("polls.closed", { question: poll.question })}
      </AppText>
      {poll.answers.map((answer) => (
        <AppText key={answer.text} variant="caption">
          {say("polls.final", answer)}
        </AppText>
      ))}
    </View>
  );
}

function AskForm({ polls }: { readonly polls: RoomPolls }) {
  const [question, setQuestion] = useState("");
  const [answers, setAnswers] = useState<readonly string[]>(
    Array.from({ length: MIN_POLL_ANSWERS }, () => ""),
  );
  const maxAnswers = polls.state?.limits.maxOptions ?? MIN_POLL_ANSWERS;
  const submit = () => {
    void polls.ask(question, answers).then((isOpened) => {
      if (isOpened) {
        setQuestion("");
        setAnswers(answers.map(() => ""));
      }
    });
  };
  return (
    <View style={styles.form}>
      <AppTextField
        label={say("polls.question")}
        value={question}
        onChangeText={setQuestion}
        maxLength={MAX_POLL_TEXT_TRANSPORT_LENGTH}
        autoCapitalize="sentences"
        testID="poll-question"
      />
      {answers.map((answer, i) => (
        <AppTextField
          // An answer field is known by its place: fields are only added and removed at the end.
          key={String(i)}
          label={say("polls.answerField", { number: i + 1 })}
          value={answer}
          onChangeText={(text) => {
            setAnswers(answers.map((each, j) => (j === i ? text : each)));
          }}
          maxLength={MAX_POLL_TEXT_TRANSPORT_LENGTH}
          testID="poll-answer-field"
        />
      ))}
      <View style={styles.row}>
        <AppButton
          label={say("polls.addAnswer")}
          onPress={() => {
            setAnswers([...answers, ""]);
          }}
          isDisabled={answers.length >= maxAnswers}
          testID="poll-add-answer"
        />
        <AppButton
          label={say("polls.removeAnswer")}
          onPress={() => {
            setAnswers(answers.slice(0, -1));
          }}
          isDisabled={answers.length <= MIN_POLL_ANSWERS}
          testID="poll-remove-answer"
        />
        <AppButton
          label={say("polls.ask")}
          onPress={submit}
          isDisabled={!polls.canSend}
          testID="poll-ask"
        />
      </View>
    </View>
  );
}

/** The room's polls, shown or hidden; nothing with no room. */
export function PollsSheet({
  polls,
  roomId,
  seen,
}: {
  readonly polls: RoomPolls;
  /** The room the screen holds; `null` with none. */
  readonly roomId: string | null;
  /** The last nickname seen for each member of the reader's room. */
  readonly seen: SeenNicknames;
}) {
  const [isShown, setIsShown] = useState(false);
  if (roomId === null) {
    return null;
  }
  const { state, notice } = polls;
  const open = state?.polls ?? [];
  return (
    <View style={[styles.sheet, isShown && styles.shown]}>
      <AppButton
        label={say("polls.toggle", { count: open.length, isShown })}
        onPress={() => {
          setIsShown(!isShown);
        }}
        testID="polls-toggle"
      />
      {notice === null ? null : (
        <AppText variant="warning" testID="poll-notice">
          {say("polls.notice", notice)}
        </AppText>
      )}
      {isShown ? (
        <ScrollView style={styles.list} testID="polls">
          {state === null ? (
            <AppText variant="caption">{say("polls.loading")}</AppText>
          ) : null}
          {state !== null && open.length === 0 ? (
            <AppText variant="caption">{say("polls.none")}</AppText>
          ) : null}
          {open.map((poll) => (
            <PollCard
              key={poll.pollId}
              poll={poll}
              polls={polls}
              creator={nicknameIn(seen, roomId, poll.creator)}
            />
          ))}
          {polls.closed.map((poll) => (
            <ClosedCard key={poll.pollId} poll={poll} />
          ))}
          <AskForm polls={polls} />
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: { gap: space.xs },
  shown: { flex: 1 },
  list: { flex: 1 },
  card: {
    gap: space.xs,
    padding: space.sm,
    marginBottom: space.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: colors.border,
  },
  form: { gap: space.xs },
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
});
