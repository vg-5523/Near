/**
 * The reader's own page: who they are in this room, the key to another name
 * and how many changes are left, the way into a pause, and the filter that
 * hides listed words in what they read.
 */

import type { Renames } from "@proximity/shared/protocol";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import type {
  FilterRow,
  NameSheetPart,
  RoomPageActions,
} from "../../lib/roomPage";
import { BRICK_PAGE, NAME_PAGE } from "../../theme/parts/brick";
import { MOTION_MS } from "../../theme/parts/motion";
import { BRICK_FIXED, BRICK_YOU } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { FullPage } from "./FullPage";
import { Move, useGliding } from "./Move";
import { PauseBand } from "./PauseBand";
import { PersonTile } from "./PersonTile";

/** Props of `NamePage`. */
export interface NamePageProps {
  readonly name: NameSheetPart;
  readonly actions: RoomPageActions;
  readonly bottomInset: number;
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingTop: NAME_PAGE.contentPadTop },
  reader: { marginHorizontal: BRICK_PAGE.wideSide },
  words: {
    backgroundColor: BRICK_YOU.face,
    paddingHorizontal: NAME_PAGE.wordsPadX,
    paddingTop: NAME_PAGE.wordsPadTop,
    paddingBottom: NAME_PAGE.wordsPadBottom,
  },
  note: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingTop: NAME_PAGE.notePadTop,
  },
  key: {
    paddingHorizontal: NAME_PAGE.keyPadX,
    paddingTop: NAME_PAGE.keyPadTop,
    paddingBottom: NAME_PAGE.keyPadBottom,
  },
  request: {
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingBottom: NAME_PAGE.requestPadBottom,
  },
  changes: {
    flexDirection: "row",
    alignItems: "center",
    gap: NAME_PAGE.changesGap,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingBottom: NAME_PAGE.changesPadBottom,
  },
  change: {
    width: NAME_PAGE.change,
    height: NAME_PAGE.change,
    borderWidth: NAME_PAGE.changeBorder,
    borderColor: BRICK_YOU.face,
    backgroundColor: BRICK_YOU.face,
  },
  changeUsed: {
    borderColor: BRICK_FIXED.onInkLine,
    backgroundColor: "transparent",
  },
  changesWords: {
    flexShrink: 1,
    paddingLeft: NAME_PAGE.changesWordsPadLeft,
    paddingTop: NAME_PAGE.changesWordsPadTop,
  },
  space: { flexGrow: 1 },
  filter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: NAME_PAGE.filterGap,
    backgroundColor: BRICK_FIXED.closed,
    paddingHorizontal: BRICK_PAGE.wideSide,
    paddingVertical: NAME_PAGE.filterPadY,
  },
  filterWords: { flex: 1, gap: NAME_PAGE.filterWordsGap },
  track: {
    width: NAME_PAGE.trackWidth,
    height: NAME_PAGE.trackHeight,
    padding: NAME_PAGE.trackPad,
    backgroundColor: BRICK_FIXED.onInkLine,
  },
  trackOn: { backgroundColor: BRICK_YOU.face },
  block: {
    width: NAME_PAGE.blockWidth,
    height: NAME_PAGE.blockHeight,
    backgroundColor: BRICK_FIXED.white,
  },
  blockOn: {
    backgroundColor: BRICK_FIXED.ink,
    transform: [
      {
        translateX: NAME_PAGE.blockTravel,
      },
    ],
  },
  blockOff: { transform: [{ translateX: 0 }] },
});

/** The word filter and its switch. */
function Filter({
  filter: { isOn, isSaveFailed },
  switchFilter,
}: {
  readonly filter: FilterRow;
  readonly switchFilter: () => void;
}) {
  const slides = useGliding(
    ["transform", "backgroundColor"],
    MOTION_MS.slide,
    true,
  );
  const colours = useGliding(["backgroundColor"], MOTION_MS.slide);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={say("cussFilter.title")}
      accessibilityState={{ checked: isOn }}
      onPress={switchFilter}
      style={styles.filter}
      testID="cuss-filter-toggle"
    >
      <View style={styles.filterWords}>
        <BrickText role="strong" color={BRICK_FIXED.white}>
          {say("cussFilter.title")}
        </BrickText>
        <BrickText role="note" color={BRICK_FIXED.onInkSoft}>
          {say("cussFilter.note")}
        </BrickText>
        {isSaveFailed ? (
          <BrickText
            role="note"
            color={BRICK_YOU.face}
            testID="cuss-filter-save-failed"
          >
            {say("cussFilter.saveFailed")}
          </BrickText>
        ) : null}
      </View>
      <Animated.View
        style={[styles.track, isOn ? styles.trackOn : null, colours]}
      >
        <Animated.View
          style={[
            styles.block,
            isOn ? styles.blockOn : styles.blockOff,
            slides,
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

/** One name change: a yellow square until it is used, then a hollow one. */
function Change({ isLeft }: { readonly isLeft: boolean }) {
  const colours = useGliding(
    ["backgroundColor", "borderColor"],
    MOTION_MS.slide,
  );
  return (
    <Animated.View
      style={[styles.change, isLeft ? null : styles.changeUsed, colours]}
    />
  );
}

/** How many name changes the reader has left in this room. */
function ChangesLeft({
  renames: { left, allowed },
}: {
  readonly renames: Renames;
}) {
  return (
    <View
      style={styles.changes}
      accessible
      accessibilityLabel={say("name.changesLeft", { left })}
      accessibilityLiveRegion="polite"
    >
      {allowed > NAME_PAGE.changesMost
        ? null
        : Array.from({ length: allowed }, (_, i) => (
            <Change key={i} isLeft={i < left} />
          ))}
      <View style={styles.changesWords}>
        <BrickText
          role="strong"
          color={BRICK_FIXED.white}
          testID="changes-left"
        >
          {say("name.changesLeft", { left })}
        </BrickText>
      </View>
    </View>
  );
}

/** The reader's own page. */
export function NamePage({
  name: { name, figure, canAsk, renames, request, filter },
  actions,
  bottomInset,
}: NamePageProps) {
  const [atFirst] = useState(name);
  return (
    <FullPage
      title={say("name.title")}
      close={actions.closeSheet}
      bottomInset={bottomInset}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.reader}>
          <PersonTile
            key={name}
            figure={figure}
            isReader
            size={196}
            figureSize={118}
            isWide
            buildAfterMs={name === atFirst ? MOTION_MS.pageIn / 2 : 0}
          />
          <View style={styles.words}>
            <BrickText role="strong" color={BRICK_FIXED.ink}>
              {say("name.youAre")}
            </BrickText>
            <Move key={name} way="rise" isNew={name !== atFirst}>
              <BrickText
                role="ownName"
                color={BRICK_FIXED.ink}
                testID="own-name"
              >
                {name}
              </BrickText>
            </Move>
          </View>
        </View>
        <View style={styles.note}>
          <BrickText role="body" color={BRICK_FIXED.onInkSoft}>
            {say("name.note")}
          </BrickText>
        </View>
        <View style={styles.key}>
          <BrickKey
            look="go"
            size="large"
            word={say("chat.another")}
            isDisabled={!canAsk}
            onPress={actions.askAnotherName}
            testID="another-nickname"
          />
        </View>
        {renames === null ? null : <ChangesLeft renames={renames} />}
        {request === null ? null : (
          <View style={styles.request} accessibilityLiveRegion="polite">
            <BrickText
              role="strong"
              color={BRICK_FIXED.white}
              testID="another-result"
            >
              {say(request.sentence)}
            </BrickText>
          </View>
        )}
        <View style={styles.space} />
        <PauseBand pause={actions.pause} />
        {filter === null ? null : (
          <Filter filter={filter} switchFilter={actions.switchFilter} />
        )}
      </ScrollView>
    </FullPage>
  );
}
