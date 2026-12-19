/**
 * One poll on the polls page: its question, who asked and how it stands, and
 * its answers as bands of colour that grow with their votes, each with the
 * people who voted standing on it. Pressing a band votes for it, or moves the
 * reader's vote there, while the poll is open.
 */

import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { mostVotes, outcomeOf, type PollCard } from "../../lib/pollBook";
import {
  BAND,
  BRICK_PAGE,
  JOINT,
  TILE,
  VOTERS,
  POLL_VIEW,
} from "../../theme/parts/brick";
import { MOTION_MS } from "../../theme/parts/motion";
import {
  BRICK_FIXED,
  BRICK_PEOPLE,
  pressedOpacity,
  type BrickPair,
} from "../../theme/tokens";
import { say } from "../../wording";
import { BrickText } from "./BrickText";
import { Move, useGliding } from "./Move";
import { PersonTile } from "./PersonTile";
import { Voters } from "./Voters";

/** The order the answers take their colours in: neighbours far apart. */
const BAND_ORDER = [0, 2, 1, 3] as const;

const styles = StyleSheet.create({
  poll: { flexGrow: 1 },
  question: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingTop: POLL_VIEW.questionPadTop,
    paddingBottom: POLL_VIEW.questionPadBottom,
  },
  by: {
    flexDirection: "row",
    alignItems: "center",
    gap: POLL_VIEW.byGap,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingBottom: POLL_VIEW.byPadBottom,
  },
  byWords: { flexShrink: 1, paddingTop: POLL_VIEW.byWordsPadTop },
  bands: { flexGrow: 1, gap: JOINT },
  grows: { flexBasis: "auto" },
  band: {
    flexGrow: 1,
    minHeight: BAND.minHeight,
    paddingHorizontal: BAND.padX,
    paddingTop: BAND.padTop,
    justifyContent: "space-between",
    gap: POLL_VIEW.bandGap,
  },
  pressed: { opacity: pressedOpacity },
  answer: { flexDirection: "row", gap: POLL_VIEW.answerGap },
  text: { flex: 1 },
  voters: { minHeight: POLL_VIEW.votersMinHeight, justifyContent: "flex-end" },
  past: {
    paddingTop: POLL_VIEW.pastPadTop,
    paddingBottom: POLL_VIEW.pastPadBottom,
    gap: JOINT,
  },
  pastQuestion: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingBottom: POLL_VIEW.pastQuestionPadBottom,
  },
  pastAnswer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: POLL_VIEW.pastAnswerGap,
    backgroundColor: BRICK_FIXED.closed,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingTop: POLL_VIEW.pastAnswerPadTop,
    paddingBottom: POLL_VIEW.pastAnswerPadBottom,
  },
  most: { backgroundColor: BRICK_FIXED.closedMost },
});

/** The colours of the answer in place `index`. */
export function bandPair(index: number): BrickPair {
  return BRICK_PEOPLE[BAND_ORDER[index % BAND_ORDER.length] ?? 0];
}

/** One answer: a band as tall as its share of the votes. */
function Band({
  answer: { text, count },
  index,
  isMost,
  isYours,
  isClosed,
  readerFigure,
  vote,
}: {
  readonly answer: PollCard["answers"][number];
  readonly index: number;
  /** Whether no answer has more votes, and it has some. */
  readonly isMost: boolean;
  readonly isYours: boolean;
  readonly isClosed: boolean;
  readonly readerFigure: number;
  /** Absent while nobody can vote for it: the poll is closed, or the app is not connected. */
  readonly vote: (() => void) | undefined;
}) {
  const { face, deep } = bandPair(index);
  const isOff = vote === undefined || isYours;
  const [atFirst] = useState(count);
  const grows = useGliding(["flexGrow"], MOTION_MS.grow, true);
  return (
    <Animated.View style={[styles.grows, { flexGrow: count + 0.6 }, grows]}>
      <Pressable
        accessibilityRole={isClosed ? undefined : "button"}
        accessibilityLabel={say("polls.band", { text, count, isYours })}
        accessibilityState={{ disabled: isOff, selected: isYours }}
        disabled={isOff}
        onPress={vote}
        style={({ pressed }) => [
          styles.band,
          { backgroundColor: face },
          pressed ? styles.pressed : null,
        ]}
        testID="poll-answer"
      >
        <View style={styles.answer}>
          <View style={styles.text}>
            <BrickText
              role={isMost ? "answerMost" : "answer"}
              color={BRICK_FIXED.ink}
            >
              {text}
            </BrickText>
          </View>
          <Move key={count} way="bump" isNew={count !== atFirst}>
            <BrickText
              role={isMost ? "votesMost" : "votes"}
              color={BRICK_FIXED.ink}
            >
              {String(count)}
            </BrickText>
          </Move>
        </View>
        <View style={styles.voters}>
          <Voters
            count={count}
            readerFigure={isYours ? readerFigure : null}
            most={VOTERS.most}
            color={deep}
            isNamed
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

/** Props of `PollView`. */
export interface PollViewProps {
  readonly poll: PollCard;
  readonly readerFigure: number;
  /** The server's clock. */
  readonly nowMs: number;
  /** Votes for the answer in a place; `null` while the app is not connected. */
  readonly vote: ((answer: number) => void) | null;
}

/** An open poll, or one whose result is news to the reader. */
export function PollView({ poll, readerFigure, nowMs, vote }: PollViewProps) {
  const { question, answers, total, asker, isClosed, yourAnswer } = poll;
  const most = mostVotes(answers);
  return (
    <View style={styles.poll} testID="poll-card">
      <View style={styles.question}>
        <BrickText
          role="pollQuestion"
          color={BRICK_FIXED.white}
          isHeading
          isSelectable
        >
          {question}
        </BrickText>
      </View>
      <View style={styles.by}>
        <PersonTile
          figure={asker.figure}
          isReader={asker.isReader}
          size={TILE.small}
        />
        <View style={styles.byWords}>
          <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
            {isClosed
              ? `${say("polls.votingClosed")} ${say("polls.outcome", { outcome: outcomeOf(poll), votes: total })}`
              : `${say("polls.askedBy", { nickname: asker.name, isReader: asker.isReader })} ${say("polls.standing", { votes: total, closesInMs: poll.endsAtMs - nowMs })}`}
          </BrickText>
        </View>
      </View>
      <View style={styles.bands}>
        {answers.map((answer, i) => (
          <Band
            key={i}
            answer={answer}
            index={i}
            isMost={most > 0 && answer.count === most}
            isYours={yourAnswer === i}
            isClosed={isClosed}
            readerFigure={readerFigure}
            vote={
              isClosed || vote === null
                ? undefined
                : () => {
                    vote(i);
                  }
            }
          />
        ))}
      </View>
    </View>
  );
}

/** A closed poll that is news no longer: its question and its counts. */
export function PastPoll({ poll }: { readonly poll: PollCard }) {
  const most = mostVotes(poll.answers);
  return (
    <View style={styles.past} testID="poll-closed">
      <View style={styles.pastQuestion}>
        <BrickText role="strong" color={BRICK_FIXED.onInkSoft} isSelectable>
          {say("polls.closed", { question: poll.question })}
        </BrickText>
      </View>
      {poll.answers.map(({ text, count }, i) => {
        const isMost = most > 0 && count === most;
        const colour = isMost ? BRICK_FIXED.white : BRICK_FIXED.onInkSoft;
        return (
          <View
            key={i}
            style={[styles.pastAnswer, isMost ? styles.most : null]}
            accessible
            accessibilityLabel={say("polls.band", {
              text,
              count,
              isYours: poll.yourAnswer === i,
            })}
          >
            <View style={styles.text}>
              <BrickText role="strong" color={colour}>
                {text}
              </BrickText>
            </View>
            <BrickText role="strong" color={colour}>
              {String(count)}
            </BrickText>
          </View>
        );
      })}
    </View>
  );
}
