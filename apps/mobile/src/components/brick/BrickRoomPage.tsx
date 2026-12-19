/**
 * The room page: a room's bar, its conversation and the message box, or the
 * page for whoever has no room, with a page over them when one is open. It
 * draws the model and passes on what is pressed; it decides nothing.
 */

import { useMemo, useRef, type ReactElement } from "react";
import { Pressable, StyleSheet, View, type HostInstance } from "react-native";
import { useKeyboardInset } from "../../hooks/useKeyboardInset";
import { usePollBook } from "../../hooks/usePollBook";
import { MotionContext, useReducedMotion } from "../../hooks/useReducedMotion";
import type { RoomPageWiring } from "../../hooks/useRoomPage";
import { readerFirst } from "../../lib/memberList";
import { ROOM_PAGE } from "../../theme/parts/brick";
import { DEBUG_CORNER, PAGE_GREATEST_WIDTH } from "../../theme/parts/page";
import { BRICK_YOU } from "../../theme/tokens";
import { Conversation } from "./Conversation";
import { LandingPage } from "./LandingPage";
import { MembersPage } from "./MembersPage";
import { MessageBox } from "./MessageBox";
import { NamePage } from "./NamePage";
import { NoRoomPage } from "./NoRoomPage";
import { ChangeCard, NewBelow, StandingStrip, VoiceCard } from "./Notices";
import { PollContext, type PollsHere } from "./pollContext";
import { PollsPage } from "./PollsPage";
import { RecordBand } from "./RecordBand";
import { RoomBar } from "./RoomBar";
import { useGround } from "./useGround";

/** Props of `BrickRoomPage`. */
export interface BrickRoomPageProps {
  readonly wiring: RoomPageWiring;
  /** What the page holds clear at its foot, for the phone's own bar. */
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  around: { flex: 1, alignItems: "center" },
  column: { flex: 1, width: "100%", maxWidth: PAGE_GREATEST_WIDTH },
  page: { flex: 1 },
  main: { flex: 1, overflow: "hidden" },
  corner: {
    position: "absolute",
    left: 0,
    width: ROOM_PAGE.cornerWidth,
    height: DEBUG_CORNER.height,
  },
  over: { position: "absolute", left: 0, right: 0 },
});

/** The page open over the room, if any. */
function OpenPage({
  wiring: { model, actions, pollsPanel },
  here,
  bottomInset,
}: {
  readonly wiring: RoomPageWiring;
  readonly here: PollsHere;
  readonly bottomInset: number;
}): ReactElement | null {
  switch (model.open) {
    case null:
      return null;
    case "members":
      return model.members === null ? null : (
        <MembersPage
          members={{
            ...model.members,
            members: readerFirst(model.members.members),
          }}
          actions={actions}
          bottomInset={bottomInset}
        />
      );
    case "name":
      return model.name === null ? null : (
        <NamePage
          name={model.name}
          actions={actions}
          bottomInset={bottomInset}
        />
      );
    case "polls":
      return pollsPanel === null ? null : (
        <PollsPage
          panel={pollsPanel}
          here={here}
          close={actions.closeSheet}
          bottomInset={bottomInset}
        />
      );
  }
}

/** What stands between the top of the page and the message box. */
function Main({
  wiring: { model, actions },
}: {
  readonly wiring: RoomPageWiring;
}) {
  const { transcript, beforeRoom, roomEnded, strip } = model;
  const noRoom = roomEnded ?? beforeRoom;
  return (
    <>
      {strip === null ? null : (
        <StandingStrip strip={strip} actions={actions} />
      )}
      <View style={styles.main}>
        {transcript === null ? null : (
          <Conversation transcript={transcript} actions={actions} />
        )}
        {noRoom === null ? null : (
          <NoRoomPage part={noRoom} actions={actions} />
        )}
      </View>
    </>
  );
}

/** What stands at the foot: what there is to tell, and the message box or the recording. */
function Foot({
  wiring: { model, actions, draft },
}: {
  readonly wiring: RoomPageWiring;
}) {
  const { overlay, voice, bar, composer } = model;
  const reader = bar?.nameKey ?? null;
  return (
    <>
      {overlay?.newBelow == null ? null : (
        <NewBelow count={overlay.newBelow} actions={actions} />
      )}
      {overlay?.card == null ? null : (
        <ChangeCard
          card={overlay.card}
          figure={reader?.figure ?? 0}
          actions={actions}
        />
      )}
      {voice.notice === null ? null : (
        <VoiceCard notice={voice.notice} actions={actions} />
      )}
      {voice.bar === null ? (
        <MessageBox
          composer={composer}
          actions={actions}
          draft={draft}
          reader={reader}
        />
      ) : (
        <RecordBand bar={voice.bar} actions={actions} />
      )}
    </>
  );
}

/** The room page. */
export function BrickRoomPage({ wiring, bottomInset }: BrickRoomPageProps) {
  const { model, actions, pollsPanel } = wiring;
  const frame = useRef<HostInstance>(null);
  const keyboard = useKeyboardInset(frame);
  const ground = useGround();
  const book = usePollBook(pollsPanel, model.open === "polls");
  const readerFigure = model.bar?.nameKey.figure ?? 0;
  const { openSheet } = actions;
  const here = useMemo<PollsHere>(
    () => ({
      book,
      readerFigure,
      openPolls: () => {
        openSheet("polls");
      },
    }),
    [book, readerFigure, openSheet],
  );
  const people = model.members?.members;
  const wall = useMemo(() => readerFirst(people ?? []), [people]);
  const foot = Math.max(bottomInset, keyboard.bottom);
  return (
    <MotionContext value={useReducedMotion()}>
      <PollContext value={here}>
        <View
          ref={frame}
          style={[styles.around, { backgroundColor: ground.bar }]}
        >
          <View style={styles.column}>
            <View
              style={[
                styles.page,
                {
                  paddingTop: keyboard.top,
                  paddingBottom: model.intro === null ? foot : 0,
                  backgroundColor:
                    model.voice.bar === null ? ground.bar : BRICK_YOU.face,
                },
              ]}
            >
              {model.intro === null ? (
                <>
                  {model.bar === null ? null : (
                    <RoomBar
                      bar={model.bar}
                      members={wall}
                      call={book.call}
                      actions={actions}
                    />
                  )}
                  <Main wiring={wiring} />
                  <Foot wiring={wiring} />
                </>
              ) : (
                <LandingPage
                  intro={model.intro}
                  actions={actions}
                  bottomInset={bottomInset}
                />
              )}
            </View>
            {model.bar === null ? (
              <Pressable
                style={[styles.corner, { top: keyboard.top }]}
                onLongPress={actions.openDebug}
                accessible={false}
                focusable={false}
                importantForAccessibility="no-hide-descendants"
                accessibilityElementsHidden
                aria-hidden
                testID="debug-corner"
              />
            ) : null}
            {model.open === null ? null : (
              <View
                style={[
                  styles.over,
                  { top: keyboard.top, bottom: keyboard.bottom },
                ]}
              >
                <OpenPage
                  wiring={wiring}
                  here={here}
                  bottomInset={bottomInset}
                />
              </View>
            )}
          </View>
        </View>
      </PollContext>
    </MotionContext>
  );
}
