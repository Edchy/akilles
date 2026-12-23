/**
 * How tall a line each font needs, as a share of its size, so iOS never cuts
 * the tops off its letters. iOS keeps the foot of a line too short for its
 * font and cuts what rises above it — the tops of a 7.5 set in a rounded face on a
 * line exactly its size. Measured from the fonts by `art/font-lines.py`: the
 * font's descent plus its tallest letter or figure, and a hair more.
 * Used by `Text` (components/text.tsx); a font missing here is left alone.
 */
export const LINE: Record<string, number> = {
  BarlowCondensed_500Medium: 0.937,
  BarlowCondensed_700Bold: 0.95,
  BarlowCondensed_800ExtraBold: 0.957,
  InstrumentSerif_400Regular: 1.078,
  InstrumentSerif_400Regular_Italic: 1.078,
};
