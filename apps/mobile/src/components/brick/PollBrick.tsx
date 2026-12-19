/**
 * A poll in the conversation: its question, everybody who has voted so far,
 * and how it stands with the key to it. Yellow on the key means there is
 * something for the reader: a vote to cast, or results they have not seen.
 */

import { memo, use } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { useDropIn } from "../../hooks/useDropIn";
import { usePanelClock } from "../../hooks/useRoomPolls";
import { pairOf } from "../../lib/personLook";
import { outcomeOf, pollIn, type PollCard } from "../../lib/pollBook";
import type { MarkerRow } from "../../lib/transcriptRows";
import { DROP, VOTERS, POLL_BRICK } from "../../theme/parts/brick";
import { BRICK_FIXED, type BrickPair } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { MessageRun } from "./MessageRun";
import { PollContext } from "./pollContext";
import { Voters } from "./Voters";

/** A poll's row of the conversation. */
export type PollRow = Extract<
  MarkerRow,
  { readonly sentence: "chat.pollOpened" }
>;

/** Props of `PollBrick`. */
export interface PollBrickProps {
  readonly row: PollRow;
  /** Whether it came while the page was open, and drops into place. */
  readonly isNew: boolean;
}

const PAD = 13;

const styles = StyleSheet.create({
  words: {
    paddingHorizontal: PAD,
    paddingTop: POLL_BRICK.wordsPadTop,
    paddingBottom: POLL_BRICK.wordsPadBottom,
  },
  voters: { paddingHorizontal: PAD, paddingTop: POLL_BRICK.votersPadTop },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: POLL_BRICK.footGap,
    paddingLeft: PAD,
    paddingRight: POLL_BRICK.footPadRight,
    paddingVertical: POLL_BRICK.footPadY,
    minHeight: POLL_BRICK.footMinHeight,
  },
  standing: { flexShrink: 1 },
});

/** The line of an open poll the reader has not voted in: how many votes, and how long is left. */
function OpenLine({
  poll,
  color,
}: {
  readonly poll: PollCard;
  readonly color: string;
}) {
  return (
    <BrickText role="strong" color={color}>
      {say("polls.standing", {
        votes: poll.total,
        closesInMs: poll.endsAtMs - usePanelClock(),
      })}
    </BrickText>
  );
}

/** How the poll stands: its result, the reader's own answer, or its votes and the time left. */
function HowItStands({
  poll,
  pair,
}: {
  /** `undefined` once the app no longer holds it, when it has closed. */
  readonly poll: PollCard | undefined;
  readonly pair: BrickPair;
}) {
  if (poll !== undefined && !poll.isClosed && poll.yourAnswer === null) {
    return <OpenLine poll={poll} color={pair.face} />;
  }
  const isClosed = poll === undefined || poll.isClosed;
  const more =
    poll === undefined
      ? undefined
      : isClosed
        ? say("polls.outcome", { outcome: outcomeOf(poll), votes: poll.total })
        : poll.answers[poll.yourAnswer ?? 0]?.text;
  return (
    <>
      <BrickText role="note" color={pair.face}>
        {say(isClosed ? "polls.votingClosed" : "polls.youVoted")}
      </BrickText>
      {more === undefined ? null : (
        <BrickText role="strong" color={BRICK_FIXED.white}>
          {more}
        </BrickText>
      )}
    </>
  );
}

/** The key to the poll: yellow when there is something in it for the reader. */
function PollKey({ poll }: { readonly poll: PollCard }) {
  const { book, openPolls } = use(PollContext);
  const isToVote =
    !poll.isClosed && poll.yourAnswer === null && !poll.asker.isReader;
  return (
    <BrickKey
      look={isToVote || book.results.includes(poll) ? "go" : "white"}
      size="small"
      word={say(
        poll.isClosed
          ? "polls.results"
          : isToVote
            ? "polls.vote"
            : "polls.seeVotes",
      )}
      onPress={openPolls}
      testID="poll-open"
    />
  );
}

function PollBrickView({ row, isNew }: PollBrickProps) {
  const { book, readerFigure } = use(PollContext);
  const poll = pollIn(book, row.pollId);
  const drop = useDropIn(isNew, DROP);
  const { nickname, figure, isOwn } = row;
  const pair = pairOf(figure, isOwn);
  return (
    <MessageRun
      speaker={{ name: nickname, figure, isReader: isOwn }}
      isHead
      isWide
      testID="marker-row"
    >
      <Animated.View style={[{ backgroundColor: pair.face }, drop]}>
        <View style={styles.words}>
          <BrickText role="sender" color={pair.deep}>
            {say("polls.askedBy", { nickname, isReader: isOwn })}
          </BrickText>
          <BrickText
            role="pollInChat"
            color={BRICK_FIXED.ink}
            testID="marker-text"
          >
            {row.question}
          </BrickText>
        </View>
        {poll === undefined || poll.total === 0 ? null : (
          <View style={styles.voters}>
            <Voters
              count={poll.total}
              readerFigure={poll.yourAnswer === null ? null : readerFigure}
              most={VOTERS.mostInChat}
              color={pair.deep}
            />
          </View>
        )}
        {poll === undefined && !book.isTold ? null : (
          <View style={[styles.foot, { backgroundColor: pair.deep }]}>
            <View style={styles.standing}>
              <HowItStands poll={poll} pair={pair} />
            </View>
            {poll === undefined ? null : <PollKey poll={poll} />}
          </View>
        )}
      </Animated.View>
    </MessageRun>
  );
}

/** A poll's brick. */
export const PollBrick = memo(PollBrickView);
