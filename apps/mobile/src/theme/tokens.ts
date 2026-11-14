/**
 * Every colour, size and spacing the app uses.
 *
 * It is the only file in the app where a colour is written. Components take
 * their look from here, so the whole look changes in one place.
 *
 * Extend: add a token here, then use it by name.
 */

/** The app's colours. */
export const colors = {
  background: "#ffffff",
  surface: "#f2f4f7",
  text: "#101828",
  textMuted: "#475467",
  primary: "#1d4ed8",
  primaryText: "#ffffff",
  disabled: "#98a2b3",
  border: "#d0d5dd",
  warning: "#b54708",
  warningSurface: "#fffaeb",
  danger: "#b42318",
  success: "#067647",
} as const;

/** Spacing, in density-independent pixels. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

/** Text sizes, in density-independent pixels. */
export const fontSize = {
  caption: 12,
  body: 15,
  title: 22,
} as const;

/** Corner radii, in density-independent pixels. */
export const radius = {
  sm: 6,
  md: 10,
} as const;

/** The widest a screen's content grows, so a wide browser window stays readable. */
export const maxContentWidth = 640;

/** The tallest a multiline field grows before it scrolls, in density-independent pixels. */
export const maxFieldHeight = 132;

/** The smallest touch target, in density-independent pixels. */
export const minTouchSize = 44;

/** Text weights. */
export const fontWeight = {
  strong: "600",
} as const;

/** Border widths, in density-independent pixels. */
export const borderWidth = {
  thin: 1,
} as const;

/** How opaque a control is while it is pressed. */
export const pressedOpacity = 0.8;

/** The tallest the chat screen's member list grows before it scrolls, in density-independent pixels. */
export const maxMemberListHeight = 96;
