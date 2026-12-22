import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Animated, Easing, Modal, useWindowDimensions, View } from "react-native";

import { Button, LinkButton } from "@/components/buttons";
import { useFitPlace } from "@/components/fit";
import { Text } from "@/components/text";
import { CLAY_LOOK, colors, font, radii, space, stroke, fonts } from "@/constants/theme";

/**
 * A guided first look at a screen, one thing at a time: the screen dims,
 * the thing being talked about stays lit in a cut-out, and a few words sit
 * beside it: which step of how many, a heading, a sentence or two, and
 * Back and Next. Nothing else can be touched meanwhile, so there is one
 * thing to look at and one thing to do; a tap on the lit thing is Next too,
 * since lit it asks to be tapped. Skip is always there.
 *
 * A step about nothing in particular (hello; a gesture) has no target: the
 * whole screen stays dim and its words sit in the middle. Never a cut-out
 * round something as big as the screen: lit whole, a card looks as if it
 * could be used, with the words lying over what is on it.
 *
 * What can be pointed at lends a way to measure itself (`useTourTarget`),
 * since where it is depends on the name's length, the screen and the card's
 * fit. A step whose target is not on screen is left out.
 */
export type Rect = { x: number; y: number; width: number; height: number };
type Measure = (at: (rect: Rect) => void) => void;
const targets = new Map<string, Measure>();

/** Put on the view a step points at: `ref={useTourTarget("circles", onTop)}`. Only while `on`. */
export function useTourTarget(id: string, on = true) {
  const ref = useRef<View>(null);
  const place = useFitPlace();
  useEffect(() => {
    if (!on) return;
    const measure: Measure = (at) =>
      ref.current?.measureInWindow((x, y, width, height) =>
        place(x, y, (x1, y1) => place(x + width, y + height, (x2, y2) => at({ x: x1, y: y1, width: x2 - x1, height: y2 - y1 }))),
      );
    targets.set(id, measure);
    return () => {
      if (targets.get(id) === measure) targets.delete(id);
    };
  }, [id, on, place]);
  return ref;
}

/**
 * Whether a tour is about to run or running on this screen. What would sit
 * under its words (a card's remark at its foot) keeps its room and stays
 * unseen meanwhile, so no line shows half covered.
 */
const due = { on: false, watchers: new Set<() => void>() };
export const setTourDue = (on: boolean) => {
  if (due.on === on) return;
  due.on = on;
  due.watchers.forEach((w) => w());
};
const watchDue = (w: () => void) => {
  due.watchers.add(w);
  return () => {
    due.watchers.delete(w);
  };
};
export const useTourDue = () => useSyncExternalStore(watchDue, () => due.on, () => false);

/** How long a cut-out takes to clear as its step comes up. */
const LIGHT_MS = 280;

export type TourStep = {
  /**
   * A target's id, or where it is, for something the screen already knows
   * the place of. None for a step with nothing to point at.
   */
  target?: string | (() => Promise<Rect | null>);
  /** What the step is about, in two or three words. */
  title: string;
  text: string;
  /** Room left round the target inside the cut-out. */
  pad?: number;
  /** The cut-out's corners; a circle for something round. */
  round?: number;
  /** As the step comes up and as it goes: for the screen to show what the words say. */
  onEnter?: () => void;
  onLeave?: () => void;
};

/** The screen under the tour, dimmed: ink, most of the way. */
const DIM = "rgba(28, 29, 38, 0.72)";
/** Between the cut-out and the words. */
const GAP = space.m;
/** The words' card is never wider than this. */
const WORDS_WIDTH = 340;

const here = (step: TourStep) => step.target === undefined || typeof step.target === "function" || targets.has(step.target);

/** Where a step's target is: null for a step without one, "gone" for one that has left the screen. */
const find = (step: TourStep): Promise<Rect | null | "gone"> => {
  const target = step.target;
  if (target === undefined) return Promise.resolve(null);
  if (typeof target === "function") return target().then((rect) => rect ?? "gone");
  return new Promise((resolve) => {
    const measure = targets.get(target);
    if (!measure) return resolve("gone");
    // A target that never answers (unmounted meanwhile) is left out.
    const give = setTimeout(() => resolve("gone"), 300);
    measure((rect) => {
      clearTimeout(give);
      resolve(rect.width > 0 && rect.height > 0 ? rect : "gone");
    });
  });
};

export function Tour({ steps, onDone }: { steps: TourStep[]; onDone: () => void }) {
  const window = useWindowDimensions();
  // The steps that have something to point at, settled once when the tour opens.
  const [found] = useState(() => steps.filter(here));
  // Which step, and which way it was come to: a target gone meanwhile is
  // passed over in the same direction.
  const [at, setAt] = useState({ step: 0, by: 1 });
  // Where this step's target is: measured as the step comes up, so it is
  // found where it has come to rest, not where it was when the tour opened.
  const [lit, setLit] = useState<{ at: number; rect: Rect | null } | null>(null);
  const [wordsHeight, setWordsHeight] = useState(0);
  // The cut-out starts as dim as the rest and clears, so the light moves
  // from one thing to the next and never jumps.
  const shade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!lit?.rect) return;
    shade.setValue(1);
    const run = Animated.timing(shade, { toValue: 0, duration: LIGHT_MS, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    run.start();
    return () => run.stop();
  }, [lit, shade]);
  useEffect(() => {
    if (found.length === 0) return onDone();
    let live = true;
    find(found[at.step]).then((rect) => {
      if (!live) return;
      if (rect === "gone") {
        const next = at.step + at.by;
        // Nothing further that way: out at the end, and at the start the way on again.
        if (next >= found.length) return onDone();
        return setAt(next < 0 ? { step: at.step + 1, by: 1 } : { step: next, by: at.by });
      }
      setLit({ at: at.step, rect });
    });
    return () => {
      live = false;
    };
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps
  // What a step shows on the screen under it, for as long as it is up.
  const shownStep = lit ? found[lit.at] : undefined;
  useEffect(() => {
    if (!shownStep) return;
    shownStep.onEnter?.();
    return () => shownStep.onLeave?.();
  }, [shownStep]);
  if (!lit) return null;
  const step = found[lit.at];
  const first = lit.at === 0;
  const last = lit.at >= found.length - 1;
  const next = () => (last ? onDone() : setAt({ step: lit.at + 1, by: 1 }));
  const back = () => setAt({ step: lit.at - 1, by: -1 });
  const pad = step.pad ?? space.s;
  const rect = lit.rect;
  const hole = rect ? { x: rect.x - pad, y: rect.y - pad, width: rect.width + 2 * pad, height: rect.height + 2 * pad } : null;
  const round = hole ? Math.min(step.round ?? radii.corner, hole.width / 2, hole.height / 2) : 0;
  // One view draws the whole dim: a frame so thick it covers the screen,
  // whose inside edge is the cut-out, corners and all.
  const thick = Math.max(window.width, window.height);
  const width = Math.min(WORDS_WIDTH, window.width - 2 * space.m);
  // The words go under the cut-out when there is room, else over it. With
  // room on neither side they still go to the side with more of it, held at
  // the screen's edge, so they cover an end of the lit thing and never its
  // middle. (Until 17 December 2026 they went to the middle of the screen,
  // right over what they were about.) Nothing lit: the middle.
  const middle = (window.height - wordsHeight) / 2;
  const lowest = window.height - space.m - wordsHeight;
  const under = hole ? hole.y + hole.height + GAP : 0;
  const over = hole ? hole.y - GAP - wordsHeight : 0;
  const top = !hole
    ? middle
    : under <= lowest
      ? under
      : over >= space.m
        ? over
        : window.height - (hole.y + hole.height) >= hole.y
          ? lowest
          : space.m;
  const left = hole
    ? Math.max(space.m, Math.min(window.width - space.m - width, hole.x + hole.width / 2 - width / 2))
    : (window.width - width) / 2;
  return (
    <Modal transparent visible statusBarTranslucent animationType="fade" onRequestClose={onDone}>
      <View style={{ flex: 1 }}>
        {/* The dim in a box of its own, with nothing in it that can take
            focus: it is far bigger than the screen, and a browser scrolls a
            clipped box to bring a focused button into view, which moved the
            cut-out off its target. */}
        <View pointerEvents="none" style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, overflow: "hidden" }}>
          {hole ? (
            <>
              <View
                style={{
                  position: "absolute",
                  left: hole.x - thick,
                  top: hole.y - thick,
                  width: hole.width + 2 * thick,
                  height: hole.height + 2 * thick,
                  borderWidth: thick,
                  borderColor: DIM,
                  borderRadius: round + thick,
                }}
              />
              <Animated.View
                style={{
                  position: "absolute",
                  left: hole.x,
                  top: hole.y,
                  width: hole.width,
                  height: hole.height,
                  borderRadius: round,
                  backgroundColor: DIM,
                  opacity: shade,
                }}
              />
            </>
          ) : (
            <View style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: DIM }} />
          )}
        </View>
        {/* The lit thing asks to be tapped: a tap on it is the way on. */}
        {hole ? (
          // A bare view, not a button: nothing to find or to focus, only a tap that is not wasted.
          <View
            aria-hidden
            onStartShouldSetResponder={() => true}
            onResponderRelease={next}
            style={{ position: "absolute", left: hole.x, top: hole.y, width: hole.width, height: hole.height }}
          />
        ) : null}
        <View
          accessibilityViewIsModal
          accessibilityLiveRegion="polite"
          onLayout={(e) => setWordsHeight(e.nativeEvent.layout.height)}
          style={{
            position: "absolute",
            top,
            left,
            width,
            gap: space.s,
            padding: space.l,
            borderRadius: radii.corner,
            borderCurve: "continuous",
            backgroundColor: colors.bg,
            borderWidth: stroke.ink,
            borderColor: CLAY_LOOK.ink,
            opacity: wordsHeight ? 1 : 0,
          }}
        >
          <View style={{ gap: space.xs }}>
            <Text style={{ color: colors.muted, ...font.caption }}>{`${lit.at + 1} of ${found.length}`}</Text>
            <Text accessibilityRole="header" style={{ color: colors.text, ...font.heading, fontFamily: fonts.strong }}>{step.title}</Text>
          </View>
          <Text style={{ color: colors.text, ...font.body }}>{step.text}</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, marginTop: space.xs }}>
            {/* Out, at the start of the row, away from the way on. */}
            <View style={{ flex: 1, flexDirection: "row", marginLeft: -space.l }}>
              {last ? null : <LinkButton kind="quiet" label="Skip" accessibilityLabel="Skip the tour" onPress={onDone} />}
            </View>
            {first ? null : <Button label="Back" onPress={back} />}
            <Button kind="primary" label={last ? "Done" : "Next"} onPress={next} />
          </View>
        </View>
      </View>
    </Modal>
  );
}
