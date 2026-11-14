/**
 * Making a nickname at random: two words from short lists, such as "Quiet
 * Otter", from a source of random bytes handed in.
 *
 * It imports nothing from React Native or Expo, so it is tested on its own;
 * `nicknameStore.ts` hands in the platform's randomness and keeps the result.
 */

import { nicknameSchema } from "@proximity/shared/protocol";
import type { FillRandom } from "./randomString";

/** The first words of a nickname: 32 of them, so a byte's low 5 bits pick one evenly. */
const FIRST_WORDS = [
  "Amber",
  "Bold",
  "Brisk",
  "Calm",
  "Clever",
  "Cosy",
  "Crisp",
  "Daring",
  "Eager",
  "Fancy",
  "Gentle",
  "Glad",
  "Golden",
  "Happy",
  "Jolly",
  "Keen",
  "Kind",
  "Lively",
  "Lucky",
  "Merry",
  "Mellow",
  "Nimble",
  "Plucky",
  "Quick",
  "Quiet",
  "Rosy",
  "Silver",
  "Sunny",
  "Swift",
  "Tidy",
  "Witty",
  "Zesty",
] as const;

/** The second words of a nickname: 32 of them, so a byte's low 5 bits pick one evenly. */
const SECOND_WORDS = [
  "Badger",
  "Beaver",
  "Bison",
  "Crane",
  "Dolphin",
  "Falcon",
  "Ferret",
  "Finch",
  "Fox",
  "Gecko",
  "Heron",
  "Ibis",
  "Koala",
  "Lark",
  "Lemur",
  "Lynx",
  "Marten",
  "Moose",
  "Newt",
  "Otter",
  "Owl",
  "Panda",
  "Puffin",
  "Quail",
  "Raven",
  "Robin",
  "Seal",
  "Stoat",
  "Swan",
  "Tapir",
  "Walrus",
  "Wren",
] as const;

const WORD_MASK = 31;

/** A new nickname of two random words. */
export function makeNickname(fillRandom: FillRandom): string {
  const bytes = new Uint8Array(2);
  fillRandom(bytes);
  const first = FIRST_WORDS[(bytes[0] ?? 0) & WORD_MASK] ?? FIRST_WORDS[0];
  const second = SECOND_WORDS[(bytes[1] ?? 0) & WORD_MASK] ?? SECOND_WORDS[0];
  return `${first} ${second}`;
}

/**
 * The stored nickname when it is valid, otherwise a new one, with a flag
 * saying whether it is new and must be stored.
 */
export function storedOrNewNickname(
  stored: string | null,
  fillRandom: FillRandom,
): { readonly nickname: string; readonly isNew: boolean } {
  if (stored !== null && nicknameSchema.safeParse(stored).success) {
    return { nickname: stored, isNew: false };
  }
  return { nickname: makeNickname(fillRandom), isNew: true };
}

/** The stored nickname, as a loader finds it. */
export interface StoredNickname {
  readonly nickname: string;
  readonly isNew: boolean;
  /** Whether a new nickname was written to storage; `true` for one already stored. */
  readonly isStored: boolean;
}

/**
 * A loader of the stored nickname that makes and stores a new one the first
 * time, with its storage and randomness handed in.
 *
 * Callers that ask while a load is in flight share it, so two starts at first
 * open get one nickname, not two. Once a load has finished, the next call
 * reads storage again.
 */
export function createStoredNicknameLoader(sources: {
  readonly read: () => Promise<string | null>;
  readonly write: (nickname: string) => Promise<boolean>;
  readonly fillRandom: FillRandom;
}): () => Promise<StoredNickname> {
  let inFlight: Promise<StoredNickname> | null = null;

  async function load(): Promise<StoredNickname> {
    const { nickname, isNew } = storedOrNewNickname(
      await sources.read(),
      sources.fillRandom,
    );
    const isStored = isNew ? await sources.write(nickname) : true;
    return { nickname, isNew, isStored };
  }

  return () => {
    inFlight ??= load().finally(() => {
      inFlight = null;
    });
    return inFlight;
  };
}
