/**
 * The reactions on the messages the reader was there for
 * (`docs/specs/015-reactions.md`): kept as the server tells them, and counted
 * for the reader without those of anybody they silenced.
 */

import type { MessageReactions, Reaction } from "@proximity/shared/protocol";
import type { RequestOutcome } from "./socketClient";

/** The most kinds of reaction under a message; the page of who reacted has them all (spec 015 rule 4). */
export const MOST_CHIPS = 3;

/** Every message's reactions, by message id; a message with none is not there. */
export type ReactionBook = ReadonlyMap<string, readonly Reaction[]>;

/** Nobody has reacted to anything. */
export const NO_REACTIONS: ReactionBook = new Map();

/** The book as the server tells it whole. */
export function toldReactions(
  messages: readonly MessageReactions[],
): ReactionBook {
  return new Map(
    messages.map(({ messageId, reactions }) => [messageId, reactions]),
  );
}

/** The book with one message's reactions as they are now. */
export function changedReactions(
  book: ReactionBook,
  { messageId, reactions }: MessageReactions,
): ReactionBook {
  const next = new Map(book);
  if (reactions.length === 0) {
    next.delete(messageId);
  } else {
    next.set(messageId, reactions);
  }
  return next;
}

/** The emoji `memberKey` reacted with; `null` for none. */
export function reactionOf(
  reactions: readonly Reaction[],
  memberKey: string,
): string | null {
  return (
    reactions.find(({ memberKeys }) => memberKeys.includes(memberKey))?.emoji ??
    null
  );
}

/** The reactions with `memberKey`'s set to `emoji`, or taken back with `null`. */
export function withReaction(
  reactions: readonly Reaction[],
  memberKey: string,
  emoji: string | null,
): readonly Reaction[] {
  if (reactionOf(reactions, memberKey) === emoji) {
    return reactions;
  }
  const others = reactions.map((reaction) => ({
    emoji: reaction.emoji,
    memberKeys: reaction.memberKeys.filter((key) => key !== memberKey),
  }));
  const next =
    emoji === null
      ? others
      : others.some((reaction) => reaction.emoji === emoji)
        ? others.map((reaction) =>
            reaction.emoji === emoji
              ? { emoji, memberKeys: [...reaction.memberKeys, memberKey] }
              : reaction,
          )
        : [...others, { emoji, memberKeys: [memberKey] }];
  return next.filter(({ memberKeys }) => memberKeys.length > 0);
}

/**
 * The reactions the reader is shown on a message: without those of anybody
 * silenced, most first, and of two with as many the earlier first.
 */
export function reactionsShown(
  reactions: readonly Reaction[],
  silenced: ReadonlySet<string>,
): readonly Reaction[] {
  return reactions
    .map(({ emoji, memberKeys }) => ({
      emoji,
      memberKeys: memberKeys.filter((key) => !silenced.has(key)),
    }))
    .filter(({ memberKeys }) => memberKeys.length > 0)
    .sort((a, b) => b.memberKeys.length - a.memberKeys.length);
}

/** Why a reaction did not go through, as the wording module names it. */
export type ReactionFault =
  | "reaction.offline"
  | "reaction.notAnswered"
  | "reaction.tooFast"
  | "reaction.gone"
  | "reaction.notEmoji"
  | "reaction.notTaken";

/** What to tell the reader of a reaction they sent; `null` when it went through. */
export function reactionFaultOf(
  outcome: RequestOutcome<"reaction:set">,
): ReactionFault | null {
  if (!outcome.isDelivered) {
    return "reaction.notAnswered";
  }
  if (outcome.reply.ok) {
    return null;
  }
  switch (outcome.reply.code) {
    case "TOO_FAST":
      return "reaction.tooFast";
    case "WRONG_ROOM":
    case "NO_SUCH_MESSAGE":
      return "reaction.gone";
    case "NOT_EMOJI":
      return "reaction.notEmoji";
    case "INVALID_PAYLOAD":
    case "UNKNOWN_REQUEST":
    case "INTERNAL":
      return "reaction.notTaken";
  }
}
