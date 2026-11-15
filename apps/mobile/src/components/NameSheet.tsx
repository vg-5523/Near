/**
 * The name sheet: a note on where names come from; the reader's figure,
 * large, and "You are … here." with the name in bold; the key that asks for
 * another name, and where the last request stands; then, under a rule, the
 * cuss filter's row.
 *
 * Where a request stands is drawn as a message's state is, a square and its
 * words under the key: on its way while the name is being asked for, may not
 * have arrived when the server did not answer in time, refused when it said
 * no. The key is off whenever another name may not be asked for, as when the
 * room allows no more.
 *
 * The filter's row is its present sentence and a secondary key with its
 * present word, and under them "could not be saved" when that applies. It
 * describes the filter as a choice about what the reader sees. It is absent
 * until the stored choice has been read.
 *
 * Delegates: how the sheet stands to `Sheet`, the figure to `Figure`, a
 * state square to `StateSquare`, the presses to `AppButton`, the sentences
 * to the wording module.
 */

import { View } from "react-native";
import type {
  FilterRow,
  NameSheetPart,
  RoomPageActions,
} from "../lib/roomPage";
import type { StateSquareKind } from "../lib/transcriptRows";
import { NAME_FIGURE, NAME_SHEET } from "../theme/parts/sheets";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, STROKE } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";
import { Figure } from "./Figure";
import { Sheet } from "./Sheet";
import { StateSquare } from "./StateSquare";

/** Props of `NameSheet`. */
export interface NameSheetProps {
  readonly name: NameSheetPart;
  readonly actions: RoomPageActions;
}

const useStyles = themedStyles((theme) => ({
  body: { paddingBottom: NAME_SHEET.footPad },
  big: {
    flexDirection: "row",
    alignItems: "center",
    gap: NAME_SHEET.bigGap,
    paddingTop: NAME_SHEET.bigPadTop,
    paddingBottom: NAME_SHEET.bigPadBottom,
    paddingHorizontal: PAGE.sheetSide,
  },
  // On Android a text in a row keeps the width of its words: its box shrinks.
  words: { flexShrink: 1 },
  act: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: NAME_SHEET.actGap,
    paddingTop: NAME_SHEET.actPadTop,
    paddingHorizontal: PAGE.sheetSide,
  },
  state: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: NAME_SHEET.stateGap,
    marginTop: NAME_SHEET.stateAbove,
    paddingTop: NAME_SHEET.statePadTop,
    paddingBottom: NAME_SHEET.statePadBottom,
    paddingHorizontal: PAGE.sheetSide,
  },
  rule: {
    marginTop: NAME_SHEET.filterAbove,
    borderTopWidth: STROKE.hair,
    borderTopColor: theme.palette.rule,
  },
  filter: {
    flexDirection: "row",
    alignItems: "center",
    gap: NAME_SHEET.actGap,
    paddingTop: NAME_SHEET.filterPadTop,
    paddingHorizontal: PAGE.sheetSide,
  },
  saveFailed: {
    marginTop: NAME_SHEET.savedAbove,
    paddingHorizontal: PAGE.sheetSide,
  },
}));

/** "You are … here.", with the name in bold where the sentence holds it. */
function NameSentence({ name }: { readonly name: string }) {
  const sentence = say("room.youAre", { nickname: name });
  const at = name === "" ? -1 : sentence.indexOf(name);
  if (at < 0) {
    return <AppText role="nameLarge">{sentence}</AppText>;
  }
  return (
    <AppText role="nameLarge">
      {sentence.slice(0, at)}
      <AppText role="nameLargeName">{name}</AppText>
      {sentence.slice(at + name.length)}
    </AppText>
  );
}

/** Where a request for another name stands, as a square and its words; `null` when there is nothing to say. */
function RequestState({ name }: { readonly name: NameSheetPart }) {
  const styles = useStyles();
  const shown = requestStateOf(name);
  if (shown === null) {
    return null;
  }
  return (
    <View style={styles.state} testID="another-result">
      <StateSquare kind={shown.square} />
      <View style={styles.words}>
        <AppText
          role={shown.square === "pending" ? "status" : "statusFailed"}
          variant={shown.square === "pending" ? "caption" : "body"}
        >
          {shown.words}
        </AppText>
      </View>
    </View>
  );
}

/** The square and the words for where a request stands; `null` when none is on its way and the last said nothing. */
function requestStateOf(
  name: NameSheetPart,
): { readonly square: StateSquareKind; readonly words: string } | null {
  if (name.isAsking) {
    return { square: "pending", words: say("name.asking") };
  }
  if (name.result === null) {
    return null;
  }
  return {
    square: name.result.tone === "warning" ? "notDelivered" : "refused",
    words: say(name.result.sentence),
  };
}

/** The cuss filter's row: what the choice is, the key that turns it, and whether the change could not be saved. */
function FilterChoiceRow({
  filter,
  switchFilter,
}: {
  readonly filter: FilterRow;
  readonly switchFilter: () => void;
}) {
  const styles = useStyles();
  return (
    <>
      <View style={styles.rule} />
      <View style={styles.filter}>
        <View style={styles.words}>
          <AppText role="strip" testID="cuss-filter-state">
            {say("cussFilter.state", { isOn: filter.isOn })}
          </AppText>
        </View>
        <AppButton
          label={say("cussFilter.toggle", { isOn: filter.isOn })}
          kind="secondary"
          onPress={switchFilter}
          testID="cuss-filter-toggle"
        />
      </View>
      {filter.isSaveFailed ? (
        <View style={styles.saveFailed}>
          <AppText role="stripStrong" testID="cuss-filter-save-failed">
            {say("cussFilter.saveFailed")}
          </AppText>
        </View>
      ) : null}
    </>
  );
}

/** The name sheet. */
export function NameSheet({ name, actions }: NameSheetProps) {
  const styles = useStyles();
  return (
    <Sheet
      title={<AppText variant="caption">{say("name.note")}</AppText>}
      close={actions.closeSheet}
      form="fit"
    >
      <View style={styles.body}>
        <View style={styles.big}>
          <Figure number={name.figure} size={NAME_FIGURE} />
          <View style={styles.words}>
            <NameSentence name={name.name} />
          </View>
        </View>
        <View style={styles.act}>
          <AppButton
            label={say("chat.another")}
            onPress={actions.askAnotherName}
            isDisabled={!name.canAsk}
            testID="another-nickname"
          />
        </View>
        <RequestState name={name} />
        {name.filter === null ? null : (
          <FilterChoiceRow
            filter={name.filter}
            switchFilter={actions.switchFilter}
          />
        )}
      </View>
    </Sheet>
  );
}
