import Svg, { Rect, Text as SvgText } from "react-native-svg";

import { fonts, radii, space } from "@/constants/theme";

/** A numeral's measures: a figure's width and height as shares of its size in the card's face, its outline, and how pale a short set is. */
export const NUMERAL = { wide: 0.47, cap: 0.7, dip: 0.03, line: 2.5, low: 0.55 } as const;

/**
 * A number that is a button (23 December 2026): drawn, so it can be an
 * outline. An outline until it is pressed, solid once it is, paler when it
 * stands for less than the full count. Centred in its box at a size set by
 * `figures`, never by what it says now, so a count going from 12 to 9
 * changes the number and nothing else.
 */
export function Numeral({ value, width, height, figures, on, low = false, tile = false, ink, ground }: {
  /**
   * A clock running on it: the figure in the card's colour on a tile of ink,
   * unlike a set waiting (an outline) and a set done (solid), so the one
   * counting down is never mistaken for its neighbours.
   */
  tile?: boolean;
  value: number | string;
  width: number;
  height: number;
  figures: number;
  on: boolean;
  low?: boolean;
  ink: string;
  ground: string;
}) {
  // A round figure (6, 8, 0) dips under the line it stands on: room for that, and for the outline, top and bottom.
  const size = Math.floor(Math.min((height - 2 * NUMERAL.line) / (NUMERAL.cap + 2 * NUMERAL.dip), (width - 2 * NUMERAL.line) / (Math.max(1, figures) * NUMERAL.wide)));
  const at = { x: width / 2, y: height / 2 + (size * NUMERAL.cap) / 2, fontSize: size, fontFamily: fonts.card, textAnchor: "middle" as const };
  return (
    <Svg width={width} height={height}>
      {tile ? (
        <>
          <Rect x={space.xs} y={0} width={width - 2 * space.xs} height={height} rx={radii.corner} fill={ink} />
          <SvgText {...at} fontSize={Math.floor(size * 0.86)} y={height / 2 + (Math.floor(size * 0.86) * NUMERAL.cap) / 2} fill={ground}>{value}</SvgText>
        </>
      ) : on ? (
        <SvgText {...at} fill={ink} fillOpacity={low ? NUMERAL.low : 1}>{value}</SvgText>
      ) : (
        <>
          {/* The line, twice as wide and half covered by the card's colour: the figure's inner joins never show. */}
          <SvgText {...at} fill="none" stroke={ink} strokeWidth={2 * NUMERAL.line} strokeLinejoin="round">{value}</SvgText>
          <SvgText {...at} fill={ground}>{value}</SvgText>
        </>
      )}
    </Svg>
  );
}
