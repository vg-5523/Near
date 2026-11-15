/**
 * The name sheet: a note on where names come from; the reader's figure,
 * large, and "You are … here." with the name in bold; the key that asks for
 * another name, and where the last request stands; then, under a rule, the
 * cuss filter's row.
 *
 * Where a request stands is drawn as a message's state is, a state line
 * under the key, from the model's `request`. The key is off whenever another
 * name may not be asked for, as when the room allows no more. It stands at
 * the row's right, where the mockup puts it across from the change slots,
 * which are not drawn yet.
 *
 * The filter's row is its present sentence and a secondary key with its
 * present word, and under them "could not be saved" when that applies. It
 * describes the filter as a choice about what the reader sees. It is absent
 * until the stored choice has been read.
 *
 * Delegates: how the sheet stands to `Sheet`, the figure to `Figure`, where
 * a request stands to `StateLine`, the presses to `AppButton`, the sentences
 * to the wording module, cutting the sentence round the name to
 * `sentenceParts`.
 */

import { View } from "react-native";
import { sentenceParts } from "../lib/nameKeyForm";
import type {
  FilterRow,
  NameRequest,
  NameSheetPart,
  RoomPageActions,
} from "../lib/roomPage";
import { NAME_FIGURE, NAME_SHEET } from "../theme/parts/sheets";
import { themedStyles } from "../theme/themedStyles";
import { PAGE, STROKE } from "../theme/tokens";
import { say } from "../wording";
import { AppButton } from "./AppButton";
import { AppText } from "./AppText";
import { Figure } from "./Figure";
import { Sheet } from "./Sheet";
import { StateLine } from "./StateLine";

/** Props of `NameSheet`. */
export interface NameSheetProps {
  readonly name: NameSheetPart;
  readonly actions: RoomPageActions;
  /** The page's bottom inset, which the sheet's foot stands above. */
  readonly bottomInset: number;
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
  request: {
    marginTop: NAME_SHEET.stateAbove,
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
  const parts = sentenceParts(say("room.youAre", { nickname: name }), name);
  if (!parts.isNamed) {
    return <AppText role="nameLarge">{parts.sentence}</AppText>;
  }
  return (
    <AppText role="nameLarge">
      {parts.before}
      <AppText role="nameLargeName">{name}</AppText>
      {parts.after}
    </AppText>
  );
}

/** Where a request for another name stands, under the key; nothing when the model says nothing. */
function RequestLine({ request }: { readonly request: NameRequest | null }) {
  const styles = useStyles();
  if (request === null) {
    return null;
  }
  return (
    <View style={styles.request}>
      <StateLine
        state={request.state}
        sentence={say(request.sentence)}
        testID="another-result"
      />
    </View>
  );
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
export function NameSheet({ name, actions, bottomInset }: NameSheetProps) {
  const styles = useStyles();
  return (
    <Sheet
      title={<AppText variant="caption">{say("name.note")}</AppText>}
      close={actions.closeSheet}
      form="fit"
      bottomInset={bottomInset}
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
        <RequestLine request={name.request} />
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
