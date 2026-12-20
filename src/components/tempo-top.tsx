import { memo, useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { TEMPO } from "@/constants/theme";

/**
 * The top of a Tempo card: a flat colour, its day's, printed with track lines that
 * sweep in from the top right and run down to the lower left, behind the
 * name and the number, the way they do in the study (`backdrop` in
 * design/visual-studies/Klay-III/js/motion.js). Still: nothing on a card
 * moves. It sits behind the card's content, from the card's top edge down
 * to `height`, and never takes a touch.
 */
export const TempoTop = memo(function TempoTop({ height, color = TEMPO.top }: { height: number; /** The day's colour: push orange, pull blue, legs yellow. */ color?: string }) {
  const [width, setWidth] = useState(0);
  const lines = width > 0 && height > 0 ? trackLines(width, height) : [];
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ position: "absolute", top: 0, left: 0, right: 0, height, backgroundColor: color, overflow: "hidden" }}
    >
      {lines.length ? (
        <Svg width={width} height={height}>
          {lines.map((d, k) => (
            <Path key={k} d={d} fill="none" stroke={TEMPO.print} strokeWidth={1.1} strokeDasharray="26 6" />
          ))}
        </Svg>
      ) : null}
    </View>
  );
});

/** Nine lanes of a running track, in perspective: the study's curves, at this card's size. */
function trackLines(w: number, h: number): string[] {
  return Array.from({ length: 9 }, (_, k) => {
    const y0 = h * 0.3 + k * 9;
    return `M ${w + 20} ${y0 - 60} C ${w * 0.8} ${y0 + 10} ${w * 0.6} ${y0 + 40 + k * 3} ${w * 0.25} ${h * 0.98 + k * 2}`;
  });
}
