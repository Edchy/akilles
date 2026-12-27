import { fullName } from "@/lib/exercise-name";
import { dayName } from "@/lib/day-name";
import { router, usePathname } from "expo-router";
import { Button } from "@/components/buttons";
import { EdgeFade } from "@/components/edge-fade";
import { memo, useEffect, useState, type ReactNode } from "react";
import { LIST_ROW, type FoldRow } from "@/lib/below-fold";
import { Pressable, ScrollView, View, useWindowDimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { type SharedValue, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { FitLines } from "@/components/fit-text";
import { Text } from "@/components/text";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { EasyWeek, easyWeekShowing } from "@/components/easy-week";
import { Icon } from "@/components/icon";
import { Column, COLUMN } from "@/components/screen";
import { Sheet } from "@/components/sheet";
import { Tour, type TourStep } from "@/components/tour";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import { byId } from "@/data/exercises";
import { appearance, cardAccent, cardBand, cardGround, cardLines, CLAY_LOOK, CLAY_TONE, colors, FAMILY, fieldColors, fonts, mix, radii, font, space, stroke, TEMPO, topColors, touch, kicker, iconSize } from "@/constants/theme";
import { TempoTop } from "@/components/tempo-top";
import { WorkoutRow } from "@/components/workout-list";
import { CardHeight, FootPrint } from "@/components/card-pattern";
import type { Family } from "@/data/families";
import type { Workout } from "@/data/split";
import type { PreviewRow, SessionState } from "@/store/session";
import {
  buildWorkout,
  cardMinutesLeft,
  cardMark,
  cardName,
  currentWorkout,
  didTrain,
  finishWorkout,
  goToCard,
  isCardio,
  isMobility,
  itemFamily,
  loopInUse,
  loopName,
  minutesLeft,
  seeTip,
  seenTip,
  sittingOut,
  setNextWorkout,
  upcomingWorkouts,
  upNext,
  useSession,
  workoutFamily,
  workoutMinutes,
  lastMinutes,
  workoutPreview,
  type Level as LevelOf,
} from "@/store/session";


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
    <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + space.m, paddingHorizontal: space.l, paddingBottom: barSpace + space.m }}>
      <Column style={{ flex: 1, justifyContent: "center", gap: space.m }}>
        <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.display, ...font.display }}>
          {loopName(state, loopInUse(state))}
        </Text>
        <Text style={{ color: colors.text, ...font.body }}>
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
  // Which one is on top is known the moment you let go, not when it lands.
  const turn = (by: number) => setLook((l) => l + by);
  // Straight to one (Start, or a turn without a swipe): the deck goes with it.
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
      title: "They take turns",
      text: `${dayName(workout.name) || "This one"} is next. Each time you train, the next workout moves to the top by itself.`,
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
          paddingTop: insets.top + space.m,
          paddingHorizontal: space.l,
          width: "100%",
          maxWidth: COLUMN,
          alignSelf: "center",
          gap: space.l,
        }}
      >
        {inProgress ? null : <EasyWeek />}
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
                  borderRadius: radii.corner,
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
            {/* Without a swipe (a screen reader, a switch): the same turn, as actions. The
                shapes under the deck did this until 22 December 2026. */}
            <View
              style={{ flex: 1 }}
              accessibilityActions={n > 1 ? [{ name: "increment", label: "Next workout" }, { name: "decrement", label: "Workout before" }] : undefined}
              onAccessibilityAction={(e) => goTo((at + (e.nativeEvent.actionName === "decrement" ? n - 1 : 1)) % n)}
            >
              {round.map((w, i) => (
                <DeckSlot key={`${w.id}-${i}`} index={i} count={n} base={base} x={x} away={away} width={width} onTop={i === at}>
                  <DayCard
                    state={state}
                    workout={w}
                    inProgress={inProgress}
                    onStart={i === at ? start : undefined}
                    onEnd={i === at ? () => setEnding(true) : undefined}
                  />
                </DeckSlot>
              ))}
            </View>
          </GestureDetector>
        </View>

      </View>

      {/* Start is on the card now, a bar of ink along its foot (23 December 2026): only the tab bar's room is left under the deck. */}
      <View style={{ paddingBottom: barSpace + space.m }} />
      {touring ? <Tour steps={tourSteps} onDone={() => { setTouring(false); setState((s) => seeTip(s, "tour-today")); }} /> : null}
      {/* Two steps, kept (the user's choice from the board): a short drawer at the foot, its button by the thumb. */}
      <Sheet short visible={ending} title={`End ${dayName(workout.name)}?`} onClose={() => setEnding(false)}>
        <View style={{ paddingTop: space.m, paddingBottom: space.l + insets.bottom, gap: space.l }}>
          <Text variant="body" style={{ color: colors.text }}>
            {didTrain(state.active)
              ? "What you logged counts. The rest is marked skipped and the cycle moves on."
              : `Nothing logged yet, so ${dayName(workout.name)} stays next.`}
          </Text>
          <Button label="End workout" kind="primary" size="large" onPress={end} />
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
          { borderRadius: radii.corner, borderCurve: "continuous" },
          shade,
        ]}
      />
    </Animated.View>
  );
}

// Drawn again only when what it shows changes, so turning the deck redraws nothing.
export const DayCard = memo(function DayCard({ state, workout, inProgress = false, onStart, onEnd }: {
  state: SessionState;
  workout: Workout;
  inProgress?: boolean;
  /** Start, or Continue: on the card on top only. */
  onStart?: () => void;
  onEnd?: () => void;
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
  const active = state.active;
  const fold: FoldRow[] = inProgress
    ? (active?.items ?? []).map((it, i) => ({ lift: !isCardio(it) && !isMobility(it), minutes: cardMinutesLeft(state, i) }))
    : toLines(rows).map((l) => ({ lift: l.lift, minutes: l.minutes }));
  const [top, setTop] = useState(0);
  const overflows = box > 0 && content > box + 1;
  // A trial (22 Dec 2026): the card made like a workout's own cards. A top
  // in the day's colour taken nearly to ink, light words on it; a foot
  // tinted with the colour, the list on it in ink; the kind's faint print
  // over the whole card.
  // Two halves (23 December 2026), as a workout card is now: the name on
  // the day's colour, in ink; the list on a darker band of it; Start a bar
  // of ink along the foot. The kind's print runs faint under all of it.
  const foot = cardBand(family);
  const onTop = TEMPO.ink;
  const body: CardInk = { field: foot, ink: TEMPO.ink, soft: mix(TEMPO.ink, foot, 0.4), line: TEMPO.edge };
  const [whole, setWhole] = useState(0);
  const name = dayName(workout.name) || "Untitled";
  // The name's size by its length, so its line height is its own and two lines sit close.
  const nameSize = name.length <= 10 ? font.numeral : name.length <= 24 ? font.hero : font.display;
  const doneCount = inProgress ? (active?.items ?? []).filter((_, i) => cardMark(state, i) === "done").length : 0;
  const stands = inProgress ? `${doneCount} of ${fold.length} done` : "Not started";
  const length = inProgress ? (minutesLeft(state) ? `about ${minutesLeft(state)} min left` : "") : lastMinutes(state, workout.id) !== undefined ? `Last time ${lastMinutes(state, workout.id)} min` : `About ${workoutMinutes(state, workout)} min`;
  return (
    <CardHeight.Provider value={whole}>
    <View
      onLayout={(e) => setWhole(e.nativeEvent.layout.height)}
      style={{
        flex: 1,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: cardGround(family),
        // A line of ink round it, as the workout's cards have (27 December 2026).
        borderWidth: stroke.ink,
        borderColor: TEMPO.ink,
        overflow: "hidden",
      }}
    >
      <FootPrint family={family} color={cardLines(family)} />
      {/* A label, as a workout card's top is (23 December 2026): the name, then two ruled lines, close together. */}
      <View onLayout={(e) => setTop(e.nativeEvent.layout.height)} style={{ paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.m }}>
        {/* Two lines at most, whatever it is called: a longer name is set a size smaller, and only one too long even then is cut. */}
        <FitLines
          accessibilityRole="header"
          lines={2}
          least={NAME_LEAST}
          style={{ color: onTop, fontFamily: fonts.display, ...nameSize, lineHeight: nameSize.fontSize, textTransform: "uppercase", marginBottom: space.s }}
        >
          {name}
        </FitLines>
        {[[workout.subtitle ?? "", length], [`${fold.length} ${fold.length === 1 ? "exercise" : "exercises"}`, stands]].map(([left, right], i) => (
          <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", gap: space.m, paddingVertical: space.s, borderTopWidth: stroke.ink, borderTopColor: onTop, borderBottomWidth: i ? stroke.ink : 0, borderBottomColor: onTop }}>
            <Text ui numberOfLines={1} style={{ flexShrink: 1, color: onTop, ...kicker }}>{left}</Text>
            <Text ui style={{ color: onTop, ...kicker }}>{right}</Text>
          </View>
        ))}
      </View>
      <View style={{ flex: 1, backgroundColor: foot }}>
      <ScrollView
        style={{ flex: 1 }}
        onLayout={(e) => setBox(e.nativeEvent.layout.height)}
        onContentSizeChange={(_, h) => setContent(h)}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          setAtFoot(y + e.nativeEvent.layoutMeasurement.height >= e.nativeEvent.contentSize.height - 4);
        }}
        scrollEventThrottle={32}
        // Room under the last row, so it can be scrolled clear of the line at the foot.
        contentContainerStyle={{ paddingBottom: overflows ? space.l : space.m, gap: space.s }}
      >
        {inProgress ? <Progress ink={body} /> : <Preview rows={rows} ink={body} />}
        {missing.length > 0 ? (
          <Text style={{ color: body.soft, ...font.caption, paddingHorizontal: space.l }}>
            {missingLine(missing.map((e) => e.slot))}
          </Text>
        ) : null}
      </ScrollView>
      {/* More below: the list fades into the card's foot, rather than being cut by its edge. */}
      {/* A row tall and never solid before the edge, so the row at the edge is always caught fading, and none is hidden whole under it. */}
      {overflows && !atFoot ? <EdgeFade color={foot} height={LIST_ROW} solid={1} /> : null}
      </View>
      {/* Start, on the card it starts: ink from edge to edge, End beside it once you have begun. */}
      {/* The bar's own foot is rounded to the card's: a square End cut into the line round the card (27 December 2026). */}
      <View style={{ flexDirection: "row", backgroundColor: foot, borderTopWidth: stroke.ink, borderTopColor: TEMPO.ink, overflow: "hidden",
        borderBottomLeftRadius: radii.corner - stroke.ink, borderBottomRightRadius: radii.corner - stroke.ink, borderCurve: "continuous" }}>
        {inProgress ? <Button bar label="End" kind="primary" fill={foot} onFill={TEMPO.ink} size="large" flex={1} onPress={onEnd ?? idle} /> : null}
        <Button bar label={inProgress ? "Continue" : "Start"} kind="primary" fill={TEMPO.ink} onFill={cardGround(family)} size="large" flex={2} onPress={onStart ?? idle} />
      </View>
      {/* The line of ink round the card, drawn last, over everything in it:
          under the list, the fade at the foot painted over it and the card's
          edge came and went (14 Dec 2026). */}
      <View
        pointerEvents="none"
        style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, borderRadius: radii.corner, borderCurve: "continuous", boxShadow: CLAY_LOOK.puff }}
      />
    </View>
    </CardHeight.Provider>
  );
});

/** How far a long workout name may come down in size to fit its two lines. */
const NAME_LEAST = 0.5;
const idle = () => {};

/**
 * Today's list in its three parts, each on a band of its own shade from
 * edge to edge of the card, under a small heading with about how long it
 * takes: what comes before the first lift, the lifts, what comes after the
 * last. A workout with no lift in it is one list, with no headings.
 */
function Parts({ rows }: { rows: { lift: boolean; minutes: number; row: ReactNode }[]; ink: CardInk }) {
  // One list (23 December 2026): no heading over each part, no gap between them. The marks' colours say which is which.
  return <View accessibilityRole="list" style={{ paddingHorizontal: space.l, paddingTop: space.s }}>{rows.map((r) => r.row)}</View>;
}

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

const isTimed = (r: PreviewRow): boolean => r.family === "cardio" || r.family === "mobility";

/** One line of Today's list: a card of the workout, as it will be once started. */
type Line = { id: string; mark: string; family: Family; name: string; figure?: string; changed?: boolean; level?: LevelOf; label: string; lift: boolean; minutes: number };

/**
 * Today's list before the workout is started: a row for every card, in the
 * same marks as the workout left part way (`Progress`) and the workout's own
 * list, so the card looks one way whether or not you have begun. At a row's
 * end, what it asks: a lift's weight, a routine's time.
 */
const toLines = (rows: PreviewRow[]): Line[] =>
  rows.map((r) => {
    const timed = isTimed(r);
    return {
      id: r.id,
      family: r.family,
      mark: appearance === "original" ? FAMILY[r.family].mark : cardAccent(
        r.level ? "ladder" : r.exerciseId && byId(r.exerciseId)?.combo ? "combo" : r.family
      ),
      // A ladder is named for the step you are on, as its card will be.
      name: fullName(r.level?.name || r.name),
      // Short enough for one line: the time of a routine, the weight of a lift without "per hand".
      figure: timed ? r.amount.split(" · ").at(-1) : r.guess ? undefined : (r.weight?.replace(/ per \w+$/, "") ?? r.amount),
      changed: !!r.adjustmentLabel,
      lift: !timed,
      minutes: r.minutes,
      level: r.level,
      label: [fullName(r.name), r.level ? `level ${r.level.at} of ${r.level.of}, ${r.level.name}` : undefined, timed ? r.amount : (r.weight ?? r.amount), r.adjustment].filter(Boolean).join(". "),
    };
  });

/** The next workout, card by card (`toLines`), in its three parts. */
function Preview({ rows, ink }: { rows: PreviewRow[]; ink: CardInk }) {
  return (
    <Parts
      ink={ink}
      rows={toLines(rows).map((l) => ({
        lift: l.lift,
        minutes: l.minutes,
        row: (
          <WorkoutRow
            inked
            key={l.id}
            name={l.name}
            color={l.mark}
            height={PROGRESS_ROW}
            ground={ink.field}
            accessibilityLabel={l.label}
            // A number that changed since last time is in full ink; the rest sit back.
            detail={l.figure}
            strong={l.changed}
          >
            {/* A ladder's step, as its pips: which level it is, beside the name. */}
            {l.level ? <Level level={l.level} ink={ink} /> : null}
          </WorkoutRow>
        ),
      }))}
    />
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
  const { state, setState } = useSession();
  const active = state.active;
  if (!active) return null;
  return (
    <Parts
      ink={ink}
      rows={active.items.map((it, i) => {
        const done = cardMark(state, i) === "done";
        const current = i === active.cursor;
        // The workout's own list (its pull-down), row for row: `WorkoutRow`.
        // A tap carries on at that card.
        return {
          lift: !isCardio(it) && !isMobility(it),
          minutes: cardMinutesLeft(state, i),
          row: (
            <WorkoutRow
            inked
              key={i}
              name={fullName(cardName(state, i))}
              color={appearance === "original" || isCardio(it) || isMobility(it)
                ? FAMILY[itemFamily(it)].mark
                : cardAccent(it.chain ? "ladder" : byId(it.exerciseId)?.combo ? "combo" : itemFamily(it))}
              done={done}
              current={current}
              height={PROGRESS_ROW}
              ground={ink.field}
              accessibilityLabel={`${fullName(cardName(state, i))}. ${current ? "You are here. " : ""}${done ? "Done" : "Not done"}`}
              onPress={() => {
                setState((s) => (s.active ? goToCard(s, i) : s));
                router.push("/workout");
              }}
            />
          ),
        };
      })}
    />
  );
}
/** A row of the list, started or not: `LIST_ROW`, which the fold line counts by. */
const PROGRESS_ROW = LIST_ROW;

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
