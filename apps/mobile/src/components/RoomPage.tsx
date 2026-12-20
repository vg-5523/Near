/**
 * The room page: one decided value, `RoomPageModel`, drawn by placing each of
 * its parts, and the callbacks they call. It holds no rule.
 *
 * Each part it places is handed its part of the model, whole, and the
 * actions, and beyond those only the extra its place needs: the top bar the
 * polls key as its third key, the conversation the height of the stack over
 * its foot, the stack its three places, the composer the draft, a pile which
 * of the two it is, a sheet the page's bottom inset, which it stands over,
 * and the first screen both insets, as two numbers, since it lies over them.
 * A part is placed only while its part of the model stands;
 * one whose part is always `null` today is placed the day its part has a
 * form, with no change here.
 *
 * The page, from the top: the top bar; the conversation, or the page with no
 * room, or the page of a room that ended, with the head's pile at its top
 * left, the standing strip over its top from where the top bar's keys begin,
 * and the stack over its foot; the
 * composer, or the recorder bar in its place while there is a recording, with
 * what there is to tell about voice memos over either. The first screen, while it stands, lies over all of it. An open
 * sheet is the layer over the page: the members sheet, the name sheet, or a
 * sheet round the polls panel's body, which the screen hands in as
 * `pollsPanel` and is placed only while the polls are open.
 *
 * Owns: where each part stands on the page, and the stack's height as last
 * laid out.
 */

import { useState, type ReactElement, type ReactNode } from "react";
import { View } from "react-native";
import type {
  PageInsets,
  RoomPageActions,
  RoomPageModel,
} from "../lib/roomPage";
import { POLLS_BODY } from "../theme/parts/page";
import { themedStyles } from "../theme/themedStyles";
import { PAGE } from "../theme/tokens";
import { say } from "../wording";
import { BeforeRoomPage } from "./BeforeRoomPage";
import { ChangeCard } from "./ChangeCard";
import { Composer } from "./Composer";
import { IntroPage } from "./IntroPage";
import { MembersSheet } from "./MembersSheet";
import { NameSheet } from "./NameSheet";
import { NewMessagesKey } from "./NewMessagesKey";
import { Overlay } from "./Overlay";
import { PageFrame } from "./PageFrame";
import { Pile } from "./Pile";
import { PollsKey } from "./PollsKey";
import { RecorderBar } from "./RecorderBar";
import { RoomEndedPage } from "./RoomEndedPage";
import { Sheet } from "./Sheet";
import { StandingStrip } from "./StandingStrip";
import { TopBar } from "./TopBar";
import { Transcript } from "./Transcript";
import { VoiceNotice } from "./VoiceNotice";

/** Props of `RoomPage`. */
export interface RoomPageProps {
  readonly model: RoomPageModel;
  readonly actions: RoomPageActions;
  /** What the reader has written and not sent. */
  readonly draft: string;
  /** The polls panel's body, placed in a sheet while the polls are open. */
  readonly pollsPanel: ReactNode;
  readonly insets: PageInsets;
}

const useStyles = themedStyles(() => ({
  main: { flex: 1, overflow: "hidden" },
  headPile: { position: "absolute", top: 0, left: 0 },
  // From where the top bar's keys begin, as the mockup's band does, so the
  // room's line stays in sight beside the strip.
  strip: { position: "absolute", top: 0, left: PAGE.keysLeft, right: 0 },
  overlay: { position: "absolute", bottom: 0, left: 0, right: 0 },
  intro: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
  // The polls panel's body has no side inset of its own: it takes the name
  // sheet's sides here.
  pollsBody: {
    flex: 1,
    paddingTop: POLLS_BODY.padTop,
    paddingHorizontal: PAGE.sheetSide,
  },
}));

/**
 * What `draw` draws of `part`, or `null` while the part does not stand.
 * Generic, so a part whose type is only `null` today reads the same.
 */
function placed<P>(
  part: P,
  draw: (part: NonNullable<P>) => ReactElement,
): ReactElement | null {
  return part === null || part === undefined ? null : draw(part);
}

/** The open sheet, as the layer over the page, `bottomInset` clear at its foot; `null` with none open. */
function openSheet(
  model: RoomPageModel,
  actions: RoomPageActions,
  pollsPanel: ReactNode,
  bottomInset: number,
  styles: ReturnType<typeof useStyles>,
): ReactElement | null {
  switch (model.open) {
    case null:
      return null;
    case "members":
      return placed(model.members, (members) => (
        <MembersSheet
          members={members}
          actions={actions}
          bottomInset={bottomInset}
        />
      ));
    case "name":
      return placed(model.name, (name) => (
        <NameSheet name={name} actions={actions} bottomInset={bottomInset} />
      ));
    case "polls":
      return (
        <Sheet
          title={say("polls.key")}
          close={actions.closeSheet}
          form="tall"
          bottomInset={bottomInset}
        >
          <View style={styles.pollsBody}>{pollsPanel}</View>
        </Sheet>
      );
    case "shout":
    case "react":
    case "reactions":
      // This look has no page to shout or react from, and no key that opens one.
      return null;
  }
}

/** The room page. */
export function RoomPage({
  model,
  actions,
  draft,
  pollsPanel,
  insets,
}: RoomPageProps) {
  const styles = useStyles();
  const [footInset, setFootInset] = useState(0);
  return (
    <PageFrame
      insets={insets}
      openDebug={actions.openDebug}
      over={openSheet(model, actions, pollsPanel, insets.bottom, styles)}
    >
      {placed(model.bar, (bar) => (
        <TopBar
          bar={bar}
          actions={actions}
          thirdKey={placed(model.pollsKey, (pollsKey) => (
            <PollsKey pollsKey={pollsKey} actions={actions} />
          ))}
        />
      ))}
      <View style={styles.main}>
        {placed(model.transcript, (transcript) => (
          <Transcript
            transcript={transcript}
            actions={actions}
            footInset={footInset}
          />
        ))}
        {placed(model.beforeRoom, (beforeRoom) => (
          <BeforeRoomPage beforeRoom={beforeRoom} actions={actions} />
        ))}
        {placed(model.roomEnded, (roomEnded) => (
          <RoomEndedPage roomEnded={roomEnded} actions={actions} />
        ))}
        {placed(model.piles, (piles) => (
          <View style={styles.headPile} pointerEvents="box-none">
            <Pile piles={piles} end="head" actions={actions} />
          </View>
        ))}
        {placed(model.strip, (strip) => (
          <View style={styles.strip} pointerEvents="box-none">
            <StandingStrip strip={strip} actions={actions} />
          </View>
        ))}
        {placed(model.overlay, (overlay) => (
          <View style={styles.overlay} pointerEvents="box-none">
            <Overlay
              overlay={overlay}
              actions={actions}
              pile={placed(model.piles, (piles) => (
                <Pile piles={piles} end="foot" actions={actions} />
              ))}
              newMessages={placed(overlay.newBelow, (newBelow) => (
                <NewMessagesKey newBelow={newBelow} actions={actions} />
              ))}
              card={placed(overlay.card, (card) => (
                <ChangeCard card={card} actions={actions} />
              ))}
              onHeight={setFootInset}
            />
          </View>
        ))}
      </View>
      {placed(model.voice.notice, (notice) => (
        <VoiceNotice notice={notice} actions={actions} />
      ))}
      {model.voice.bar === null ? (
        <Composer composer={model.composer} actions={actions} draft={draft} />
      ) : (
        <RecorderBar bar={model.voice.bar} actions={actions} />
      )}
      {placed(model.intro, (intro) => (
        <View style={styles.intro}>
          <IntroPage
            intro={intro}
            actions={actions}
            topInset={insets.top}
            bottomInset={insets.bottom}
          />
        </View>
      ))}
    </PageFrame>
  );
}
