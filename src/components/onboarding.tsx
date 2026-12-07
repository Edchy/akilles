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
import { ClayPicture, IntroFilm, MainButton, READY } from "@/components/intro";
import { Option } from "@/components/place";
import { COLUMN } from "@/components/screen";
import { SectionLabel } from "@/components/sheet";
import { Text, TextInput } from "@/components/text";
import { CLAY_LOOK, CLAY_TONE, colors, fonts, radii, font, space, dimmed } from "@/constants/theme";
import type { Family } from "@/data/families";
import { Mark } from "@/components/mark";
import { FORM } from "@/data/form";
import { SOUND_CHOICES } from "@/data/sound";
import { BODYWEIGHT_RANGE, type Experience, type Lifter, type PushUps, type Sex } from "@/lib/start-weight";
import { address, where, type Where } from "@/lib/home-screen";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import {
  applyPlan,
  seeIntro,
  setSound as setSoundTo,
  type Sound,
  useSession,
  wantsOnboarding,
  type Answers,
} from "@/store/session";
import { PRESS_SCALE } from "@/constants/motion";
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
 *   Have you lifted weights?       new, a little, for a while — or not sure
 *   A little about you             weight and sex — or rather not say
 *   Push-ups                       how many in a row, or not sure
 *   Should Klay talk to you?       the voice, chimes only, or silent
 *   You're ready.                  the whole app in a sentence, the one rule
 *                                  every rep keeps, then Start
 *
 * Written for someone a bit scared of the gym, whom nobody ever showed what
 * to do: there are no wrong answers, and nothing promises results.
 *
 * Klay is opinionated so nobody has to set anything up: everyone starts on
 * Push, Pull, Legs at a gym, small — three lifts a day, every day — and the
 * plan grows as you keep coming (see `data/growth.ts`). Changing it is Plan's
 * job: a workout of another kind, or a loop of its own for away. The only
 * questions are for the first weights: how much you have lifted, your
 * weight, your sex and your push-ups — each one you can decline, and said to
 * be used for nothing else and kept on the phone. No question about days a
 * week: the loop doesn't care.
 *
 * One look all the way through — a line of progress at the top, each page
 * sliding in from the side it comes from — so it reads as one thing, not a
 * set-up followed by a tour. Only on a phone that has never trained.
 */
export function Onboarding() {
  const { state, setState } = useSession();
  if (!wantsOnboarding(state)) return null;
  return (
    <Steps
      onDone={(answers, sound) =>
        setState((s) => {
          const planned = seeIntro(applyPlan(s, answers));
          return sound ? setSoundTo(planned, sound) : planned;
        })
      }
    />
  );
}

type Step = "welcome" | "film" | "home" | "lifted" | "body" | "pushups" | "sound" | "ready";

/** The steps the progress line counts. */
const ALONG: Step[] = ["lifted", "body", "pushups", "sound", "ready"];
const EXPERIENCE_LABEL: Record<Experience, string> = {
  new: "No, I'm new to this",
  some: "A little",
  lots: "Yes, for a while",
};

/** "Unsaid" is a fine answer, said with a smile. */
const SEX_LABEL: Record<Sex | "unsaid", string> = {
  man: "Male",
  woman: "Female",
  unsaid: "I'd rather not say",
};

const PUSH_UPS_LABEL: Record<PushUps | "unsure", string> = {
  none: "None yet",
  few: "1 to 10",
  some: "11 to 25",
  many: "More than 25",
  unsure: "Not sure",
};

/** A typed body weight, or undefined when it isn't one Klay will take. */
const readWeight = (text: string): number | undefined => {
  const kg = Number(text.replace(",", "."));
  return Number.isFinite(kg) && kg >= BODYWEIGHT_RANGE.min && kg <= BODYWEIGHT_RANGE.max
    ? Math.round(kg)
    : undefined;
};
const placeOnLine = (step: Step): number => ALONG.indexOf(step);

const tap = () => haptic.tick();

function Steps({ onDone }: { onDone: (answers: Answers, sound?: Sound) => void }) {
  const insets = useSafeAreaInsets();
  const [trail, setTrail] = useState<Step[]>(["welcome"]);
  const [forward, setForward] = useState(true);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [weightText, setWeightText] = useState("");
  // Each answered, or declined with "I'd rather not say".
  const [weightUnsaid, setWeightUnsaid] = useState(false);
  // Out of range is said once you have finished typing — not at the "8" of 80.
  const [weightTyped, setWeightTyped] = useState(false);
  const [sex, setSex] = useState<Sex | "unsaid" | undefined>(undefined);
  const [pushUps, setPushUps] = useState<PushUps | "unsure" | undefined>(undefined);
  const [sound, setSound] = useState<Sound | undefined>(undefined);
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
  const bodyweight = weightUnsaid ? undefined : readWeight(weightText);
  const lifter: Lifter = {
    experience: experience ?? "some",
    ...(bodyweight !== undefined ? { bodyweight } : {}),
    ...(sex && sex !== "unsaid" ? { sex } : {}),
    ...(pushUps && pushUps !== "unsure" ? { pushUps } : {}),
  };
  // The plan itself is not a question: Push, Pull, Legs at a gym.
  const answers: Answers = { home: null, time: "long", easy: [], lifter };
  const finish = () => onDone(answers, sound);
  // From the film to the questions (by way of the Home Screen, in a browser).
  const afterFilm = () => go(place === "app" ? "lifted" : "home");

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
        return <HomeScreen place={place} onNext={() => go("lifted")} />;
      case "lifted":
        return (
          <Page
            title="Have you lifted weights before?"
            body="A few quick questions, so your first day feels easy. There are no wrong answers."
          >
            {(Object.keys(EXPERIENCE_LABEL) as Experience[]).map((e) => (
              <Option
                key={e}
                label={EXPERIENCE_LABEL[e]}
                on={experience === e}
                onPress={() => {
                  tap();
                  setExperience(e);
                  go("body");
                }}
              />
            ))}
          </Page>
        );
      case "body": {
        const typed = weightText.trim().length > 0;
        const unreadable = weightTyped && !weightUnsaid && typed && readWeight(weightText) === undefined;
        // Both answered — a number or rather not, and one of the three.
        const answered = (weightUnsaid || readWeight(weightText) !== undefined) && sex !== undefined;
        return (
          <Page
            title="A little about you."
            body="This helps Klay pick weights that feel light to start with. It stays on your phone and is used for nothing else. Skip anything you like."
            action={{ label: "Next", disabled: !answered, onPress: () => go("pushups") }}
          >
            <SectionLabel>Your weight</SectionLabel>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: space.m,
                minHeight: 60,
                paddingHorizontal: space.l,
                borderRadius: radii.row,
                borderCurve: "continuous",
                backgroundColor: colors.surface,
                opacity: weightUnsaid ? 0.4 : 1,
              }}
            >
              <TextInput
                accessibilityLabel="Your weight in kilograms"
                value={weightText}
                onChangeText={(text) => {
                  setWeightText(text);
                  setWeightUnsaid(false);
                  setWeightTyped(false);
                }}
                onEndEditing={() => setWeightTyped(true)}
                keyboardType="decimal-pad"
                returnKeyType="done"
                maxLength={5}
                style={{ flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: font.heading.fontSize, paddingVertical: space.m }}
              />
              <Text style={{ color: colors.text, fontFamily: fonts.regular, fontSize: font.lead.fontSize }}>kg</Text>
            </View>
            {unreadable ? (
              <Text style={{ color: colors.text, fontFamily: fonts.italic, fontSize: font.body.fontSize }}>
                A weight between {BODYWEIGHT_RANGE.min} and {BODYWEIGHT_RANGE.max} kg.
              </Text>
            ) : null}
            <Option
              label="I'd rather not say"
              on={weightUnsaid}
              onPress={() => {
                tap();
                setWeightUnsaid((now) => !now);
                setWeightText("");
              }}
            />
            <View style={{ height: 8 }} />
            <SectionLabel>Sex</SectionLabel>
            {(Object.keys(SEX_LABEL) as (Sex | "unsaid")[]).map((x) => (
              <Option
                key={x}
                label={SEX_LABEL[x]}
                on={sex === x}
                onPress={() => {
                  tap();
                  setSex(x);
                }}
              />
            ))}
          </Page>
        );
      }
      case "pushups":
        return (
          <Page
            title="How many push-ups can you do?"
            body="In a row, the way you can do them today. Not sure? That's fine, Klay will find out with you."
          >
            {(Object.keys(PUSH_UPS_LABEL) as (PushUps | "unsure")[]).map((x) => (
              <Option
                key={x}
                label={PUSH_UPS_LABEL[x]}
                on={pushUps === x}
                onPress={() => {
                  tap();
                  setPushUps(x);
                  go("sound");
                }}
              />
            ))}
          </Page>
        );
      case "sound":
        // Asked, not assumed: a phone that starts talking in a quiet gym is
        // the wrong surprise. Mute is at the top of every workout, too.
        return (
          <Page
            title="Should Klay talk to you?"
            body="In a workout, Klay can talk you through stretches and remind you to slow down each set. It lowers your music only while it speaks."
          >
            {SOUND_CHOICES.map((c) => (
              <Option
                key={c.sound}
                label={c.label}
                on={sound === c.sound}
                onPress={() => {
                  tap();
                  setSound(c.sound);
                  go("ready");
                }}
              />
            ))}
          </Page>
        );
      case "ready":
        // The whole app in a sentence, then the one rule every rep keeps.
        return (
          <Page
            art={<Ready />}
            title="You're ready."
            body={
              "Tap Start, do what the card says, and tap a circle after each set.\n\n" +
              `Every rep: ${FORM.rule.charAt(0).toLowerCase()}${FORM.rule.slice(1)}\n\n` +
              FORM.ego
            }
            action={{ label: "Start", onPress: finish }}
          />
        );
    }
  })();

  const along = placeOnLine(step);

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
            {along >= 0 ? <Progress at={along + 1} of={ALONG.length} /> : null}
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

/** How far along: a line that fills, step by step. */
function Progress({ at, of }: { at: number; of: number }) {
  const fill = useRef(new Animated.Value(at / of)).current;
  useEffect(() => {
    Animated.timing(fill, {
      toValue: at / of,
      duration: 360,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [fill, at, of]);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${at} of ${of}`}
      style={{
        width: "100%",
        maxWidth: 220,
        height: 6,
        borderRadius: radii.pill,
        backgroundColor: colors.surface,
        overflow: "hidden",
      }}
    >
      <Animated.View
        style={{
          height: 6,
          borderRadius: radii.pill,
          backgroundColor: colors.text,
          width: fill.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
        }}
      />
    </View>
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
            transform: [{ scale: pressed ? PRESS_SCALE : 1 }],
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

// ---- pictures ----

/** The clay fellow in the gym, phone in hand, relieved: the film's turn, as the way in. */
function Ready() {
  const { width, height } = useWindowDimensions();
  const side = Math.min(Math.min(width, COLUMN) - 44, height * 0.5, 420);
  return (
    <View
      aria-hidden
      style={{ alignItems: "center", paddingTop: space.s, paddingBottom: space.l }}
    >
      <ClayPicture source={READY} width={side} />
    </View>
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
