/**
 * The polls page: open polls first, then results the reader has not seen,
 * then the polls that closed before; and the page a member asks the room
 * from. What is being asked is kept while the polls page is open.
 */

import {
  MAX_POLL_ANSWER_TRANSPORT_LENGTH,
  MAX_POLL_QUESTION_TRANSPORT_LENGTH,
  MIN_POLL_ANSWERS,
  type PollsState,
} from "@proximity/shared/protocol";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { usePanelClock } from "../../hooks/useRoomPolls";
import type { PollsPanelInputs } from "../../hooks/useRoomPage";
import { readyToAsk } from "../../lib/pollBook";
import { canAsk, canClose, shownNotice } from "../../lib/polls";
import {
  readyPoll,
  readyPollsWithin,
  type PollDraft,
} from "../../lib/readyPolls";
import { BRICK_PAGE, JOINT, POLLS_PAGE } from "../../theme/parts/brick";
import { BRICK_FIXED, BRICK_PEOPLE } from "../../theme/tokens";
import { say } from "../../wording";
import { AnswerField, MoreAnswers, QuestionField } from "./AskFields";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { FullPage } from "./FullPage";
import { usePageMove } from "./Move";
import type { PollsHere } from "./pollContext";
import { PastPoll, PollView } from "./PollView";

/** Props of `PollsPage`. */
export interface PollsPageProps {
  readonly panel: PollsPanelInputs;
  readonly here: PollsHere;
  readonly close: () => void;
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  under: { flex: 1 },
  over: StyleSheet.absoluteFill,
  roll: { flex: 1 },
  content: {
    flexGrow: 1,
    gap: POLLS_PAGE.contentGap,
    paddingBottom: POLLS_PAGE.contentPadBottom,
  },
  asking: { flexGrow: 1, paddingTop: POLLS_PAGE.askingPadTop },
  answers: { gap: JOINT, paddingTop: JOINT },
  ready: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingBottom: POLLS_PAGE.readyPadBottom,
    gap: POLLS_PAGE.readyGap,
  },
  readyKeys: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: POLLS_PAGE.readyKeysGap,
  },
  note: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingVertical: POLLS_PAGE.notePadY,
  },
  notice: {
    backgroundColor: BRICK_PEOPLE[1].face,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingTop: POLLS_PAGE.noticePadTop,
    paddingBottom: POLLS_PAGE.noticePadBottom,
  },
  poll: { flexGrow: 1, gap: POLLS_PAGE.pollGap },
  own: { alignItems: "flex-start", paddingHorizontal: POLLS_PAGE.ownPadX },
  foot: {
    paddingHorizontal: POLLS_PAGE.footPadX,
    paddingVertical: POLLS_PAGE.footPadY,
  },
});

/** What the server last said of the reader's poll, vote or close, when it was not yes. */
function Notice({
  panel: { polls, roomId },
  nowMs,
}: {
  readonly panel: PollsPanelInputs;
  readonly nowMs: number;
}) {
  const notice = shownNotice(polls.notices, roomId, nowMs);
  return notice === null ? null : (
    <View style={styles.notice} accessibilityLiveRegion="polite">
      <BrickText role="strong" color={BRICK_FIXED.ink} testID="poll-notice">
        {say("polls.notice", { notice, nowMs })}
      </BrickText>
    </View>
  );
}

/** The polls of the room. */
function PollList({
  panel,
  here: { book, readerFigure },
  close,
  bottomInset,
  goAsk,
}: PollsPageProps & { readonly goAsk: () => void }) {
  const nowMs = usePanelClock();
  const { polls } = panel;
  const shown = [...book.open, ...book.results];
  return (
    <FullPage title={say("polls.key")} close={close} bottomInset={bottomInset}>
      <Notice panel={panel} nowMs={nowMs} />
      <ScrollView
        style={styles.roll}
        contentContainerStyle={styles.content}
        testID="polls"
      >
        {shown.length > 0 ? null : (
          <View style={styles.note}>
            <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
              {say(book.isTold ? "polls.noneOpen" : "polls.loading")}
            </BrickText>
          </View>
        )}
        {shown.map((poll) => (
          <View key={poll.pollId} style={styles.poll}>
            <PollView
              poll={poll}
              readerFigure={readerFigure}
              nowMs={nowMs}
              vote={
                polls.canSend
                  ? (answer) => {
                      polls.vote(poll.pollId, answer);
                    }
                  : null
              }
            />
            {poll.isClosed || !poll.asker.isReader ? null : (
              <View style={styles.own}>
                <BrickKey
                  look="quiet"
                  size="small"
                  word={say("polls.close")}
                  isDisabled={!canClose(polls, poll.pollId)}
                  onPress={() => {
                    polls.close(poll.pollId);
                  }}
                  testID="poll-close"
                />
              </View>
            )}
          </View>
        ))}
        <View>
          {book.past.map((poll) => (
            <PastPoll key={poll.pollId} poll={poll} />
          ))}
        </View>
      </ScrollView>
      <View style={styles.foot}>
        <BrickKey
          look="go"
          size="large"
          word={say("polls.askSomething")}
          onPress={goAsk}
          testID="poll-go-ask"
        />
      </View>
    </FullPage>
  );
}

const NOTHING_ASKED: PollDraft = {
  question: "",
  answers: Array.from({ length: MIN_POLL_ANSWERS }, () => ""),
};

/** The polls that are ready to ask, above the fields; pressing one fills them in (`docs/specs/019-ready-made-polls.md`). */
function ReadyPolls({
  limits,
  fill,
}: {
  readonly limits: PollsState["limits"] | undefined;
  readonly fill: (draft: PollDraft) => void;
}) {
  return (
    <View style={styles.ready} testID="ready-polls">
      <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
        {say("polls.ready")}
      </BrickText>
      <View style={styles.readyKeys}>
        {readyPollsWithin(limits).map((poll) => (
          <BrickKey
            key={poll}
            look="quiet"
            size="small"
            word={readyPoll(poll).question}
            onPress={() => {
              fill(readyPoll(poll));
            }}
            testID="ready-poll"
          />
        ))}
      </View>
      <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
        {say("polls.ownWords")}
      </BrickText>
    </View>
  );
}

/** The page a member asks the room from. */
function AskPage({
  panel,
  draft,
  setDraft,
  goBack,
  bottomInset,
}: {
  readonly panel: PollsPanelInputs;
  readonly draft: PollDraft;
  readonly setDraft: (draft: PollDraft) => void;
  readonly goBack: () => void;
  readonly bottomInset: number;
}) {
  const nowMs = usePanelClock();
  const { polls } = panel;
  const { question, answers } = draft;
  const limits = polls.state?.limits;
  const submit = () => {
    void polls.ask(question, answers).then((isOpened) => {
      if (isOpened) {
        setDraft(NOTHING_ASKED);
        goBack();
      }
    });
  };
  return (
    <FullPage
      title={say("polls.askTitle")}
      close={goBack}
      bottomInset={bottomInset}
    >
      <Notice panel={panel} nowMs={nowMs} />
      <ScrollView
        style={styles.roll}
        contentContainerStyle={styles.asking}
        keyboardShouldPersistTaps="handled"
      >
        <ReadyPolls limits={limits} fill={setDraft} />
        <QuestionField
          value={question}
          maxLength={limits?.questionMax ?? MAX_POLL_QUESTION_TRANSPORT_LENGTH}
          change={(text) => {
            setDraft({ ...draft, question: text });
          }}
        />
        <View style={styles.answers}>
          {answers.map((answer, i) => (
            <AnswerField
              key={i}
              index={i}
              value={answer}
              maxLength={limits?.answerMax ?? MAX_POLL_ANSWER_TRANSPORT_LENGTH}
              change={(text) => {
                setDraft({
                  ...draft,
                  answers: answers.map((each, j) => (j === i ? text : each)),
                });
              }}
              remove={
                answers.length <= MIN_POLL_ANSWERS
                  ? null
                  : () => {
                      setDraft({
                        ...draft,
                        answers: answers.filter((_, j) => j !== i),
                      });
                    }
              }
            />
          ))}
          {answers.length >= (limits?.maxOptions ?? MIN_POLL_ANSWERS) ? null : (
            <MoreAnswers
              add={() => {
                setDraft({ ...draft, answers: [...answers, ""] });
              }}
            />
          )}
        </View>
        {limits === undefined ? null : (
          <View style={styles.note}>
            <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
              {say("polls.askNote", { openForMs: limits.pollLengthMs })}
            </BrickText>
          </View>
        )}
      </ScrollView>
      <View style={styles.foot}>
        <BrickKey
          look="go"
          size="large"
          word={say("polls.ask")}
          isDisabled={!canAsk(polls) || !readyToAsk(question, answers)}
          onPress={submit}
          testID="poll-ask"
        />
      </View>
    </FullPage>
  );
}

/** The polls page, or the page to ask from while the reader is asking. */
export function PollsPage(props: PollsPageProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [draft, setDraft] = useState(NOTHING_ASKED);
  const pushed = usePageMove(true);
  const goBack = () => {
    setIsAsking(false);
  };
  return (
    <>
      <View
        style={styles.under}
        aria-hidden={isAsking}
        accessibilityElementsHidden={isAsking}
        importantForAccessibility={isAsking ? "no-hide-descendants" : "auto"}
      >
        <PollList
          {...props}
          close={isAsking ? goBack : props.close}
          goAsk={() => {
            setIsAsking(true);
          }}
        />
      </View>
      {isAsking ? (
        <Animated.View style={styles.over} {...pushed}>
          <AskPage
            panel={props.panel}
            draft={draft}
            setDraft={setDraft}
            goBack={goBack}
            bottomInset={props.bottomInset}
          />
        </Animated.View>
      ) : null}
    </>
  );
}
