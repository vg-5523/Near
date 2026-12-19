/**
 * The sizes of the voice memo parts: the recorder bar in the composer's
 * place, and the notice over it. Neither is in the mockups.
 */

/** The bar that stands in the composer's place while there is a recording. */
export const RECORDER_BAR = {
  padX: 12,
  padY: 6,
  gap: 8,
} as const;

/** The notice over the composer. */
export const VOICE_NOTICE = {
  padX: 12,
  padY: 8,
  gap: 10,
} as const;
