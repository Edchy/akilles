import { createContext, useContext, useMemo, type PropsWithChildren } from "react";

import { AppearanceContext } from "@/store/appearance";
import { CLAY_CARD, colors, dockColors, fieldColors, paperColors, type CardTone, type Palette } from "@/constants/theme";
import type { Family } from "@/data/families";

/**
 * Which palette the screen is drawn in. Everywhere it is the white one; while
 * you lift, the whole screen takes the exercise's family colour, and the
 * parts that sit on it — the rest timer, the how-to button, the set circles —
 * ask here rather than reaching for `colors` directly.
 */
const FieldContext = createContext<Palette>(colors);

export const useColors = () => useContext(FieldContext);

/** Draw everything inside on the family's colour. */
export function Field({ family, children }: PropsWithChildren<{ family: Family }>) {
  const { current } = useContext(AppearanceContext);
  const palette = useMemo(() => fieldColors(family), [family, current]);
  return <FieldContext.Provider value={palette}>{children}</FieldContext.Provider>;
}

/** What sits on a workout card's top: ink on its white paper (see `paperColors`; until 23 December 2026 the top was dark). */
export function FieldTop({ family, children }: PropsWithChildren<{ family: CardTone }>) {
  const { current } = useContext(AppearanceContext);
  const palette = useMemo(() => paperColors(family), [family, current]);
  return <FieldContext.Provider value={palette}>{children}</FieldContext.Provider>;
}

/** What sits on a workout card's off-white dock: ink, lanes in the family's colour (see `dockColors`). */
export function Dock({ family, children }: PropsWithChildren<{ family: CardTone }>) {
  const { current } = useContext(AppearanceContext);
  const palette = useMemo(() => dockColors(family), [family, current]);
  return <FieldContext.Provider value={palette}>{children}</FieldContext.Provider>;
}

/** The mobility card: ink on the clay pictures' white (see `CLAY_CARD`). */
// No ground of its own: the card's white-to-grey shows through (see `ClayGround`).
const CLAY_PALETTE: Palette = { ...colors, bg: CLAY_CARD.top, ground: "transparent" };
export function ClayField({ children }: PropsWithChildren) {
  return <FieldContext.Provider value={CLAY_PALETTE}>{children}</FieldContext.Provider>;
}

/** Back to white: a sheet slides up over a coloured field, but is white itself. */
export function Plain({ children }: PropsWithChildren) {
  return <FieldContext.Provider value={colors}>{children}</FieldContext.Provider>;
}
