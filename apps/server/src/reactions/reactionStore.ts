/**
 * The reactions on the newest messages of every room, and how fast each
 * member changes theirs (`docs/specs/015-reactions.md`).
 *
 * A message is known by its id, with who was in its room as it was delivered
 * (its audience) and nothing else: never its text, nor its sender. It is
 * forgotten when `keptMessages` newer ones have come, or when its room ends
 * with nobody going on elsewhere.
 *
 * Owns: all of it. Invariant: a member has at most one reaction on a message,
 * and an emoji nobody has on it any more is not there.
 */

import type { Reaction, MessageReactions } from "@proximity/shared/protocol";

/** How much is kept and how fast a member may change their reactions. */
export interface ReactionSettings {
  /** The newest messages of a room that can be reacted to: as many as an app shows. */
  readonly keptMessages: number;
  /** The most changes a member may make within `windowMs`. */
  readonly changeLimit: number;
  readonly windowMs: number;
}

/** The spec's values. */
export const REACTION_SETTINGS: ReactionSettings = Object.freeze({
  keptMessages: 300,
  changeLimit: 20,
  windowMs: 30_000,
});

/** Somebody in a room, as the room lists them. */
interface Present {
  readonly memberKey: string;
}

interface KnownMessage {
  /** The room's own list as the message was delivered, shared by every message until somebody comes or goes. */
  readonly audience: readonly Present[];
  /** Who has which emoji, in the order they put it there. */
  readonly emojiByMember: Map<string, string>;
}

function wasThere(message: KnownMessage, memberKey: string): boolean {
  return message.audience.some((present) => present.memberKey === memberKey);
}

function reactionsOf({ emojiByMember }: KnownMessage): readonly Reaction[] {
  const byEmoji = new Map<string, string[]>();
  for (const [memberKey, emoji] of emojiByMember) {
    const memberKeys = byEmoji.get(emoji);
    if (memberKeys === undefined) {
      byEmoji.set(emoji, [memberKey]);
    } else {
      memberKeys.push(memberKey);
    }
  }
  return [...byEmoji].map(([emoji, memberKeys]) => ({ emoji, memberKeys }));
}

/** What a change of a reaction did. */
export interface ReactionChange {
  readonly reactions: readonly Reaction[];
  /** Who was there for the message, in the room still or not. */
  readonly audience: readonly string[];
}

/** One server's reactions. */
export class ReactionStore {
  readonly #settings: ReactionSettings;
  readonly #rooms = new Map<string, Map<string, KnownMessage>>();
  readonly #changedAtMs = new Map<string, readonly number[]>();

  constructor(settings: ReactionSettings = REACTION_SETTINGS) {
    this.#settings = settings;
  }

  /** Records that the message was delivered to `audience`. */
  delivered(
    roomId: string,
    messageId: string,
    audience: readonly Present[],
  ): void {
    const messages = this.#rooms.get(roomId) ?? new Map<string, KnownMessage>();
    this.#rooms.set(roomId, messages);
    messages.set(messageId, { audience, emojiByMember: new Map() });
    this.#cut(messages);
  }

  /** The room's messages go on in `intoRoomId`, ahead of those it has; with `null` they are forgotten. */
  roomEnded(roomId: string, intoRoomId: string | null): void {
    const ended = this.#rooms.get(roomId);
    this.#rooms.delete(roomId);
    if (ended === undefined || intoRoomId === null) {
      return;
    }
    const messages = new Map([
      ...ended,
      ...(this.#rooms.get(intoRoomId) ?? new Map<string, KnownMessage>()),
    ]);
    this.#rooms.set(intoRoomId, messages);
    this.#cut(messages);
  }

  /** Whether the member was there for a message of the room with this id. */
  has(roomId: string, messageId: string, memberKey: string): boolean {
    const message = this.#rooms.get(roomId)?.get(messageId);
    return message !== undefined && wasThere(message, memberKey);
  }

  /** Whether the member has made `changeLimit` changes within the window. */
  isTooFast(memberKey: string, nowMs: number): boolean {
    return this.#changes(memberKey, nowMs).length >= this.#settings.changeLimit;
  }

  /**
   * Sets the member's one reaction on a message, or takes it back with
   * `null`. Returns `null` when nothing changed, and then nothing is counted.
   */
  set(
    change: {
      readonly roomId: string;
      readonly messageId: string;
      readonly memberKey: string;
      readonly emoji: string | null;
    },
    nowMs: number,
  ): ReactionChange | null {
    const { roomId, messageId, memberKey, emoji } = change;
    const message = this.#rooms.get(roomId)?.get(messageId);
    if (
      message === undefined ||
      (message.emojiByMember.get(memberKey) ?? null) === emoji
    ) {
      return null;
    }
    message.emojiByMember.delete(memberKey);
    if (emoji !== null) {
      message.emojiByMember.set(memberKey, emoji);
    }
    this.#changedAtMs.set(memberKey, [
      ...this.#changes(memberKey, nowMs),
      nowMs,
    ]);
    return {
      reactions: reactionsOf(message),
      audience: message.audience.map((present) => present.memberKey),
    };
  }

  /** The reactions on every message of the room the member was there for, those with none left out. */
  seenBy(roomId: string, memberKey: string): readonly MessageReactions[] {
    return [...(this.#rooms.get(roomId) ?? [])]
      .filter(
        ([, message]) =>
          message.emojiByMember.size > 0 && wasThere(message, memberKey),
      )
      .map(([messageId, message]) => ({
        messageId,
        reactions: reactionsOf(message),
      }));
  }

  /** Forgets the times of changes that count no more. */
  forgetExpired(nowMs: number): void {
    for (const memberKey of this.#changedAtMs.keys()) {
      if (this.#changes(memberKey, nowMs).length === 0) {
        this.#changedAtMs.delete(memberKey);
      }
    }
  }

  #changes(memberKey: string, nowMs: number): readonly number[] {
    return (this.#changedAtMs.get(memberKey) ?? []).filter(
      (atMs) => nowMs - atMs < this.#settings.windowMs,
    );
  }

  #cut(messages: Map<string, KnownMessage>): void {
    for (const messageId of messages.keys()) {
      if (messages.size <= this.#settings.keptMessages) {
        return;
      }
      messages.delete(messageId);
    }
  }
}
