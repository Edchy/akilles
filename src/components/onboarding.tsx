import { useEffect, useRef, useState, type ReactNode } from "react";
import { Asset } from "expo-asset";
import { useRouter } from "expo-router";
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
import { ClayPicture, IntroFilm, MainButton, READY } from "@/components/intro";
import { COLUMN } from "@/components/screen";
import { Text } from "@/components/text";
import { CLAY_LOOK, CLAY_TONE, colors, fonts, radii, font, space, dimmed } from "@/constants/theme";
import type { Family } from "@/data/families";
import { Mark } from "@/components/mark";
import { byId } from "@/data/exercises";
import { kindOf } from "@/data/kinds";
import type { Workout } from "@/data/split";
import { fullName } from "@/lib/exercise-name";
import type { Experience } from "@/lib/start-weight";
import { address, where, type Where } from "@/lib/home-screen";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import {
  applyPlan,
  seeIntro,
  useSession,
  wantsOnboarding,
  type Answers,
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
 *   Move every day.                the goal, and that a missed day owes nothing
 *   One card at a time.            what a workout is
 *   Your deck starts small.        Push, Pull, Legs and what is in each
 *   It grows with you.             new cards, levels, weights; then Start
 *   Make it yours.                 only from "I already train": heavier
 *                                  first weights, and on to Plan to change it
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
  const router = useRouter();
  if (!wantsOnboarding(state)) return null;
  return (
    <Steps
      plan={applyPlan(state, answersFor("new")).workouts}
      onDone={(experience, toPlan) => {
        setState((s) => seeIntro(applyPlan(s, answersFor(experience))));
        if (toPlan) router.push("/plan");
      }}
    />
  );
}

type Step = "welcome" | "film" | "home" | "move" | "card" | "deck" | "grows" | "trained";

/** The four pages that say what Klay is, one idea each: counted by the dots at the top. */
const IDEAS: Step[] = ["move", "card", "deck", "grows"];

/**
 * The plan is not a question: Push, Pull, Legs at a gym. Nor are the first
 * weights. They start light, lighter still for someone new, and a weight
 * typed on a card and trained is the one Klay goes on from.
 */
const answersFor = (experience: Experience): Answers => ({ home: null, time: "long", easy: [], lifter: { experience } });

const tap = () => haptic.tick();

function Steps({
  plan,
  onDone,
}: {
  /** The workouts everyone starts on, to show before the first one. */
  plan: Workout[];
  onDone: (experience: Experience, toPlan?: boolean) => void;
}) {
  const insets = useSafeAreaInsets();
  const [trail, setTrail] = useState<Step[]>(["welcome"]);
  const [forward, setForward] = useState(true);
  const [place] = useState(where);

  const step = trail[trail.length - 1];
  const go = (next: Step) => {
    setForward(true);
    setTrail((t) => [...t, next]);
  };
  const back = () => {
    setForward(false);
    setTrail((t) => (t.length > 1 ? t.slice(0, -1) : t));
  };
  // From the film to the four ideas (by way of the Home Screen, in a browser).
  const afterFilm = () => go(place === "app" ? "move" : "home");

  const page = (() => {
    switch (step) {
      case "welcome":
        return <Welcome onBegin={afterFilm} onFilm={() => go("film")} />;
      case "film":
        // The film first: it says why, and sets the tone for the rest (see `intro.tsx`).
        return (
          <View style={{ flex: 1 }}>
            <IntroFilm />
            <View style={{ paddingHorizontal: space.xl, paddingTop: space.m }}>
              <MainButton label="Let's go" onPress={afterFilm} />
            </View>
          </View>
        );
      case "home":
        return <HomeScreen place={place} onNext={() => go("move")} />;
      // Four pages, one idea each, a picture over a few words (until 15
      // December 2026 it was one page, "Here is your plan.", and too much to
      // read). The pictures are stills, where short films with the voice
      // are meant to go.
      case "move":
        return (
          <Page
            art={<Still><ClayPicture source={READY} width={STILL.width} /></Still>}
            title="Move every day."
            body="That is the whole goal: come in, move, go home. Every other day is fine too. Miss a day and nothing is owed. The next workout just waits."
            action={{ label: "Next", onPress: () => go("card") }}
          />
        );
      case "card":
        return (
          <Page
            art={<Still><CardStill /></Still>}
            title="One card at a time."
            body="A workout is a small stack of cards. Each card is one thing to do. Do it, swipe, and the next one comes."
            action={{ label: "Next", onPress: () => go("deck") }}
          />
        );
      case "deck":
        return (
          <Page
            title="Your deck starts small."
            body="Three workouts that take turns. Each has a warm-up, three lifts and a stretch: about forty minutes."
            action={{ label: "Next", onPress: () => go("grows") }}
          >
            {plan.map((w) => (
              <Day key={w.id} workout={w} />
            ))}
          </Page>
        );
      case "grows":
        // Start is the way on; the link is for someone who already trains
        // and wants it their way.
        return (
          <Page
            art={<Still><LevelStill /></Still>}
            title="It grows with you."
            body="Keep coming and new cards arrive: another lift, a longer stretch, a skill like the pull-up, learned a level at a time. Change any card yourself, whenever you like."
            action={{ label: "Start", onPress: () => onDone("new") }}
            after={<Link label="I already train" onPress={() => go("trained")} />}
          />
        );
      case "trained":
        return (
          <Page
            title="Make it yours."
            body={
              "You start on the same plan, with heavier first weights.\n\n" +
              "Change it on Plan: tap a workout to swap, add or remove exercises, add a workout of your own with +, or tap the plan's name to pick another plan."
            }
            action={{ label: "Change my plan", onPress: () => onDone("lots", true) }}
            after={<Link label="Start training" onPress={() => onDone("lots")} />}
          />
        );
    }
  })();

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen" aria-label="Getting started">
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top }}>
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
                hitSlop={8}
                style={({ pressed }) => ({
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: pressed ? dimmed.pressedText : 1,
                })}
              >
                <Icon name="back" size={20} color={colors.text} />
              </Pressable>
            ) : null}
          </View>
          <View style={{ flex: 1, alignItems: "center" }}>
            {IDEAS.includes(step) ? <Dots at={IDEAS.indexOf(step)} of={IDEAS.length} /> : null}
          </View>
          <View style={{ width: 44, alignItems: "flex-end" }}>
            {step === "film" ? (
              <Pressable
                accessibilityRole="button"
                onPress={afterFilm}
                hitSlop={8}
                style={({ pressed }) => ({
                  minHeight: 44,
                  justifyContent: "center",
                  opacity: pressed ? dimmed.pressedText : 1,
                })}
              >
                <Text style={{ color: colors.muted, fontFamily: fonts.regular, fontSize: font.body.fontSize }}>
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
        <View key={i} style={{ flexDirection: "row", gap: space.l, alignItems: "flex-start" }}>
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
            <Text style={{ color: colors.text, fontFamily: fonts.medium, fontSize: font.lead.fontSize }}>{i + 1}</Text>
          </View>
          <Text style={{ flex: 1, paddingTop: space.xs, color: colors.text, fontFamily: fonts.regular, ...font.lead }}>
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
            minHeight: 60,
            paddingHorizontal: space.l,
            flexDirection: "row",
            alignItems: "center",
            gap: space.m,
            borderRadius: radii.row,
            borderCurve: "continuous",
            backgroundColor: copied ? colors.riseWash : colors.surface,
            opacity: pressed ? dimmed.pressed : 1,
          })}
        >
          <Text style={{ flex: 1, color: colors.text, fontFamily: fonts.medium, fontSize: font.lead.fontSize }}>{link}</Text>
          <Text style={{ color: colors.text, fontFamily: fonts.italic, fontSize: font.body.fontSize }}>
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
  { family: "legs", big: "Grows", line: "Adds exercises and weight as you go." },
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
          paddingHorizontal: space.xl,
          paddingBottom: space.l,
        }}
      >
        <View style={{ alignSelf: "center", width: side, height: tall, marginHorizontal: -space.xl }}>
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
        <Text style={{ color: colors.muted, fontFamily: fonts.regular, ...font.lead, textAlign: "center", marginTop: space.xs }}>
          The gym app that shows you what to do.
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.m, marginTop: space.xl }}>
          {PITCH.map((p) => (
            <Tile key={p.family} {...p} />
          ))}
        </View>
      </ScrollView>
      <View style={{ width: "100%", maxWidth: COLUMN, alignSelf: "center", paddingHorizontal: space.xl, paddingTop: space.m }}>
        <Button kind="primary" size="large" label="Begin" trailingIcon="forward" onPress={onBegin} />
        <Pressable
          accessibilityRole="button"
          onPress={onFilm}
          hitSlop={4}
          style={({ pressed }) => ({ minHeight: 44, alignItems: "center", justifyContent: "center", opacity: pressed ? dimmed.pressedText : 1 })}
        >
          <Text style={{ color: colors.muted, fontFamily: fonts.medium, ...font.body }}>Watch the film first</Text>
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
        padding: space.l,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: tone.card,
        boxShadow: CLAY_LOOK.bump,
      }}
    >
      <View aria-hidden style={{ position: "absolute", top: space.l, right: space.l }}>
        <Mark family={family} size={14} color={tone.ink} plain />
      </View>
      <Text style={{ color: tone.ink, fontFamily: fonts.display, ...font.title }}>{big}</Text>
      <Text style={{ color: tone.ink, fontFamily: fonts.medium, ...font.small, marginTop: space.xxs }}>{line}</Text>
    </View>
  );
}

/** Where you are in the four ideas: a dot each, the one you are on in ink. */
function Dots({ at, of }: { at: number; of: number }) {
  return (
    <View accessible accessibilityLabel={`${at + 1} of ${of}`} style={{ flexDirection: "row", gap: space.s }}>
      {Array.from({ length: of }, (_, i) => (
        <View
          key={i}
          style={{ width: DOT, height: DOT, borderRadius: DOT / 2, backgroundColor: i === at ? colors.text : colors.line }}
        />
      ))}
    </View>
  );
}
const DOT = 8;

/** The sizes of the stills: a picture's width, a card's, its circles. */
const STILL = { width: 300, card: 240, circle: 52, pip: 14 } as const;

/** A page's picture, centred, with room under it. A still now; a short film later. */
function Still({ children }: { children: ReactNode }) {
  return (
    <View aria-hidden style={{ alignItems: "center", justifyContent: "center", paddingVertical: space.l }}>
      {children}
    </View>
  );
}

/** A lift's card, small: its name, its weight, a circle a set, on two more cards waiting. */
function CardStill() {
  const tone = CLAY_TONE.push;
  const card = {
    width: STILL.card,
    borderRadius: radii.card,
    borderCurve: "continuous",
    boxShadow: CLAY_LOOK.puff,
  } as const;
  return (
    <View style={{ paddingBottom: space.l }}>
      <View style={{ ...card, position: "absolute", left: space.l, right: -space.l, top: space.l, bottom: 0, width: undefined, backgroundColor: CLAY_TONE.legs.card }} />
      <View style={{ ...card, position: "absolute", left: space.s, right: -space.s, top: space.s, bottom: space.s, width: undefined, backgroundColor: CLAY_TONE.pull.card }} />
      <View style={{ ...card, alignItems: "center", gap: space.s, padding: space.l, backgroundColor: tone.card }}>
        <Text style={{ color: tone.ink, fontFamily: fonts.display, ...font.heading }}>DB bench press</Text>
        <Text style={{ color: tone.ink, fontFamily: fonts.display, ...font.display }}>10</Text>
        <Text style={{ color: tone.ink, fontFamily: fonts.medium, ...font.small }}>kg per hand</Text>
        <View style={{ flexDirection: "row", gap: space.s, marginTop: space.s }}>
          {[true, false, false].map((done, i) => (
            <View
              key={i}
              style={{
                width: STILL.circle,
                height: STILL.circle,
                borderRadius: STILL.circle / 2,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: done ? CLAY_LOOK.ink : CLAY_LOOK.well,
                boxShadow: CLAY_LOOK.puff,
              }}
            >
              <Text style={{ color: done ? tone.card : CLAY_LOOK.ink, fontFamily: fonts.display, ...font.heading }}>6</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** A card that arrives later, and grows: the pull-up, on the second of its four levels. */
function LevelStill() {
  const tone = CLAY_TONE.pull;
  return (
    <View
      style={{
        width: STILL.card,
        alignItems: "center",
        gap: space.s,
        padding: space.l,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: tone.card,
        boxShadow: CLAY_LOOK.puff,
      }}
    >
      <Text style={{ color: tone.ink, fontFamily: fonts.medium, ...font.small }}>New card</Text>
      <Text style={{ color: tone.ink, fontFamily: fonts.display, ...font.title }}>Pull-up</Text>
      <View style={{ flexDirection: "row", gap: space.xs }}>
        {[true, true, false, false].map((on, i) => (
          <View
            key={i}
            style={{
              width: STILL.pip,
              height: STILL.pip,
              borderRadius: STILL.pip / 2,
              backgroundColor: on ? CLAY_LOOK.ink : "transparent",
              boxShadow: CLAY_LOOK.puff,
            }}
          />
        ))}
      </View>
      <Text style={{ color: tone.ink, fontFamily: fonts.medium, ...font.small }}>Level 2 of 4</Text>
    </View>
  );
}

/** A quiet way on, under the page's button. */
function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({ minHeight: 44, alignItems: "center", justifyContent: "center", opacity: pressed ? dimmed.pressedText : 1 })}
    >
      <Text style={{ color: colors.muted, fontFamily: fonts.medium, ...font.body }}>{label}</Text>
    </Pressable>
  );
}

/** One day of the plan in its family's clay: its name, its shape, and its exercises by name. */
function Day({ workout }: { workout: Workout }) {
  const family = kindOf(workout) as Family;
  const tone = CLAY_TONE[family] ?? CLAY_TONE.push;
  const lifts = workout.exercises.flatMap((e) => {
    const ex = byId(e.options[0]);
    return ex ? [fullName(ex.name)] : [];
  });
  return (
    <View
      accessible
      accessibilityLabel={`${workout.name}: ${lifts.join(", ")}`}
      style={{
        padding: space.l,
        gap: space.xxs,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: tone.card,
        boxShadow: CLAY_LOOK.bump,
      }}
    >
      <View aria-hidden style={{ position: "absolute", top: space.l, right: space.l }}>
        <Mark family={family} size={14} color={tone.ink} plain />
      </View>
      <Text style={{ color: tone.ink, fontFamily: fonts.display, ...font.title, marginBottom: space.xs }}>{workout.name}</Text>
      {lifts.map((name) => (
        <Text key={name} style={{ color: tone.ink, fontFamily: fonts.medium, ...font.body }}>
          {name}
        </Text>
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
          paddingHorizontal: space.xl,
          paddingTop: art ? space.s : space.xl,
          paddingBottom: space.xl,
          gap: space.m,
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
            fontFamily: fonts.regular,
            ...font.lead,
            marginBottom: space.xl,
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
            paddingHorizontal: space.xl,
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
