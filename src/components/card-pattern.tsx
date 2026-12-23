import { createContext, memo, useContext, useMemo, useState } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { footPrint } from "@/constants/theme";
import type { Family } from "@/data/families";

/**
 * A trial (22 Dec 2026): the print on a workout card, one for each kind of
 * card, running over the whole card: the dark top (`TempoTop`) and the foot
 * (`FootPrint`) draw the same marks from the card's top left corner, each in
 * a shade a step off its own ground, so the print carries across the join.
 * Very faint, behind everything, and still: nothing on a card moves.
 */
export type Print = "lanes" | "rings" | "chevrons" | "dots" | "tape" | "waves";

/** Each kind of card's own print. */
export const PRINT_OF: Record<Family, Print> = {
  push: "lanes",
  pull: "rings",
  legs: "chevrons",
  core: "dots",
  cardio: "tape",
  mobility: "waves",
  goal: "lanes",
  full: "lanes",
};

/** The full height of the card a print is on, from the deck: the top alone can't know it. */
export const CardHeight = createContext(0);

/** Drawn on a card this wide; every measure is scaled from it. */
const DRAWN = 210;
const n = (v: number) => v.toFixed(1);

/** A print's marks for a card of this size: lines to stroke, and shapes to fill. */
export function printMarks(print: Print, w: number, h: number): { lines: string; dots: string } {
  const s = w / DRAWN;
  const lines: string[] = [];
  const dots: string[] = [];
  switch (print) {
    // A running track's lanes, sweeping from the top right down to the lower left.
    case "lanes":
      for (let k = 0; k < 9; k++) {
        lines.push(`M ${n(w + 20 * s)} ${n((-30 + k * 16) * s)} C ${n(w * 0.7)} ${n(h * 0.22 + k * 14 * s)} ${n(w * 0.45)} ${n(h * 0.55 + k * 10 * s)} ${n((-10 + k * 8) * s)} ${n(h + 30 * s)}`);
      }
      break;
    // A throwing circle's arcs, spreading from the right edge.
    case "rings": {
      const cx = w + 10 * s;
      const cy = h * 0.62;
      const far = Math.hypot(cx, Math.max(cy, h - cy));
      for (let r = 40 * s; r < far; r += 34 * s) {
        lines.push(`M ${n(cx - r)} ${n(cy)} a ${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0 a ${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`);
      }
      break;
    }
    // Arrows climbing the right side.
    case "chevrons":
      for (let y = -20 * s; y < h + 20 * s; y += 34 * s) {
        lines.push(`M ${n(w * 0.42)} ${n(y + 52 * s)} L ${n(w * 0.72)} ${n(y)} L ${n(w * 1.02)} ${n(y + 52 * s)}`);
      }
      break;
    // A halftone, growing towards the right edge.
    case "dots": {
      const step = 15 * s;
      for (let row = 0, y = 8 * s; y < h; y += step, row++) {
        for (let x = w * 0.3; x < w + step; x += step) {
          const r = Math.max(0, (x / w - 0.3) * 2.6) * s;
          if (r < 0.3) continue;
          const cx = x + (row % 2 ? step / 2 : 0);
          dots.push(`M ${n(cx - r)} ${n(y)} a ${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0 a ${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`);
        }
      }
      break;
    }
    // A field tape's ticks down the right edge: every fifth longer, every tenth longest.
    case "tape":
      for (let k = 0, y = 6 * s; y < h; y += 9 * s, k++) {
        const long = (k % 10 === 0 ? 64 : k % 5 === 0 ? 40 : 22) * s;
        lines.push(`M ${n(w)} ${n(y)} L ${n(w - long)} ${n(y)}`);
      }
      break;
    // Slow contour lines across the whole card.
    case "waves":
      for (let y = 20 * s; y < h + 30 * s; y += 32 * s) {
        lines.push(`M ${n(-10 * s)} ${n(y)} C ${n(w * 0.25)} ${n(y - 26 * s)} ${n(w * 0.45)} ${n(y + 26 * s)} ${n(w * 0.7)} ${n(y)} S ${n(w * 1.1)} ${n(y - 22 * s)} ${n(w + 20 * s)} ${n(y + 6 * s)}`);
      }
      break;
  }
  return { lines: lines.join(" "), dots: dots.join(" ") };
}

/** A print drawn at a card's full size, in one colour. */
export const PrintMarks = memo(function PrintMarks({ print, width, height, color }: { print: Print; width: number; height: number; color: string }) {
  const marks = useMemo(() => printMarks(print, width, height), [print, width, height]);
  return (
    <Svg width={width} height={height}>
      {marks.lines ? <Path d={marks.lines} fill="none" stroke={color} strokeWidth={1} /> : null}
      {marks.dots ? <Path d={marks.dots} fill={color} /> : null}
    </Svg>
  );
});

/**
 * The print on a card's foot: over the whole card, behind everything on it,
 * in a shade just off the foot's own. The dark top is laid over its upper
 * part with the same marks (`TempoTop`'s `family`).
 */
export function FootPrint({ family, color }: { family: Family; /** Its own shade, on a card that is not a foot. */ color?: string }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const whole = useContext(CardHeight);
  return (
    <View
      pointerEvents="none"
      aria-hidden
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden" }}
    >
      {size.width > 0 ? <PrintMarks print={PRINT_OF[family]} width={size.width} height={whole || size.height} color={color ?? footPrint(family)} /> : null}
    </View>
  );
}
