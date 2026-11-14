/**
 * The room's polls for the chat screen: the open polls as the server last
 * told them, the final counts told in this room lately, the time by the
 * server's clock, and the ways to ask, vote and close, each with the notice
 * of its last outcome. Every rule is `polls.ts`'s and the keeper's; this only
 * wires them to the client and to the room the screen holds.
 *
 * The chat screen calls it before the hook that sends the first report, so
 * both subscriptions exist before the first room state's poll push.
 *
 * Lifecycle: the subscription and the clock's interval end when the screen
 * unmounts or the client changes; no answer changes anything after that.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  MIN_POLL_ANSWERS,
  pollClosedEvent,
  type ClosedPoll,
  type PollsState,
  type RoomState,
} from "@proximity/shared/protocol";
import {
  POLLS_SOURCE,
  closeNotice,
  createNotice,
  keepClosing,
  serverNowMs,
  shownClosings,
  voteNotice,
  type PollNotice,
  type ReceivedClosing,
} from "../lib/polls";
import { useAppServices } from "./appServices";
import { useConnection } from "./useConnection";
import { useFeatureState } from "./useFeatureState";

/** How often the times shown are brought up to date. */
const CLOCK_MS = 1_000;

/** The room's polls and what the reader can do with them. */
export interface RoomPolls {
  /** The room's open polls; `null` with no room, or before the server has told them. */
  readonly state: PollsState | null;
  /** Final counts told in this room within the poll length, oldest first. */
  readonly closed: readonly ClosedPoll[];
  /** The time now, by the server's clock. */
  readonly nowMs: number;
  /** The reader's member key in the room; `null` with no room state. */
  readonly you: string | null;
  /** What the reader was told of their last request in this room; `null` when it went through. */
  readonly notice: PollNotice | null;
  /** Whether a request can be sent: a room, a client and a connection. */
  readonly canSend: boolean;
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
  const state = useFeatureState(roomState, POLLS_SOURCE);
  const { client } = useAppServices();
  const connection = useConnection();
  const roomId = roomState?.room?.id ?? null;
  const you = roomState?.you ?? null;
  const [closings, setClosings] = useState<readonly ReceivedClosing[]>([]);
  const [notice, setNotice] = useState<{
    readonly roomId: string;
    readonly notice: PollNotice | null;
  } | null>(null);
  const [phoneNowMs, setPhoneNowMs] = useState(() => Date.now());
  const lastWelcome = connection?.lastWelcome ?? null;
  const nowMs = serverNowMs(lastWelcome, phoneNowMs);
  const held = useRef({ state, you, lastWelcome });
  held.current = { state, you, lastWelcome };

  useEffect(() => {
    if (client === null) {
      return undefined;
    }
    return client.on(pollClosedEvent.name, (poll) => {
      const receivedAtMs = serverNowMs(
        client.snapshot().lastWelcome,
        Date.now(),
      );
      setClosings((kept) => keepClosing(kept, poll, receivedAtMs));
    });
  }, [client]);

  useEffect(() => {
    const timer = setInterval(() => {
      setPhoneNowMs(Date.now());
    }, CLOCK_MS);
    return () => {
      clearInterval(timer);
    };
  }, []);

  const ask = useCallback(
    async (question: string, answers: readonly string[]) => {
      if (client === null || roomId === null) {
        return false;
      }
      const outcome = await client.request("poll:create", {
        roomId,
        question,
        answers: [...answers],
      });
      const now = serverNowMs(held.current.lastWelcome, Date.now());
      const told = createNotice(outcome, held.current, now, MIN_POLL_ANSWERS);
      setNotice({ roomId, notice: told });
      return told === null;
    },
    [client, roomId],
  );

  const vote = useCallback(
    (pollId: string, answer: number) => {
      if (client === null || roomId === null) {
        return;
      }
      void client
        .request("poll:vote", { roomId, pollId, answer })
        .then((outcome) => {
          setNotice({ roomId, notice: voteNotice(outcome) });
        });
    },
    [client, roomId],
  );

  const close = useCallback(
    (pollId: string) => {
      if (client === null || roomId === null) {
        return;
      }
      void client.request("poll:close", { roomId, pollId }).then((outcome) => {
        setNotice({ roomId, notice: closeNotice(outcome) });
      });
    },
    [client, roomId],
  );

  return {
    state,
    closed: shownClosings(
      closings,
      roomId,
      nowMs,
      state?.limits.pollLengthMs ?? 0,
    ),
    nowMs,
    you,
    notice: notice !== null && notice.roomId === roomId ? notice.notice : null,
    canSend:
      client !== null && roomId !== null && connection?.state === "connected",
    ask,
    vote,
    close,
  };
}
