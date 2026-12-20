import { fullName, moveName } from "@/lib/exercise-name";
import { GearIcon, symbolOf, type Pictured } from "@/components/gear-icon";
import { dayName } from "@/lib/day-name";
import { router, usePathname } from "expo-router";
import { Button } from "@/components/buttons";
import { EdgeFade, FADE } from "@/components/edge-fade";
import { memo, useEffect, useState, type ReactNode } from "react";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Text } from "@/components/text";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { EasyWeek, easyWeekShowing } from "@/components/easy-week";
import { Icon } from "@/components/icon";
import { Mark } from "@/components/mark";
import { Column, COLUMN } from "@/components/screen";
import { Sheet } from "@/components/sheet";
import { Tour, useTourTarget, type TourStep } from "@/components/tour";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import { CLAY_LOOK, CLAY_TONE, colors, FAMILY, fonts, mix, radii, font, space, stroke, TEMPO } from "@/constants/theme";
import { TempoTop } from "@/components/tempo-top";
import type { Family } from "@/data/families";
import type { Workout } from "@/data/split";
import type { PreviewRow, SessionState } from "@/store/session";
import {
  buildWorkout,
  cardMark,
  cardName,
  currentWorkout,
  didTrain,
  finishWorkout,
  loopInUse,
  loopName,
  seeTip,
  seenTip,
  sittingOut,
  setNextWorkout,
  upcomingWorkouts,
  upNext,
  useSession,
  weekSoFar,
  workoutFamily,
  workoutMinutes,
  workoutPreview,
  type Level as LevelOf,
} from "@/store/session";
import { selectedButton } from "@/lib/a11y";


export default function TodayScreen() {
  const { state } = useSession();
  // A plan you have just made has nothing in it yet.
  if (!state.active && state.workouts.length === 0) return <EmptyPlan />;
  return <Deck />;
}

/** Today for a new plan: its name, and the way to fill it. */
function EmptyPlan() {
  const { state } = useSession();
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + space.l, paddingHorizontal: space.xl, paddingBottom: barSpace + space.l }}>
      <Column style={{ flex: 1, justifyContent: "center", gap: space.l }}>
        <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.display, ...font.display }}>
          {loopName(state, loopInUse(state))}
        </Text>
        <Text style={{ color: colors.text, ...font.lead }}>
          There are no workouts in this plan yet. Add your first one, and it will be here, ready to start.
        </Text>
      </Column>
      <Column>
        <View style={{ flexDirection: "row" }}>
          <BigButton label="Add a workout" primary="push" onPress={() => router.push("/new-workout")} />
        </View>
      </Column>
    </View>
  );
}

/** Today with workouts: the round as a deck of cards, and Start. */
function Deck() {
  const { state, setState } = useSession();
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  // A workout you stepped out of is still yours to finish: it stays on Today
  // until you continue it or end it — or open the app on a later day, which
  // closes it out (see `storage.ts`).
  const inProgress = !!state.active;
  // The round from here, today's first: the deck you swipe through. A
  // workout under way is the only card.
  const round = inProgress ? [currentWorkout(state)] : upcomingWorkouts(state, state.workouts.length);
  const [look, setLook] = useState(0);
  const at = round.length ? ((look % round.length) + round.length) % round.length : 0;
  // There is always one: Today shows the deck only with a workout to show.
  const workout = (round[at] ?? upNext(state))!;
  const [ending, setEnding] = useState(false);

  const start = () => {
    const id = workout.id;
    goTo(0);
    // Never over the top of one in progress — that would throw its sets away.
    // The deck is the round and the swipe only moves where you are in it:
    // Start does the one on top, and next time the one after it is on top.
    setState((s) => (s.active ? s : buildWorkout(setNextWorkout(s, id))));
    router.push("/workout");
  };

  const end = () => {
    setEnding(false);
    setState((s) => finishWorkout(s));
  };

  const family = workoutFamily(state, workout);
  // The same workouts as the round, but in the plan's order, each once.
  const inPlanOrder = state.workouts.filter((w) => round.some((r) => r.id === w.id));
  // The next two in the round after the one on top, under it: the deck's edges.
  const behind = [1, 2]
    .filter((k) => round.length > k)
    .map((k) => round[(at + k) % round.length])
    .reverse();

  // Sideways turns the deck. Left throws the top card off and the one after
  // is already there under it; right brings the one before in from the left,
  // over the top. Every card is the same size, so nothing moves but the card
  // in your hand, and once it lands the deck simply is one further round.
  const { width } = useWindowDimensions();
  const away = width + 60;
  const x = useSharedValue(0);
  // Which card is on top, as the deck itself knows it: changed on the UI
  // thread in the same frame the thrown card lands, so every card simply
  // takes its new place — nothing is drawn again, nothing jumps.
  const base = useSharedValue(look);
  const n = round.length;
  // The shapes under the deck move the moment you let go, not when it lands.
  const turn = (by: number) => setLook((l) => l + by);
  // Straight to one (a tap on its shape, or Start): the deck goes with it.
  const goTo = (i: number) => {
    setLook(i);
    base.value = i;
    x.value = 0;
  };
  const swipe = Gesture.Pan()
    .enabled(round.length > 1)
    .activeOffsetX([-12, 12])
    .failOffsetY([-14, 14])
    .onChange((e) => {
      x.value = e.translationX;
    })
    .onEnd((e) => {
      const far = Math.abs(e.translationX) > width * 0.25 || Math.abs(e.velocityX) > 700;
      if (!far) {
        x.value = withSpring(0, { damping: 20, stiffness: 240 });
        return;
      }
      const by = e.translationX < 0 ? 1 : -1;
      scheduleOnRN(turn, by);
      x.value = withTiming(-by * away, { duration: 220 }, (done) => {
        if (!done) return;
        // Landed: the deck is one further round. The thrown card is now the
        // one waiting off to the left, exactly where it already is.
        base.value += by;
        x.value = 0;
      });
    });

  // Back on Today after the first workout, a short tour (see
  // `components/tour.tsx`): the workouts take turns by themselves, and the
  // deck can be swiped to do another one today. Not before the first Start:
  // there the card and the button are all there is to know.
  const still = useReduceMotion();
  const shapesTour = useTourTarget("today-shapes", round.length > 1);
  const onToday = usePathname() === "/";
  const tourDue = onToday && !inProgress && !ending && round.length > 1 && (state.log ?? []).length > 0 && !seenTip(state, "tour-today");
  const [touring, setTouring] = useState(false);
  useEffect(() => {
    setTouring(false);
    if (!tourDue) return;
    const wait = setTimeout(() => setTouring(true), 700);
    return () => clearTimeout(wait);
  }, [tourDue]);
  const tourSteps: TourStep[] = [
    {
      target: "today-shapes",
      title: "They take turns",
      text: `${dayName(workout.name) || "This one"} is next. Each time you train, the next workout moves to the top by itself. The big shape shows which one you're on.`,
    },
    {
      // Said as skipping (17 December 2026): "another one today" did not say the day could be passed over.
      title: `Wanna skip ${dayName(workout.name) || "this one"}?`,
      text: "Swipe it away! The next workout comes up, and you can swipe back too. Start trains the one on top, and the turns carry on from there.",
      // Shown as it is said: under the dim, the card on top slides a
      // little way off and back, again and again.
      onEnter: () => {
        if (!still) x.value = withRepeat(withSequence(withTiming(-width * 0.22, { duration: 700 }), withTiming(0, { duration: 500 })), -1);
      },
      onLeave: () => {
        x.value = withSpring(0, { damping: 20, stiffness: 240 });
      },
    },
  ];

  // Today always points to the next workout, including after training
  // today, and says nothing over the button: the card and Start are the
  // screen. Until 14 December 2026 a line sat here: a day-one remark, a
  // count of a workout under way, "Legs done today. Push is next.", and
  // Klay's word after a week away.

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View
        style={{
          flex: 1,
          paddingTop: insets.top + space.l,
          paddingHorizontal: space.xl,
          width: "100%",
          maxWidth: COLUMN,
          alignSelf: "center",
          gap: space.xl,
        }}
      >
        {inProgress ? null : <EasyWeek />}
        {inProgress ? null : <Week />}
        {/* The round as a deck, the one on top the day's: all one size, the
            room the screen has, so turning it moves only the card in your
            hand. The next two show their edges under it, in their colours;
            a long list scrolls inside its card. */}
        <View style={{ flex: 1, marginBottom: EDGE.down * behind.length }}>
          {behind.map((w, k) => {
            const depth = behind.length - k;
            return (
              <View
                key={`edge-${depth}`}
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: -EDGE.down * depth,
                  left: EDGE.in * depth,
                  right: EDGE.in * depth,
                  borderRadius: radii.hero,
                  borderCurve: "continuous",
                  boxShadow: CLAY_LOOK.puff,
                  // Tempo: the edge of each card under it in its day's colour.
                  backgroundColor: FAMILY[workoutFamily(state, w)].mark,
                }}
              />
            );
          })}
          {/* Every card of the round, each always itself: the deck only
              moves them — on top, under it, or waiting off to the left. */}
          <GestureDetector gesture={swipe}>
            <View style={{ flex: 1 }}>
              {round.map((w, i) => (
                <DeckSlot key={`${w.id}-${i}`} index={i} count={n} base={base} x={x} away={away} width={width} onTop={i === at}>
                  <DayCard
                    state={state}
                    workout={w}
                    inProgress={inProgress}
                  />
                </DeckSlot>
              ))}
            </View>
          </GestureDetector>
        </View>

        {/* The plan, one shape a workout, always in the plan's own order —
            push, pull, legs — so it is learned once and never read again.
            Only the light moves: the one on top full size, which on opening
            is today's, so it says where you are in the cycle. A tap goes
            straight to one. */}
        {round.length > 1 ? (
          <View ref={shapesTour} style={{ marginTop: -space.s, alignSelf: "center", flexDirection: "row", justifyContent: "center", alignItems: "center", gap: space.s }}>
            {inPlanOrder.map((w) => {
              const lit = w.id === workout.id;
              return (
                <Pressable
                  key={w.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Show ${dayName(w.name) || "Untitled"}`}
                  {...selectedButton(lit)}
                  hitSlop={6}
                  onPress={() => goTo(round.findIndex((r) => r.id === w.id))}
                  style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
                >
                  {/* Size alone says which: faded, the others read as switched off. */}
                  <Mark family={workoutFamily(state, w)} size={lit ? 22 : 12} />
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </View>

      {/* Always a clear gap between the card and the buttons. */}
      <View style={{ paddingHorizontal: space.xl, paddingTop: space.m, paddingBottom: barSpace + space.l }}>
        <Column style={{ gap: space.m }}>
          <View style={{ flexDirection: "row", gap: space.m }}>
            {inProgress ? <BigButton label="End" onPress={() => setEnding(true)} /> : null}
            <BigButton label={inProgress ? "Continue" : "Start"} primary={family} onPress={start} />
          </View>
        </Column>
      </View>
      {touring ? <Tour steps={tourSteps} onDone={() => { setTouring(false); setState((s) => seeTip(s, "tour-today")); }} /> : null}
      <Sheet visible={ending} title={dayName(workout.name)} onClose={() => setEnding(false)}>
        <View style={{ paddingTop: space.m, gap: space.l }}>
          <Text variant="body" style={{ color: colors.text }}>
            {didTrain(state.active)
              ? "What you logged counts. The rest is marked skipped and the cycle moves on."
              : `Nothing logged yet, so ${dayName(workout.name)} stays next.`}
          </Text>
          <Button label="End workout" kind="primary" onPress={end} />
        </View>
      </Sheet>
    </View>
  );
}

/**
 * One workout as a card of the deck: its head in its colour — the shape, the
 * name, what it trains and how long — and under it, on paper, what is in it,
 * scrolling inside the card when it is long. Fills whatever room it is given,
 * so every card in the deck is the same size.
 */
/**
 * One card's place in the deck, worked out on the UI thread from which card
 * is on top (`base`) and the finger (`x`): on top, going left with the finger
 * and tilting a little; the one before, waiting off to the left and following
 * a rightward finger in over the top; the one after, still, under the top;
 * the rest out of sight.
 */
/** How far each card under the top one shows: down past it, and in from its sides. */
const EDGE = { down: 10, in: 12 } as const;

/** How dark the card under the top one is, at most. */
const SHADE = 0.08;

function DeckSlot({
  index,
  count,
  base,
  x,
  away,
  width,
  onTop,
  children,
}: {
  index: number;
  count: number;
  base: SharedValue<number>;
  x: SharedValue<number>;
  away: number;
  width: number;
  onTop: boolean;
  children: ReactNode;
}) {
  const style = useAnimatedStyle(() => {
    const d = (((index - base.value) % count) + count) % count;
    const tilt = (v: number) => `${(v / Math.max(1, width)) * 8}deg`;
    if (d === 0) {
      const v = Math.min(0, x.value);
      return { opacity: 1, zIndex: 3, transform: [{ translateX: v }, { rotate: tilt(v) }] };
    }
    // With two, the other one is both after and before: before while the finger goes right.
    if (d === count - 1 && (count > 2 || x.value > 0)) {
      const v = Math.max(0, x.value) - away;
      return { opacity: 1, zIndex: 4, transform: [{ translateX: v }, { rotate: tilt(v) }] };
    }
    if (d === 1) return { opacity: 1, zIndex: 2, transform: [{ translateX: 0 }, { rotate: "0deg" }] };
    return { opacity: 0, zIndex: 0, transform: [{ translateX: 0 }, { rotate: "0deg" }] };
  });
  // In the shade of the card above it, as in a real deck: the one under the
  // top a little darker, lifting as the top card is thrown off it; the top
  // one darkening as the one before comes in over it.
  const shade = useAnimatedStyle(() => {
    const d = (((index - base.value) % count) + count) % count;
    const off = Math.min(1, Math.abs(x.value) / away);
    if (d === 0) return { opacity: x.value > 0 ? off * SHADE : 0 };
    if (d === 1 && x.value <= 0) return { opacity: (1 - off) * SHADE };
    return { opacity: 0 };
  });
  return (
    <Animated.View
      pointerEvents={onTop ? "auto" : "none"}
      aria-hidden={!onTop}
      style={[{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }, style]}
    >
      {children}
      <Animated.View
        pointerEvents="none"
        style={[
          { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: colors.shade },
          { borderRadius: radii.hero, borderCurve: "continuous" },
          shade,
        ]}
      />
    </Animated.View>
  );
}

/** A day of the week on Today: a circle's width, with room for its letter. */
const DAY_DOT = 30;
const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

/**
 * This week as seven circles, Monday first, as the first film draws it: a
 * day you trained is filled in that workout's colour, today has the line of
 * ink, the rest are faint; each has its day's letter in it. No count and no streak: what matters is that you
 * went, and a day missed says nothing.
 */
function Week() {
  const { state } = useSession();
  const days = weekSoFar(state);
  const went = days.filter((d) => d.workoutId).length;
  const all = new Map([...state.workouts, ...state.removedWorkouts.map((r) => r.workout)].map((w) => [w.id, w]));
  return (
    <View
      accessible
      accessibilityLabel={went === 0 ? "This week: no workouts yet" : `This week: ${went} ${went === 1 ? "day" : "days"} trained`}
      style={{ flexDirection: "row", justifyContent: "center", gap: space.s, marginBottom: -space.s }}
    >
      {days.map((d, i) => {
        const workout = d.workoutId ? all.get(d.workoutId) : undefined;
        // Tempo: a day trained is filled with its day's mark colour, in ink.
        const mark = workout ? FAMILY[workoutFamily(state, workout)].mark : undefined;
        const fill = !d.workoutId ? "transparent" : (mark ?? colors.text);
        const ink = !d.workoutId ? (d.today ? colors.text : colors.muted) : mark ? TEMPO.ink : colors.ground;
        return (
          <View
            key={i}
            style={{
              width: DAY_DOT,
              height: DAY_DOT,
              borderRadius: DAY_DOT / 2,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: fill,
              borderWidth: stroke.outline,
              borderColor: d.workoutId || d.today ? colors.text : colors.line,
            }}
          >
            <Text ui style={{ color: ink, fontSize: font.caption.fontSize, fontWeight: "700" }}>{DAY_LETTERS[i]}</Text>
          </View>
        );
      })}
    </View>
  );
}

// Drawn again only when what it shows changes, so turning the deck redraws nothing.
export const DayCard = memo(function DayCard({ state, workout, inProgress = false }: {
  state: SessionState;
  workout: Workout;
  inProgress?: boolean;
}) {
  const family = workoutFamily(state, workout);
  const card = cardInk(family);
  const rows = inProgress ? [] : workoutPreview(state, workout);
  // Slots with nothing here to do them with, said rather than hidden.
  const missing = inProgress ? [] : sittingOut(state, workout);
  // Whether the list runs past the card, and whether it has been scrolled to its end.
  const [box, setBox] = useState(0);
  const [content, setContent] = useState(0);
  const [atFoot, setAtFoot] = useState(false);
  const [top, setTop] = useState(0);
  const overflows = box > 0 && content > box + 1;
  // Tempo: the list on the card's cream foot, in ink, a hairline between rows.
  const body: CardInk = { field: TEMPO.foot, ink: TEMPO.ink, soft: colors.muted, line: TEMPO.edge };
  return (
    <View
      style={{
        flex: 1,
        borderRadius: radii.hero,
        borderCurve: "continuous",
        backgroundColor: TEMPO.foot,
        overflow: "hidden",
      }}
    >
      {/* Tempo: the day's name on a top in the day's colour, printed with track lines. */}
      {top > 0 ? <TempoTop height={top} color={CLAY_TONE[family].card} /> : null}
      <View onLayout={(e) => setTop(e.nativeEvent.layout.height)} style={{ paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: space.l, marginBottom: space.s }}>
        <Text
          accessibilityRole="header"
          style={{ color: card.ink, fontFamily: fonts.display, ...font.dayCard, textTransform: "uppercase" }}
        >
          {dayName(workout.name) || "Untitled"}
        </Text>
        {/* What it trains and about how long it takes: what is asked before starting. */}
        <Text style={{ color: card.ink, fontFamily: fonts.medium, ...font.small }}>
          {[workout.subtitle, inProgress ? "" : `about ${workoutMinutes(state, workout)} min`].filter(Boolean).join(" · ")}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
      <ScrollView
        style={{ flex: 1 }}
        onLayout={(e) => setBox(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContent(h)}
        onScroll={(e) => setAtFoot(e.nativeEvent.contentOffset.y + e.nativeEvent.layoutMeasurement.height >= e.nativeEvent.contentSize.height - 4)}
        scrollEventThrottle={32}
        // Room under the last row, so it can be scrolled clear of the fade.
        contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: overflows ? FADE : space.m, gap: space.m }}
      >
        {inProgress ? <Progress ink={body} /> : <Preview rows={rows} ink={body} />}
        {missing.length > 0 ? (
          <Text style={{ color: body.soft, ...font.small }}>
            {missingLine(missing.map((e) => e.slot))}
          </Text>
        ) : null}
      </ScrollView>
      {/* More below: the list fades into the card's foot, rather than being cut by its edge. */}
      {overflows && !atFoot ? <EdgeFade color={TEMPO.foot} /> : null}
      </View>
      {/* The line of ink round the card, drawn last, over everything in it:
          under the list, the fade at the foot painted over it and the card's
          edge came and went (14 Dec 2026). */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, borderRadius: radii.hero, borderCurve: "continuous", boxShadow: CLAY_LOOK.puff }}
      />
    </View>
  );
});

/** Explain why exercises are left out with the equipment available. */
function missingLine(slots: string[]): string {
  const list = slots.map((s) => s.toLowerCase());
  const named =
    list.length < 2 ? list[0] : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`;
  return `${named.charAt(0).toUpperCase()}${named.slice(1)} left out today. There's no suitable equipment or light enough weight here for ${list.length === 1 ? "it" : "them"}.`;
}

/** What words and shapes are drawn in: on the day's clay, its ink and a softer one. */
type CardInk = { field: string; ink: string; soft: string; line?: string };
const cardInk = (family: Family): CardInk => {
  const { card, ink } = CLAY_TONE[family];
  return { field: card, ink, soft: mix(ink, card, 0.15) };
};

/**
 * The left column every row's symbol sits in, and the gap before the words.
 * The symbol is what the row is done with (`symbolOf`), in the card's ink;
 * until 17 December 2026 it was the family's shape in its colour.
 */
const MARKS = 22;
const GAP = 14;

/** Every row on Today is this tall, in one size of words, on one line. */
const ROW = 42;

const isTimed = (r: PreviewRow): boolean => r.family === "cardio" || r.family === "mobility";

/** One line of Today's list: a lift, or what opens or closes the workout. */
type Line = { id: string; family: Family; symbol: Pictured; name: string; figure?: string; changed?: boolean; lift: boolean; level?: LevelOf; label: string };

/**
 * Today's list is the lifts. What comes before them is one line, Warm-up,
 * and what comes after is one line too, however many parts each has: listed
 * one by one, with a weight and a note on every lift, the card was crowded
 * and its rows broke over two lines (14 Dec 2026). The parts are all there
 * once you start.
 */
const toLines = (rows: PreviewRow[]): Line[] => {
  const first = rows.findIndex((r) => !isTimed(r));
  const last = rows.findLastIndex((r) => !isTimed(r));
  const one = (r: PreviewRow): Line => {
    const timed = isTimed(r);
    // Short enough for one line: the time of a routine, the weight of a lift without "per hand".
    const figure = timed
      ? r.amount.split(" · ").at(-1)
      : r.guess
        ? undefined
        : (r.weight?.replace(/ per \w+$/, "") ?? r.amount);
    return {
      id: r.id,
      family: r.family,
      symbol: symbolOf(r),
      // Beside its tool's symbol a lift's name is the movement alone.
      // A ladder is named for the step you are on, as its card will be.
      name: timed ? r.name : moveName(r.level?.name || r.name),
      figure,
      changed: !!r.adjustmentLabel,
      lift: !timed,
      level: r.level,
      label: [fullName(r.name), r.level ? `level ${r.level.at} of ${r.level.of}, ${r.level.name}` : undefined, timed ? r.amount : (r.weight ?? r.amount), r.adjustment].filter(Boolean).join(". "),
    };
  };
  const together = (name: string, run: PreviewRow[]): Line[] =>
    run.length < 2
      ? run.map(one)
      : [{ id: `${name}-${run[0].id}`, family: run[0].family, symbol: symbolOf(run[run.length - 1]), name, figure: `${run.length} parts`, lift: false, label: `${name}: ${run.map((r) => r.name).join(", ")}` }];
  if (first < 0) return rows.map(one);
  return [...together("Warm-up", rows.slice(0, first)), ...rows.slice(first, last + 1).map(one), ...together("To finish", rows.slice(last + 1))];
};

/** The next workout: every line the same height and size, the lifts in a heavier hand. */
function Preview({ rows, ink }: { rows: PreviewRow[]; ink: CardInk }) {
  return (
    <View accessibilityRole="list">
      {toLines(rows).map((l, i) => (
        <View
          key={l.id}
          accessible
          role="listitem"
          accessibilityLabel={l.label}
          style={{ flexDirection: "row", alignItems: "center", gap: GAP, minHeight: ROW, borderTopWidth: i ? stroke.hair : 0, borderTopColor: ink.line }}
        >
          <View style={{ width: MARKS, alignItems: "center" }}>
            <GearIcon gear={l.symbol} size={MARKS} color={ink.ink} />
          </View>
          <Text style={{ flex: 1, color: ink.ink, fontFamily: fonts.medium, ...font.small }}>
            {l.name}
          </Text>
          {/* A ladder's step, as its pips: which level it is, beside the name. */}
          {l.level ? <Level level={l.level} ink={ink} /> : null}
          {l.figure ? (
            <Text
              style={{
                flexShrink: 0,
                // A number that changed since last time is in full ink; the rest sit back.
                color: l.changed ? ink.ink : ink.soft,
                fontFamily: l.lift ? fonts.semibold : fonts.regular,
                ...font.caption,
                textAlign: "right",
                fontVariant: ["lining-nums", "tabular-nums"],
              }}
            >
              {l.figure}
            </Text>
          ) : null}
        </View>
      ))}
    </View>
  );
}

/** A pip for each level of a ladder, the ones reached filled. */
function Level({ level, ink }: { level: LevelOf; ink: CardInk }) {
  return (
    <View aria-hidden style={{ flexDirection: "row", gap: space.xs }}>
      {Array.from({ length: level.of }, (_, i) => (
        <View
          key={i}
          style={{ width: 7, height: 7, borderRadius: radii.pill, borderWidth: stroke.hair, borderColor: ink.ink, backgroundColor: i < level.at ? ink.ink : "transparent" }}
        />
      ))}
    </View>
  );
}

/**
 * The two things Today asks: big enough to hit without looking twice. Start
 * is drawn in the day's colour — the field it opens onto — with that field's
 * own words, white or navy.
 */
/**
 * The workout you left part way: its cards as they stand — a filled circle
 * and "Done" for what is done, an empty one for what is not — the same
 * marks as the workout card in the session.
 */
function Progress({ ink }: { ink: CardInk }) {
  const { state } = useSession();
  const active = state.active;
  if (!active) return null;
  return (
    <View accessibilityRole="list" style={{ gap: space.xs }}>
      {active.items.map((it, i) => {
        const done = cardMark(state, i) === "done";
        // The card's ink, as every shape on a card is.
        const color = ink.ink;
        // Done is a band in its own colour with a tick, as in the workout's
        // own list (the pull-down): the same list, marked the same way.
        // Padded out past the column, so the words stay where they were.
        return (
          <View
            key={i}
            accessible
            role="listitem"
            accessibilityLabel={`${fullName(cardName(state, i))}, ${done ? "done" : "not done"}`}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: GAP,
              minHeight: 44,
              marginHorizontal: -space.m,
              paddingHorizontal: space.m,
              borderRadius: radii.button,
              borderCurve: "continuous",
              // Done: a solid band, a clear shade darker than the card.
              backgroundColor: done ? mix(ink.field, ink.ink, 0.2) : "transparent",
            }}
          >
            <View style={{ width: MARKS, alignItems: "center" }}>
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: radii.pill,
                  borderWidth: 2,
                  borderColor: color,
                  backgroundColor: done ? color : "transparent",
                }}
              />
            </View>
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                color: ink.ink,
                fontFamily: fonts.regular,
                fontSize: font.body.fontSize,
                textDecorationLine: done ? "line-through" : "none",

              }}
            >
              {fullName(cardName(state, i))}
            </Text>
            {done ? <Icon name="check" size={20} color={ink.ink} /> : null}
          </View>
        );
      })}
    </View>
  );
}

function BigButton({
  label,
  primary,
  onPress,
}: {
  label: string;
  /** The day's family, on the one button that moves you on. */
  primary?: Family;
  onPress: () => void;
}) {
  // In the colour of the card on top, with its ink: the button belongs to
  // the workout it starts, and changes with the deck as it is turned. A try
  // (18 December 2026): until then it was solid ink, colour only on the cards.
  return (
    <Button
      label={label}
      kind={primary ? "primary" : "secondary"}
      fill={primary ? CLAY_TONE[primary].card : undefined}
      onFill={primary ? CLAY_TONE[primary].ink : colors.bg}
      // Start is the answer nearly every time, so it takes twice the room.
      flex={primary ? 2 : 1}
      size="large"
      onPress={onPress}
    />
  );
}
