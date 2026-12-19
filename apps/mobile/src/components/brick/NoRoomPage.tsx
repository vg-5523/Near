/**
 * The page with no room: where the reader stands, in a headline, and a wall
 * of empty places with their own brick in it. It is the page while the app is
 * looking, when nobody is near, when it has no position to go by, and when a
 * room has ended.
 */

import { memo } from "react";
import {
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import type {
  BeforeRoomKey,
  BeforeRoomPart,
  BeforeRoomSentence,
} from "../../lib/beforeRoomPage";
import type { RoomPageActions } from "../../lib/roomPage";
import type { RoomEndedPart } from "../../lib/roomChange";
import {
  LONG_HEADLINE,
  PLACES,
  SMALL_PAGE,
  NO_ROOM,
} from "../../theme/parts/brick";
import { BRICK_FIXED } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { PersonTile } from "./PersonTile";
import { useGround } from "./useGround";

/** Props of `NoRoomPage`. */
export interface NoRoomPageProps {
  readonly part: BeforeRoomPart | RoomEndedPart;
  readonly actions: RoomPageActions;
}

/** The figure in the wall of a reader with no room, who has none of their own yet. */
const NOBODY_YET = 7;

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
  key: { paddingHorizontal: NO_ROOM.keyPadX, paddingTop: NO_ROOM.keyPadTop },
});

/** The wall of empty places, with the reader's brick in it, hollow when the app has no place for them. */
function Places({
  figure,
  isPlaced,
  width,
  rows,
}: {
  readonly figure: number;
  readonly isPlaced: boolean;
  readonly width: number;
  readonly rows: number;
}) {
  const side = Math.floor(
    (width - 2 * SIDE - (PLACES.across - 1) * GAP) / PLACES.across,
  );
  return (
    <View style={styles.places} aria-hidden testID="places">
      {Array.from({ length: PLACES.across * rows }, (_, i) =>
        i === PLACES.reader && isPlaced ? (
          <PersonTile key={i} figure={figure} isReader size={side} />
        ) : (
          <View key={i} style={[styles.place, { width: side, height: side }]} />
        ),
      )}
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

function NoRoomPageView({ part, actions }: NoRoomPageProps) {
  const window = useWindowDimensions();
  const isShort = window.height < SMALL_PAGE.height;
  const isEnded = "was" in part;
  const headline =
    part.headline === "chat.noRoom"
      ? say("chat.noRoom.head")
      : say(part.headline);
  const isLost =
    !isEnded && (part.state === "refused" || part.state === "noPosition");
  return (
    <ScrollView
      style={[styles.page, { backgroundColor: useGround().bar }]}
      contentContainerStyle={styles.content}
      testID={isEnded ? "room-ended" : "before-room"}
    >
      <View style={styles.words}>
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
        {sentencesOf(part).map((sentence) => (
          <BrickText
            key={sentence}
            role="band"
            color={BRICK_FIXED.onInkSoft}
            testID="state-sub"
          >
            {sentence}
          </BrickText>
        ))}
      </View>
      <View style={styles.space} />
      <Places
        figure={isEnded ? part.was.figure : NOBODY_YET}
        isPlaced={!isLost}
        width={Math.min(window.width, PLACES.widest)}
        rows={isShort ? PLACES.rowsShort : PLACES.rows}
      />
      <View style={styles.space} />
      {isEnded || part.key === null ? null : (
        <MendKey name={part.key} actions={actions} />
      )}
    </ScrollView>
  );
}

/** The page with no room. */
export const NoRoomPage = memo(NoRoomPageView);
