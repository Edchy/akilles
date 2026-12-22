import { memo, useContext, useState } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg";

import { CardHeight, PrintMarks, PRINT_OF } from "@/components/card-pattern";
import { TEMPO } from "@/constants/theme";
import type { Family } from "@/data/families";

/**
 * The top of a Tempo card: a flat colour, its day's, printed with track lines that
 * sweep in from the top right and run down to the lower left, behind the
 * name and the number, the way they do in the study (`backdrop` in
 * design/visual-studies/Klay-III/js/motion.js). Still: nothing on a card
 * moves. It sits behind the card's content, from the card's top edge down
 * to `height`, and never takes a touch.
 */
export const TempoTop = memo(function TempoTop({ height: asked, color = TEMPO.top, fade, print = TEMPO.print, long = false, family }: {
  /** How far down it runs; left out, the whole of what it sits in. */
  height?: number;
  /** The day's colour: push orange, pull blue, legs yellow. */
  color?: string;
  /** A wash instead: the colour, light, fading down into this one (the big tile on You). */
  fade?: string;
  /** The lines' colour: quieter on a workout card's dark top. */
  print?: string;
  /** The lines run on past the bottom edge, not to a stop just short of it. */
  long?: boolean;
  /** A workout card's: its kind's own print in place of the lines, drawn at the whole card's size so it meets the foot's (`FootPrint`). */
  family?: Family;
}) {
  const card = useContext(CardHeight);
  const [width, setWidth] = useState(0);
  const [whole, setWhole] = useState(0);
  const height = asked ?? whole;
  const lines = width > 0 && height > 0 ? trackLines(width, height, long) : [];
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => { setWidth(e.nativeEvent.layout.width); if (asked === undefined) setWhole(e.nativeEvent.layout.height); }}
      style={{ position: "absolute", top: 0, left: 0, right: 0, ...(asked === undefined ? { bottom: 0 } : { height }), backgroundColor: fade ? undefined : color, overflow: "hidden" }}
    >
      {family && width > 0 && height > 0 ? (
        <PrintMarks print={PRINT_OF[family]} width={width} height={card || height} color={print} />
      ) : lines.length ? (
        <Svg width={width} height={height}>
          {fade ? (
            <>
              <Defs>
                <LinearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={color} stopOpacity={0.62} />
                  <Stop offset="1" stopColor={fade} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect x={0} y={0} width={width} height={height} fill="url(#wash)" />
            </>
          ) : null}
          {lines.map((d, k) => (
            <Path key={k} d={d} fill="none" stroke={print} strokeWidth={1.1} strokeDasharray="26 6" />
          ))}
        </Svg>
      ) : null}
    </View>
  );
});

/** Nine lanes of a running track, in perspective: the study's curves, at this card's size. */
function trackLines(w: number, h: number, long: boolean): string[] {
  return Array.from({ length: 9 }, (_, k) => {
    const y0 = h * 0.3 + k * 9;
    // The same sweep, carried on down and to the left until it is off the bottom.
    if (long) return `M ${w + 20} ${y0 - 60} C ${w * 0.8} ${y0 + 10} ${w * 0.55} ${y0 + 50 + k * 3} ${w * 0.02} ${h * 1.22 + k * 4}`;
    return `M ${w + 20} ${y0 - 60} C ${w * 0.8} ${y0 + 10} ${w * 0.6} ${y0 + 40 + k * 3} ${w * 0.25} ${h * 0.98 + k * 2}`;
  });
}
