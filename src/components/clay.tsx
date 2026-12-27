import { useEffect, useState } from "react";
import { Image, View, type ImageSourcePropType, type ImageStyle, type ViewStyle } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";

import { Text } from "@/components/text";
import { colors, font, PICTURE_WHITE, fonts } from "@/constants/theme";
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
export const isCutout = (id: string) => !!CLAY[id]?.transparent;
/** A drill can share its coaching guide with a lift but use the mobility model. */
export const mobilityArt = (id: string) => hasClay(`mobility_${id}`) ? `mobility_${id}` : id;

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
  // Clear the caption when a ready video replaces the local figure.
  const { onBreath } = props;
  useEffect(() => () => onBreath?.(null), [onBreath]);
  return CLAY[props.id].frames.length > 2 ? <ClaySequence {...props} /> : <ClayPair {...props} />;
}

/** Sequences either return through their poses or restart after the landing. */
function ClaySequence({ id, style, still, fill, frame, mirror, onBreath, reverse }: Parameters<typeof ClayPair>[0]) {
  const reduce = useReduceMotion();
  const { frames, restFrame = 0, playback, breath, transitionMs = REP_END_MS } = CLAY[id];
  const moving = !still && !reduce && frame === undefined;
  const rest = Math.min(frame ?? restFrame, frames.length - 1);
  const [pose, setPose] = useState(rest);

  const [cue, setCue] = useState<Breath | null>(null);
  useEffect(() => { onBreath?.(moving ? cue : null); }, [onBreath, moving, cue]);

  useEffect(() => {
    setCue(null);
    // A thumbnail may show the finish. Start the guided movement at setup.
    const start = moving && rest === frames.length - 1 ? 0 : rest;
    setPose(start);
    if (!moving) return;
    let position = start;
    let direction = 1;
    let timer: ReturnType<typeof setTimeout>;
    const advance = () => {
      if (playback === "forward") position = (position + (reverse ? frames.length - 1 : 1)) % frames.length;
      else {
        if (position === frames.length - 1) direction = -1;
        else if (position === 0) direction = 1;
        position += direction;
      }
      setPose(position);
      const atEnd = position === 0 || position === frames.length - 1;
      let delay = atEnd ? REP_END_MS : transitionMs;
      if (playback === "forward" && CLAY[id].transitionMs) delay = transitionMs;
      if (breath !== "steady") {
        const phase = direction === 1 ? breath.to1 : breath.to0;
        setCue(phase);
        // The intermediate poses fit inside a single breath.
        if (atEnd) delay = Math.max(transitionMs, BREATH_MS[phase] - (frames.length - 2) * transitionMs);
      }
      timer = setTimeout(advance, delay);
    };
    timer = setTimeout(advance, SETTLE_MS);
    return () => clearTimeout(timer);
  }, [id, moving, rest, frames.length, playback, transitionMs, breath, reverse]);

  return (
    <View aria-hidden style={[{ overflow: "hidden", backgroundColor: isCutout(id) ? "transparent" : PICTURE_WHITE }, style, mirror ? { transform: [{ scaleX: -1 }] } : null]}>
      {/* Returning through a setup pose should reuse the already loaded image. */}
      {frames.map((source, index) => frames.indexOf(source) === index && (
        <Image key={index} source={source} resizeMode={fill ? "cover" : "contain"} style={[FILL, { opacity: source === frames[pose] ? 1 : 0 }]} />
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
  /** Change direction for the second half of a circular drill. */
  reverse?: boolean;
}) {
  const reduce = useReduceMotion();
  const { frames, breath, effort, transitionMs, strip } = CLAY[id];
  const pair = frames.length > 1;
  const [box, setBox] = useState<Box>(NO_BOX);
  const moving = (pair || breath !== "steady") && !still && !reduce && frame === undefined;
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
          ? transitionMs ?? STEADY_MS
          : BREATH_MS[target === 1 ? breath.to1 : breath.to0];
      timer = setTimeout(() => breathe(target === 1 ? 0 : 1), length);
    };
    setTo(0);
    setBreathing(false);
    second.value = 0;
    // A moment on the first picture before the first breath.
    timer = setTimeout(() => breathe(1), SETTLE_MS);
    return () => clearTimeout(timer);
  }, [moving, pair, rest, breath, effort, second, transitionMs]);

  const secondStyle = useAnimatedStyle(() => ({ opacity: second.value }));
  // The breath being taken now: the one moving the body to the picture it heads for.
  const now = !moving || !breathing || breath === "steady" ? null : to === 1 ? breath.to1 : breath.to0;
  useEffect(() => {
    onBreath?.(now);
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View
      aria-hidden
      style={[{ overflow: "hidden", backgroundColor: isCutout(id) ? "transparent" : PICTURE_WHITE }, style, mirror ? { transform: [{ scaleX: -1 }] } : null]}
    >
      {/* Transparent poses cannot cover the previous silhouette. Keep both loaded and cut directly. */}
      {strip ? (
        // Both pictures are one file (see `strip` in data/clay.ts): each is shown as its half of it.
        <View style={FILL} onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
          {isCutout(id) ? (
            [0, 1].map((index) => (
              <View key={index} style={[FILL, { opacity: index === (moving ? to : rest) ? 1 : 0 }]}>
                <Half source={frames[0]} ratio={strip} at={index} box={box} cover={fill} />
              </View>
            ))
          ) : (
            <>
              <Half source={frames[0]} ratio={strip} at={0} box={box} cover={fill} />
              <Animated.View style={[FILL, secondStyle]}>
                <Half source={frames[0]} ratio={strip} at={1} box={box} cover={fill} />
              </Animated.View>
            </>
          )}
        </View>
      ) : isCutout(id) && pair ? (
        frames.map((source, index) => (
          <Image key={index} source={source} resizeMode={fill ? "cover" : "contain"}
            style={[FILL, { opacity: index === (moving ? to : rest) ? 1 : 0 }]} />
        ))
      ) : (
        <>
          <Image source={frames[0]} resizeMode={fill ? "cover" : "contain"} style={FILL} />
          {pair ? (
            <Animated.Image source={frames[1]} resizeMode={fill ? "cover" : "contain"} style={[FILL, secondStyle]} />
          ) : null}
        </>
      )}
      {words && now ? (
        <Text
          ui
          style={{
            position: "absolute",
            bottom: 12,
            alignSelf: "center",
            color: colors.muted,
            ...font.body,
            fontFamily: fonts.strong,
          }}
        >
          {now === "inhale" ? "Breathe in" : "Breathe out"}
        </Text>
      ) : null}
    </View>
  );
}

const FILL = { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" } as const;

type Box = { width: number; height: number };
const NO_BOX: Box = { width: 0, height: 0 };

/**
 * One picture out of a file that holds two side by side, fitted into `box`
 * as an image fits (`contain`, or `cover`): a window the size of one
 * picture, the whole file behind it, moved so the wanted half shows.
 * Nothing until the box has been measured.
 */
export function Half({ source, ratio, at, box, cover = false }: { source: ImageSourcePropType; ratio: number; at: number; box: Box; cover?: boolean }) {
  if (box.width <= 0 || box.height <= 0) return null;
  const tall = cover ? Math.max(box.width / ratio, box.height) : Math.min(box.width / ratio, box.height);
  // Whole points, so no sliver of the other picture shows at the window's edge.
  const height = Math.round(tall);
  const width = Math.round(tall * ratio);
  return (
    <View style={{ position: "absolute", left: (box.width - width) / 2, top: (box.height - height) / 2, width, height, overflow: "hidden" }}>
      <Image source={source} style={{ position: "absolute", left: -at * width, top: 0, width: width * 2, height }} />
    </View>
  );
}

/**
 * One still picture of a movement, fitted whole into its box: its `at`
 * picture, whether that is a file of its own or half of a strip.
 */
export function ClayStill({ id, at, style }: { id: string; at: number; style?: ViewStyle }) {
  const [box, setBox] = useState<Box>(NO_BOX);
  const { frames, strip } = CLAY[id];
  if (!strip) return <Image aria-hidden source={frames[at]} resizeMode="contain" style={style as ImageStyle} />;
  return (
    <View aria-hidden style={style} onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
      <Half source={frames[at]} ratio={strip} at={at} box={box} />
    </View>
  );
}
