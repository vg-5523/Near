/**
 * The gallery's board for voice memos: the recorder bar in each state it
 * stands in, every notice, a memo's row in each thing it can do, and the
 * composer with the microphone in it, each at the composer board's sample width, or
 * the width there is. Nothing here records or plays. The appearance, the face
 * and the text scale are the gallery's controls.
 */

import { VOICE_BARS, VOICE_BAR_MAX } from "@proximity/shared/protocol";
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { AppText } from "../../components/AppText";
import { Composer } from "../../components/Composer";
import { MessageRow } from "../../components/MessageRow";
import {
  RecorderBar,
  type RecorderBarProps,
} from "../../components/RecorderBar";
import { VoiceNotice } from "../../components/VoiceNotice";
import { composerLook } from "../../lib/composerLook";
import type { RoomPageActions } from "../../lib/roomPage";
import type { MessageRow as MessageLine } from "../../lib/transcriptRows";
import type { VoiceNotice as Notice } from "../../lib/voiceRecorder";
import { COMPOSER_BOARD } from "../../theme/parts/composer";
import { GALLERY_SPACE } from "../../theme/parts/gallery";
import { themedStyles } from "../../theme/themedStyles";
import { STILL_FEATURES } from "../galleryScenes";

const SECOND_MS = 1_000;
const MAX_MS = 30 * SECOND_MS;

function nothing() {
  // The board's keys do nothing.
}

/** A made-up voice: words with silences between them. */
function madeUpLevels(count: number): readonly number[] {
  return Array.from({ length: count }, (_, i) =>
    i % 11 > 8
      ? 0
      : Math.round(
          VOICE_BAR_MAX * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.23)),
        ),
  );
}

const BARS = madeUpLevels(VOICE_BARS);
const LEVELS = madeUpLevels(24);

const ACTIONS: RoomPageActions = {
  ...STILL_FEATURES,
  voicePositionMs: () => 5 * SECOND_MS,
  voiceLevels: () => LEVELS,
  send: nothing,
  changeDraft: nothing,
  openSheet: nothing,
  closeSheet: nothing,
  askAnotherName: nothing,
  switchFilter: nothing,
  goToNewest: nothing,
  noteView: nothing,
  closeCard: nothing,
  tryAgain: nothing,
  openSettings: nothing,
  askLocationAgain: nothing,
  connectHere: nothing,
  goOn: nothing,
  openDebug: nothing,
};

const NOTICES: readonly Notice[] = [
  { code: "limit", sendLimit: 4, nextAtMs: 1_794_390_000_000 },
  { code: "roomChanged" },
  { code: "noMicrophone" },
  { code: "recordFailed" },
  { code: "notSent" },
  { code: "maybeSent" },
  { code: "serverFull" },
  { code: "notTaken" },
  { code: "playFailed" },
];

const ROW: MessageLine = {
  kind: "message",
  key: "memo",
  listKey: "memo",
  sender: "m2",
  isOwn: false,
  isHead: true,
  isDense: false,
  name: "Amber Fox",
  figure: 7,
  sentAtMs: 1_794_390_000_000,
  isTimeShown: true,
  text: "",
  voiceMs: 12 * SECOND_MS,
  voiceBars: BARS,
  voicePhase: "ready",
  state: null,
  stateSentence: null,
  tryAgainWord: null,
  beforeJoin: null,
};

const ROWS: readonly MessageLine[] = [
  ROW,
  { ...ROW, key: "loading", isHead: false, voicePhase: "loading" },
  { ...ROW, key: "playing", isHead: false, voicePhase: "playing" },
  { ...ROW, key: "paused", isHead: false, voicePhase: "paused" },
  { ...ROW, key: "gone", isHead: false, voicePhase: "gone" },
  { ...ROW, key: "own", isOwn: true, name: "Calm Heron" },
  {
    ...ROW,
    key: "ownPlaying",
    isOwn: true,
    isHead: false,
    voicePhase: "playing",
  },
  { ...ROW, key: "dense", isDense: true },
];

const useStyles = themedStyles((theme) => ({
  board: { gap: GALLERY_SPACE.sectionGap },
  section: { gap: COMPOSER_BOARD.sampleGap },
  frame: {
    alignSelf: "stretch",
    maxWidth: COMPOSER_BOARD.sampleWidth,
    borderWidth: GALLERY_SPACE.frameEdge,
    borderColor: theme.palette.rule,
    backgroundColor: theme.palette.paper,
  },
}));

function Sample({ children }: { readonly children: ReactNode }) {
  return <View style={useStyles().frame}>{children}</View>;
}

/** The recorder bar's states; the one that records counts from when the board was opened. */
function Bars() {
  const [openedAtMs] = useState(() => Date.now());
  const bars: readonly RecorderBarProps["bar"][] = [
    { phase: "starting" },
    { phase: "recording", startedAtMs: openedAtMs, maxMs: MAX_MS },
    { phase: "waiting", durationMs: 9 * SECOND_MS, bars: BARS, isAtMax: false },
    { phase: "waiting", durationMs: MAX_MS, bars: BARS, isAtMax: true },
    { phase: "sending", durationMs: 9 * SECOND_MS, bars: BARS },
  ];
  return bars.map((bar, i) => (
    <Sample key={String(i)}>
      <RecorderBar bar={bar} actions={ACTIONS} />
    </Sample>
  ));
}

/** The board. */
export function VoiceBoard() {
  const styles = useStyles();
  return (
    <View style={styles.board} testID="voice-board">
      <View style={styles.section}>
        <AppText variant="title">Recording</AppText>
        <Sample>
          <Composer
            composer={composerLook({
              draft: "",
              roomId: "1-1",
              connectionState: "connected",
              canRecord: true,
            })}
            actions={ACTIONS}
            draft=""
          />
        </Sample>
        <Bars />
      </View>
      <View style={styles.section}>
        <AppText variant="title">A memo in the conversation</AppText>
        <Sample>
          {ROWS.map((row) => (
            <MessageRow
              key={row.key}
              row={row}
              tryAgain={nothing}
              playVoice={nothing}
              seekVoice={nothing}
              voicePositionMs={ACTIONS.voicePositionMs}
            />
          ))}
        </Sample>
      </View>
      <View style={styles.section}>
        <AppText variant="title">What the member is told</AppText>
        {NOTICES.map((notice) => (
          <Sample key={notice.code}>
            <VoiceNotice notice={notice} actions={ACTIONS} />
          </Sample>
        ))}
      </View>
    </View>
  );
}
