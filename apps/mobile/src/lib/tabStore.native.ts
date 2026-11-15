/**
 * What a browser tab keeps across a reload, on a phone: an app in Expo Go is
 * not reloaded as a page is, so nothing is kept and nothing is read back.
 * The web build loads `tabStore.web.ts` in its place.
 *
 * Import it as `./tabStore`, with no extension and no suffix.
 */

/** Every key the tab keeps under. */
export const TAB_KEYS = {
  messageLog: "proximity.keptMessageLog",
  seenNicknames: "proximity.keptSeenNicknames",
} as const;

/** A key the tab keeps under. */
export type TabKey = (typeof TAB_KEYS)[keyof typeof TAB_KEYS];

/** Whether the tab keeps anything: on a phone, it does not. */
export const TAB_KEEPS = false;

/** What a read of the tab gave: its text, `null` when there is none or it failed, and whether it failed. */
export interface TabRead {
  readonly text: string | null;
  readonly isFailed: boolean;
}

/** On a phone, nothing is kept, and nothing fails. */
export const readTabChecked: (key: TabKey) => TabRead = () => ({
  text: null,
  isFailed: false,
});

/** On a phone, nothing is kept. */
export const readTab: (key: TabKey) => string | null = () => null;

/** On a phone, nothing is kept. */
export const writeTab: (key: TabKey, text: string | null) => void = () =>
  undefined;
