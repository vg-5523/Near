/**
 * The reader's own page: who they are in this room, the key to another name,
 * and the filter that hides listed words in what they read.
 */

import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import type {
  FilterRow,
  NameSheetPart,
  RoomPageActions,
} from "../../lib/roomPage";
import { BRICK_PAGE, NAME_PAGE } from "../../theme/parts/brick";
import { BRICK_FIXED, BRICK_YOU } from "../../theme/tokens";
import { say } from "../../wording";
import { BrickKey } from "./BrickKey";
import { BrickText } from "./BrickText";
import { FullPage } from "./FullPage";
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
  trackOn: { backgroundColor: BRICK_YOU.face, alignItems: "flex-end" },
  block: {
    width: NAME_PAGE.blockWidth,
    height: NAME_PAGE.blockHeight,
    backgroundColor: BRICK_FIXED.white,
  },
  blockOn: { backgroundColor: BRICK_FIXED.ink },
});

/** The word filter and its switch. */
function Filter({
  filter: { isOn, isSaveFailed },
  switchFilter,
}: {
  readonly filter: FilterRow;
  readonly switchFilter: () => void;
}) {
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
      <View style={[styles.track, isOn ? styles.trackOn : null]}>
        <View style={[styles.block, isOn ? styles.blockOn : null]} />
      </View>
    </Pressable>
  );
}

/** The reader's own page. */
export function NamePage({
  name: { name, figure, canAsk, request, filter },
  actions,
  bottomInset,
}: NamePageProps) {
  return (
    <FullPage
      title={say("name.title")}
      close={actions.closeSheet}
      bottomInset={bottomInset}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.reader}>
          <PersonTile
            figure={figure}
            isReader
            size={196}
            figureSize={118}
            isWide
          />
          <View style={styles.words}>
            <BrickText role="strong" color={BRICK_FIXED.ink}>
              {say("name.youAre")}
            </BrickText>
            <BrickText role="ownName" color={BRICK_FIXED.ink} testID="own-name">
              {name}
            </BrickText>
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
        {filter === null ? null : (
          <Filter filter={filter} switchFilter={actions.switchFilter} />
        )}
      </ScrollView>
    </FullPage>
  );
}
