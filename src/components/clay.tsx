import { useEffect, useState } from "react";
import { Image, View, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Text } from "@/components/text";
import { colors, font, PICTURE_WHITE } from "@/constants/theme";
import { CLAY, type Breath } from "@/data/clay";
import { useReduceMotion } from "@/lib/use-reduce-motion";

/**
 * A slow breath, the pace to follow: in for three seconds, out for four. A
 * long out-breath is what lets a stretch let go.
 */
const BREATH_MS: Record<Breath, number> = { inhale: 3000, exhale: 4000 };

/** A pair with no set breath (a swing, a circle) flips at an easy, even pace. */
const STEADY_MS = 2500;

/**
 * How long one picture takes to become the other: a blink, like a stop-motion
 * frame. A long crossfade shows two bodies at once, half see-through, and
 * made people dizzy (18 November 2026); a cut, then stillness, does not.
 */
const CUT_MS = 90;

/** A moment on the first picture before the first breath. */
const SETTLE_MS = 800;

/** A lift's pace: how long each end of the rep holds before the cut to the other. */
const REP_END_MS = 1600;

/** Whether a stretch or a lift has the clay figure's pictures. */
export const hasClay = (id: string) => id in CLAY;

/** Whether a stretch is done two ways, half of each side each: see `halves` in data/clay.ts. */
export const inHalves = (id: string) => !!CLAY[id]?.halves;

/**
 * A stretch in the clay figure's pictures (see `data/clay.ts`). A hold shown in
 * one picture just shows it. A movement in two flips between them by itself,
 * in time with the breath that goes with it. Breathing captions are optional;
 * the routine can show the breath separately via onBreath. Still (no
 * flipping, no words) when `still`, and with Reduce Motion it rests on the
 * second picture: the stretch itself.
 *
 * A lift (`effort` set) cuts between its two pictures at an even pace instead,
 * with no words; still, it rests on the first picture, where the lift starts.
 */
export function ClayStretch(props: Parameters<typeof ClayPair>[0]) {
  return CLAY[props.id].frames.length > 2 ? <ClaySequence {...props} /> : <ClayPair {...props} />;
}

/** Sequences either return through their poses or restart after the landing. */
function ClaySequence({ id, style, still, fill, frame, mirror, onBreath }: Parameters<typeof ClayPair>[0]) {
  const reduce = useReduceMotion();
  const { frames, restFrame = 0, playback } = CLAY[id];
  const moving = !still && !reduce && frame === undefined;
  const rest = Math.min(frame ?? restFrame, frames.length - 1);
  const [pose, setPose] = useState(rest);

  useEffect(() => { onBreath?.(null); }, [onBreath]);

  useEffect(() => {
    setPose(rest);
    if (!moving) return;
    let position = rest;
    let direction = 1;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      if (playback === "forward") position = (position + 1) % frames.length;
      else {
        if (position === frames.length - 1) direction = -1;
        else if (position === 0) direction = 1;
        position += direction;
      }
      setPose(position);
      timer = setTimeout(advance, REP_END_MS);
    };
    timer = setTimeout(advance, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [id, moving, rest, frames.length, playback]);

  return (
    <View aria-hidden style={[{ overflow: "hidden", backgroundColor: PICTURE_WHITE }, style, mirror ? { transform: [{ scaleX: -1 }] } : null]}>
      {frames.map((source, index) => (
        <Image key={index} source={source} resizeMode={fill ? "cover" : "contain"} style={[FILL, { opacity: index === pose ? 1 : 0 }]} />
      ))}
    </View>
  );
}

function ClayPair({
  id,
  style,
  still,
  fill,
  words = false,
  onBreath,
  frame,
  mirror = false,
}: {
  id: string;
  style?: ViewStyle;
  still?: boolean;
  /** Fill the box, trimming the picture's empty white sides, so the figure is bigger. */
  fill?: boolean;
  /** Optional breathing caption; pictures stay free of text by default. */
  words?: boolean;
  /** The breath being taken now, as it changes: for a screen that says it itself. */
  onBreath?: (breath: Breath | null) => void;
  /**
   * Just this picture, held still: a stretch done two ways, one after the
   * other (see `halves` in data/clay.ts), shows the way being done now.
   */
  frame?: 0 | 1;
  /** Flipped left to right: the pictures show one leg; this is the other. */
  mirror?: boolean;
}) {
  const reduce = useReduceMotion();
  const { frames, breath, effort } = CLAY[id];
  const pair = frames.length > 1;
  const moving = pair && !still && !reduce && frame === undefined;
  // Which picture the body is moving to, or resting on: 0 the first, 1 the second.
  // At rest a stretch shows the stretch itself (its second picture); a lift, where it starts.
  const rest: 0 | 1 = frame !== undefined ? (pair ? frame : 0) : pair && !effort ? 1 : 0;
  const [to, setTo] = useState<0 | 1>(moving ? 0 : rest);
  const [breathing, setBreathing] = useState(false);
  const second = useSharedValue(moving ? 0 : rest);

  useEffect(() => {
    if (!moving) {
      setBreathing(false);
      setTo(rest);
      second.value = rest;
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    // One breath: the body cuts to the other picture as it is taken, then
    // rests there for the rest of the breath. A lift cuts from one end of the
    // rep to the other at an even pace.
    const breathe = (target: 0 | 1) => {
      setTo(target);
      setBreathing(true);
      second.value = withTiming(target, { duration: CUT_MS, easing: Easing.linear });
      const length = effort
        ? REP_END_MS
        : breath === "steady"
          ? STEADY_MS
          : BREATH_MS[target === 1 ? breath.to1 : breath.to0];
      timer = setTimeout(() => breathe(target === 1 ? 0 : 1), length);
    };
    setTo(0);
    setBreathing(false);
    second.value = 0;
    // A moment on the first picture before the first breath.
    timer = setTimeout(() => breathe(1), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [moving, pair, rest, breath, effort, second]);

  const secondStyle = useAnimatedStyle(() => ({ opacity: second.value }));
  // The breath being taken now: the one moving the body to the picture it heads for.
  const now = !moving || !breathing || breath === "steady" ? null : to === 1 ? breath.to1 : breath.to0;
  useEffect(() => {
    onBreath?.(now);
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View
      aria-hidden
      style={[{ overflow: "hidden", backgroundColor: PICTURE_WHITE }, style, mirror ? { transform: [{ scaleX: -1 }] } : null]}
    >
      <Image source={frames[0]} resizeMode={fill ? "cover" : "contain"} style={FILL} />
      {pair ? (
        <Animated.Image source={frames[1]} resizeMode={fill ? "cover" : "contain"} style={[FILL, secondStyle]} />
      ) : null}
      {words && now ? (
        <Text
          ui
          style={{
            position: "absolute",
            bottom: 12,
            alignSelf: "center",
            color: colors.muted,
            fontSize: font.body.fontSize,
            fontWeight: "600",
          }}
        >
          {now === "inhale" ? "Breathe in" : "Breathe out"}
        </Text>
      ) : null}
    </View>
  );
}

const FILL = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" } as const;
