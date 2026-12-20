/**
 * The page with no room: where the reader stands, in a headline, and a wall
 * of empty places with their own brick in it. It is the page while the app is
 * looking, when nobody is near, when it has no position to go by, and when a
 * room has ended. With nobody near it also says how many people are about, as
 * a band (`NearbyBand.tsx`). The page of a reader who is paused is laid out as
 * this one is (`PausedPage.tsx`).
 */

import { memo, useMemo, type ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated from "react-native-reanimated";
import type {
  BeforeRoomKey,
  BeforeRoomPart,
  BeforeRoomSentence,
} from "../../lib/beforeRoomPage";
import type { NearbyBand as NearbyBandName } from "@proximity/shared/protocol";
import { comersByPlace, type Comer } from "../../lib/forming";
import type { MemberEntry, RoomPageActions } from "../../lib/roomPage";
import type { RoomEndedPart } from "../../lib/roomChange";
import {
  LONG_HEADLINE,
  PLACES,
  SMALL_PAGE,
  NO_ROOM,
} from "../../theme/parts/brick";
import { FORMING, MOTION_EVERY_MS } from "../../theme/parts/motion";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { Move, useSearch } from "./Move";
import { NearbyBand } from "./NearbyBand";
import { PersonTile } from "./PersonTile";
import { useGround } from "./useGround";

/** Props of `NoRoomPage`. */
export interface NoRoomPageProps {
  readonly part: BeforeRoomPart | RoomEndedPart;
  /** How many other people are about; `null` when the page does not say. */
  readonly nearby: NearbyBandName | null;
  readonly actions: RoomPageActions;
}

/** The figure in the wall of a reader with no room, who has none of their own yet. */
export const NOBODY_YET = 7;

/** The space between two places, and the page's side. */
const GAP = 4;
const SIDE = 22;

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingTop: NO_ROOM.contentPadTop,
    paddingBottom: NO_ROOM.contentPadBottom,
  },
  words: { paddingHorizontal: SIDE, gap: NO_ROOM.wordsGap },
  space: { flexGrow: 1, minHeight: NO_ROOM.spaceMinHeight },
  places: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GAP,
    paddingHorizontal: SIDE,
  },
  place: {
    borderWidth: NO_ROOM.placeBorder,
    borderColor: BRICK_FIXED.quietKey,
  },
  /** Over the place and its edge. */
  comer: {
    position: "absolute",
    left: -NO_ROOM.placeBorder,
    top: -NO_ROOM.placeBorder,
  },
  key: { paddingHorizontal: NO_ROOM.keyPadX, paddingTop: NO_ROOM.keyPadTop },
});

/** How many places from the reader's own a place is, across and down. */
function placesAway(place: number): number {
  const [row, column] = [
    Math.floor(place / PLACES.across),
    place % PLACES.across,
  ];
  const [ownRow, ownColumn] = [
    Math.floor(PLACES.reader / PLACES.across),
    PLACES.reader % PLACES.across,
  ];
  return Math.abs(row - ownRow) + Math.abs(column - ownColumn);
}

/** Nobody coming. */
const NOBODY: ReadonlyMap<number, Comer<MemberEntry>> = new Map();

/**
 * The wall of empty places, with the reader's brick in it unless the app has
 * no place for them. While the app looks for a room the places light up one
 * ring after another, outward from the reader; as a room forms its people's
 * bricks fall into them.
 */
function Places({
  figure,
  isPlaced,
  isOut = false,
  isLooking,
  comers = NOBODY,
  width,
  rows,
}: {
  readonly figure: number;
  readonly isPlaced: boolean;
  /** Whether the reader's brick is hollow: they have stepped out. */
  readonly isOut?: boolean;
  readonly isLooking: boolean;
  readonly comers?: ReadonlyMap<number, Comer<MemberEntry>>;
  readonly width: number;
  readonly rows: number;
}) {
  const search = useSearch(isLooking);
  const side = Math.floor(
    (width - 2 * SIDE - (PLACES.across - 1) * GAP) / PLACES.across,
  );
  return (
    <View style={styles.places} aria-hidden testID="places">
      {Array.from({ length: PLACES.across * rows }, (_, i) => {
        if (i === PLACES.reader && isPlaced) {
          return isOut ? (
            <View key={i} style={[styles.place, { width: side, height: side }]}>
              <View style={styles.comer}>
                <PersonTile figure={figure} isReader isAway size={side} />
              </View>
            </View>
          ) : (
            <PersonTile key={i} figure={figure} isReader size={side} />
          );
        }
        const comer = comers.get(i);
        return (
          <Animated.View
            key={i}
            style={[
              styles.place,
              { width: side, height: side },
              search === null
                ? null
                : [
                    search,
                    { animationDelay: placesAway(i) * MOTION_EVERY_MS.ring },
                  ],
            ]}
          >
            {comer === undefined ? null : (
              <Move way="drop" delayMs={comer.delayMs} style={styles.comer}>
                <PersonTile
                  figure={comer.person.figure}
                  isReader={false}
                  isAway={comer.person.isAway}
                  size={side}
                />
              </Move>
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}

/** The key that mends what is wrong: the phone's settings, or asking for the location again. */
function MendKey({
  name,
  actions,
}: {
  readonly name: BeforeRoomKey;
  readonly actions: RoomPageActions;
}) {
  const isSettings = name === "openSettings";
  return (
    <View style={styles.key}>
      <BrickKey
        look="go"
        size="large"
        word={say(isSettings ? "settings.open" : "app.retry")}
        isDisabled={name === "askingLocationAgain"}
        onPress={isSettings ? actions.openSettings : actions.askLocationAgain}
        testID="before-room-key"
      />
    </View>
  );
}

/** The sentences under the headline. */
function sentencesOf(part: NoRoomPageProps["part"]): readonly string[] {
  const { headline, sub, connection } = part;
  const why =
    headline === "chat.noRoom" || headline === "change.roomEnded"
      ? [say("chat.noRoom.why")]
      : [];
  const also: readonly (BeforeRoomSentence | null)[] = [sub];
  return [
    ...why,
    ...also.flatMap((code) =>
      code === null || code === "chat.noRoom" ? [] : [say(code)],
    ),
    ...(connection === null ? [] : [say(connection.sentence)]),
  ];
}

/** A headline and the sentences under it, over the wall, with what stands at the foot. Another headline comes up in the last one's place. */
export function StandingPage({
  headline,
  sentences,
  places,
  children,
  testID,
}: {
  readonly headline: string;
  readonly sentences: readonly string[];
  readonly places: Omit<Parameters<typeof Places>[0], "width" | "rows">;
  readonly children?: ReactNode;
  readonly testID: string;
}) {
  const window = useWindowDimensions();
  const isShort = window.height < SMALL_PAGE.height;
  return (
    <ScrollView
      style={[styles.page, { backgroundColor: useGround().bar }]}
      contentContainerStyle={styles.content}
      testID={testID}
    >
      <Move key={headline} way="rise" style={styles.words}>
        <BrickText
          role={
            headline.length > LONG_HEADLINE
              ? "headlineLong"
              : isShort || window.width < SMALL_PAGE.width
                ? "headlineNarrow"
                : "headline"
          }
          color={BRICK_FIXED.white}
          isHeading
          testID="state-headline"
        >
          {headline}
        </BrickText>
        {sentences.map((sentence) => (
          <BrickText
            key={sentence}
            role="band"
            color={BRICK_FIXED.onInkSoft}
            testID="state-sub"
          >
            {sentence}
          </BrickText>
        ))}
      </Move>
      <View style={styles.space} />
      <Places
        {...places}
        width={Math.min(window.width, PLACES.widest)}
        rows={isShort ? PLACES.rowsShort : PLACES.rows}
      />
      <View style={styles.space} />
      {children}
    </ScrollView>
  );
}

function NoRoomPageView({ part, nearby, actions }: NoRoomPageProps) {
  const isEnded = "was" in part;
  const isLost =
    !isEnded && (part.state === "refused" || part.state === "noPosition");
  return (
    <StandingPage
      headline={
        part.headline === "chat.noRoom"
          ? say("chat.noRoom.head")
          : say(part.headline)
      }
      sentences={sentencesOf(part)}
      places={{
        figure: isEnded ? part.was.figure : NOBODY_YET,
        isPlaced: !isLost,
        isLooking: !isEnded && part.state === "looking",
      }}
      testID={isEnded ? "room-ended" : "before-room"}
    >
      {nearby === null ? null : <NearbyBand nearby={nearby} />}
      {isEnded || part.key === null ? null : (
        <MendKey name={part.key} actions={actions} />
      )}
    </StandingPage>
  );
}

/** The page with no room. */
export const NoRoomPage = memo(NoRoomPageView);

/** The wall as a room forms for a reader who was alone: its people's bricks fall in around the reader's own. */
export const FormingPage = memo(function FormingPage({
  members,
  figure,
}: {
  readonly members: readonly MemberEntry[];
  /** The reader's figure in the room. */
  readonly figure: number;
}) {
  const isShort = useWindowDimensions().height < SMALL_PAGE.height;
  const comers = useMemo(
    () =>
      comersByPlace(
        members.filter(({ isReader }) => !isReader),
        PLACES.across * (isShort ? PLACES.rowsShort : PLACES.rows),
        FORMING,
      ),
    [members, isShort],
  );
  return (
    <StandingPage
      headline={say("chat.forming.head")}
      sentences={[say("chat.forming.why")]}
      places={{ figure, isPlaced: true, isLooking: false, comers }}
      testID="room-forming"
    />
  );
});
