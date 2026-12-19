/**
 * The room's polls for the chat screen: the open polls as the server last
 * told them, the final counts told lately, the reader's last answer filed as
 * a notice, and the ways to ask, vote and close. Every rule is `polls.ts`'s
 * and the keeper's; this only wires them to the client and to the room the
 * screen holds.
 *
 * The chat screen calls it before the hook that sends the first report, so
 * both subscriptions exist before the first room state's poll push. It holds
 * no clock: the panel keeps its own while it is shown (`usePanelClock`), so
 * the screen does not render on a timer.
 *
 * Lifecycle: the subscription ends when the screen unmounts or the client
 * changes.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  pollClosedEvent,
  type ClosedPoll,
  type PollsState,
  type RoomState,
} from "@proximity/shared/protocol";
import {
  NO_NOTICE,
  claimClose,
  POLLS_SOURCE,
  closeNotice,
  createNotice,
  fileAnswer,
  keepClosing,
  refreshNotice,
  releaseClose,
  voteNotice,
  type NoticeBook,
  type PollNotice,
} from "../lib/polls";
import { serverNowMs } from "../lib/serverClock";
import { closingsHeard, pollsHeard } from "../lib/silencedMembers";
import { useAppServices } from "./appServices";
import { useConnection } from "./useConnection";
import { useFeatureState } from "./useFeatureState";
import { useSilenced } from "./useSilenced";

/** How often the panel's times are brought up to date while it is shown. */
const CLOCK_MS = 1_000;

/** The room's polls and what the reader can do with them. */
export interface RoomPolls {
  /** The room's open polls, without those of whoever the reader has silenced; `null` with no room, or before the server has told them. */
  readonly state: PollsState | null;
  /** Every open poll of the room, silenced or not, for the log, which keeps its lines whole. */
  readonly told: PollsState | null;
  /** Final counts told lately, in any room; the panel shows its room's. */
  readonly closings: readonly ClosedPoll[];
  /** The reader's member key in the room; `null` with no room state. */
  readonly you: string | null;
  /** The reader's last answer, filed by room. */
  readonly notices: NoticeBook;
  /** Whether a request can be sent: a room, a client and a connection. */
  readonly canSend: boolean;
  /** Whether the reader's own `poll:create` is out. */
  readonly isAsking: boolean;
  /** The polls whose close, sent by the reader, is out; a second close of one of them is not sent. */
  readonly closing: ReadonlySet<string>;
  /** Asks the room a question. Resolves to whether the poll opened. */
  readonly ask: (
    question: string,
    answers: readonly string[],
  ) => Promise<boolean>;
  readonly vote: (pollId: string, answer: number) => void;
  readonly close: (pollId: string) => void;
}

/** The room's polls, for the room the screen holds. */
export function useRoomPolls(roomState: RoomState | null): RoomPolls {
  const told = useFeatureState(roomState, POLLS_SOURCE);
  const silenced = useSilenced(roomState);
  const state = useMemo(() => pollsHeard(told, silenced), [told, silenced]);
  const { client } = useAppServices();
  const connection = useConnection();
  const roomId = roomState?.room?.id ?? null;
  const you = roomState?.you ?? null;
  const [closings, setClosings] = useState<readonly ClosedPoll[]>([]);
  const [notices, setNotices] = useState<NoticeBook>(NO_NOTICE);
  const [isAsking, setIsAsking] = useState(false);
  // Read when an answer arrives: the room held then, and the state the wait is worked out from.
  const held = useRef({ state: told, you, roomId });
  held.current = { state: told, you, roomId };
  const requests = useRef(0);
  const [closing, setClosing] = useState<ReadonlySet<string>>(() => new Set());
  // The polls whose close is out, read at the press so that a second press before the next render is ignored too.
  const closingNow = useRef(new Set<string>());

  useEffect(() => {
    setNotices((book) => refreshNotice(book, { state: told, you }));
  }, [told, you]);

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    return client.on(pollClosedEvent.name, (poll) => {
      setClosings((kept) => keepClosing(kept, poll));
    });
  }, [client]);

  /** Numbers a request as it is sent, and files its answer when it comes. */
  const file = useCallback((sentRoomId: string) => {
    requests.current += 1;
    const request = requests.current;
    return (notice: PollNotice | null) => {
      setNotices((book) =>
        fileAnswer(book, {
          request,
          sentRoomId,
          heldRoomId: held.current.roomId,
          notice,
        }),
      );
    };
  }, []);

  const ask = useCallback(
    async (question: string, answers: readonly string[]) => {
      if (client === null || roomId === null) {
        return false;
      }
      const filed = file(roomId);
      setIsAsking(true);
      const outcome = await client.request("poll:create", {
        roomId,
        question,
        answers: [...answers],
      });
      setIsAsking(false);
      const notice = createNotice(outcome, held.current);
      filed(notice);
      return notice === null;
    },
    [client, roomId, file],
  );

  const vote = useCallback(
    (pollId: string, answer: number) => {
      if (client === null || roomId === null) {
        return;
      }
      const filed = file(roomId);
      void client
        .request("poll:vote", { roomId, pollId, answer })
        .then((outcome) => {
          filed(voteNotice(outcome));
        });
    },
    [client, roomId, file],
  );

  const close = useCallback(
    (pollId: string) => {
      if (
        client === null ||
        roomId === null ||
        !claimClose(closingNow.current, pollId)
      ) {
        return;
      }
      setClosing(new Set(closingNow.current));
      const filed = file(roomId);
      void client.request("poll:close", { roomId, pollId }).then((outcome) => {
        releaseClose(closingNow.current, pollId);
        setClosing(new Set(closingNow.current));
        filed(closeNotice(outcome));
      });
    },
    [client, roomId, file],
  );

  const closingsShown = useMemo(
    () => closingsHeard(closings, silenced),
    [closings, silenced],
  );

  return {
    state,
    told,
    closings: closingsShown,
    you,
    notices,
    canSend:
      client !== null && roomId !== null && connection?.state === "connected",
    isAsking,
    closing,
    ask,
    vote,
    close,
  };
}

/** The time by the server's clock, brought up to date every second for as long as the component that calls it is mounted. */
export function usePanelClock(): number {
  const connection = useConnection();
  const [phoneNowMs, setPhoneNowMs] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setPhoneNowMs(Date.now());
    }, CLOCK_MS);
    return () => {
      clearInterval(timer);
    };
  }, []);
  return serverNowMs(connection?.lastWelcome ?? null, phoneNowMs);
}
