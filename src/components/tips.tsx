import { useEffect, useState } from "react";
import { View, type ViewStyle } from "react-native";

import { space } from "@/constants/theme";
import { Callout, CalloutSteps } from "@/components/hint";
import { FORM } from "@/data/form";
import { seeTip, seenTip, useSession, type SessionState } from "@/store/session";

/**
 * First-time tips, shown the first time what they explain comes up, then
 * never again. They teach what the intro leaves out, at the moment it
 * matters, instead of all at once before the first workout.
 *
 * A gesture or a tap is shown, not told: a finger does it on the real thing,
 * with a few words beside it (`HINT_LABELS`, drawn by `GestureHint` in
 * `components/hint.tsx`). It plays a few times and goes; it may come back
 * once more next time, and once you have done the thing yourself it never
 * does. What needs words is a paper callout (`TIPS`), never black and with
 * no "Got it": in a workout a touch anywhere closes it, and it goes by itself
 * after a while; in Plan and the Library a small × closes it, and a long tip
 * is told one point at a time. Either way it counts as seen once it has shown.
 */
const TIPS = {
  // The very first card, whatever it is: no word of circles, which a cardio
  // card does not have. Those are told on the first lift (`circles`).
  begin: "Do this one, then swipe to the next card. Anything you didn't do just isn't counted. It doesn't count as a miss.",
  // The first lift, before its first set.
  circles: "Tap a circle after each set. The number in it is the reps to do.",
  // The first routine of moves: a warm-up, a stretch.
  routine: "A few short moves, one at a time. Tap the card to start. Klay counts each one and brings the next.",
  // The first set logged: which reps count (data/form.ts).
  clean: FORM.clean,
  short: "Fewer than the number is fine. A few short, and you try the same again next time; well short, and it gets easier. Did none? Press and hold the circle.",
  // The first lift done one side at a time: what one circle is.
  sides: "Each circle is one set, both sides. Tap it once both are done. One side came up short? Count that side.",
  warmup: "Your first lift starts with a few lighter rounds. Tap “How?” to see them.",
  library: "Every exercise Klay knows is here, grouped by movement. Search by name, muscle or equipment.",
} as const;

/** The Plan tip, one point at a time. */
const PLAN_STEPS = [
  "Tap a workout to change it. Only that workout changes.",
  "Hold and drag to move one up or down.",
  "Swipe left on one to pause or delete it.",
] as const;

/** The words beside a finger hint: a few, never a sentence. */
export const HINT_LABELS = {
  swipe: "Done? Swipe to the next",
  overview: "All cards",
  menu: "Swap, how-to, note",
  rows: "Pause or delete",
} as const;

export type HintId = keyof typeof HINT_LABELS;
type TipId = keyof typeof TIPS | "plan" | HintId;

export const isHint = (id: TipId): id is HintId => id in HINT_LABELS;

/** How long a callout in a workout stays before it goes by itself. */
const FLOAT_MS = 9000;

/** The first tip of these not seen yet, if any. */
export const firstUnseen = (state: SessionState, ids: (TipId | false | undefined)[]): TipId | undefined =>
  ids.find((id): id is TipId => !!id && !seenTip(state, id));

/**
 * A finger hint has played out by itself: the first time, it may come once
 * more another day; the second, it is done. Doing the thing marks it seen at
 * once (`seeTip`).
 */
export const playedHint = (state: SessionState, id: HintId): SessionState =>
  seenTip(state, `${id}:once`) ? seeTip(state, id) : seeTip(state, `${id}:once`);

/**
 * A callout over the top of the workout's card, on paper. There and gone,
 * never pushing anything: the deck closes it on any touch, and it goes by
 * itself after a while. Counts as seen once it has shown.
 */
/**
 * A tip floating at the foot of the card on top, `foot` being the card's
 * bottom edge: below the name, the ⋯, the weight and the circles, so it
 * never hides what it talks about. Placed once its own height is known.
 */
/** A tip's words: for a card that shows the tip in its own place (the lift card's tray). */
export const tipText = (id: keyof typeof TIPS): string => TIPS[id];

/** A tip in a workout goes by itself after a while, and counts as seen then. */
export function useTipExpiry(id: keyof typeof TIPS | undefined) {
  const { setState } = useSession();
  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => setState((s) => seeTip(s, id)), FLOAT_MS);
    return () => clearTimeout(timer);
  }, [id, setState]);
}

export function FloatingTip({ id, foot, side }: { id: keyof typeof TIPS | undefined; foot: number; side: number }) {
  const [height, setHeight] = useState(0);
  useTipExpiry(id);
  if (!id) return null;
  return (
    <View
      pointerEvents="none"
      onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={{ position: "absolute", top: foot - height - space.l, left: side + space.m, right: side + space.m, zIndex: 50, opacity: height ? 1 : 0 }}
    >
      <Callout key={id} point="none">
        {TIPS[id]}
      </Callout>
    </View>
  );
}

/** A tip in the page, above what it explains, with a ×; once closed, it stays away. */
export function InlineTip({ id, style }: { id: "library" | "plan"; style?: ViewStyle }) {
  const { state, setState } = useSession();
  const [at, setAt] = useState(0);
  if (seenTip(state, id)) return null;
  const close = () => setState((s) => seeTip(s, id));
  if (id === "plan") {
    return (
      <Callout
        style={style}
        pointAt={0.18}
        onClose={close}
        foot={<CalloutSteps at={at} count={PLAN_STEPS.length} onNext={() => (at < PLAN_STEPS.length - 1 ? setAt(at + 1) : close())} />}
      >
        {PLAN_STEPS[at]}
      </Callout>
    );
  }
  return (
    <Callout style={style} point="none" onClose={close}>
      {TIPS[id]}
    </Callout>
  );
}
