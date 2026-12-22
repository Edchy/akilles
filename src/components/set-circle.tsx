import { useEffect, useMemo, type ReactNode } from "react";
import { View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";

import { easeOut } from "@/constants/motion";
import { CLAY_LOOK, stroke } from "@/constants/theme";
import { haptic } from "@/lib/haptics";
import { useReduceMotion } from "@/lib/use-reduce-motion";

/**
 * One set's circle, drawn in ink: a flat disc with an ink line round it, and
 * once the set is done, solid ink — whatever its reps: the number says how
 * many.
 *
 * It is made to be pressed (22 Dec 2026): it gives under the finger the
 * moment it is touched, like a soft button, and springs back as the finger
 * lifts, a little past its size and home again. It never leaves its place
 * and nothing round it moves.
 *
 * Lifting logs the set: a firm haptic, the ink blooming out from the middle
 * to fill it, and a ring of it squeezing out. Each tap after counts a rep down —
 * a light tick, and the number rolls (see `Roll` in the workout). Past 0 it
 * is not logged again.
 *
 * The workout leads the way: the set to do next has a dashed ring turning
 * slowly round it (`active`), and a set just tapped has a ring that runs
 * down (`settling`) — while it runs, another tap takes a rep off; once it
 * has gone, the next set's ring comes on.
 */
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A set logged: how long the ink takes to rise and fill it. Quick: it is there as the finger lifts. */
const FILL_MS = 200;
/** How far it gives under the finger, and how far past its size it springs as a set lands. */
const GIVE = 0.08;
const POP = 0.07;
/** Back from the press: quick, with one small bounce. */
const BACK = { damping: 11, stiffness: 380, mass: 0.7 };
/** How far outside the circle its rings run. */
export const RING_OUT = 9;
/** The lead ring: one turn every so many ms, and its dashes. */
const TURN_MS = 6000;
const DASH = "7 7";

export function SetCircle({
  size,
  filled,
  zero = false,
  wash,
  card,
  blank = CLAY_LOOK.well,
  line,
  edge,
  ringColor,
  active = false,
  settling = null,
  settleMs = 0,
  label,
  hint,
  onTap,
  onReset,
  fillsOnTap = true,
  children,
}: {
  size: number;
  /** Logged. */
  filled: boolean;
  /** Logged as 0, a set not done: no fill, a dashed line, just the 0. */
  zero?: boolean;
  /** What a done set fills with: the ink, on target or short of it alike. */
  wash: string;
  /** The card's own colour: a set not done (0) is open to it. */
  card: string;
  /** A set not yet done: the near-white, or a step off a dark card. */
  blank?: string;
  /** The ink line round it, and its rings. */
  line: string;
  /** The line round it, if not `line`: Tempo's circles have none (transparent). */
  edge?: string;
  /** The dashed ring of the set to do next, if not `line`: Tempo's red. */
  ringColor?: string;
  /** The set to do next: a dashed ring turns round it. */
  active?: boolean;
  /** Changes each time a tap here starts its settling ring; null when none runs. */
  settling?: number | null;
  /** How long the settling ring takes to run down. */
  settleMs?: number;
  label: string;
  hint: string;
  onTap: () => void;
  /** Hold: a set not done, 0, in one go. */
  onReset: () => void;
  /**
   * Whether a tap fills it — the ink thrown at once, before the set is in.
   * False for a hold's empty circle, where a tap starts its clock instead.
   */
  fillsOnTap?: boolean;
  /** The number, or a running clock, drawn on top. */
  children: ReactNode;
}) {
  const reduce = useReduceMotion();
  // 1 while the finger is down: the circle darkens where it is.
  const press = useSharedValue(0);
  // The ring of ink squeezed out when a set lands (1 = just landed).
  const splash = useSharedValue(0);
  // The spring past its size as a tap lands (1 = just landed).
  const pop = useSharedValue(0);
  // How much of the circle the ink fills: 0 empty, 1 done.
  const done = filled && !zero ? 1 : 0;
  const lv = useSharedValue(done);
  // Whether it is logged, as the UI thread knows it: a second tap can land
  // before the app has drawn the first, and must still know it counts down.
  const on = useSharedValue(filled);
  // Set by a tap here, which has already filled it.
  const landed = useSharedValue(false);

  useEffect(() => {
    if (landed.value) {
      landed.value = false;
      if (done === 1) return;
    }
    // A reset, a new exercise, or tapped down past 0: straight to it.
    lv.value = reduce ? done : withTiming(done, { duration: FILL_MS, easing: easeOut });
  }, [done, reduce, lv, landed]);

  useEffect(() => {
    on.value = filled;
  }, [filled, on]);

  // The lead ring: in and out by fading, and turning while it shows. Still
  // when the phone asks for less movement — a dashed ring says it alone.
  const lead = useSharedValue(active ? 1 : 0);
  const turn = useSharedValue(0);
  useEffect(() => {
    lead.value = reduce ? (active ? 1 : 0) : withTiming(active ? 1 : 0, { duration: active ? 320 : 160, easing: easeOut });
    if (active && !reduce) {
      turn.value = 0;
      turn.value = withRepeat(withTiming(360, { duration: TURN_MS, easing: Easing.linear }), -1, false);
    } else {
      cancelAnimation(turn);
    }
  }, [active, reduce, lead, turn]);

  // The settling ring: whole as the tap lands, running down to nothing.
  const left = useSharedValue(0);
  useEffect(() => {
    cancelAnimation(left);
    if (settling === null) {
      left.value = withTiming(0, { duration: 120 });
      return;
    }
    left.value = 1;
    left.value = withTiming(0, { duration: settleMs, easing: Easing.linear });
  }, [settling, settleMs, left]);

  const land = (wasFilled: boolean) => {
    "worklet";
    if (wasFilled || reduce) return;
    cancelAnimation(lv);
    landed.value = true;
    lv.value = withTiming(1, { duration: FILL_MS, easing: easeOut });
    splash.value = withSequence(withTiming(1, { duration: 0 }), withTiming(0, { duration: 480, easing: easeOut }));
  };
  const bounce = () => {
    "worklet";
    if (reduce) return;
    pop.value = withSequence(withTiming(1, { duration: 90, easing: easeOut }), withSpring(0, BACK));
  };

  const gesture = useMemo(() => {
    const tap = Gesture.Tap()
      .maxDuration(380)
      .onBegin(() => {
        press.value = withTiming(1, { duration: 60, easing: easeOut });
      })
      .onEnd((_e, success) => {
        if (!success) return;
        bounce();
        if (!fillsOnTap) {
          runOnJS(onTap)();
          return;
        }
        const was = on.value;
        on.value = true;
        land(was);
        runOnJS(was ? haptic.tick : haptic.set)();
        runOnJS(onTap)();
      })
      .onFinalize(() => {
        press.value = reduce ? 0 : withSpring(0, BACK);
      });
    const hold = Gesture.LongPress()
      .minDuration(420)
      .onStart(() => {
        on.value = true;
        runOnJS(haptic.warn)();
        runOnJS(onReset)();
      })
      .onFinalize(() => {
        press.value = reduce ? 0 : withSpring(0, BACK);
      });
    return Gesture.Exclusive(hold, tap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, onTap, onReset, fillsOnTap, size]);

  const shade = useAnimatedStyle(() => ({ opacity: Math.max(0, press.value) * 0.14 }));
  const give = useAnimatedStyle(() => ({ transform: [{ scale: reduce ? 1 : 1 - GIVE * press.value + POP * pop.value }] }));
  // The ink, blooming from the middle: a disc of it growing to the edge.
  const ink = useAnimatedStyle(() => {
    const level = Math.max(0, lv.value);
    return { opacity: Math.min(1, level * 4), transform: [{ scale: Math.min(1, level) }] };
  });
  const squeeze = useAnimatedStyle(() => ({
    opacity: splash.value * 0.7,
    transform: [{ scale: 1 + (1 - splash.value) * 0.36 }],
  }));
  const ring = size + 2 * RING_OUT;
  const r = ring / 2 - stroke.ink;
  const round = 2 * Math.PI * r;
  const leading = useAnimatedStyle(() => ({ opacity: lead.value, transform: [{ rotate: `${turn.value}deg` }] }));
  const running = useAnimatedProps(() => ({ strokeDashoffset: round * (1 - left.value), opacity: left.value > 0.001 ? 1 : 0 }));
  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={hint}
        accessibilityActions={[{ name: "activate" }, { name: "longpress" }]}
        onAccessibilityAction={(e) => (e.nativeEvent.actionName === "longpress" ? onReset() : onTap())}
        style={{ width: size, height: size }}
      >
        {/* The lead ring, dashed, turning: do this one next. */}
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", left: -RING_OUT, top: -RING_OUT, width: ring, height: ring }, leading]}
        >
          <Svg width={ring} height={ring}>
            <Circle cx={ring / 2} cy={ring / 2} r={r} fill="none" stroke={ringColor ?? line} strokeWidth={stroke.ink} strokeDasharray={DASH} />
          </Svg>
        </Animated.View>
        {/* The settling ring, running down from the top. */}
        <Svg
          pointerEvents="none"
          width={ring}
          height={ring}
          style={{ position: "absolute", left: -RING_OUT, top: -RING_OUT, transform: [{ rotate: "-90deg" }] }}
        >
          <AnimatedCircle
            cx={ring / 2}
            cy={ring / 2}
            r={r}
            fill="none"
            stroke={line}
            strokeWidth={stroke.ink}
            strokeLinecap="round"
            strokeDasharray={`${round} ${round}`}
            animatedProps={running}
          />
        </Svg>
        {/* The disc and its number give under the finger together; the rings round it stay. */}
        <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: 0 }, give]}>
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: size / 2,
            backgroundColor: zero ? card : blank,
            borderWidth: stroke.ink,
            // A set not done (0) keeps its dashed line, whatever the edge.
            borderColor: zero ? line : (edge ?? line),
            borderStyle: zero ? "dashed" : "solid",
            overflow: "hidden",
          }}
        >
        </View>
        {/* Done: solid ink, over the whole disc, its edge too. */}
        <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: 0, borderRadius: size / 2, backgroundColor: wash }, ink]} />
        {/* Pressed: a shade of ink over it, where it is. */}
        <Animated.View pointerEvents="none" style={[{ position: "absolute", inset: 0, borderRadius: size / 2, backgroundColor: line }, shade]} />
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", inset: 0, borderRadius: size / 2, borderWidth: 2, borderColor: line }, squeeze]}
        />
        <View pointerEvents="none" style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}>{children}</View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}
