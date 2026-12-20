/**
 * The room page's wiring: every hook the page needs, called in one order, and
 * the page's model made from what they hold, with the actions its parts call.
 *
 * The order is what the hooks' subscriptions rely on: the room state before
 * the position keeper, so a reply always has a room state to go to; the polls
 * before the first report, so their subscription exists before the first
 * room state's push of polls; the messages after the room state; the cuss
 * filter once, so its `hide` is the one rule every text a member wrote is
 * drawn with, the polls panel's included. The page's own record of what was
 * not heard and its clock come after them all.
 *
 * The model is kept from the previous one through `nextRoomPage`, so a part
 * whose own inputs did not change is the same object and a part drawn from it
 * is not drawn again; every input keeps its identity while nothing of it
 * changed, and the nickname hook's answer is handed in by its fields. The
 * actions are the same object while the room, the client and the filter's
 * choice stay the same: the draft is read at a press from a ref, never from
 * the render, so a key press makes no new actions and a second press of Send
 * before the next render finds the draft already taken.
 *
 * What is open over the page is held with the room it was opened in, and is
 * closed whenever the room id changes, to none or to another: a sheet left
 * open never shows again in the next room. The draft stays through a change
 * of room. Where the conversation's list stands is held from the list's word,
 * and the list is sent to the newest at a change of room that is not a merge
 * (`useListHold`). The settings key is offered only where the platform can
 * open phone settings; browser location retry is separate. While the first
 * screen stands the position keeper is held until the reader goes on. Retry
 * sends again from the original line through `useRoomMessages`.
 *
 * A pause is the screen's, which takes this page away whole while it lasts
 * (`usePause`); the page only holds the key to it.
 *
 * Owns: the draft, which sheet is open and who is picked in it, and the order
 * of the hooks.
 * Delegates: every decision about the page to `roomPage.ts`, sending to
 * `useRoomMessages`, the record of what was not heard to `useListening`, the
 * clock to `usePageClock`, the record of what changed and its card's Close to
 * `useRoomChange`, where the list stands to `useListHold`.
 * Lifecycle: every subscription is its hook's, and ends with the page.
 */

import { useCallback, useMemo, useRef, useState } from "react";
import type { WordHider } from "../lib/cussFilter";
import { canAskLocationAgain } from "../lib/devicePermission";
import type { SeenNicknames } from "../lib/memberList";
import { canOpenSettings, openSettings } from "../lib/openSettings";
import {
  nextRoomPage,
  type OpenSheet,
  type RoomPageActions,
  type RoomPageModel,
  type RoomPageResult,
} from "../lib/roomPage";
import type { RoomLife } from "../lib/roomLife";
import { useAnotherNickname } from "./useAnotherNickname";
import { useConnection } from "./useConnection";
import { useCussFilter } from "./useCussFilter";
import { useFirstScreen } from "./useFirstScreen";
import { useListening } from "./useListening";
import { useOpenDebug } from "./useOpenDebug";
import { usePageClock } from "./usePageClock";
import { usePositionKeeper } from "./usePositionKeeper";
import { useRoomChange } from "./useRoomChange";
import { useRoomMessages } from "./useRoomMessages";
import { useRoomPolls, type RoomPolls } from "./useRoomPolls";
import { useRoomState } from "./useRoomState";
import { useSeenNicknames } from "./useSeenNicknames";
import { useRoomLife } from "./useRoomLife";
import { useShouts } from "./useShouts";
import { useSilencing } from "./useSilencing";
import { useListHold } from "./useTranscriptFollow";
import { useVoice } from "./useVoice";

/** What the polls panel's body is drawn from, whole, in the room the page holds. */
export interface PollsPanelInputs {
  readonly polls: RoomPolls;
  readonly roomId: string;
  readonly seen: SeenNicknames;
  /** The one rule the page's cuss filter gives. */
  readonly hide: WordHider;
}

/** The room page, wired. */
export interface RoomPageWiring {
  readonly model: RoomPageModel;
  readonly actions: RoomPageActions;
  /** What the reader has written and not sent. */
  readonly draft: string;
  /** What the polls panel's body is drawn from; `null` with no room. */
  readonly pollsPanel: PollsPanelInputs | null;
  readonly life: RoomLife;
  /** The message the open page is about; `null` while that page is not open. */
  readonly about: AboutMessage | null;
}

/** A message a page is opened about. */
export interface AboutMessage {
  readonly messageId: string;
  /** The reaction that was held; `null` for none. */
  readonly emoji: string | null;
}

/** A sheet the reader opened, and the room it was opened in. */
interface OpenedSheet {
  readonly roomId: string | null;
  readonly sheet: OpenSheet | null;
  /** The member picked in the members sheet; `null` with none. */
  readonly picked: string | null;
  readonly about: AboutMessage | null;
}

/** The sheet open in the room held, with the member picked in it, and what opens or closes one; another room has none open. */
function useOpenedSheet(roomId: string | null): {
  readonly open: OpenSheet | null;
  readonly picked: string | null;
  readonly about: AboutMessage | null;
  readonly actions: Pick<
    RoomPageActions,
    "openSheet" | "openMessage" | "closeSheet" | "pickMember"
  >;
} {
  const none: OpenedSheet = { roomId, sheet: null, picked: null, about: null };
  const [opened, setOpened] = useState(none);
  if (opened.roomId !== roomId) {
    setOpened(none);
  }
  const actions = useMemo(
    () => ({
      openSheet: (sheet: OpenSheet) => {
        setOpened({ roomId, sheet, picked: null, about: null });
      },
      openMessage: (
        sheet: "react" | "reactions",
        messageId: string,
        emoji: string | null,
      ) => {
        setOpened({
          roomId,
          sheet,
          picked: null,
          about: { messageId, emoji },
        });
      },
      closeSheet: () => {
        setOpened({ roomId, sheet: null, picked: null, about: null });
      },
      pickMember: (picked: string | null) => {
        // Who reacted stays open under the band of the one who is picked from it.
        setOpened((was) =>
          was.sheet === "reactions"
            ? { ...was, picked }
            : { roomId, sheet: "members", picked, about: null },
        );
      },
    }),
    [roomId],
  );
  const { sheet, picked, about } = opened.roomId === roomId ? opened : none;
  return { open: sheet, picked, about, actions };
}

/** What the reader has written and not sent, and the ways to change it and to send it by `send`, which clears it when taken. */
function useDraft(send: (text: string) => boolean): {
  readonly draft: string;
  readonly actions: Pick<RoomPageActions, "send" | "changeDraft">;
} {
  const [draft, setDraft] = useState("");
  // The draft as last changed, read and cleared at the press of Send.
  const draftNow = useRef("");
  const actions = useMemo(() => {
    const changeDraft = (text: string) => {
      draftNow.current = text;
      setDraft(text);
    };
    return {
      changeDraft,
      send: () => {
        if (send(draftNow.current)) {
          changeDraft("");
        }
      },
    };
  }, [send]);
  return { draft, actions };
}

/** An action with nothing behind it yet; no part offers its key. */
function nothing() {
  // Use it here is not built.
}

/** The room page's model, actions, draft and polls, from the app's services, with the way into a pause. */
export function useRoomPage(pause: () => void): RoomPageWiring {
  const connection = useConnection();
  const { roomState, replies } = useRoomState();
  const polls = useRoomPolls(roomState);
  const { state: shouts, shout } = useShouts(roomState);
  const { life, lightTold } = useRoomLife(roomState);
  const firstScreen = useFirstScreen();
  const {
    status: reportStatus,
    askAgain,
    isAskingAgain,
  } = usePositionKeeper(replies, firstScreen.stands);
  const roomId = roomState?.room?.id ?? null;
  const { entries, send, tryAgain, markVoiceGone } = useRoomMessages(
    roomState,
    polls.told,
    lightTold,
  );
  const voice = useVoice(roomState, entries, markVoiceGone);
  const another = useAnotherNickname(roomId);
  const seen = useSeenNicknames(roomState);
  const { hide, choice, toggle } = useCussFilter();
  const openDebug = useOpenDebug();
  const { draft, actions: draftActions } = useDraft(send);
  const { open, picked, about, actions: sheetActions } = useOpenedSheet(roomId);
  const { inputs: silence, silence: silenceMember } = useSilencing(
    roomState,
    picked,
  );
  const { change, closeCard } = useRoomChange(roomState, entries);
  const listening = useListening(entries);
  const nowMs = usePageClock(
    roomState?.room?.beganAtMs ?? null,
    connection?.lastWelcome ?? null,
  );
  const previous = useRef<RoomPageResult | null>(null);
  const rowsNow = useCallback(
    () => previous.current?.model.transcript?.rows ?? [],
    [],
  );
  const { hold, noteView, goToNewest } = useListHold(
    roomId,
    roomState?.mergedFrom ?? [],
    rowsNow,
  );
  const connectionState = connection?.state ?? null;
  const { canAsk, isAsking, result, ask } = another;

  const model = useMemo(() => {
    const next = nextRoomPage(previous.current, {
      connectionState,
      roomState,
      reportStatus,
      entries,
      seen,
      hide,
      listening,
      another: { canAsk, isAsking, result },
      filter: choice,
      polls: polls.state,
      draft,
      nowMs,
      open,
      list: hold,
      canAskLocationAgain,
      isAskingLocationAgain: isAskingAgain,
      canOpenSettings,
      cues: null,
      roomName: roomState?.room?.callSign ?? null,
      isBeforeQuestion: firstScreen.stands,
      change,
      voice: voice.inputs,
      silence,
      shouts,
    });
    previous.current = next;
    return next.model;
  }, [
    connectionState,
    roomState,
    reportStatus,
    entries,
    seen,
    hide,
    listening,
    canAsk,
    isAsking,
    result,
    choice,
    polls.state,
    draft,
    nowMs,
    open,
    change,
    hold,
    isAskingAgain,
    firstScreen.stands,
    voice.inputs,
    silence,
    shouts,
  ]);

  const actions = useMemo<RoomPageActions>(
    () => ({
      ...draftActions,
      ...sheetActions,
      silenceMember,
      shout,
      pause,
      askAnotherName: ask,
      switchFilter: toggle,
      goToNewest,
      noteView,
      closeCard,
      tryAgain,
      ...voice.actions,
      openSettings,
      askLocationAgain: askAgain,
      connectHere: nothing,
      goOn: firstScreen.goOn,
      openDebug,
    }),
    [
      draftActions,
      tryAgain,
      sheetActions,
      silenceMember,
      shout,
      pause,
      ask,
      toggle,
      openDebug,
      goToNewest,
      noteView,
      closeCard,
      askAgain,
      firstScreen.goOn,
      voice.actions,
    ],
  );

  return {
    model,
    actions,
    draft,
    pollsPanel: roomId === null ? null : { polls, roomId, seen, hide },
    life,
    about,
  };
}
