/**
 * The room's polls on the chat screen: a control that shows or hides them;
 * once shown, the reader's last notice, each open poll with its question, who
 * asked, when it closes and an answer button per answer showing its count,
 * the reader's own vote marked; the final counts of polls closed lately; and
 * a form to ask the room a question.
 *
 * A question and an answer are the members' own text, drawn through the
 * reader's cuss filter (`hide`, spec 006 rule 6), the reader's own poll
 * included (spec 006 default c), at draw time only: what the fields hold
 * while a person types is never changed, and a vote names its answer by
 * place. A creator is shown by the last nickname the reader saw them have in
 * this room (default j); a creator the reader never saw here, one who left before the
 * reader came or before a merge carried their poll in, is named as no longer
 * in the room.
 *
 * Its clock runs only while it is shown, so a hidden panel costs no renders.
 * It is function only, the plainest panel that shows those, from the
 * foundation's components and tokens, its colours read through the theme.
 *
 * The panel's body, `PollsPanel`, is exported on its own, for a page that
 * places it inside a sheet of its own; `PollsSheet` shows and hides the same
 * body under its own control.
 */

import { useState } from "react";
import { ScrollView, View } from "react-native";
import {
  MAX_POLL_ANSWER_TRANSPORT_LENGTH,
  MAX_POLL_QUESTION_TRANSPORT_LENGTH,
  MIN_POLL_ANSWERS,
  type ClosedPoll,
  type OpenPoll,
} from "@proximity/shared/protocol";
import { usePanelClock, type RoomPolls } from "../hooks/useRoomPolls";
import type { SeenNicknames } from "../lib/memberList";
import type { WordHider } from "../lib/cussFilter";
import {
  canAsk,
  canClose,
  pollAsShown,
  shownClosings,
  shownNotice,
} from "../lib/polls";
import { themedStyles } from "../theme/themedStyles";
import { borderWidth, radius, space } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";
import { AppTextField } from "./AppTextField";

/** Props of `PollsPanel`. */
export interface PollsPanelProps {
  readonly polls: RoomPolls;
  /** The room the screen holds. */
  readonly roomId: string;
  /** The last nickname seen for each member of the reader's room. */
  readonly seen: SeenNicknames;
  /** The reader's cuss filter: a poll's question and answers are drawn through it (spec 006, rule 6). */
  readonly hide: WordHider;
}

const useStyles = themedStyles((theme) => ({
  sheet: { gap: space.xs },
  shown: { flex: 1 },
  list: { flex: 1 },
  card: {
    gap: space.xs,
    padding: space.sm,
    marginBottom: space.sm,
    borderRadius: radius.md,
    borderWidth: borderWidth.thin,
    borderColor: theme.palette.rule,
  },
  form: { gap: space.xs },
  row: { flexDirection: "row", flexWrap: "wrap", gap: space.sm },
}));

/** The last nickname the reader saw this member have in this room; `null` when they never saw them here. */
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
  nowMs,
}: {
  readonly poll: OpenPoll;
  readonly polls: RoomPolls;
  readonly creator: string | null;
  readonly nowMs: number;
}) {
  const styles = useStyles();
  return (
    <View style={styles.card} testID="poll-card">
      <AppText isSelectable>{poll.question}</AppText>
      <AppText variant="caption">
        {say("polls.by", {
          nickname: creator,
          closesInMs: poll.closesAtMs - nowMs,
        })}
      </AppText>
      {poll.answers.map((answer, i) => (
        <AppButton
          // An answer is known by its place, which never changes; two shown with words hidden can read the same.
          key={String(i)}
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
          isDisabled={!canClose(polls, poll.pollId)}
          testID="poll-close"
        />
      ) : null}
    </View>
  );
}

function ClosedCard({ poll }: { readonly poll: ClosedPoll }) {
  const styles = useStyles();
  return (
    <View style={styles.card} testID="poll-closed">
      <AppText isSelectable>
        {say("polls.closed", { question: poll.question })}
      </AppText>
      {poll.answers.map((answer, i) => (
        <AppText key={String(i)} variant="caption">
          {say("polls.final", answer)}
        </AppText>
      ))}
    </View>
  );
}

function AskForm({ polls }: { readonly polls: RoomPolls }) {
  const styles = useStyles();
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
        maxLength={MAX_POLL_QUESTION_TRANSPORT_LENGTH}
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
          maxLength={MAX_POLL_ANSWER_TRANSPORT_LENGTH}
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
          isDisabled={!canAsk(polls)}
          testID="poll-ask"
        />
      </View>
    </View>
  );
}

/**
 * The polls panel's body: the reader's last notice, the room's open polls,
 * the final counts of polls closed lately, and the form to ask a question,
 * in a scroll of its own that fills the height it is given.
 *
 * It has no title and no way to close it: whoever places it gives it those.
 * Its clock, which keeps its times current, runs for as long as it is
 * mounted, so it is mounted only while it is shown.
 */
export function PollsPanel({ polls, roomId, seen, hide }: PollsPanelProps) {
  const styles = useStyles();
  const nowMs = usePanelClock();
  const { state } = polls;
  const notice = shownNotice(polls.notices, roomId, nowMs);
  const closed = shownClosings(
    polls.closings,
    roomId,
    nowMs,
    state?.limits.pollLengthMs ?? 0,
  );
  return (
    <ScrollView
      style={styles.list}
      keyboardShouldPersistTaps="handled"
      testID="polls"
    >
      {notice === null ? null : (
        <AppText variant="warning" testID="poll-notice">
          {say("polls.notice", { notice, nowMs })}
        </AppText>
      )}
      {state === null ? (
        <AppText variant="caption">{say("polls.loading")}</AppText>
      ) : null}
      {state?.polls.length === 0 ? (
        <AppText variant="caption">{say("polls.none")}</AppText>
      ) : null}
      {(state?.polls ?? [])
        .map((told) => pollAsShown(told, hide))
        .map((poll) => (
          <PollCard
            key={poll.pollId}
            poll={poll}
            polls={polls}
            creator={nicknameIn(seen, roomId, poll.creator)}
            nowMs={nowMs}
          />
        ))}
      {closed
        .map((told) => pollAsShown(told, hide))
        .map((poll) => (
          <ClosedCard key={poll.pollId} poll={poll} />
        ))}
      <AskForm polls={polls} />
    </ScrollView>
  );
}

/** The room's polls, shown or hidden; nothing with no room. */
export function PollsSheet({
  polls,
  roomId,
  seen,
  hide,
}: {
  readonly polls: RoomPolls;
  /** The room the screen holds; `null` with none. */
  readonly roomId: string | null;
  /** The last nickname seen for each member of the reader's room. */
  readonly seen: SeenNicknames;
  /** The reader's cuss filter: a poll's question and answers are drawn through it (spec 006, rule 6). */
  readonly hide: WordHider;
}) {
  const styles = useStyles();
  const [isShown, setIsShown] = useState(false);
  if (roomId === null) {
    return null;
  }
  return (
    <View style={[styles.sheet, isShown && styles.shown]}>
      <AppButton
        label={say("polls.toggle", {
          count: polls.state?.polls.length ?? null,
          isShown,
        })}
        onPress={() => {
          setIsShown(!isShown);
        }}
        testID="polls-toggle"
      />
      {isShown ? (
        <PollsPanel polls={polls} roomId={roomId} seen={seen} hide={hide} />
      ) : null}
    </View>
  );
}
