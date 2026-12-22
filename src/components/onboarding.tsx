import { PART_NAME } from "@/data/split";
import { router } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Asset } from "expo-asset";
import {
  Animated,
  Easing,
  Image,
  Modal,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { Button } from "@/components/buttons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/icon";
import { FilmRun, IntroFilm, MainButton } from "@/components/intro";
import { COLUMN } from "@/components/screen";
import { Text } from "@/components/text";
import { TempoTop } from "@/components/tempo-top";
import { CLAY_LOOK, CLAY_TONE, colors, FILM_WHITE, fonts, radii, font, space, dimmed, iconSize, touch, kicker } from "@/constants/theme";
import type { Family } from "@/data/families";
import { Mark } from "@/components/mark";
import { kindOf } from "@/data/kinds";
import type { Workout } from "@/data/split";
import { dayName } from "@/lib/day-name";
import { fullName, moveName } from "@/lib/exercise-name";
import { GearIcon, symbolOf } from "@/components/gear-icon";
import type { Experience } from "@/lib/start-weight";
import { FIRST_CHAPTERS, FIRST_FILM } from "@/data/first-run";
import { READY_ABOUT, READY_NAME } from "@/data/ready-plans";
import { Segments } from "@/components/segments";
import { address, where, type Where } from "@/lib/home-screen";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import {
  applyPlan,
  workoutPreview,
  seeIntro,
  startFrom,
  useSession,
  wantsOnboarding,
  type Answers,
  type PreviewRow,
  type Ready,
} from "@/store/session";
import { haptic } from "@/lib/haptics";

/**
 * The first launch, as one flow from hello to the first workout:
 *
 *   Welcome                        Klay, everyone in clay, and what it is,
 *                                  isn't, gives and asks, on one page
 *   The film                       only if asked for from Welcome: why move,
 *                                  the gym's fear, the app's one move (`intro.tsx`)
 *   Put Klay on your Home Screen   only in a browser tab: how to open it full
 *                                  screen (see `lib/home-screen.ts`) — before
 *                                  any answers, so none are left behind
 *   Every day.                     five ideas as one run of short films,
 *   Push. Pull. Legs.              each following the last by itself, the
 *   Stronger, with less weight.    way stories play (`FilmRun`,
 *   Move well.                     `data/first-run.ts`)
 *   Your plan.                     the three workouts as they will be, and
 *                                  which to start from: Simple or Advanced,
 *                                  picked by seeing it; Start
 *
 * Nothing to press to be let on: until 17 December 2026 each idea was a
 * page of its own that stopped at its end and waited for Next, five times
 * over, and the run ended on a film. The fifth, "One card at a time", is
 * now said by the tour on the first workout, on the real card. Skip, at
 * the top of the films, and the button under them both go to Your plan.
 * (Until 16 December 2026 the last page also had "I already train", which
 * led to a page about Plan and heavier first weights. Each lift asks how
 * its first set felt, so the weights find themselves.)
 *
 * Written for someone a bit scared of the gym, whom nobody ever showed what
 * to do: nothing promises results.
 *
 * Klay is opinionated so nobody has to set anything up: everyone starts on
 * Push, Pull, Legs at a gym, small — three lifts a day, every day — and the
 * plan grows as you keep coming (see `data/growth.ts`). Changing it is Plan's
 * job. Nothing is asked about you (it was, until 14 December 2026: lifting
 * before, weight, sex, push-ups, all for the first weights). The weights
 * start light instead, each lift asks how its first time felt, and a weight
 * typed on a card is the one Klay goes on from. Nor is the sound asked
 * (it was, until 15 December 2026): the voice is on, and mute is at the top
 * of every workout.
 *
 * One look all the way through — each page
 * sliding in from the side it comes from — so it reads as one thing, not a
 * set-up followed by a tour. Only on a phone that has never trained.
 */
export function Onboarding() {
  const { state, setState } = useSession();
  if (!wantsOnboarding(state)) return null;
  const begun = applyPlan(state, answersFor("new"));
  return (
    <Steps
      plans={(level) => {
        // Each workout as Today will list it: warm-up, lifts, what closes it, and how much of each.
        const at = level === "beginner" ? begun : startFrom(begun, level);
        return at.workouts.map((workout) => ({ workout, rows: workoutPreview(at, workout) }));
      }}
      onDone={(level) => {
        // Start lands on Today, where the first workout is. The first run
        // lies over whatever screen was open: begun again from Settings, it
        // closed onto the You tab (found 17 December 2026).
        router.dismissTo("/");
        setState((s) => {
          const start = applyPlan(s, answersFor("new"));
          return seeIntro(level && level !== "beginner" ? startFrom(start, level) : start);
        });
      }}
    />
  );
}

type Step = "welcome" | "film" | "home" | "films" | "plan";

/**
 * The plan is not a question: Push, Pull, Legs at a gym. Nor are the first
 * weights. They start light, lighter still for someone new, and a weight
 * typed on a card and trained is the one Klay goes on from.
 */
const answersFor = (experience: Experience): Answers => ({ home: null, time: "long", easy: [], lifter: { experience } });

const tap = () => haptic.tick();

/** The three sizes of plan, as the last page offers them. */

function Steps({
  plans,
  onDone,
}: {
  /** The workouts of a ready-made plan, and what is in each, to show before the first one. */
  plans: (level: Ready) => { workout: Workout; rows: PreviewRow[] }[];
  /** Start: on the plan everyone starts on, or on the ready-made one picked. */
  onDone: (level?: Ready) => void;
}) {
  const insets = useSafeAreaInsets();
  const [trail, setTrail] = useState<Step[]>(["welcome"]);
  const [forward, setForward] = useState(true);
  const [place] = useState(where);
  // The size of plan picked on the last page: the small start, until another is.
  const [level, setLevel] = useState<Ready>("beginner");

  const step = trail[trail.length - 1];
  const go = (next: Step) => {
    setForward(true);
    setTrail((t) => [...t, next]);
  };
  const back = () => {
    setForward(false);
    setTrail((t) => (t.length > 1 ? t.slice(0, -1) : t));
  };
  // From the film to the films of the ideas (by way of the Home Screen, in a browser).
  const afterFilm = () => go(place === "app" ? "films" : "home");

  const page = (() => {
    switch (step) {
      case "welcome":
        return <Welcome onBegin={afterFilm} onFilm={() => go("film")} />;
      case "film":
        // The film first: it says why, and sets the tone for the rest (see `intro.tsx`).
        return (
          <View style={{ flex: 1 }}>
            <IntroFilm />
            <View style={{ paddingHorizontal: space.l, paddingTop: space.m }}>
              <MainButton label="Let's go" onPress={afterFilm} />
            </View>
          </View>
        );
      case "home":
        return <HomeScreen place={place} onNext={() => go("films")} />;
      case "films":
        // The ideas, as one run of short films: each follows the last by
        // itself and the run ends on your plan. The button is the way
        // there at any moment, for whoever has seen enough.
        return (
          <View style={{ flex: 1 }}>
            <FilmRun source={FIRST_FILM} chapters={FIRST_CHAPTERS} onDone={() => go("plan")} />
            <View style={{ width: "100%", maxWidth: COLUMN, alignSelf: "center", paddingHorizontal: space.l, paddingTop: space.m }}>
              <MainButton label="See your plan" onPress={() => go("plan")} />
            </View>
          </View>
        );
      case "plan":
        // The run ends on something of your own: the three days as they
        // will be, Simple unless you say otherwise. A switch over the cards
        // shows the other one, Advanced: the cards grow and shrink as it is
        // flipped, so the choice is made by seeing it. Either is a place to
        // start, and the line under the cards says so. (The choice has been
        // a page of its own, a switch, and a sheet behind a button; the
        // switch is back at the user's asking, 17 December 2026, now with
        // two options where there were three.)
        return (
          <Page
            title="Your plan."
            body="Three days that take turns: Push, then Pull, then Legs. This is where you start, not a rule."
            action={{ label: "Start", onPress: () => onDone(level) }}
          >
            <Segments
              options={[{ value: "beginner", label: READY_NAME.beginner }, { value: "advanced", label: READY_NAME.advanced }]}
              value={level === "advanced" ? "advanced" : "beginner"}
              onChange={(to) => setLevel(to)}
            />
            {/* A new row for each plan, so it starts again at the first day. */}
            <Days key={level} plans={plans(level)} />
            <Text style={{ color: colors.muted, fontFamily: fonts.text, ...font.body }}>
              {`${READY_ABOUT[level]} Every day, exercise, set and weight can be changed later, and you can add your own.`}
            </Text>
          </Page>
        );
    }
  })();

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen" aria-label="Getting started">
      {/* A page that is a film is the film's white all over, so the film has no edge. */}
      <View style={{ flex: 1, backgroundColor: step === "film" || step === "films" ? FILM_WHITE : colors.bg, paddingTop: insets.top }}>
        {/* Welcome has nothing to go back to, skip or count: its room goes to the pitch. */}
        {step === "welcome" ? null : (
        <View
          style={{
            height: 44,
            paddingHorizontal: space.m,
            flexDirection: "row",
            alignItems: "center",
            gap: space.s,
          }}
        >
          <View style={{ width: 44 }}>
            {trail.length > 1 ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                onPress={back}
                hitSlop={touch.slop}
                style={({ pressed }) => ({
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? dimmed.pressedText : 1,
                })}
              >
                <Icon name="back" size={iconSize.m} color={colors.text} />
              </Pressable>
            ) : null}
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>

          </View>
          <View style={{ width: 44, alignItems: "flex-end" }}>
            {/* Out of the film, on to the ideas; out of the ideas, on to the app. */}
            {step === "film" || step === "films" ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={step === "film" ? "Skip the film" : "Skip the films"}
                onPress={step === "film" ? afterFilm : () => go("plan")}
                hitSlop={touch.slop}
                style={({ pressed }) => ({
                  minHeight: touch.min,
                  justifyContent: "center",
                  opacity: pressed ? dimmed.pressedText : 1,
                })}
              >
                <Text style={{ color: colors.muted, fontFamily: fonts.text, ...font.body }}>
                  Skip
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
        )}
        <Enter key={trail.length + String(step)} forward={forward}>
          {page}
        </Enter>
        <View style={{ height: Math.max(insets.bottom, 16) }} />
      </View>
    </Modal>
  );
}

// ---- motion ----

/** Each page slides in from the side it comes from, and fades up. */
function Enter({ forward, children }: { forward: boolean; children: ReactNode }) {
  const still = useReduceMotion();
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      duration: still ? 160 : 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [t, still]);
  const shift = still ? 0 : forward ? 28 : -28;
  return (
    <Animated.View
      style={{
        flex: 1,
        opacity: t,
        transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [shift, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

// ---- the Home Screen ----

const HOME_SCREEN: Record<Exclude<Where, "app">, { title: string; body: string; steps: string[]; copy?: boolean; next: string }> = {
  "ios-safari": {
    title: "Put Klay on your Home Screen.",
    body: "In Safari, the bars at the top and bottom take up room and make everything small. From your Home Screen, Klay fills the whole screen, like an app.",
    steps: [
      "Tap Share: the square with an arrow. Can't see it? Tap ⋯ first.",
      "Tap “Add to Home Screen”, then “Add”.",
      "Close Safari and open Klay from your Home Screen.",
    ],
    next: "Keep going in Safari",
  },
  "ios-other": {
    title: "Open Klay in Safari.",
    body: "Klay goes on your Home Screen from Safari. From there it fills the whole screen, like an app, without a browser's bars making everything small.",
    steps: [
      "Copy the link below and open it in Safari.",
      "In Safari, tap Share: the square with an arrow. Can't see it? Tap ⋯ first.",
      "Tap “Add to Home Screen”, then open Klay from your Home Screen.",
    ],
    copy: true,
    next: "Keep going here",
  },
  android: {
    title: "Put Klay on your Home Screen.",
    body: "In the browser, its bars take up room and make everything small. From your Home Screen, Klay fills the whole screen, like an app.",
    steps: [
      "Tap ⋮ at the top right.",
      "Tap “Add to Home screen” or “Install app”.",
      "Open Klay from your Home Screen.",
    ],
    next: "Keep going in the browser",
  },
  computer: {
    title: "Klay is made for your phone.",
    body: "You take it to the gym. On your phone's Home Screen it fills the whole screen, like an app.",
    steps: [
      "On your phone, open the link below. On an iPhone, use Safari.",
      "Tap Share, then “Add to Home Screen”. On Android, tap ⋮, then “Add to Home screen”.",
      "Open Klay from your Home Screen.",
    ],
    copy: true,
    next: "Keep going here",
  },
};

/**
 * In a browser tab, how to open Klay full screen instead — said once, at the
 * start, with the way on always there: it's advice, not a gate.
 */
function HomeScreen({ place, onNext }: { place: Where; onNext: () => void }) {
  const [copied, setCopied] = useState(false);
  if (place === "app") return null;
  const say = HOME_SCREEN[place];
  const link = address();
  const copy = () => {
    tap();
    navigator.clipboard
      ?.writeText(`https://${link}`)
      .then(() => setCopied(true))
      .catch(() => {});
  };
  return (
    <Page title={say.title} body={say.body} action={{ label: say.next, onPress: onNext }}>
      {say.steps.map((line, i) => (
        <View key={i} style={{ flexDirection: "row", gap: space.m, alignItems: "flex-start" }}>
          <View
            style={{
              width: 34,
              height: 34,
              borderRadius: radii.pill,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: colors.surface,
            }}
          >
            <Text style={{ color: colors.text, fontFamily: fonts.strong, ...font.body }}>{i + 1}</Text>
          </View>
          <Text style={{ flex: 1, paddingTop: space.xs, color: colors.text, fontFamily: fonts.text, ...font.body }}>
            {line}
          </Text>
        </View>
      ))}
      {say.copy && link ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copied ? "Link copied" : `Copy the link, ${link}`}
          onPress={copy}
          style={({ pressed }) => ({
            marginTop: space.s,
            minHeight: touch.row,
            paddingHorizontal: space.m,
            flexDirection: "row",
            alignItems: "center",
            gap: space.s,
            borderRadius: radii.corner,
            borderCurve: "continuous",
            backgroundColor: copied ? colors.riseWash : colors.surface,
            opacity: pressed ? dimmed.pressed : 1,
          })}
        >
          <Text style={{ flex: 1, color: colors.text, fontFamily: fonts.strong, ...font.body }}>{link}</Text>
          <Text style={{ color: colors.text, fontFamily: fonts.text, ...font.body }}>
            {copied ? "Copied" : "Copy link"}
          </Text>
        </Pressable>
      ) : null}
    </Page>
  );
}

// ---- welcome ----

/**
 * Everyone in clay, together (art/clay/together-*.png, made ready by
 * art/welcome-export.mjs), and the same picture with only the heads that
 * stand in front of the name cut out: laid one on the other with the name
 * between, the letters weave through the group.
 */
const TOGETHER = require("../../assets/clay/together.webp");
const TOGETHER_FRONT = require("../../assets/clay/together-front.webp");
/** The name's size and height on the picture, as shares of its width (see the export's printout). */
const NAME = { size: 0.25, top: 0.0 };

/**
 * What Klay is, in four words, in four of the deck's own colours and shapes:
 * it shows you how, it's ready the moment you are, it grows as you do
 * (data/growth.ts, the chains, the weights), and it's yours to change.
 */
const PITCH: { family: Family; big: string; line: string }[] = [
  { family: "push", big: "Shown", line: "Every exercise, and how it's done." },
  { family: "pull", big: "Ready", line: "Start easy. Klay says what to do." },
  { family: "legs", big: "Grows", line: "Adds weight as you get stronger." },
  { family: "cardio", big: "Yours", line: "Change anything, or build your own." },
];

/**
 * The first thing a new phone sees: the name woven through everyone in
 * clay, the slogan and what Klay is in a line, then what it gives in four
 * coloured tiles, so you know what this is before it asks you anything.
 * Begin goes to the questions; the film waits behind a link for whoever
 * wants it (and in Settings). At large text it scrolls, the button staying put.
 */
function Welcome({ onBegin, onFilm }: { onBegin: () => void; onFilm: () => void }) {
  const { width } = useWindowDimensions();
  // Edge to edge: the group is the page's picture, not an illustration in it.
  const side = Math.min(width, COLUMN);
  // Its shape from the asset itself, the same on the phone and the web
  // (Image.resolveAssetSource is phone-only: the web page went blank).
  const { width: w, height: h } = Asset.fromModule(TOGETHER);
  const tall = w && h ? (side * h) / w : side * 0.77;
  const size = side * NAME.size;
  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          width: "100%",
          maxWidth: COLUMN,
          alignSelf: "center",
          paddingHorizontal: space.l,
          paddingBottom: space.m,
        }}
      >
        <View style={{ alignSelf: "center", width: side, height: tall, marginHorizontal: -space.l }}>
          <Image aria-hidden source={TOGETHER} style={{ position: "absolute", width: side, height: tall }} />
          <Text
            accessibilityRole="header"
            accessibilityLabel="Klay"
            maxFontSizeMultiplier={1}
            style={{
              position: "absolute",
              top: side * NAME.top,
              width: side,
              textAlign: "center",
              color: colors.text,
              fontFamily: fonts.display,
              fontSize: size,
              lineHeight: size * 1.05,
              letterSpacing: -size * 0.02,
            }}
          >
            KLAY
          </Text>
          <Image aria-hidden source={TOGETHER_FRONT} style={{ position: "absolute", width: side, height: tall }} />
        </View>
        <Text style={{ color: colors.text, fontFamily: fonts.display, ...font.display, textAlign: "center", marginTop: space.m }}>
          Get in shape.
        </Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.text, ...font.body, textAlign: "center", marginTop: space.xs }}>
          The gym app that shows you what to do.
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s, marginTop: space.l }}>
          {PITCH.map((p) => (
            <Tile key={p.family} {...p} />
          ))}
        </View>
      </ScrollView>
      <View style={{ width: "100%", maxWidth: COLUMN, alignSelf: "center", paddingHorizontal: space.l, paddingTop: space.m }}>
        <Button kind="primary" size="large" label="Begin" trailingIcon="forward" onPress={onBegin} />
        <Pressable
          accessibilityRole="button"
          onPress={onFilm}
          hitSlop={touch.slop}
          style={({ pressed }) => ({ minHeight: touch.min, alignItems: "center", justifyContent: "center", opacity: pressed ? dimmed.pressedText : 1 })}
        >
          <Text style={{ color: colors.muted, fontFamily: fonts.strong, ...font.body }}>Watch the film first</Text>
        </Pressable>
      </View>
    </>
  );
}

/** One thing Klay gives: a lump of a family's clay, its fact big, a line under it, its shape in the corner. */
function Tile({ family, big, line }: { family: Family; big: string; line: string }) {
  const tone = CLAY_TONE[family];
  return (
    <View
      style={{
        flexBasis: "45%",
        flexGrow: 1,
        padding: space.m,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: tone.card,
        overflow: "hidden",
      }}
    >
      <TempoTop color={tone.card} />
      <View aria-hidden style={{ position: "absolute", top: space.m, right: space.m }}>
        <Mark family={family} size={iconSize.s} color={tone.ink} plain />
      </View>
      <Text style={{ color: tone.ink, fontFamily: fonts.display, ...font.title }}>{big}</Text>
      <Text style={{ color: tone.ink, fontFamily: fonts.strong, ...font.caption, marginTop: space.xs }}>{line}</Text>
    </View>
  );
}

/**
 * One day of the plan in its family's clay: its name, its shape, and all
 * that is in it, in the order it is done, each with how much: the cardio
 * and mobility that open it, the lifts (in a heavier hand), and what closes
 * it. All of it, not the lifts alone, since that is where the three sizes
 * of plan differ most.
 */
/** How much of the next workout's card shows at the edge, to say there is one. */
const PEEK = space.l;

/**
 * The plan's workouts side by side, one card at a time with the next one
 * showing at the edge: gone through by swiping, as the cards of a workout
 * are. So the whole page is in sight at once, with Start under it. (They
 * were stacked down the page until 17 December 2026: only Push showed, and
 * the rest was a long scroll.)
 */
function Days({ plans }: { plans: { workout: Workout; rows: PreviewRow[] }[] }) {
  const { width } = useWindowDimensions();
  const card = Math.min(width, COLUMN) - space.l * 2 - PEEK;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={card + space.s}
      decelerationRate="fast"
      accessibilityLabel="The plan's workouts"
      // To the screen's edges, past the page's own margin, so a card slides out of sight and not into a gap.
      style={{ marginHorizontal: -space.l, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: space.l, gap: space.s }}
    >
      {plans.map(({ workout, rows }, i) => (
        <View key={workout.id} style={{ width: card }}>
          <Day day={i + 1} workout={workout} rows={rows} />
        </View>
      ))}
    </ScrollView>
  );
}

function Day({ day, workout, rows }: { /** Which day of the plan it is, from 1: said over its name, so three cards read as three days. */ day: number; workout: Workout; rows: PreviewRow[] }) {
  const family = kindOf(workout) as Family;
  const tone = CLAY_TONE[family] ?? CLAY_TONE.push;
  const timed = (r: PreviewRow) => r.family === "cardio" || r.family === "mobility";
  // Short enough for one line: a routine's minutes, without its count of moves.
  const amount = (r: PreviewRow) => (timed(r) ? (r.amount.split(" · ").at(-1) ?? r.amount) : r.amount.replace(" each side", ""));
  // A day in its three parts, each under its name: what opens it, the lifts,
  // what closes it. Told by where the cardio and mobility sit, before the
  // first lift or after the last. A part with nothing in it is left out.
  const first = rows.findIndex((r) => !timed(r));
  const last = rows.findLastIndex((r) => !timed(r));
  const parts = (
    first < 0
      ? [{ label: PART_NAME.start, rows }]
      : [
          { label: PART_NAME.start, rows: rows.slice(0, first) },
          { label: PART_NAME.main, rows: rows.slice(first, last + 1) },
          { label: PART_NAME.finish, rows: rows.slice(last + 1) },
        ]
  ).filter((part) => part.rows.length > 0);
  return (
    <View
      accessible
      accessibilityLabel={`Workout ${day}, ${dayName(workout.name)}: ${rows.map((r) => `${fullName(r.name)}, ${r.amount}`).join(". ")}`}
      style={{
        flex: 1,
        padding: space.m,
        gap: space.xs,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: tone.card,
        overflow: "hidden",
      }}
    >
      <TempoTop color={tone.card} />
      <View aria-hidden style={{ position: "absolute", top: space.m, right: space.m }}>
        <Mark family={family} size={iconSize.s} color={tone.ink} plain />
      </View>
      <Text style={{ color: tone.ink, ...kicker }}>{`Workout ${day}`}</Text>
      <Text style={{ color: tone.ink, fontFamily: fonts.display, ...font.title }}>{dayName(workout.name)}</Text>
      {parts.map((part) => (
        <View key={part.label} style={{ gap: space.xs, marginTop: space.s }}>
          <Text style={{ color: tone.ink, ...kicker }}>{part.label}</Text>
          {part.rows.map((r) => (
            <View key={r.id} style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
              <GearIcon gear={symbolOf(r)} size={iconSize.m} color={tone.ink} />
              <Text style={{ flex: 1, color: tone.ink, fontFamily: fonts.strong, ...font.body }}>{moveName(r.name)}</Text>
              <Text style={{ color: tone.ink, fontFamily: fonts.text, ...font.caption, fontVariant: ["lining-nums", "tabular-nums"] }}>{amount(r)}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

// ---- the page ----

/**
 * One step: a picture if it has one, a heading that says what it means, a
 * line under it, room around them; the button stays put at the bottom.
 */
function Page({
  art,
  title,
  body,
  action,
  after,
  children,
}: {
  art?: ReactNode;
  title: string;
  body: string;
  /** The way on. `disabled` until the page's question is answered. */
  action?: { label: string; onPress: () => void; disabled?: boolean };
  after?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          width: "100%",
          maxWidth: COLUMN,
          alignSelf: "center",
          paddingHorizontal: space.l,
          paddingTop: art ? space.s : space.l,
          paddingBottom: space.l,
          gap: space.s,
        }}
      >
        {art}
        <Text
          accessibilityRole="header"
          style={{ color: colors.text, fontFamily: fonts.display, ...font.display }}
        >
          {title}
        </Text>
        <Text
          style={{
            color: colors.text,
            fontFamily: fonts.text,
            ...font.body,
            marginBottom: space.l,
          }}
        >
          {body}
        </Text>
        {children}
      </ScrollView>
      {action ? (
        <View
          style={{
            width: "100%",
            maxWidth: COLUMN,
            alignSelf: "center",
            paddingHorizontal: space.l,
            paddingTop: space.m,
            gap: space.xs,
          }}
        >
          <Button kind="primary" size="large" label={action.label} trailingIcon="forward" disabled={action.disabled} onPress={action.onPress} />
          {after}
        </View>
      ) : null}
    </>
  );
}
