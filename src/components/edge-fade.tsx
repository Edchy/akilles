import { useId } from "react";
import { View } from "react-native";
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from "react-native-svg";

/**
 * How tall a fade is: the fade itself, then a solid band, so what scrolls
 * ends with clear room before the box's round edge.
 */
export const FADE = 64;
/** Where the fade turns solid: the last quarter is the box's own colour. */
const FADE_SOLID = 0.75;

/**
 * The edge of a box that scrolls, fading into the box's colour, rather than
 * text being cut by a hard line: at the foot while there is more below, at
 * the top once something has scrolled up past it. Never takes a touch.
 */
export function EdgeFade({ color, edge = "bottom", height = FADE, solid = FADE_SOLID }: { color: string; edge?: "top" | "bottom"; height?: number; /** How far along it turns solid: 1 for a fade that never hides anything whole. */ solid?: number }) {
  // Each gradient needs its own id: two on one screen must not share one.
  const id = `edge-fade-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const top = edge === "top";
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, height, ...(top ? { top: 0 } : { bottom: 0 }) }}>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id={id} x1="0" y1={top ? "1" : "0"} x2="0" y2={top ? "0" : "1"}>
            <Stop offset="0" stopColor={color} stopOpacity={0} />
            <Stop offset={solid} stopColor={color} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/**
 * A picture's edges melting into the page round it: clear in the middle,
 * the page's colour at the rim, so a picture whose own white is a touch
 * off the page's (or darkens to its corners) shows no box. Never takes a touch.
 */
export function EdgeMelt({ color }: { color: string }) {
  const id = `edge-melt-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0.72" stopColor={color} stopOpacity={0} />
            <Stop offset="1" stopColor={color} stopOpacity={1} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
