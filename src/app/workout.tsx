import { dayName } from "@/lib/day-name";
import { Redirect, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Button, ChoiceRow, ConfirmStep } from "@/components/buttons";
import { RING_OUT, SetCircle } from "@/components/set-circle";
import {
  memo,
  startTransition,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PropsWithChildren,
  createContext,
  useContext,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Animated,
  AppState,
  Easing,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type TextInput as NativeTextInput,
  type ViewStyle,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Reanimated, {
  cancelAnimation,
  FadeIn,
  FadeInDown,
  FadeOut,
  Easing as Ease,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  withDecay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from "react-native-reanimated";
import { Text, TextInput } from "@/components/text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { CardioInput, CardioKeyboardArea, useCardioEditing } from "@/components/cardio-keyboard";
import { CardioClock } from "@/components/cardio-clock";
import { CardioResult } from "@/components/cardio-result";
import { CardioChoices } from "@/components/cardio-target";
import { Column, COLUMN } from "@/components/screen";
import { useHideBar } from "@/components/bar-actions";
import { useBarSpace } from "@/components/bottom-bar";
import { ClayField, Field, FieldTop, useColors } from "@/components/field";
import { REST_CLOCK_HEIGHT, RestClock } from "@/components/rest-clock";
import { SwapBrowser } from "@/components/add-exercise";
import { onlyAStep } from "@/data/chains";
import { Icon, type IconName } from "@/components/icon";
import { Mark } from "@/components/mark";
import { NoteLine, NoteSheet } from "@/components/note";
import { GuideSheet } from "@/components/guide";
import { COMBO_HOW, comboStrip, ComboGuideSheet, ComboSteps } from "@/components/combo";
import { CardActiveContext, useCardActive, CardContext, useOnCard } from "@/components/card-context";
import { FloatingTip, HINT_LABELS, firstUnseen, isHint, playedHint, tipText, useTipExpiry, type HintId } from "@/components/tips";
import { GestureHint } from "@/components/hint";
import { Tour, setTourDue, useTourDue, useTourTarget, type TourStep } from "@/components/tour";
import { ClayStretch, hasClay, inHalves, isCutout, mobilityArt } from "@/components/clay";
import { Sheet } from "@/components/sheet";
import { MOVE, CLAY_CARD, CLAY_LOOK, CLAY_TONE, colors, colors as paper, FAMILY, fieldColors, fonts, mix, PICTURE_WHITE, pictureList, radii, font, space, dimmed, stroke, TEMPO, dayTop, cardTop, cardArt, cardPrint, topColors } from "@/constants/theme";
import { TempoTop } from "@/components/tempo-top";
import { GearArt, gearModel } from "@/components/gear-art";
import { CardHeight, FootPrint } from "@/components/card-pattern";
import { CardioArt } from "@/components/cardio-art";
import { WorkoutRow } from "@/components/workout-list";
import { GearIcon, gearOf, gearWord, symbolOf, toolOf, type Pictured } from "@/components/gear-icon";
import { fullName, moveName } from "@/lib/exercise-name";
import { ClayGround } from "@/components/clay-ground";
import { EdgeFade } from "@/components/edge-fade";
import { ExercisePreview } from "@/components/exercise-preview";
import { LevelsMark } from "@/components/levels-mark";
import { Fit, useFitPlace } from "@/components/fit";
import { FitText, WholeText } from "@/components/fit-text";
import { byId, inSentence, type Exercise } from "@/data/exercises";
import { ownCue } from "@/data/guides";
import { FORM, tempoFor } from "@/data/form";
import { FORM_LINES, HONEST_LINES, TALKED_THROUGH, fifteenLeft, quipKey, variant, type Say } from "@/data/spoken";
import { familyOf, type Family } from "@/data/families";
import {
  FINISHED_LINES,
  OUTCOME_LINES,
  pickLine,
  type FinishedMood,
} from "@/data/voice";
import {
  CARDIO_MINUTES,
  distanceLabel,
  EFFORT,
  onTheClock,
  GROWS,
  MOBILITY,
  pictureOf,
  setupOf,
  timeLabel,
  type MobilityMove,
  type MobilityRoutine,
  toStep,
} from "@/data/conditioning";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import { duration, spring } from "@/constants/motion";
import { cue, hush, say, sayAll, sayAllMs, sayMs, warm } from "@/lib/chime";
import { logSound } from "@/lib/sound-log";
import { weightLabel, type WarmupSet } from "@/lib/warmup";
import type { Feel } from "@/lib/start-weight";
import {
  allSetsLogged,
  cardioRecord,
  isTimed,
  completeCardio,
  conditioningPool,
  currentCardio,
  currentRoutine,
  currentPool,
  currentPrescription,
  currentTaken,
  currentWarmup,
  currentWorkout,
  workoutFamily,
  exerciseCount,
  editWeight,
  finishWorkout,
  isCardio,
  isComplete,
  isConditioning,
  isLift,
  itemFamily,
  isMobility,
  nextAfterSession,
  nextTime,
  asksFeel,
  asksFeelNow,
  lighterToday,
  setTodayOnly,
  feelNow,
  willAskFeel,
  setFeel,
  sessionNoteFor as noteFor,
  bestsToday,
  changesNextTime,
  type Change,
  workoutMinutes,
  sessionNumbers,
  stepsLearned,
  honestMilestone,
  sessionTally,
  picturesShown,
  workoutsThisWeek,
  nudgeWeight,
  swapAnywhere,
  atGym,
  skipSet,
  cardioDone,
  cancelHold,
  holdPhase,
  SWITCH,
  holdOn,
  startHold,
  stopHold,
  finishClock,
  pauseClock,
  startClock,
  setScore,
  swapConditioning,
  setCardioLengthToday,
  swapForGood,
  swapForSession,
  tapSet,
  nextItemName,
  resolveRoutineStep,
  atCard,
  cardMark,
  finishRoutine,
  markRoutineFinished,
  cardName,
  goToCard,
  seeTip,
  seenTip,
  SessionContext,
  useSession,
  type CardMark,
  type Item,
  type SessionState,
  cardioEnd,
  goToStep,
  soundOf,
  toggleMute,
  stepHere,
} from "@/store/session";
import type { Chain, Placement } from "@/data/chains";
import { haptic } from "@/lib/haptics";
import { selectedButton, setInert } from "@/lib/a11y";


/**
 * A chain's first time: one plain question — two at most — and you are on
 * your step. Asked at the bar, where the answer is easy to find out, never
 * guessed at in onboarding. Answers are big, one under another.
 */
function PlaceOnChain({ chain, family, onPlace }: { chain: Chain; family: Family; onPlace: (step: number) => void }) {
  const colors = useColors();
  const [ask, setAsk] = useState<Placement>(chain.place);
  return (
    <View style={{ flex: 1, justifyContent: "center", gap: space.xl, paddingVertical: space.xl }}>
      <View style={{ alignItems: "center", gap: space.m }}>
        <Mark family={family} size={26} color={colors.text} />
        <Text accessibilityRole="header" style={{ textAlign: "center", color: colors.text, fontFamily: fonts.display, ...font.display }}>
          {chain.name}
        </Text>
        <Text style={{ textAlign: "center", color: colors.text, fontFamily: fonts.italic, fontSize: font.lead.fontSize }}>
          First time. Let's find where you start.
        </Text>
      </View>
      <Text style={{ textAlign: "center", color: colors.text, fontFamily: fonts.regular, ...font.heading }}>
        {ask.question}
      </Text>
      <View style={{ gap: space.m }}>
        {ask.answers.map((a) => (
          <Button
            key={a.label}
            kind="secondary"
            size="large"
            label={a.label}
            onPress={() => (a.then ? setAsk(a.then) : a.step !== undefined ? onPlace(a.step) : undefined)}
          />
        ))}
      </View>
      <Text style={{ textAlign: "center", color: colors.text, opacity: 0.8, fontFamily: fonts.italic, fontSize: font.body.fontSize }}>
        Not sure? Pick the lower one. Harder is one tap away.
      </Text>
    </View>
  );
}

/**
 * Under a step's name: which chain, and where on it — a tap shows every
 * step — then Easier and Harder, to move any day. A step owned moves up by
 * itself the next time (see `stepsUp`), and the line says so, with Easier
 * right there; Harder, filled in, still offers it on the day it's owned.
 */
function StepLine({ chain, at, owned, up, onAll, onStep }: {
  chain: Chain;
  at: number;
  owned: boolean;
  /** Moved up today, by itself. */
  up: boolean;
  onAll: () => void;
  onStep: (at: number) => void;
}) {
  const colors = useColors();
  const last = chain.steps.length - 1;
  const offer = owned && at < last;
  const pill = (label: string, to: number, strong = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${byId(chain.steps[to].exerciseId)?.name ?? ""}`}
      onPress={() => onStep(to)}
      hitSlop={6}
      style={({ pressed }) => ({
        minHeight: 40,
        paddingHorizontal: space.l,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: radii.pill,
        borderWidth: 1.5,
        borderColor: colors.text,
        backgroundColor: strong ? colors.text : pressed ? colors.surface : "transparent",
      })}
    >
      <Text style={{ color: strong ? colors.bg : colors.text, fontFamily: fonts.medium, fontSize: font.body.fontSize }}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ marginTop: space.s, alignItems: "center", gap: space.s }}>
      {/* The ladder's sign, as in every list it is offered in (see `LevelsMark`): the bars filled up to your level. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${up ? "New level: you owned the last one. " : offer ? "You own this level. " : ""}${chain.name}, level ${at + 1} of ${chain.steps.length}`}
        accessibilityHint="Shows every level."
        onPress={onAll}
        hitSlop={8}
        style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s }}
      >
        <LevelsMark count={chain.steps.length} at={at} color={colors.text} size={16} />
        <Text style={{ flexShrink: 1, textAlign: "center", color: colors.text, fontFamily: fonts.medium, fontSize: font.body.fontSize }}>
          {up ? "New level: you owned the last one. " : offer ? "You own this level. " : ""}
          {chain.name}, level {at + 1} of {chain.steps.length}
        </Text>
      </Pressable>
      <View style={{ flexDirection: "row", gap: space.m }}>
        {at > 0 ? pill("‹ Easier", at - 1) : null}
        {at < last ? pill(offer ? "Try harder ›" : "Harder ›", at + 1, offer) : null}
      </View>
    </View>
  );
}

/** Every step of a chain, yours marked, each with why it comes where it does. */
function StepsSheet({ visible, chain, at, onClose, onStep }: {
  visible: boolean;
  chain: Chain;
  at: number;
  onClose: () => void;
  onStep: (at: number) => void;
}) {
  return (
    <Sheet visible={visible} title={`${chain.name}, step by step`} closeLabel="Done" onClose={onClose}>
      <View style={{ gap: space.m, paddingTop: space.s }}>
        {chain.steps.map((st, i) => {
          const ex = byId(st.exerciseId);
          const here = i === at;
          return (
            <Pressable
              key={st.exerciseId}
              accessibilityRole="button"
              {...selectedButton(here)}
              onPress={() => onStep(i)}
              style={({ pressed }) => ({
                flexDirection: "row",
                gap: space.l,
                padding: space.l,
                borderRadius: radii.card,
                borderCurve: "continuous",
                borderWidth: 1.5,
                borderColor: here ? paper.text : paper.line,
                backgroundColor: pressed ? paper.surface : paper.bg,
              })}
            >
              <View style={{ width: 32, height: 32, borderRadius: radii.pill, alignItems: "center", justifyContent: "center", backgroundColor: here ? paper.text : paper.surface }}>
                <Text style={{ color: here ? paper.bg : paper.text, fontFamily: fonts.medium, fontSize: font.body.fontSize }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1, gap: space.xs }}>
                <Text style={{ color: paper.text, fontFamily: fonts.medium, fontSize: font.lead.fontSize }}>
                  {ex?.name}
                  {here ? <Text style={{ fontFamily: fonts.italic, color: paper.muted }}>{"  "}you are here</Text> : null}
                </Text>
                <Text style={{ color: paper.muted, fontFamily: fonts.regular, ...font.small }}>{st.why}</Text>
                {ex?.cue ? <Text style={{ color: paper.text, fontFamily: fonts.italic, ...font.small }}>{ex.cue}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </Sheet>
  );
}

/**
 * The lift screen's rhythm, top to bottom: the name, the weight, the circles
 * and a line on last time — the gaps between them, and each block's height.
 * Everything else about the lift (how-to, swap, a note) waits
 * behind the ⋯ beside the name, so these four have the screen to themselves.
 *
 * Mid-workout you tap without really looking, so nothing may move under the
 * thumb: each block is sized for its largest case — a two-line remark, a
 * five-figure weight — and smaller content sits inside that space rather than
 * shrinking it.
 */
/**
 * The unit under the weight rather than after it, so the figures stand alone
 * in the middle of the card (18 November 2026, to try). `UNIT_ROOM` is the
 * height it adds under the number. `false` puts it back on the baseline.
 */
/** How long after the last tap on a circle the form reminder waits. */
const FORM_LINE_AFTER_MS = 1000;
const UNIT_BELOW = true;
/** Under the figures: the dashes, and a unit's qualifier ("per hand") in small type. */
const UNIT_ROOM = 28;
/** The unit after the figures ("kg"), against their size. */
const UNIT_SIZE = 0.3;
/**
 * The condensed figures' height against their size (the font's cap height).
 * The weight is laid out at that height, not the font's line, so the dashes
 * and the unit sit just under the figures on every platform.
 */
const FIGURE_CAP = 0.7;
/** The weight's whole height at a figure size: the figures, the dashes and the unit. */
/** From the figures' baseline to their dashes. */
const DASH_GAP = 5;
/** From the name down to the top of the weight's figures. */
const NAME_GAP = space.xl;
const weightHigh = (size: number) => Math.round(size * FIGURE_CAP) + UNIT_ROOM;
/** A − or + step's touch area. */
const STEP_TOUCH = 48;
/** The study's card width, which the gear's place on a card is measured against (see `GearArt`). */
const STUDY_CARD = 373;

/**
 * The room under the circles on a lift that asks how it felt: the question,
 * its answers, and next time's weight under them once answered — kept from
 * the start, so nothing moves as they come.
 */
const FEEL_ROOM = 26 + 10 + 44 + 10 + 24;

/**
 * Space a roomy card gives back between its parts — at most `most` points
 * in all, the rest staying round the lift as a whole — and each gap's share.
 */
const SPREAD = { most: 120, weight: 0.3, sets: 0.3, clock: 0.15, under: 0.25 } as const;

/**
 * How far a crowded lift card may close its gaps and draw its weight smaller,
 * at its real size, before `Fit` has to do anything. The set circles never
 * give way: the same count is the same size on every card.
 */
const SQUEEZE_LEAST = 0.55;
/** How long a card's measurements must hold still before it is laid out by them. */
const SETTLED_MS = 120;

const LAYOUT = {
  solo: { weight: 52, number: 96, sets: 48, under: 84, underGap: 28 },
  // On its own, with more under the circles — the feel question and its
  // answers — or on a phone too short for the roomy one.
  tight: { weight: 26, number: 84, sets: 28, under: 84, underGap: 14 },
} as const;

/**
 * The workout card's list: each row's height plus the gap under it. As many
 * rows as there are close up from the most to the least to fit; the least is
 * still a full thumb's width (44 points and over).
 */
const ROW = { most: 60, least: 52, gap: space.xs } as const;
/** Room under the last row, so it never sits on the fade or the button. */
const LIST_FOOT = 12;
/** The way out under the list: a 16-point gap, the 60-point button, 30 under it. */
const LEAVE_AREA = 106;

/** Set circles: their full size, the gap between them and the number inside. */
const CIRCLES = { full: 104, gap: space.l, font: 56 } as const;
/** Between three or four circles: the next set's dashed ring (`RING_OUT`) just clears its neighbour. */
const CIRCLE_GAP_TIGHT = 10;
/**
 * How far the circles' row reaches past the card's padding on each side:
 * as far as it can with the dashed ring round the first or last circle still
 * inside the card (the padding less `RING_OUT`, and a little air).
 */
const CIRCLES_REACH = space.l - RING_OUT - 2;

/** The first-time tip a tray card shows in its tray, rather than floating over it. */
type TrayTipId = "short" | "warmup" | "begin" | "circles" | "sides";
const TrayTip = createContext<TrayTipId | undefined>(undefined);

/** The quiet Next line at the foot of every lift and cardio card, always there. */
const NEXT_ROOM = 28;
/** The line over the circles of a lift done one side at a time, and the gap under it. */
const EACH_SIDE = font.kicker.lineHeight + space.l;

/**
 * The tray card's measures. `chrome` is everything on screen besides the
 * card's body (the status bar, the workout's track, the name row, the way
 * on); the body's height then picks one of `sizes`, the largest whose
 * weight and circles fit above the tray — fixed per phone and per lift, so
 * nothing is ever worked out again on a press. `tray` is tall enough for
 * the biggest thing it holds, the feel question.
 */
const TRAY = {
  chrome: 320,
  tray: FEEL_ROOM,
  sizes: [
    // Tempo's condensed figures are drawn bigger for the same width.
    // `gap`: from the unit down to where the colour ends, and again from
    // there to the circles, so neither sits on the edge.
    // `circle`: the most a circle may be; two or three are as big as the
    // card's width allows, up to it, and four are a little smaller.
    { number: 84, circle: 150, gap: space.xl },
    { number: 76, circle: 128, gap: space.l },
    { number: 66, circle: 108, gap: space.m },
    { number: 56, circle: 88, gap: space.s },
  ],
} as const;

/**
 * The deck: the margin either side of a card, how far each card under the
 * top one shows below it, how much smaller each is, and how round the
 * corners are. A swipe turns the deck by one card over `travel` of the
 * deck's width; let go past `away` of the way, or flicked faster than
 * `flick` points a second, and it goes — sooner, and it comes back.
 */
/** The space down each side of a card, inside it: what is on the card keeps clear of its edge. */
const CARD_SIDE = space.xl;
const DECK = { side: 2, peek: 10, shrink: 0.045, corner: 14, travel: 0.8, away: 0.28, flick: 600, shade: 0.07 };
/**
 * The card leaving, under the thumb (22 Dec 2026). It stays whole: never
 * narrowed, shrunk or bent, which made what is on it warp. It goes with the
 * thumb exactly, point for point, leaning a little as a card does when it is
 * slid off a pile, and only once it is well on its way does it run ahead
 * (`ahead`, in card widths) so that it is clear of the screen when gone.
 */
const SLIDE = { lean: 7, ahead: 0.42 };
/**
 * A clear margin round every card, in points. A view's own edge is drawn
 * without smoothing, so tilted it comes out in steps. With this round it,
 * and the card drawn as one picture while it leans (see `DeckCard`), the
 * edge that is tilted is clear, and the card's own edge inside it is smooth.
 */
const EDGE = 1;
/** How the deck comes to rest on a card: quick, and without a wobble. */
const SETTLE = { damping: 26, stiffness: 260, mass: 1 };
/**
 * One move in a routine giving way to the next: it rises a little (this
 * share of the card's height) and fades out over the next, which grows into
 * place under it — a crossfade, not a throw. Back is the same, run backwards.
 * (Until 21 December 2026 it was thrown up and off, turning, in 260 ms.)
 */
const MOVE_SWAP = { away: 0.18, ms: 420, under: 0.97 };

/**
 * A workout, as a deck of cards: the cardio, the warm-up, each lift, the
 * stretch — one card each, in order — and after the last of them, the end.
 * It looks like a deck: the top card, and the edges of the next two under it.
 *
 * Swipe the top card off to the left and the next one is on top. Swipe to
 * the right and the last one comes back. Any card, done or not — so a taken
 * bench is passed and come back to. The deck has two ends, the first card
 * and the end card, and goes no further either way. Above the deck, its
 * header: one mark for each card, filled as it is done (see `CardDot`) — tap
 * it for all the cards at once.
 *
 * Everything done here is for this session only; the plan is changed in Plan.
 * The bottom bar is put away while the deck is up, so a card has the screen.
 */
export default function WorkoutScreen() {
  const { state } = useSession();
  useHideBar();
  // Nothing under way and nothing just finished (a reload, an old link):
  // there is no workout to show, so back to Next up.
  if (!state.active) return justDone ? <FinishMoment moment={justDone} /> : <Redirect href="/" />;
  return <Deck />;
}

function Deck() {
  const { state, setState } = useSession();
  const insets = useSafeAreaInsets();
  const still = useReduceMotion();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener("keyboardWillShow", () => setKeyboardOpen(true)),
      Keyboard.addListener("keyboardDidShow", () => setKeyboardOpen(true)),
      Keyboard.addListener("keyboardDidHide", () => setKeyboardOpen(false)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, []);
  const active = state.active!;
  const cards = active.items.length + 1;
  const top = Math.min(active.cursor, cards - 1);
  // The screen under the status bar, measured: both cards are laid out in it by hand.
  const [stage, setStage] = useState({ width: 0, height: 0 });
  // The workout card's height while it is small: its header, measured.
  const [shut, setShut] = useState(0);
  const deckTop = shut + MENU.gap;
  const room = { width: stage.width, height: Math.max(0, stage.height - deckTop) };
  // The deck runs down close to the home bar, never onto it, so the cards
  // have the screen's height.
  const foot = Math.max(insets.bottom - 16, 10);
  const cardHeight = Math.max(0, room.height - foot - 2 * DECK.peek);
  /** How far the workout card grows, and the deck goes down, when they swap. */
  const shift = Math.max(0, stage.height - MENU.strip - deckTop);

  /**
   * Where the deck is: which card is on top, as a number that moves — 3.4 is
   * card 3 two fifths of the way off. Every card is drawn from this alone
   * (see `DeckCard`), on the same thread as the thumb, so the thumb, the
   * settle and a card's Done button all turn the one deck and nothing can
   * fall out of step.
   */
  const turned = useSharedValue(top);
  /** The card the deck is on, or on its way to. */
  const aim = useSharedValue(top);
  /** Where the deck was when the thumb came down. */
  const from = useSharedValue(top);

  // The session moved some other way — a card's Done, the workout card's
  // list: the deck turns to it.
  useEffect(() => {
    if (Math.round(aim.value) === top) return;
    aim.value = top;
    turned.value = still ? top : withSpring(top, SETTLE);
  }, [top, still, aim, turned]);

  // Every line loaded as the workout opens, so the first is heard on time.
  useEffect(warm, []);
  // The phone locked or the app left: a sound timed for then may never come (`SoundLog`).
  useEffect(() => {
    logSound("workout opened");
    const sub = AppState.addEventListener("change", (next) => logSound("app", next));
    return () => sub.remove();
  }, []);
  // A sound belongs to its card: on to another, and the last one goes quiet.
  // Before the effects of the card arriving (a layout effect runs first), so
  // its own first words are not the ones cut.
  const shownTop = useRef(top);
  useLayoutEffect(() => {
    if (shownTop.current === top) return;
    shownTop.current = top;
    hush("another card on top");
  }, [top]);

  // A first-time tip for the card on top, one at a time (see `components/tips.tsx`).
  // None for a stretch: its arrows and count say how to move on.
  const onCard = top < cards - 1 ? active.items[top] : undefined;
  const lifting = !!onCard && !isCardio(onCard) && !isMobility(onCard);
  // A chain's first card asks where you start before it shows the lift: no
  // ⋯ and no "Warm up first" on it yet, so their tips wait (see `PlaceOnChain`).
  const titled = lifting && !onCard.placing;
  const target = lifting ? currentPrescription(state)?.reps : undefined;
  const sided = lifting ? currentPrescription(state)?.exercise : undefined;
  const cardDone = !!onCard && cardMark(state, top) === "done";

  // After a lift's first set: one spoken reminder of how every rep goes,
  // taking turns (data/spoken.ts). Not on arriving: it came before you had
  // started, over your music. A second after the last tap on a circle, so a
  // number tapped down again first settles; each tap starts the second
  // again. Once a card a session, only with the voice on, and never when
  // that set was the last (the verdict on the lift speaks then).
  const spoken = useRef({ cards: new Set<string>(), next: 0 });
  const begun = titled && onCard.logged.some((r) => r !== null) && onCard.logged.some((r) => r === null);
  const circles = titled ? onCard.logged.join() : "";
  useEffect(() => {
    if (!begun || !onCard || spoken.current.cards.has(onCard.id)) return;
    const timer = setTimeout(() => {
      spoken.current.cards.add(onCard.id);
      const line = FORM_LINES[spoken.current.next % FORM_LINES.length];
      if (say(line)) spoken.current.next += 1;
    }, FORM_LINE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [begun, onCard, circles]);

  // Slowly: the first workout teaches a card and the swipe, and nothing
  // else. The ⋯ waits for the second workout and the list of cards for the
  // third; and a card says one thing in words while it is on top, however
  // many are waiting (`told`), so the screen is seen before it is explained.
  const workouts = (state.log ?? []).length;
  const wanted = firstUnseen(state, [
    lifting && target !== undefined && onCard.logged.some((r) => r !== null && r < target) && "short",
    // The very first card says in words what a card is for: do it, swipe
    // on — and that the same swipe skips it.
    top === 0 && !!onCard && !cardDone && "begin",
    // The first lift: what the circles are.
    titled && !onCard.logged.some((r) => r !== null) && "circles",
    // The first routine of moves: how it runs.
    !!onCard && isMobility(onCard) && !cardDone && "routine",
    // The first lift done one side at a time, before its first set: a
    // circle is both sides. A hold's clock says its sides itself.
    titled && !!sided?.sides && !sided.timed && !sided.combo && !onCard.logged.some((r) => r !== null) && "sides",
    // The finger shows the swipe once a card is done, when moving on is
    // what comes next — never first thing, where it reads as "throw this away".
    cardDone && "swipe",
    titled && workouts >= 1 && "menu",
    top >= 2 && workouts >= 2 && "overview",
  ]);
  // What each card has said in words, this time in the workout: one thing.
  // The swipe's finger is the way on, so it still comes.
  const told = useRef(new Map<string, string>());
  const tip = (() => {
    if (!wanted || !onCard || wanted === "swipe") return wanted;
    const said = told.current.get(onCard.id);
    if (said && said !== wanted) return undefined;
    told.current.set(onCard.id, wanted);
    return wanted;
  })();

  const land = (on: number) => {
    haptic.tick();
    // Turned by a swipe: the swipe is learned, its hint never comes again.
    setState((s) => seeTip(seeTip(goToCard(s, on), "swipe"), "begin"));
  };
  // A tip closed for now by a touch: it stays away until the workout is opened again.
  const [dismissed, setDismissed] = useState<string | null>(null);
  const last = cards - 1;

  /**
   * The two cards, swapped: 0 is the deck big and the workout card small
   * above it; 1 is the workout card big — every card, and the way out — and
   * the deck down to a strip at the foot. Pulled down or up by the thumb
   * anywhere on the screen, and it follows; let go and it settles one way.
   */
  const opened = useSharedValue(0);
  const openedFrom = useSharedValue(0);
  const [open, setOpenRaw] = useState(false);
  // Opened by the thumb or a tap: the pull is learned, its hint never comes again.
  const setOpenState = (on: boolean) => {
    setOpenRaw(on);
    if (on) setState((s) => seeTip(s, "overview"));
  };
  const setOpen = (on: boolean) => {
    setOpenState(on);
    opened.value = still ? (on ? 1 : 0) : withSpring(on ? 1 : 0, SETTLE);
  };
  // The list of every card, when it is too long to fit even with its rows
  // drawn tighter, scrolls — by this same pull, the way an iOS sheet does it.
  // Which one a swipe moves is settled as it starts and never changes
  // halfway, so the card never wobbles under a scroll: on the list, a swipe
  // scrolls it and stops at its ends; only a push up that starts with the
  // list at its end closes the card (it hangs from the top, so up is shut). The header, the grab bar and the strip
  // close it from anywhere, since there is no list under them.
  const listRef = useAnimatedRef<Reanimated.ScrollView>();
  const scrollY = useSharedValue(0);
  const scrollMax = useSharedValue(0);
  const scrollFrom = useSharedValue(0);
  /** The pull began on the list itself, not its header or the strip. */
  const onList = useSharedValue(false);
  /** What this swipe moves: the card, the list and only the list, or — on a list at its end — not yet known. */
  const moves = useSharedValue<"card" | "list" | "either">("card");
  const listTop = useSharedValue(0);
  useAnimatedReaction(
    () => scrollY.value,
    (y) => scrollTo(listRef, 0, y, false),
  );
  useEffect(() => {
    listTop.value = insets.top + 4 + shut;
  }, [insets.top, shut, listTop]);
  const pull = Gesture.Pan()
    .enabled(!keyboardOpen)
    .activeOffsetY([-14, 14])
    .failOffsetX([-12, 12])
    .onBegin((e) => {
      onList.value = opened.value > 0.99 && e.absoluteY > listTop.value && e.absoluteY < listTop.value + shift - LEAVE_AREA;
    })
    .onStart(() => {
      openedFrom.value = opened.value;
      cancelAnimation(scrollY);
      scrollFrom.value = scrollY.value;
      // A list that scrolls takes the whole swipe — unless it's at its end
      // and the swipe pushes up: that closes the card, like a sheet. Which
      // way it goes is read from its first movement.
      moves.value = !onList.value || scrollMax.value <= 0 ? "card" : scrollY.value > scrollMax.value - 1 ? "either" : "list";
    })
    .onChange((e) => {
      if (shift <= 0) return;
      const by = e.translationY;
      if (moves.value === "either" && by !== 0) moves.value = by < 0 ? "card" : "list";
      if (moves.value === "either") return;
      if (moves.value === "list") {
        // Stops at either end; the card stays where it is.
        scrollY.value = Math.min(Math.max(scrollFrom.value - by, 0), scrollMax.value);
        return;
      }
      const want = openedFrom.value + by / shift;
      // Past either end it gives a little, stiffly.
      opened.value = want < 0 ? want * 0.15 : want > 1 ? 1 + (want - 1) * 0.15 : want;
    })
    .onEnd((e) => {
      if (shift <= 0) return;
      // The list was moving: let it carry on.
      if (moves.value === "list") {
        if (!still) scrollY.value = withDecay({ velocity: -e.velocityY, clamp: [0, scrollMax.value] });
        return;
      }
      const speed = e.velocityY / shift;
      // Where it would come to rest, carried on by a flick.
      const to = opened.value + speed * 0.2 > 0.5 ? 1 : 0;
      opened.value = still ? to : withSpring(to, { ...SETTLE, velocity: speed });
      scheduleOnRN(setOpenState, to === 1);
    });

  const { width } = room;
  /** The deck, turned as far as the thumb has gone. */
  const follow = (translationX: number) => {
    "worklet";
    const by = -translationX / (width * DECK.travel);
    // One card either way from where it was heading, never more.
    const want = Math.min(Math.max(from.value + by, aim.value - 1), aim.value + 1);
    // The deck has two ends: past the first card or the end card it gives
    // a little, stiffly, and comes back.
    turned.value = want < 0 ? want * 0.18 : want > last ? last + (want - last) * 0.18 : want;
  };
  const pan = Gesture.Pan()
    // Sideways turns the deck, while it is the big card; up and down swap the cards.
    .enabled(!open && !keyboardOpen)
    .activeOffsetX([-12, 12])
    .failOffsetY([-14, 14])
    .onStart(() => {
      // Caught mid-turn, it carries on from where it is.
      from.value = turned.value;
    })
    .onChange((e) => {
      follow(e.translationX);
    })
    .onEnd((e) => {
      const moved = turned.value - aim.value;
      const flicked = Math.abs(e.velocityX) > DECK.flick && e.velocityX * moved < 0;
      const goes = Math.abs(moved) > DECK.away || (flicked && Math.abs(moved) > 0.04);
      const to = Math.min(Math.max(goes ? aim.value + (moved > 0 ? 1 : -1) : aim.value, 0), last);
      const changed = to !== aim.value;
      aim.value = to;
      turned.value = still
        ? to
        : withSpring(to, { ...SETTLE, velocity: -e.velocityX / (width * DECK.travel) });
      if (changed) scheduleOnRN(land, to);
    });

  const lowered = useAnimatedStyle(() => ({ transform: [{ translateY: opened.value * shift }] }));

  // The tip showing now, if any: none while the list or a ⋯ menu is open, or typing.
  const menuOpen = useMenuOpen();
  // The first card ever gets the tour, in place of its tips: the screen
  // dims and each thing on it is lit and said, one at a time (see
  // `components/tour.tsx`). It waits for the card to come to rest. The
  // first card is most often the warm-up's cardio, so what only a lift has,
  // its circles and its weight, gets a short tour of its own on the first lift.
  const untouched = !!onCard && !cardDone && !(lifting && (onCard.placing || onCard.logged.some((r) => r !== null)));
  const firstTour = untouched && !seenTip(state, "tour");
  const liftTour = untouched && titled && !seenTip(state, "tour-lift");
  // The first routine of moves, the same way: how it starts and runs.
  const stretching = !!onCard && isMobility(onCard);
  const routineTour = untouched && stretching && !seenTip(state, "tour-routine");
  // The first combo: what the list is, and what one circle is on it.
  const comboMoves = titled ? (sided?.combo?.moves.length ?? 0) : 0;
  const comboTour = untouched && comboMoves > 0 && !seenTip(state, "tour-combo");
  const tourDue = firstTour || liftTour || routineTour || comboTour;
  useLayoutEffect(() => {
    setTourDue(tourDue);
    return () => setTourDue(false);
  }, [tourDue]);
  const tourReady = tourDue && !open && !menuOpen && !keyboardOpen && shut > 0;
  const [touring, setTouring] = useState(false);
  useEffect(() => {
    // Another card on top is another tour, from its start.
    setTouring(false);
    if (!tourReady) return;
    const wait = setTimeout(() => {
      setTouring(true);
      // A combo's first card says what it is, as its tour opens.
      if (comboTour) say("combo");
    }, 700);
    return () => clearTimeout(wait);
  }, [tourReady, top]);
  // A step whose target this card does not have is left out, so one list
  // serves cardio, a lift or a stretch.
  const cardioNow = onCard && isCardio(onCard) ? currentCardio(state) : undefined;
  const machine = cardioNow?.name.toLowerCase() ?? "machine";
  const goal = !onCard || !cardioNow ? "" : onCard.course !== undefined ? `${onCard.course} ${cardioNow.metric.unit}` : `${onCard.minutes} min`;
  const ofCardio: TourStep[] = [
    { target: "cardio", title: "The goal", text: `What to do on this card: ${goal} on the ${machine}.` },
    {
      target: "result",
      title: "Your result",
      text: `When you've finished, this is where you type in your ${onCard?.course !== undefined ? "time" : "distance"} from the ${machine}'s screen. That marks the card as done.`,
    },
  ];
  const ofLift: TourStep[] = [
    {
      target: "circles",
      title: "Your sets",
      // "Set" and "rep" are the gym's words and the app's: said once in plain
      // ones, so they are known from here on. A hold has seconds, not reps.
      text:
        target !== undefined && !sided?.holds && !sided?.timed
          ? `Each circle is one set: the exercise ${target} times in a row (${target} "reps"). After a set, a tap on its circle marks it done, and you rest.`
          : "Each circle is one set: one go at the exercise. After a set, a tap on its circle marks it done, and you rest.",
    },
    { target: "weight", title: "The weight", text: "This is the weight to use. Too heavy or too light? A tap on it opens it to change." },
  ];
  const ofCombo: TourStep[] = comboMoves
    ? [
        {
          target: "combo",
          title: "This is a combo",
          text: `${comboMoves === 2 ? "Two" : comboMoves === 3 ? "Three" : comboMoves} moves on one card. Do them one after the other, without resting in between. Tap a move to see how it's done.`,
        },
        {
          target: "circles",
          title: "One circle, every move",
          text: "Here a set is all of the moves, with both arms. When they're all done, a tap on the circle marks the set, and you rest.",
        },
      ]
    : [];
  const moveCount = stretching ? (currentRoutine(state)?.moves.length ?? 0) : 0;
  // What matters most about a routine's card: it is a small stack inside
  // the big one, gone through with the arrows at its foot.
  const ofRoutine: TourStep[] = [
    {
      target: "moves",
      title: "A stack inside the stack",
      text: `This card is different: it holds ${moveCount} smaller cards, one for each move. The arrows down here take you from one to the next.`,
    },
    {
      target: "clock",
      title: "A timer for each move",
      text: "Each move runs on a timer. A tap on the card starts it. When the time is up, the next move comes up by itself.",
    },
  ];
  const more: TourStep = {
    target: "more",
    round: 999,
    title: "More",
    text: stretching
      ? "See how the move is done, or pick another routine for today."
      : cardioNow
        ? "See how it's done, or swap it for another machine today."
        : "See how it's done, or swap it for another exercise.",
  };
  // The swipe, shown as it is said: under the dim, the real card leans
  // toward the next one and comes back, again and again.
  const lean = () => {
    if (still) return;
    turned.value = withRepeat(withSequence(withTiming(aim.value + 0.14, { duration: 700 }), withTiming(aim.value, { duration: 500 })), -1);
  };
  const upright = () => {
    turned.value = withSpring(aim.value, SETTLE);
  };
  const tourSteps: TourStep[] = firstTour
    ? [
        { title: "Your workout", text: "A workout is a stack of cards. Each card is one thing to do, and you do them one at a time." },
        ...ofCardio,
        ...ofLift,
        ...ofCombo,
        ...ofRoutine,
        more,
        { target: "track", title: "Where you are", text: "Each dot is a card in today's workout. The ring is the card you're on." },
        { title: "The next card", text: "A card that's done is swiped to the left, like this. The next one comes up.", onEnter: lean, onLeave: upright },
        { title: "Skipping is fine", text: "A card you don't want today goes the same way. It's back, the same, next time." },
      ]
    : routineTour
      ? [
          ...ofRoutine,
          {
            title: "It swipes like any card",
            text: "Finished the moves, or don't want them today? The whole card is swiped to the left, like this, the same as any other.",
            onEnter: lean,
            onLeave: upright,
          },
        ]
      : [...(liftTour ? ofLift : []), ...ofCombo];
  const endTour = () => {
    setTouring(false);
    // What the tour has said is not said again by a tip.
    const said = [...(firstTour ? ["tour", "begin", "menu", "overview"] : []), ...(titled ? ["tour-lift", "circles"] : []), ...(comboMoves ? ["tour-combo"] : []), ...(stretching ? ["tour-routine", "routine"] : [])];
    setState((s) => said.reduce(seeTip, s));
  };
  const showing = !tourDue && tip && tip !== dismissed && !open && !menuOpen && !keyboardOpen && shut > 0 ? tip : undefined;
  // A tip in words: over the foot of the card, or on a lift on its own, in
  // the card's tray, where it covers nothing.
  const worded = showing === "short" || showing === "warmup" || showing === "begin" || showing === "circles" || showing === "routine" || showing === "sides" ? showing : undefined;
  const trayCard = lifting;
  // A finger hint moves the real deck a little as it goes: a swipe turns it a
  // touch toward the next card, a pull lowers it a touch. `hintDrive` is how
  // far the finger is through its motion; `hintKind` which thing it moves.
  // The kind is kept after the hint goes, so its last word — back to 0 —
  // still puts the deck back.
  const hintDrive = useSharedValue(0);
  const hintKind = useSharedValue(0);
  useEffect(() => {
    if (showing === "swipe") hintKind.value = 1;
    else if (showing === "overview") hintKind.value = 2;
  }, [showing, hintKind]);
  useAnimatedReaction(
    () => hintDrive.value,
    (k, before) => {
      if (before === null || k === before) return;
      if (hintKind.value === 1) turned.value = k === 0 ? withSpring(aim.value, SETTLE) : aim.value + 0.14 * k;
      else if (hintKind.value === 2) opened.value = k === 0 ? withSpring(0, SETTLE) : 0.1 * k;
    },
  );
  // The ⋯ on the card on top, measured once the deck has come to rest, in
  // this screen's terms: the menu's hint shows only once it is found.
  const stageRef = useRef<View>(null);
  const [moreAt, setMoreAt] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    setMoreAt(null);
    if (showing !== "menu") return;
    const wait = setTimeout(
      () =>
        moreButton.measure?.((x, y) =>
          stageRef.current?.measureInWindow((sx, sy) => setMoreAt({ x: x - sx, y: y - sy })),
        ),
      400,
    );
    return () => clearTimeout(wait);
  }, [showing, top]);
  /** Where each finger hint plays, on this screen: the card's middle, the workout card's handle, the ⋯. */
  const hintAt = (id: HintId) => {
    if (id === "swipe") {
      const y = deckTop + cardHeight * 0.56;
      return { from: { x: width * 0.72, y }, to: { x: width * 0.3, y }, labelAt: { x: 0, y: deckTop + cardHeight * 0.38 } };
    }
    if (id === "overview") {
      const y = shut - 12;
      return { from: { x: width / 2, y }, to: { x: width / 2, y: y + 110 }, labelAt: { x: 0, y: y + 170 } };
    }
    // The ⋯, as measured: the name itself takes no tap.
    const at = moreAt ?? { x: width / 2, y: deckTop + 40 };
    return { from: at, labelAt: { x: 0, y: at.y + 50 } };
  };

  return (
    // On paper the deck lies on a slightly darker ground, so paper cards stand off it.
    <View
      // Any touch puts a tip away: a hint for now, a callout for good.
      onTouchStart={() => {
        if (!showing) return;
        setDismissed(showing);
        if (!isHint(showing)) setState((s) => seeTip(s, showing));
      }}
      // Tempo: the deck lies on the cream page, as in the study.
      style={{ flex: 1, overflow: "hidden", backgroundColor: colors.ground, paddingTop: insets.top + space.xs }}
    >
      <StatusBar style="dark" />
      <TrayTip.Provider value={trayCard && worded !== "routine" ? worded : undefined}>
      <GestureDetector gesture={Gesture.Race(pan, pull)}>
        <View
          ref={stageRef}
          onLayout={(e) => setStage({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
          style={{ flex: 1 }}
        >
          <DeckTurn.Provider value={turned}>
          <WorkoutCard
            opened={opened}
            open={open}
            shut={shut}
            onShut={setShut}
            room={shift}
            list={{ ref: listRef, y: scrollY, max: scrollMax, top: listTop }}
            onToggle={() => setOpen(!open)}
            onPick={(index) => {
              setState((s) => goToCard(s, index));
              setOpen(false);
            }}
            onLeave={() => router.replace("/")}
          />
          </DeckTurn.Provider>

          <Reanimated.View
            // After the workout card, so over it: a card leaning on its way
            // off rises a little past the deck's top, and passes in front of
            // it, not behind. (The two never share room: opened, that card
            // ends where the strip begins.) Tips, the tour and the strip's
            // own button still come after, over the deck.
            style={[{ position: "absolute", left: 0, right: 0, top: deckTop, height: room.height }, lowered]}
          >
            {cardHeight > 0 && shut > 0
              ? Array.from({ length: cards }, (_, i) => (
                  <DeckCard
                    key={i}
                    index={i}
                    count={cards}
                    turned={turned}
                    onTop={i === top && !open}
                    width={width}
                    height={cardHeight}
                  >
                    {i === cards - 1 ? (
                      <CardContext.Provider value>
                        <CardActiveContext.Provider value={i === top && !open}>
                          <Finished hasSession onCard />
                        </CardActiveContext.Provider>
                      </CardContext.Provider>
                    ) : (
                      // Every card has its real content from the start. Only the
                      // top card plays its illustrations.
                      <CardActiveContext.Provider value={i === top && !open}>
                        <CardStep index={i} />
                      </CardActiveContext.Provider>
                    )}
                  </DeckCard>
                ))
              : null}
          </Reanimated.View>

          {showing && isHint(showing) && width > 0 && (showing !== "menu" || moreAt) ? (
            <GestureHint
              key={showing}
              {...hintAt(showing)}
              label={HINT_LABELS[showing]}
              drive={showing === "menu" ? undefined : hintDrive}
              onPlayed={() => {
                setDismissed(showing);
                setState((s) => playedHint(s, showing));
              }}
            />
          ) : null}
          <FloatingTip id={trayCard ? undefined : worded} foot={deckTop + cardHeight} side={DECK.side} />
          {touring ? <Tour steps={tourSteps} onDone={endTour} /> : null}

          {open ? (
            // The strip of the deck at the foot: a tap brings it back up.
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Back to ${fullName(cardName(state, top) || "the workout")}`}
              onPress={() => setOpen(false)}
              style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: MENU.strip }}
            />
          ) : null}
        </View>
      </GestureDetector>
      </TrayTip.Provider>
    </View>
  );
}

/**
 * One card of the deck, drawn from where the deck is (`turned`) and nothing
 * else. How far this card is from the top:
 *
 * - 0 is the top card; 1 and 2 lie under it, each a little smaller and lower,
 *   so their feet show; further down, out of sight.
 * - Between 0 and −1 it is on its way off to the left — or, the same thing
 *   backwards, on its way back in over the top. At −1 it is gone.
 *
 * So swiping on and swiping back are one movement, run forwards or
 * backwards, and there is no moment where a card has to jump.
 */
function DeckCard({
  index,
  count,
  turned,
  onTop,
  width,
  height,
  children,
}: PropsWithChildren<{
  index: number;
  count: number;
  turned: SharedValue<number>;
  /** Whether the session is on this card: the one the thumb can use. */
  onTop: boolean;
  width: number;
  height: number;
}>) {
  const { state } = useSession();
  const item = state.active?.items[index];
  // The card is its own colour all the way to the edge, so the smoothed
  // pixels of a rounded or tilted edge never show white through.
  // The last card, the end, is in the workout's own colour.
  const family = item ? itemFamily(item) : state.active ? workoutFamily(state, currentWorkout(state)) : null;
  // The mobility card is white, the clay pictures' own (see `CLAY_CARD`).
  const clay = family === "mobility";
  const ground = clay ? CLAY_CARD.top : family ? fieldColors(family).bg : null;
  // How much each side is trimmed this far down the deck.
  const trimAt = (down: number) => {
    "worklet";
    return ((width - DECK.side * 2) * DECK.shrink * Math.max(0, down)) / 2;
  };
  const style = useAnimatedStyle(() => {
    // How far down the deck, from −1 (gone off to the left) up to the bottom.
    const place = index - turned.value;
    if (place <= -1) return { opacity: 0, zIndex: 0, left: DECK.side - EDGE, right: DECK.side - EDGE, height: height + EDGE * 2, transform: [{ translateX: 0 }, { rotateZ: "0deg" }] };

    if (place < 0) {
      // Leaving to the left, or coming back from it: over everything else.
      const gone = -place;
      // The deck turns one card for `travel` of the width under the thumb,
      // so this much is the thumb's own distance; the rest comes late.
      const x = -width * (DECK.travel * gone + SLIDE.ahead * gone * gone * gone);
      return {
        opacity: 1,
        zIndex: count + 2,
        left: DECK.side - EDGE,
        right: DECK.side - EDGE,
        height: height + EDGE * 2,
        transform: [{ translateX: x }, { rotateZ: `${-SLIDE.lean * gone}deg` }],
      };
    }
    const down = Math.min(place, 3);
    // Narrower the further down, but never scaled: iOS draws a scaled view
    // as a picture of itself, shrunk, and its lines and words come out soft.
    // Its sides are trimmed instead (see `inner`), so what is on it stays
    // sharp and still, and the edges grow back out as it comes to the top.
    const trim = trimAt(down);
    return {
      opacity: down <= 2 ? 1 : 3 - down,
      zIndex: count - Math.round(place),
      left: DECK.side + trim - EDGE,
      right: DECK.side + trim - EDGE,
      // Longer by its share of the peek, never lower: its foot shows under
      // the card above, and what is on it stays exactly where it will be
      // on top (see `inner`), so a card swiped to does not rise into place.
      height: height + DECK.peek * down + EDGE * 2,
      transform: [{ translateX: 0 }, { rotateZ: "0deg" }],
    };
  });
  // In the shade of the cards above it, as in a real deck: clear on top,
  // a little darker each card down, and lifting as a swipe uncovers it.
  const shade = useAnimatedStyle(() => ({
    opacity: Math.min(2, Math.max(0, index - turned.value)) * DECK.shade,
  }));
  // What is on the card keeps the full card's width, centred, whatever is trimmed.
  const inner = useAnimatedStyle(() => {
    const down = Math.max(0, Math.min(index - turned.value, 3));
    const trim = trimAt(down);
    // The card's own height, whatever the card has grown by below it.
    return { left: -trim, right: -trim, bottom: DECK.peek * down };
  });

  // Leaning, on its way off or back: drawn as one picture for as long as
  // that lasts, so its tilted edges are smooth (see `EDGE`). At rest it is
  // drawn as itself again, sharp.
  const [leaning, setLeaning] = useState(false);
  useAnimatedReaction(
    () => {
      const place = index - turned.value;
      return place < 0 && place > -1;
    },
    (now, before) => {
      if (now !== before) scheduleOnRN(setLeaning, now);
    },
  );

  // On the web, a card under the top one can't be tabbed into either.
  const node = useRef<unknown>(null);
  useEffect(() => setInert(node.current, !onTop), [onTop]);

  const body = (
    <>
      {clay ? <ClayGround /> : null}
      <Reanimated.View style={[{ position: "absolute", top: 0, bottom: 0 }, inner]}>
        <CardHeight.Provider value={height}>{children}</CardHeight.Provider>
      </Reanimated.View>
      <Reanimated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.shade }, shade]} />
    </>
  );
  return (
    <Reanimated.View
      ref={node as never}
      // Only the top card is for the thumb; the rest are the deck.
      aria-hidden={!onTop}
      shouldRasterizeIOS={leaning}
      renderToHardwareTextureAndroid={leaning}
      style={[
        {
          position: "absolute",
          top: -EDGE,
          left: DECK.side - EDGE,
          right: DECK.side - EDGE,
          height: height + EDGE * 2,
          pointerEvents: onTop ? "auto" : "none",
        },
        style,
      ]}
    >
      {/* The card itself, inside the clear margin. */}
      <View
        style={{
          position: "absolute",
          top: EDGE,
          left: EDGE,
          right: EDGE,
          bottom: EDGE,
          overflow: "hidden",
          borderRadius: radii.hero,
          borderCurve: "continuous",
          backgroundColor: ground ?? colors.bg,
        }}
      >
      {body}
      {/* An ink line round every card in the deck. Laid over the card,
          never part of its layout: a border of the card's own takes its
          width from what is on it, and the card shifts as it comes to
          the top. */}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radii.hero, borderCurve: "continuous", borderWidth: stroke.ink, borderColor: TEMPO.ink }]} />
      </View>
    </Reanimated.View>
  );
}

/**
 * One card in full (see `StepBody`), given the session as it is for that
 * card: everything on it reads and writes "the exercise on screen", and here
 * that is this card, wherever the row happens to be. What it writes lands in
 * the real session; only a move along the row — a card's own Done — moves
 * the row with it.
 *
 * Only the card on top follows every change. The ones under it hold the
 * session as it was when their own exercise last changed, and are not drawn
 * again until it does — so a set logged on top redraws one card, not ten.
 * A card brought to the top catches up at once.
 */
function CardStep({ index }: { index: number }) {
  const { state: live, setState } = useSession();
  const onTop = useCardActive();
  const held = useRef(live);
  if (onTop || held.current.active?.items[index] !== live.active?.items[index]) held.current = live;
  const state = held.current;
  const value = useMemo(
    () => ({
      state: atCard(state, index),
      setState: (update: SessionState | ((s: SessionState) => SessionState)) =>
        setState((real) => {
          const next = typeof update === "function" ? update(atCard(real, index)) : update;
          if (!real.active || !next.active) return next;
          const moved = next.active.cursor - index;
          const cursor = moved === 0 ? real.active.cursor : index + moved;
          return { ...next, active: { ...next.active, cursor } };
        }),
    }),
    [state, index, setState],
  );
  return (
    <SessionContext.Provider value={value}>
      <CardContext.Provider value>
        <StillBody />
      </CardContext.Provider>
    </SessionContext.Provider>
  );
}

/**
 * How a card stands, as one small mark in its family's colour: an outline
 * while it is to do, filled once it is done. By fill, so it reads on white
 * and on any field.
 */
function CardDot({ mark, color, size = 14, current = false }: { mark: CardMark; color: string; size?: number; current?: boolean }) {
  return (
    <View style={{ alignItems: "center", gap: space.xs }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 2,
          borderColor: color,
          backgroundColor: mark === "done" ? color : "transparent",
        }}
      />
      {/* Where you are: a short line under the mark. Always laid out. */}
      <View style={{ width: size, height: 3, borderRadius: radii.pill, backgroundColor: current ? colors.text : "transparent" }} />
    </View>
  );
}


/**
 * Every card of the workout as a stripe across the workout card, slanted like
 * a lane mark, in the colour of what it is: solid once done, an empty
 * outline while to do. The one you are on is unmistakable: longer, taller and ringed in ink;
 * for a routine it fills from the left as you go through it.
 */
/** The track's stripes: their height, the one you are on, the row; how wide that one is, how faint the rest, its ring. */
const TRACK = { mark: 10, here: 13, ring: 24, wide: 1.6, edge: 1.4, hollow: 2 } as const;

/** How far the deck is turned, for the track: it follows the thumb, not the session, so it never trails a swipe. */
const DeckTurn = createContext<SharedValue<number> | null>(null);

/** The room the ring takes round the stripe you are on, each side. */
const TRACK_RING = radii.hair + TRACK.edge;

/**
 * One stripe on the track (see `DeckTrack`). Only ever an outline or the
 * colour itself, never a shade of it, and the colour means one thing: done.
 * It fills from the left as far as the card is done (`filled`: the sets in,
 * the moves held), and is solid once it all is. Swiping never fills or
 * empties a stripe: where you are is the ring, and the stripe a little
 * longer in it, and those follow the deck's own turn, so they slide from
 * stripe to stripe with the card under the thumb. A small wobble of the
 * deck (the swipe hint, a spring settling) moves nothing.
 */
function TrackStripe({ index, color, filled, current }: { index: number; color: string; filled: number; current: boolean }) {
  const turn = useContext(DeckTurn);
  const wide = useAnimatedStyle(() => {
    const here = turn ? Math.min(1, Math.max(0, (0.75 - Math.abs(turn.value - index)) * 2)) : current ? 1 : 0;
    return { flex: 1 + (TRACK.wide - 1) * here };
  });
  const ring = useAnimatedStyle(() => ({ opacity: turn ? Math.min(1, Math.max(0, (0.75 - Math.abs(turn.value - index)) * 2)) : current ? 1 : 0 }));
  const stripe = useAnimatedStyle(() => {
    const here = turn ? Math.min(1, Math.max(0, (0.75 - Math.abs(turn.value - index)) * 2)) : current ? 1 : 0;
    return { height: TRACK.mark + (TRACK.here - TRACK.mark) * here, marginHorizontal: TRACK_RING * here };
  });
  return (
    <Reanimated.View style={[{ height: TRACK.here + TRACK_RING * 2, justifyContent: "center", transform: [{ skewX: "-20deg" }] }, wide]}>
      <Reanimated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderWidth: TRACK.edge, borderColor: colors.text, borderRadius: radii.hair }, ring]} />
      <Reanimated.View style={[{ borderRadius: radii.hair, overflow: "hidden", borderWidth: TRACK.hollow, borderColor: color }, stripe]}>
        <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${Math.round(Math.min(1, Math.max(0, filled)) * 100)}%`, backgroundColor: color }} />
      </Reanimated.View>
    </Reanimated.View>
  );
}

function DeckTrack() {
  const { state } = useSession();
  const progress = useRoutineProgress();
  const tourRef = useTourTarget("track");
  const active = state.active;
  if (!active) return null;
  const n = active.items.length;
  if (!n) return null;
  const start = Math.max(0, Math.min(active.cursor - 5, n - 10));
  const visible = active.items.slice(start, start + 10);
  const count = visible.length;
  const here = active.cursor - start;
  return (
    <View
      ref={tourRef}
      collapsable={false}
      aria-hidden
      // Tempo: one slanted stripe a card, in the colour of what it is. Done,
      // a stripe is solid; to come, an empty outline; the one you are on is longer,
      // taller and ringed in ink — and for a routine fills as you go.
      style={{ height: TRACK.ring, marginTop: space.xs, flexDirection: "row", alignItems: "center", gap: space.s }}
    >
      {visible.map((it, offset) => {
        const i = start + offset;
        return (
          <TrackStripe
            key={i}
            index={i}
            color={trackColor(itemFamily(it))}
            // How much of the card is done: all of it, or the sets in, or
            // (a routine you are on) how far through its moves you are.
            filled={
              cardMark(state, i) === "done" ? 1
              : isCardio(it) ? 0
              : isMobility(it) ? (i === active.cursor && progress !== null ? progress : it.moves?.length ? it.moves.filter(Boolean).length / it.moves.length : 0)
              : it.logged.length ? it.logged.filter((r) => r !== null).length / it.logged.length : 0
            }
            current={i === active.cursor}
          />
        );
      })}
    </View>
  );
}

/** A card's colour on the track: its own kind's, the colour of its top. */
function trackColor(family: Family): string {
  return dayTop(family);
}

/**
 * The two cards' sizes: the room between them, and how much of the deck
 * still shows, as a strip at the foot, while the workout card is big.
 */
const MENU = { gap: space.m, strip: 92 } as const;

/**
 * The workout card, above the deck: small, it is the workout's name, how
 * many cards are done and a mark for each, with a grab bar along its foot
 * that says it pulls down. Pulled down — or tapped — it grows to most of the
 * screen while the deck goes down to a strip: every card, to go to any of
 * them, and the way out. Pushed up, or the strip tapped, and they swap back.
 */
function WorkoutCard({
  opened,
  open,
  shut,
  onShut,
  room,
  list,
  onToggle,
  onPick,
  onLeave,
}: {
  opened: SharedValue<number>;
  open: boolean;
  /** Its height while small. */
  shut: number;
  /** Its height while small, measured, so the deck sits under it. */
  onShut: (height: number) => void;
  /** How much it grows by. */
  room: number;
  /** The list, scrolled by the deck's pull (see `Deck`): where it is, how far it goes, where it starts on screen. */
  list: {
    ref: ReturnType<typeof useAnimatedRef<Reanimated.ScrollView>>;
    y: SharedValue<number>;
    max: SharedValue<number>;
    top: SharedValue<number>;
  };
  onToggle: () => void;
  onPick: (index: number) => void;
  onLeave: () => void;
}) {
  const { state } = useSession();
  const active = state.active;
  // Small until it has been measured, then as tall as it has grown.
  const grown = useAnimatedStyle(
    () => ({ height: shut + Math.max(0, opened.value) * room, opacity: shut > 0 ? 1 : 0 }),
    [shut, room],
  );
  const turnChevron = useAnimatedStyle(() => ({ transform: [{ rotateZ: `${180 * Math.min(1, Math.max(0, opened.value))}deg` }] }));
  const showList = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, (opened.value - 0.25) / 0.5)) }));
  // Shut, the list can't be tabbed into on the web either (see `setInert`).
  const shutList = useRef<unknown>(null);
  useEffect(() => setInert(shutList.current, !open), [open]);
  // The room the list has, measured. Rows close up to fit it — the words
  // stay their size, only the space between goes — and only past the
  // tightest still easy to hit does the list scroll.
  // Worked out, not measured: the card's height animates, and measuring the
  // list as it grew would redraw it on every frame of the opening.
  const view = Math.max(0, room - LEAVE_AREA - 3);
  const [content, setContent] = useState(0);
  // Every card, and the end of the workout as the last row.
  const count = (active?.items.length ?? 0) + 1;
  const pitch = count > 0 && view > 0 ? Math.min(ROW.most, Math.max(ROW.least, Math.floor((view - LIST_FOOT) / count))) : ROW.most;
  const row = pitch - ROW.gap;
  useEffect(() => {
    list.max.value = Math.max(0, content - view);
    if (list.y.value > list.max.value) list.y.value = list.max.value;
  }, [content, view, list]);
  // Opened on a long workout, the list starts with the card you're on in
  // the middle of it, not at the top.
  const cursor = active?.cursor ?? 0;
  useEffect(() => {
    if (!open) return;
    const max = Math.max(0, content - view);
    list.y.value = Math.min(max, Math.max(0, cursor * pitch - (view - pitch) / 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  // A soft fade at the foot while there is more below.
  const more = useAnimatedStyle(() => ({
    opacity: list.max.value <= 0 ? 0 : Math.min(1, Math.max(0, (list.max.value - list.y.value) / 24)),
  }));
  if (!active) return null;
  const done = active.items.filter((_, i) => cardMark(state, i) === "done").length;
  // Resting: a lift with a set in and a set to go, and no hold running (the
  // hold's own circle counts that).
  const onTop = active.items[active.cursor];
  const resting =
    !!onTop && !isCardio(onTop) && !isMobility(onTop) && !active.hold &&
    onTop.logged.some((r) => r !== null) && onTop.logged.some((r) => r === null);

  return (
    <Reanimated.View
      style={[
        {
          position: "absolute",
          top: 0,
          left: DECK.side,
          right: DECK.side,
          overflow: "hidden",
          borderRadius: radii.hero,
          borderCurve: "continuous",
          // Tempo: the header is the page itself, no box round it, as in the
          // study; opened, the list it shows lies on the page too.
          backgroundColor: colors.ground,
        },
        grown,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        aria-expanded={open}
        accessibilityLabel={`${dayName(currentWorkout(state).name)}. ${done} of ${active.items.length} cards done. ${open ? "Close the list" : "Show every card"}`}
        onPress={onToggle}
        onLayout={(e) => onShut(e.nativeEvent.layout.height)}
        // Kept close, so the cards under it have the room.
        style={({ pressed }) => ({ gap: space.xs, paddingTop: space.l, paddingBottom: space.l, paddingHorizontal: space.l, opacity: pressed ? dimmed.pressed : 1 })}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 30 }}>
          <Text numberOfLines={1} style={{ flex: 1, color: colors.text, fontFamily: fonts.display, ...font.day, textTransform: "uppercase" }}>
            {dayName(currentWorkout(state).name)}
          </Text>
          {/* The rest between sets, counted here rather than on the card
              (until 15 December 2026 it had a row under the weight): the
              card keeps its room for the weight, the circles and the tray. */}
          {resting ? <RestClock since={active.lastSetAt} bar /> : null}
          <MuteButton />
          <Reanimated.View style={turnChevron}>
            <Icon name="expand" size={20} color={colors.text} />
          </Reanimated.View>
        </View>
        <DeckTrack />
      </Pressable>

      <Reanimated.View
        ref={shutList as never}
        aria-hidden={!open}
        style={[{ flex: 1, paddingHorizontal: space.m, pointerEvents: open ? "auto" : "none" }, showList]}
      >
        <View style={{ flex: 1 }}>
        <Reanimated.ScrollView
          ref={list.ref}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: LIST_FOOT }}
          // Moved by the deck's pull, never on its own: one swipe, one owner.
          scrollEnabled={false}
          onContentSizeChange={(_, height) => setContent(height)}
          showsVerticalScrollIndicator
        >
        {active.items.map((it, i) => {
          const done = cardMark(state, i) === "done";
          const current = i === active.cursor;
          // The same row as on Today's card (`WorkoutRow`): the mark says
          // how a card stands. No "Now" beside it: the word cut long names short.
          return (
            <WorkoutRow
              key={i}
              name={fullName(cardName(state, i))}
              color={FAMILY[itemFamily(it)].mark}
              done={done}
              current={current}
              height={row + ROW.gap}
              ground={colors.panel}
              accessibilityLabel={`${fullName(cardName(state, i))}. ${current ? "You are here. " : ""}${done ? "Done" : "Not done"}`}
              onPress={() => onPick(i)}
            />
          );
        })}
        {/* The end card: where you finish, reachable from here like any
            other, so a workout can be ended early without swiping past what
            is left. Its mark is ink: it is not a card to do. */}
        <WorkoutRow
          name="Wrap up"
          color={colors.text}
          done={false}
          current={active.cursor >= active.items.length}
          height={row + ROW.gap}
          ground={colors.panel}
          accessibilityLabel={`Wrap up. ${active.cursor >= active.items.length ? "You are here." : ""}`}
          onPress={() => onPick(active.items.length)}
        />
        </Reanimated.ScrollView>
        <Reanimated.View pointerEvents="none" style={[{ position: "absolute", left: 0, right: 0, bottom: 0, height: 36 }, more]}>
          <Svg width="100%" height="100%">
            <Defs>
              <LinearGradient id="listFoot" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={colors.panel} stopOpacity={0} />
                <Stop offset="1" stopColor={colors.panel} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#listFoot)" />
          </Svg>
        </Reanimated.View>
        </View>
        {/* Always clear of the list: a fixed gap above the way out. */}
        <View style={{ paddingHorizontal: space.s, paddingTop: space.l, paddingBottom: space.xxl, height: LEAVE_AREA }}>
          <Button kind="primary" size="large" label="Leave for now" onPress={onLeave} />
        </View>
      </Reanimated.View>

      {/* The grab bar: this card pulls down. */}
      <View
        style={{
          position: "absolute",
          bottom: 6,
          alignSelf: "center",
          width: 40,
          height: 5,
          borderRadius: radii.hair,
          backgroundColor: colors.text,
          opacity: 0.25,
          pointerEvents: "none",
        }}
      />
    </Reanimated.View>
  );
}

/**
 * One card of the row, in full: the lift, the machine or the routine that is
 * "on screen" in the session it is given (see `Step`), with everything it
 * needs to be done there. Which card that is, and moving between them, is
 * the row's business — see `Deck`.
 */
function StepBody() {
  const { state, setState } = useSession();
  const barSpace = useBarSpace();
  // The tray card's sizes come from the phone, never from measuring the card.
  const { height: screenHeight, width: screenWidth } = useWindowDimensions();
  const trayTip = useContext(TrayTip);
  const onTop = useCardActive();
  const [swapping, setSwapping] = useState(false);
  // An exercise looked at in the swap sheet before it is swapped in.
  const [peek, setPeek] = useState<string | null>(null);
  const [guiding, setGuiding] = useState(false);
  // A combo's move, opened from its row on the card: which one.
  const [comboAt, setComboAt] = useState<number | null>(null);
  const [comboShown, setComboShown] = useState(0);
  // Another circle tapped while a hold's clock runs: the line over the circles says why nothing happened.
  const [holdBusy, setHoldBusy] = useState(false);
  // How to warm up, opened from the line under the name.
  const [warming, setWarming] = useState(false);
  // A set just tapped is still settling: the tray keeps what it says until
  // the count is final, so tapping a number down never flickers its words.
  const [adjusting, setAdjusting] = useState(false);
  // The ⋯ menu, open under the button it came from.
  const [menu, setMenu] = useState<Anchor | null>(null);
  const root = useRef<View>(null);
  // The card's room and what its lift needs: when the lift outgrows the room,
  // the card draws it tight — and stays tight, so it never jumps back and forth.
  const [measured, setRoom] = useState(0);
  const [fill, setFill] = useState(0);
  // How far the card's content runs past the card (see `Fit`). The room is
  // measured inside what it holds, so it grows with any space given out and
  // alone would never say it is short: what runs over is taken off it.
  const [over, setOver] = useState(0);
  const [tightened, setTightened] = useState(false);
  // Room to spare, given back as space between the weight, the circles, the
  // clock and the words under them, rather than left at the foot — up to
  // `SPREAD.most`. What the lift needs on its own is what was measured less
  // what was given, so giving never feeds back into the measuring.
  const [spread, setSpread] = useState(0);
  // How much the gaps and the weight have given way, 1 for not at all.
  const [squeeze, setSqueeze] = useState(1);
  // What the parts that give way — the gaps and the weight — came to on the
  // last draw, and what they come to at full size (set further down, once
  // the layout is known).
  const drawn = useRef<{ given: number; all: number; solo: boolean } | null>(null);
  // One reading of the card, taken once it has held still for a moment: the
  // room, and what the lift needs less everything that gives way — the
  // circles and the words, which keep their size whatever is decided. Each
  // part is read off its own layout, a frame apart; read as they came, the
  // card would decide on a mix of two draws and change its mind back and
  // forth.
  const [settled, setSettled] = useState({ room: 0, rest: 0 });
  useEffect(() => {
    const t = setTimeout(() => {
      if (drawn.current) setSettled({ room: measured - over, rest: fill - spread - drawn.current.given });
    }, SETTLED_MS);
    return () => clearTimeout(t);
  }, [measured, over, fill, spread, squeeze, tightened]);
  const { room, rest } = settled;
  // From that one reading, everything at once: tight if the roomy layout's
  // full size does not fit (and tight for good, so it never jumps back);
  // the gaps and the weight squeezed by just enough when even tight does
  // not; any room still to spare given out as space. What the reading
  // measures is the same whatever is decided here, so deciding never feeds
  // back into it: one step, and the card is still.
  useEffect(() => {
    const at = drawn.current;
    if (!at || room <= 0 || rest <= 0) return;
    if (!tightened && rest + at.all > room + 1) {
      setTightened(true);
      return;
    }
    const want = at.solo ? 1 : Math.min(1, Math.max(SQUEEZE_LEAST, (room - rest) / at.all));
    if (Math.abs(want - squeeze) > 0.01) setSqueeze(want);
    const extra = Math.max(0, Math.min(SPREAD.most, room - rest - at.all));
    if (Math.abs(extra - spread) > 2) setSpread(extra);
  });
  // The weight, while it is being changed, closes on a tap anywhere else.
  const tapAway = useRef<TapAway>({ close: null, inside: false });
  // The exercise whose note is open.
  const [noting, setNoting] = useState<string | null>(null);
  // A chain's steps, all of them, with yours marked: one tap to go to any.
  const [stepsOpen, setStepsOpen] = useState(false);
  // What sits under the name — a word in italics, your note — measured, so
  // the gap above the weight gives way to it rather than the circles moving.
  const [underName, setUnderName] = useState<number | null>(null);
  const [titleBottom, setTitleBottom] = useState<number | null>(null);

  const active = state.active;
  const done = !active || isComplete(state);

  // A lift done well gets its moment — see `useCheer`. Reduce Motion keeps
  // the buzzes and drops the movement.
  const { cheer } = useCheer(state);
  useSpokenVerdict(state);
  const still = useReduceMotion();

  // Past the last card there is nothing to draw here: the row's end card is its own.
  if (done) return null;


  const item = active.items[active.cursor];
  const motion = cheer && !still ? cheer : null;

  // Cardio and mobility are their own screens: no weight, no rep circles and
  // no rep ladder. They still sit inside the same session, so the bar's Back,
  // Leave and Skip work on them exactly as on a lift. Each is drawn on its
  // family's colour, like a lift.
  if (isMobility(item)) {
    return (
      <OnField family="mobility">
        {/* Ink on white, not the dusk card's cream: see `CLAY_CARD`. */}
        <ClayField>
          <Mobility key={item.slot} item={item} />
        </ClayField>
      </OnField>
    );
  }
  if (isConditioning(item)) {
    return (
      <OnField family="cardio">
        <Conditioning key={item.slot} item={item} />
      </OnField>
    );
  }

  const family = itemFamily(item);
  // This screen sits on the family's colour: see `fieldColors`.
  const colors = fieldColors(family);

  const p = currentPrescription(state)!;
  // Name, weight and circles fixed at the top, and a tray at the foot for
  // everything that changes (see `Tray`).
  const tray = true;
  // A lift that will ask how it felt is drawn tight from its first set, so the
  // question arriving changes nothing else on the card.
  const L = willAskFeel(state) || tightened ? LAYOUT.tight : LAYOUT.solo;

  const warmup = currentWarmup(state);
  // Always offered — the library is in reach, so there is something to swap
  // to. After sets are logged the sheet says first that they won't be kept.
  const pool = currentPool(state);
  // With "Any exercise" at the foot of the list, there is always something.
  const canSwap = true;
  const setsIn = item.logged.filter((r) => r !== null).length;
  // A step on the way to a pull-up or a push-up: which, and whether it is owned.
  const step = stepHere(state);

  // Your note on this lift: shown under the name until you change it.
  const myNote = noteFor(state, p.exercise.id);
  const noteSheet = (
    <NoteSheet
      visible={noting !== null}
      id={noting ?? p.exercise.id}
      name={byId(noting ?? p.exercise.id)?.name ?? ""}
      onClose={() => setNoting(null)}
    />
  );

  // Moving on is always your call — a swipe — so filling the last circle
  // changes nothing but the line at the foot of the card, and a rep or a
  // weight can still be fixed before you go.
  const logged = allSetsLogged(state);
  const after = nextItemName(state);
  // Said before you move on, so what happens next time is never a surprise:
  // a line with some attitude, and the plain fact under it. It updates as
  // you correct a circle.
  const verdict = nextTime(state);
  // A lift Klay is still learning: once every set is in, it asks how it felt.
  const asking = asksFeel(state);
  // And between sets, until one felt about right: the answer moves the
  // weight for the next set, today.
  const askingNow = asksFeelNow(state);
  // Done lighter than it was due: for today only, or from now on?
  const lighter = lighterToday(state);
  const easing = lighter ? { todayOnly: lighter.todayOnly, onSay: (today: boolean) => setState((s) => setTodayOnly(s, today)) } : null;
  const result = verdict
    ? { ...verdict, quip: quipOf(state, verdict.say, `${active.startedAt}:${active.cursor}`).text }
    : null;

  // Said in italics under the name, where it applies.
  const note = [
    p.reload ? "reload" : null,
    item.derive
      ? `${Math.round(item.derive.fraction * 100)}% of ${inSentence(byId(item.derive.from)!.name)}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  // A combo's moves, listed under the name (see `ComboSteps`).
  const combo = p.exercise.combo;
  const openCombo = (at: number) => {
    setComboShown(at);
    setComboAt(at);
  };

  // Opens the ⋯ menu under its button, in this screen's coordinates.
  const openMenu = (button: View) => {
    // Opened by a tap on the ⋯: learned, its hint never comes again.
    setState((s) => seeTip(s, "menu"));
    button.measureInWindow((x, y, width, height) =>
      root.current?.measureInWindow((rx, ry) => setMenu({ x: x - rx, y: y - ry, width, height })),
    );
  };
  const tools: Tool[] = [
    { icon: "info", label: "How to do it", onPress: () => (p.exercise.combo ? openCombo(COMBO_HOW) : setGuiding(true)) },
    // The lighter rounds before the first set. Until 16 December 2026 the
    // card said "Warm up first · How?" under the name; now nothing is said,
    // and the rounds wait here.
    warmup.length > 0 && !item.logged.some((r) => r !== null) ? { icon: "stretch", label: "Warm-up sets", onPress: () => setWarming(true) } : null,
    // Swap asks, once the exercise is picked, whether it is for today or from now on.
    canSwap ? { icon: "swap", label: "Swap", onPress: () => setSwapping(true) } : null,
    step ? { icon: "plan", label: "All steps", onPress: () => setStepsOpen(true) } : null,
    !myNote ? {
      icon: "note",
      label: "Add a note",
      onPress: () => setNoting(p.exercise.id),
    } : null,
    // No Remove here: taking a lift out of the plan belongs on Plan, not in
    // the middle of training it (it was here from 16 to 17 December 2026).
  ].filter((t): t is Tool => t !== null);

  // Before it is measured, a fair guess at what sits under the name.
  const under = underName ?? (note ? 28 : 0) + (myNote ? 39 : 0) + (step ? 76 : 0);
  // When the tight layout still does not fit, the parts that can give way —
  // the gaps and the weight — take a smaller real size, together, by just
  // enough; the circles and the words keep theirs. Laid out, never scaled as
  // a picture, so nothing is ever blurred. What the rest needs is what was
  // measured less what gives way, so squeezing never feeds back into it.
  const gives = {
    weight: note || myNote ? Math.max(10, L.weight - under) : L.weight,
    number: L.number,
    sets: L.sets,
    clock: 14,
    under: L.underGap,
  };
  const givesAll = gives.weight + gives.number * FIGURE_CAP + (UNIT_BELOW ? UNIT_ROOM : 0) + gives.sets + gives.clock + gives.under;
  const numberSize = Math.round(gives.number * squeeze);
  const given =
    gives.weight * squeeze + numberSize * FIGURE_CAP + (UNIT_BELOW ? UNIT_ROOM : 0) * squeeze + (gives.sets + gives.clock + gives.under) * squeeze;
  drawn.current = tray ? null : { given, all: givesAll, solo: L === LAYOUT.solo };

  // The weight: changed with − and +, or typed; shown alone when derived; a
  // line when there is none. The same in both layouts.
  const weightView = (size: number) => (p.exercise.unloaded ? (
            <Text style={{ color: colors.text, fontFamily: fonts.medium, fontSize: font.heading.fontSize }}>
              No weight — just the reps
            </Text>
          ) : item.derive ? (
            // Taken from the heavy day's weight, so there is nothing to edit.
            <View style={{ alignItems: "flex-start" }}>
              <Weight weight={p.weight} unit={unitFor(p.exercise, p.weight)} size={size} />
            </View>
          ) : (
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space.m }}>
              <WeightControl
                key={item.slot}
                weight={p.weight}
                bodyweight={p.exercise.bodyweight}
                assistable={p.exercise.assistable}
                holds={p.exercise.holds}
                perHand={p.exercise.perHand}
                size={size}
                tapAway={tapAway}
                onNudge={(d) => setState((s) => nudgeWeight(s, d))}
                onSet={(w) => setState((s) => editWeight(s, w))}
              />
              {/* Another weight than last time: which way, and from what, beside the number it explains. */}
              {p.last && p.last.weight > 0 && p.weight > 0 && p.last.weight !== p.weight ? (
                <WeightChange up={p.weight > p.last.weight} from={shortWeight(p.exercise, p.last.weight)} drop={Math.round(size * FIGURE_CAP * 0.5 - CHANGE_HIGH / 2)} />
              ) : null}
            </View>
          ));

  // The tray card's measures: the largest weight and circles that fit above
  // the tray on this phone, with what sits under the name allowed for.
  // What the circles count, said once over them: seconds for a hold, and
  // each side when done one side at a time. A combo's own line says it.
  const eachSide = (!!p.exercise.sides || !!p.exercise.timed) && !combo;
  const trayBody = screenHeight - TRAY.chrome - under;
  const traySize =
    TRAY.sizes.find((z) => weightHigh(z.number) + z.circle + 3 * z.gap + NAME_GAP + (combo ? comboStrip(combo.moves.length) + z.gap : eachSide ? EACH_SIDE : 0) <= trayBody - TRAY.tray) ?? TRAY.sizes[TRAY.sizes.length - 1];
  // Where the orange ends: under the name, past what sits under it, the
  // weight and its unit, and a gap; the circles start a gap further down.
  const orangeEnd = (titleBottom ?? 0) + (underName ?? 0) + NAME_GAP + weightHigh(traySize.number) + traySize.gap;
  const holding = !!state.active?.hold;
  const begun = item.logged.some((r) => r !== null);
  const next = item.logged.findIndex((r) => r === null);

  return (
    <OnField family={family}>
    <View
      ref={root}
      onStartShouldSetResponderCapture={() => {
        const away = tapAway.current;
        if (away.close) {
          away.inside = false;
          // Once the touch has reached whatever it landed on, which marks it
          // if it landed on the weight.
          Promise.resolve().then(() => {
            if (!away.inside) away.close?.();
          });
        }
        return false;
      }}
      style={{ flex: 1, backgroundColor: colors.ground }}
    >
      <FootPrint family={family} />
      {/* Tempo: the top of the card is orange, printed with track lines, down
          to just under the weight; the gear stands in it on the right. */}
      {titleBottom !== null ? (
        <>
          {/* The coloured top and the gear together, in one layer, so the gear
              multiplies into the colour; clipped to the top, it bleeds off the
              right edge, never into the cream. */}
          <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: orangeEnd, overflow: "hidden" }}>
            <TempoTop height={orangeEnd} color={cardTop(family)} print={cardPrint(family)} family={family} />
            {item.placing && step ? null : (
              <GearArt
                id={`gear${item.slot}`}
                model={gearModel(p.exercise, p.weight)}
                weight={p.exercise.unloaded || p.exercise.holds ? 0 : p.weight}
                color={cardArt(family)}
                scale={Math.min(screenWidth - 2 * DECK.side, COLUMN) / STUDY_CARD}
              />
            )}
          </View>
        </>
      ) : null}
      <Header />

      {/* The title row stays out of `Fit`: the name, the gear and the ⋯ are
          the same size, at the same edges, on every card. Only what is under
          them shrinks to fit. */}
      {item.placing && step ? null : (
        <View
          onLayout={(e) => setTitleBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}
          style={{ paddingHorizontal: CARD_SIDE, width: "100%", maxWidth: COLUMN, alignSelf: "center" }}
        >
          <LiftTitle family={family} name={p.exercise.name} gear={gearOf(p.exercise) ?? "bodyweight"} kind={combo ? "Combo" : undefined} onMore={openMenu} style={{ marginTop: TITLE_TOP }} />
        </View>
      )}

      <Fit
        fade={colors.ground}
        onOver={setOver}
        // On a card it never moves: a pull down opens the workout's track.
        // It fits instead — `LAYOUT.tight` first, then `Fit` draws it smaller.
        // With the number pad up, a tap on a circle or − and + still counts.
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: CARD_SIDE,
          paddingBottom: space.s,
          width: "100%",
          maxWidth: COLUMN,
          alignSelf: "center",
        }}
      >
        {item.placing && step ? (
          <PlaceOnChain
            chain={step.chain}
            family={family}
            onPlace={(at) => setState((s) => goToStep(s, at))}
          />
        ) : (
        <>
          {note || myNote || step ? (
            <FieldTop family={family}>
            <View onLayout={(e) => setUnderName(e.nativeEvent.layout.height)}>
              {step ? (
                <StepLine
                  chain={step.chain}
                  at={step.at}
                  owned={step.owned}
                  up={!!state.active?.items[state.active.cursor]?.steppedUp && state.active.items[state.active.cursor].exerciseId === step.chain.steps[step.at].exerciseId}
                  onAll={() => setStepsOpen(true)}
                  onStep={(at) => setState((s) => goToStep(s, at))}
                />
              ) : null}
              {note ? (
                <Text
                  numberOfLines={1}
                  style={{
                    alignSelf: "stretch",
                    marginTop: space.xs,
                    textAlign: "left",
                    color: topColors(family).text,
                    fontFamily: fonts.italic,
                    fontSize: font.lead.fontSize,
                  }}
                >
                  {note}
                </Text>
              ) : null}
              {myNote ? (
                <View style={{ paddingTop: space.s }}>
                  <NoteLine
                    text={myNote}
                    lines={2}
                    center
                    onPress={() => setNoting(p.exercise.id)}
                  />
                </View>
              ) : null}
            </View>
            </FieldTop>
          ) : null}

        {tray ? (
          // From the top down, each a fixed size: the weight, then the
          // circles — still from the first tap to the last. The tray sits at
          // the foot and keeps its height whatever it holds.
          <View style={{ flexGrow: 1 }}>
            <View style={{ paddingTop: NAME_GAP, gap: 2 * traySize.gap }}>
              <View style={{ height: weightHigh(traySize.number), justifyContent: "flex-start" }}><FieldTop family={family}>{weightView(traySize.number)}</FieldTop></View>
              {/* A combo's moves, on the foot just over the circles they make up. */}
              <View style={{ gap: traySize.gap }}>
              {combo ? <ComboSteps exercise={p.exercise} reps={p.reps} active={onTop} onOpen={(move) => openCombo(move + 1)} /> : null}
              <View style={{ gap: space.l }}>
              {eachSide ? (
                <Text ui accessibilityLiveRegion="polite" style={{ color: colors.text, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>
                  {holdBusy ? "Stop the running hold first" : p.exercise.timed ? (p.exercise.sides ? "Seconds · each side" : "Seconds") : "Reps · each side"}
                </Text>
              ) : null}
              {p.exercise.timed ? (
                <HoldSets
                  logged={item.logged}
                  target={p.reps}
                  sides={!!p.exercise.sides}
                  size={traySize.circle}
                  cheer={motion?.id ?? null}
                  burst={motion?.big ? family : null}
                  onBusy={setHoldBusy}
                  hold={holdOn(state)}
                  onStart={(i) => setState((s) => startHold(s, i, Date.now(), p.exercise.sides ? p.reps : undefined, p.reps))}
                  onStop={() => setState((s) => stopHold(s, Date.now()))}
                  onCancel={() => setState((s) => cancelHold(s))}
                  onTap={(i) => setState((s) => tapSet(s, i))}
                  onReset={(i) => setState((s) => skipSet(s, i))}
                />
              ) : (
                <Sets
                  logged={item.logged}
                  target={p.reps}
                  sides={!!p.exercise.sides}
                  size={traySize.circle}
                  leading={onTop}
                  onSettling={setAdjusting}
                  cheer={motion?.id ?? null}
                  burst={motion?.big ? family : null}
                  onTap={(i) => setState((s) => tapSet(s, i))}
                  onReset={(i) => setState((s) => skipSet(s, i))}
                />
              )}
              </View>
              </View>
            </View>
            <View style={{ height: traySize.gap }} />
            <Tray
              hold={adjusting}
              tip={onTop ? trayTip : undefined}
              says={
                logged
                  ? asking
                    ? "feel"
                    : "result"
                  : begun
                    ? holding
                      ? "holding"
                      : askingNow
                        ? "feel"
                        : "rest"
                    : "start"
              }
              next={next}
              last={p.last && p.last.weight === p.weight ? p.last.reps : null}
              cue={ownCue(p.exercise.id, p.exercise.holds ? p.weight : 0)}
              onHowWarm={() => setWarming(true)}
            >
              <Why
                prescription={p}
                result={logged ? result : null}
                feel={
                  asking
                    ? { said: item.feel, onSay: (f) => setState((s) => setFeel(s, f)) }
                    : askingNow
                      ? { said: undefined, now: true, onSay: (f) => setState((s) => feelNow(s, f)) }
                      : null
                }
                lighter={easing}
                started={false}
                tight
                glow={motion?.big ? motion.id : null}
              />
            </Tray>
          </View>
        ) : (<>
        {/* The lift itself — weight, sets, what they mean — sits in the
            middle of what the card has left, rather than hanging off the name. */}
        <View
          style={{ flex: 1, justifyContent: "center", paddingBottom: space.l }}
          onLayout={(e) => setRoom(e.nativeEvent.layout.height - 16)}
        >
          {/* What the lift needs, measured apart from the room it is given. */}
          <View onLayout={(e) => setFill(e.nativeEvent.layout.height)}>
        <View
          style={{
            height: numberSize * FIGURE_CAP + (UNIT_BELOW ? UNIT_ROOM : 0) * squeeze,
            marginTop: gives.weight * squeeze + spread * SPREAD.weight,
            justifyContent: "center",
          }}
        >
          <FieldTop family={family}>{weightView(numberSize)}</FieldTop>
        </View>

        <View style={{ marginTop: gives.sets * squeeze + spread * SPREAD.sets }}>
          {p.exercise.timed ? (
            <HoldSets
              logged={item.logged}
              target={p.reps}
              sides={!!p.exercise.sides}
              cheer={motion?.id ?? null}
              burst={motion?.big ? family : null}
              hold={holdOn(state)}
              onStart={(i) => setState((s) => startHold(s, i, Date.now(), p.exercise.sides ? p.reps : undefined, p.reps))}
              onStop={() => setState((s) => stopHold(s, Date.now()))}
              onCancel={() => setState((s) => cancelHold(s))}
              onTap={(i) => setState((s) => tapSet(s, i))}
              onReset={(i) => setState((s) => skipSet(s, i))}
            />
          ) : (
            <Sets
              logged={item.logged}
              target={p.reps}
              sides={!!p.exercise.sides}
              cheer={motion?.id ?? null}
              burst={motion?.big ? family : null}
              onTap={(i) => setState((s) => tapSet(s, i))}
              onReset={(i) => setState((s) => skipSet(s, i))}
            />
          )}
        </View>

        {/* The rest between sets: from the first set until the last. Its room
            is always there, so the clock arriving moves nothing. */}
        <View style={{ height: REST_CLOCK_HEIGHT, marginTop: gives.clock * squeeze + spread * SPREAD.clock }}>
          {item.logged.some((r) => r !== null) && item.logged.some((r) => r === null) && !state.active?.hold ? (
            <RestClock since={state.active?.lastSetAt} />
          ) : null}
        </View>

        {/* At least this tall, so a line arriving moves nothing — but never
            capped: a two-line remark and the next-time line under it must
            both show in full, never clipped. */}
        <View style={{ minHeight: willAskFeel(state) ? FEEL_ROOM : L.under, marginTop: gives.under * squeeze + spread * SPREAD.under }}>
          <Why
            prescription={p}
            result={logged ? result : null}
            feel={asking ? { said: item.feel, onSay: (f) => setState((s) => setFeel(s, f)) } : null}
            lighter={easing}
            started={item.logged.some((r) => r !== null)}
            glow={motion?.big ? motion.id : null}
          />
        </View>

          </View>
        </View>
        </>)}
        </>
        )}
      </Fit>

      {/* The way on: a swipe, or this small line saying where to. On every
          card from the start, done or not, so no card has it while another
          doesn't, and it arriving moves nothing. */}
      <View style={{ height: NEXT_ROOM, paddingHorizontal: space.xl, alignItems: "center", justifyContent: "center", marginBottom: barSpace + space.s }}>
        <NextButton
          next={after}
          onPress={() => setState((s) => (s.active ? seeTip(goToCard(s, s.active.cursor + 1), "swipe") : s))}
        />
      </View>

      {menu ? <ToolsMenu anchor={menu} tools={tools} onClose={() => setMenu(null)} /> : null}

      <GuideSheet
        visible={guiding}
        id={p.exercise.id}
        name={p.exercise.name}
        cue={p.exercise.cue}
        onClose={() => setGuiding(false)}
      />
      {combo ? (
        <ComboGuideSheet visible={comboAt !== null} exercise={p.exercise} reps={p.reps} at={comboShown} onAt={setComboShown} onClose={() => setComboAt(null)} />
      ) : null}
      {step ? (
        <StepsSheet
          visible={stepsOpen}
          chain={step.chain}
          at={step.at}
          onClose={() => setStepsOpen(false)}
          onStep={(at) => {
            setStepsOpen(false);
            setState((s) => goToStep(s, at));
          }}
        />
      ) : null}
      <Sheet
        visible={swapping}
        title="Swap"
        // The rows are the pictures' white; looking at one, so is the page.
        background={peek ? PICTURE_WHITE : pictureList()}
        onClose={() => { setSwapping(false); setPeek(null); }}
        over={peek ? (
          <ExercisePreview
            id={peek}
            verb="Swap for today"
            // The same swap, and the plan's too: this one from now on.
            also={{
              label: "Swap from now on",
              onPress: () => {
                const id = peek;
                setSwapping(false);
                setPeek(null);
                setState((s) => swapForGood(s, id));
              },
            }}
            taken={peek === item.exerciseId || currentTaken(state).has(peek)}
            onBack={() => setPeek(null)}
            onPick={() => {
              const id = peek;
              setSwapping(false);
              setPeek(null);
              setState((s) => swapForSession(s, id));
            }}
          />
        ) : undefined}
      >
        {setsIn > 0 ? (
          // On the sheet's white, so the app's own navy, not this field's.
          <Text style={{ color: paper.text, ...font.body, paddingBottom: space.l }}>
            {`You've done ${setsIn} ${setsIn === 1 ? "set" : "sets"} of ${fullName(p.exercise.name)}. The new one starts from set 1, and ${setsIn === 1 ? "that set won't" : "those sets won't"} be saved.`}
          </Text>
        ) : null}
        <SwapBrowser
          exercises={swapAnywhere(state).filter((e) => e.id !== item.exerciseId)}
          inIt={currentTaken(state)}
          note={atGym(state) ? undefined : "Only what you have where you train with this plan. To change that, go to Plan and tap the plan's name."}
          onPick={setPeek}
          similar={
            <SwapList
              // A ladder's in-between steps are reached through its goal.
              options={pool.filter((id) => id === item.exerciseId || !onlyAStep(id))}
              taken={currentTaken(state)}
              current={item.exerciseId}
              onPick={setPeek}
            />
          }
        />
      </Sheet>
      {noteSheet}
      <WarmupSheet
        visible={warming}
        exercise={p.exercise}
        sets={warmup}
        onClose={() => setWarming(false)}
      />
    </View>
    </OnField>
  );
}

/** A card's body, drawn again only when the session it is given changes: see `CardStep`. */
const StillBody = memo(StepBody);

/**
 * How to warm up for this lift, in plain words: a couple of lighter rounds
 * before the first real one, with this lift's own numbers. They are never
 * logged and change nothing.
 */
function WarmupSheet({
  visible,
  exercise,
  sets,
  onClose,
}: {
  visible: boolean;
  exercise: Exercise;
  sets: WarmupSet[];
  onClose: () => void;
}) {
  const what = (weight: number) => (exercise.perHand ? `${weight} kg per hand` : `${weight} kg`);
  return (
    <Sheet visible={visible} title="Warm up first" closeLabel="Done" onClose={onClose} swipeToDismiss>
      <View style={{ gap: space.xl, paddingTop: space.s }}>
        <Text style={{ color: colors.text, fontFamily: fonts.regular, ...font.lead }}>
          Before your first real round, do {sets.length === 2 ? "two" : sets.length === 3 ? "three" : "a few"} lighter
          ones. They wake up the muscles and let you feel the movement. They don&apos;t count, so don&apos;t tap a circle.
        </Text>
        <View style={{ gap: space.m }}>
          {sets.map((w, i) => (
            <View
              key={i}
              style={{ flexDirection: "row", alignItems: "baseline", gap: space.l, paddingVertical: space.m, paddingHorizontal: space.l, borderRadius: radii.row, backgroundColor: colors.surface }}
            >
              <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: font.lead.fontSize }}>{what(w.weight)}</Text>
              <Text style={{ flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: font.lead.fontSize }}>{w.reps} times</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: colors.muted, fontFamily: fonts.italic, ...font.body }}>
          Rest a moment between them. Then start your real rounds.
        </Text>
      </View>
    </Sheet>
  );
}

/**
 * Draws everything inside on the family's colour, with the status bar to
 * match: light over the dark fields, dark over the light ones.
 */
function OnField({
  family,
  children,
}: PropsWithChildren<{ family: Family }>) {
  // A card sits under the row's white header, so the status bar stays dark.
  const onCard = useOnCard();
  return (
    <Field family={family}>
      {onCard ? null : <StatusBar style="dark" />}
      {children}
    </Field>
  );
}

/**
 * Where you are in the session: the workout's name and how far in, the rest
 * since your last set, and one segment per block — the current one at full
 * strength, the ones behind you a step down.
 *
 * Shared by the lifting screen and the conditioning ones so the bar of
 * progress does not jump or reset when the session moves between them.
 */
function Header() {
  const colors = useColors();
  const { state } = useSession();
  const insets = useSafeAreaInsets();
  const onCard = useOnCard();
  const active = state.active;
  // On a card of the row the session's header is the row's own: `DeckHeader`.
  if (!active || onCard) return null;

  return (
    <View style={{ paddingTop: insets.top + space.s, paddingHorizontal: space.l }}>
      <Column>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.m, height: 32 }}>
          <Text numberOfLines={1} style={{ flex: 1, color: colors.text, fontFamily: fonts.display, ...font.day, textTransform: "uppercase" }}>
            {dayName(currentWorkout(state).name)}
            {"  "}
            <Text style={{ fontFamily: fonts.italic }}>
              {exerciseCount(state, "done") + 1}/{exerciseCount(state, "total")}
            </Text>
          </Text>
        </View>

        {/* The day's shape: one segment per exercise in its family's colour,
            filling in as you go and pale until you get there. On a white track, since
            the family colours sit too close to each other to read on a
            field; on white each one keeps its hue and 3:1. */}
        <View
          aria-hidden
          style={{ flexDirection: "row", gap: space.xxs, marginTop: space.m, padding: space.xxs, borderRadius: radii.hair, backgroundColor: colors.white }}
        >
          {active.items.map((it, i) => (
            <View
              key={i}
              style={{
                flex: 1,
                height: 4,
                borderRadius: radii.pill,
                backgroundColor: FAMILY[itemFamily(it)].mark,
                opacity: i <= active.cursor ? 1 : 0.28,
              }}
            />
          ))}
        </View>
      </Column>
    </View>
  );
}

/**
 * Where the ⋯ of the card on top is on screen, for the menu's finger hint to
 * point at: the card on top lends a way to measure it (see `LiftTitle`). It
 * moves with the name's length and the screen's width, so it is measured,
 * never worked out.
 */
const moreButton: { measure: ((at: (x: number, y: number) => void) => void) | null } = { measure: null };

/** A name on a card: Tempo's condensed capitals. */
const TITLE_SIZE = font.name.fontSize;

/** What sits over a card's name in small capitals: the kind of thing it is. */
function kindOf(family: Family, gear: Pictured | null): string {
  if (family === "cardio" || gear === "cardio") return "Cardio";
  if (family === "mobility" || gear === "stretch") return "Mobility";
  return gearWord(gear);
}
/** The gear's icon at the start of a card's title row. */
const GEAR_ICON = 24;
/** The gear's ring: the ⋯'s size, both drawn in the same ink line. */
const GEAR_RING = 52;
/** The round ⋯ button in the card's top-right corner. */
const MORE_BUTTON = 44;
/** How far below the card's top edge every title row sits: lift, cardio and routine alike. */
const TITLE_TOP = space.l;
/** How much the ⋯ and the label over the name stand above the title's top: their tops level. */
const TITLE_LIFT = space.xs;
/** The ⋯'s disc: the card's colour, a shade darker. */
const MORE_SHADE = 0.16;

/**
 * The lift's name, centred over the number and circles below it. On a card:
 * one row: the gear's icon, the name in the display face — "DB", "KB" and
 * "BB" kept, so a dumbbell bench and a barbell bench stay two lifts — and a
 * round ⋯ button, the one way into the menu. Off a card, one button: the
 * shape, the name and ⋯.
 * Under it, whatever applies (a word in italics, your note).
 */
function LiftTitle({
  family,
  name,
  gear = null,
  kind,
  onMore,
  size = TITLE_SIZE,
  style,
  children,
}: PropsWithChildren<{
  family: Family;
  name: string;
  /** The small capitals over the name, when not the gear's: "Combo". */
  kind?: string;
  /** The gear shown at the start of the row on a card. */
  gear?: Pictured | null;
  /**
   * Opens the menu under the ⋯, which is handed over to anchor it. Without
   * it (a routine with nothing to swap to) the ⋯'s place is kept empty, so
   * the name stays centred.
   */
  onMore?: (button: View) => void;
  /** The name's size: a routine's is smaller, its move's name under it. */
  size?: number;
  style?: ViewStyle;
}>) {
  const colors = useColors();
  const more = useRef<View>(null);
  const onCard = useOnCard();
  const onTop = useCardActive();
  const place = useFitPlace();
  const moreTour = useTourTarget("more", !!onCard && onTop && !!onMore);
  // On the card on top, its ⋯ can be found by the menu's hint: where it is
  // drawn, the card's shrinking to fit included.
  useEffect(() => {
    if (!onCard || !onTop || !onMore) return;
    const measure = (at: (x: number, y: number) => void) =>
      more.current?.measureInWindow((x, y, width, height) => place(x + width / 2, y + height / 2, at));
    moreButton.measure = measure;
    return () => {
      if (moreButton.measure === measure) moreButton.measure = null;
    };
  }, [onCard, onTop, onMore, place]);
  if (onCard) {
    // On the card's dark top: light words (see `topColors`).
    const top = topColors(family);
    // Tempo: the kind of thing it is in small capitals, level with the ⋯ in
    // the corner; under them the name, in condensed capitals, from the left.
    // The name is always whole: a long one comes down in size, then takes
    // two lines, and the card's height never changes.
    return (
      <View style={style}>
        {/* The label and the name to the left of the ⋯, the label's top
            level with the ⋯'s; the ⋯ stands in the corner beside them. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, marginTop: -TITLE_LIFT, paddingRight: MORE_BUTTON + space.s }}>
          <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space.s }}>
            <Text
              ui
              numberOfLines={1}
              style={{ flex: 1, color: top.text, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}
            >
              {kind ?? kindOf(family, gear)}
            </Text>
          </View>
        </View>
        <View accessible accessibilityRole="header" accessibilityLabel={fullName(name)} style={{ paddingRight: MORE_BUTTON + space.s }}>
          <WholeText
            least={0.75}
            style={{ color: top.text, fontFamily: fonts.display, fontSize: size, lineHeight: Math.round(size * 0.96), textTransform: "uppercase", letterSpacing: 0.09 }}
          >
            {gear && gear !== "stretch" && gear !== "cardio" ? moveName(name) : fullName(name)}
          </WholeText>
        </View>
        <FieldTop family={family}>{children}</FieldTop>
          {/* The one way into the menu: a disc of the card's colour, darker, its dots in ink.
              Last, so it lies over the name's box: under it, the name's
              box (which runs the full width) took every touch on the
              lower half of the disc, and only a thin strip of it opened
              the menu. */}
          {onMore ? <Pressable
            ref={(view) => { more.current = view; moreTour.current = view; }}
            accessibilityRole="button"
            accessibilityLabel={`More for ${name}`}
            accessibilityHint="How to do it, swap it, a note and more."
            hitSlop={12}
            onPress={() => more.current && onMore(more.current)}
            style={({ pressed }) => ({
              position: "absolute",
              top: -TITLE_LIFT,
              right: 0,
              width: MORE_BUTTON,
              height: MORE_BUTTON,
              borderRadius: MORE_BUTTON / 2,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: top.raised,
              opacity: pressed ? dimmed.pressed : 1,
            })}
          >
            <Icon name="more" size={24} color={top.text} />
          </Pressable> : null}
      </View>
    );
  }
  return (
    <View style={style}>
      {/* One button, the whole title: the name and the ⋯ that says a tap opens more. */}
      <Pressable
        ref={(view) => { more.current = view; moreTour.current = view; }}
        accessibilityRole="button"
        accessibilityLabel={name}
        accessibilityHint="Opens more for this exercise."
        disabled={!onMore}
        onPress={() => more.current && onMore?.(more.current)}
        style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.m, minHeight: 44, borderRadius: radii.card, backgroundColor: pressed ? colors.surface : "transparent" })}
      >
        <Mark family={family} size={24} color={colors.text} />
        <WholeText
          accessibilityRole="header"
          style={{
            flexShrink: 1,
            textAlign: "center",
            color: colors.text,
            fontFamily: fonts.display,
            ...font.title,
          }}
        >
          {name}
        </WholeText>
        {onMore ? <Icon name="more" size={20} color={colors.text} /> : null}
      </Pressable>
      {children}
    </View>
  );
}

/**
 * The way on: "Next: lateral raise", small, at the foot of every lift and
 * cardio card from the start, done or not. A swipe does the same.
 */
function NextButton({ next, onPress }: { next: string | null | undefined; onPress: () => void }) {
  const colors = useColors();
  return (
    <View style={{ maxWidth: "100%" }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={next ? `Next: ${fullName(next)}` : "Finish the workout"}
        hitSlop={12}
        onPress={() => {
          haptic.tick();
          onPress();
        }}
        // Quiet: words and an arrow, no box — the swipe is the main way on.
        style={({ pressed }) => ({
          minHeight: NEXT_ROOM,
          paddingHorizontal: space.s,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: space.xxs,
          opacity: pressed ? dimmed.pressedText : 1,
        })}
      >
        <WholeText style={{ flexShrink: 1, color: colors.text, fontFamily: fonts.semibold, fontSize: font.caption.fontSize }}>
          {next ? `Next: ${inSentence(fullName(next))}` : "Finish"}
        </WholeText>
        <Icon name="open" size={13} color={colors.text} />
      </Pressable>
    </View>
  );
}

/** Where the ⋯ is on screen, so its menu opens under it. */
type Anchor = { x: number; y: number; width: number; height: number };
type Tool = { icon: IconName; label: string; onPress: () => void };

/**
 * Sound on or off, at the top of every workout, beside the list: one tap,
 * any time, without opening anything — for a gym with no headphones, or
 * music you'd rather not have dipped. Muting stops a line mid-word. Back on,
 * it is whatever was set before: the voice, or the chimes alone (Settings).
 */
function MuteButton() {
  const { state, setState } = useSession();
  const off = soundOf(state) === "off";
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel="Sound"
      aria-checked={!off}
      accessibilityHint={off ? "Klay is silent. Tap to turn sound on." : "Tap to mute Klay."}
      onPress={() => {
        haptic.tick();
        setState((s) => toggleMute(s));
      }}
      hitSlop={10}
      style={({ pressed }) => ({ width: 36, height: 30, alignItems: "center", justifyContent: "center", opacity: pressed ? dimmed.pressed : 1 })}
    >
      <Icon name={off ? "muted" : "sound"} size={20} color={off ? colors.muted : colors.text} />
    </Pressable>
  );
}

/**
 * What used to sit in round buttons around the lift — how-to, swap, a note —
 * in one small card off the ⋯. Each is wanted once a session at
 * most, so they wait a tap away rather than crowd the weight and circles.
 * White whatever the field, like the sheets they open; a tap anywhere else
 * closes it.
 */
/**
 * How many ⋯ menus are open. While one is, no first-time tip starts: opening
 * the menu marks its own hint learned, and the next hint in line used to
 * start at that moment, playing over the menu.
 */
const openMenus = { count: 0, listeners: new Set<() => void>() };
const watchMenus = (listener: () => void) => {
  openMenus.listeners.add(listener);
  return () => void openMenus.listeners.delete(listener);
};
const countMenus = (by: number) => {
  openMenus.count += by;
  openMenus.listeners.forEach((listener) => listener());
};
const useMenuOpen = () => useSyncExternalStore(watchMenus, () => openMenus.count > 0);

/**
 * How far through its routine the stretch card on top is, 0 to 1, for the
 * ring round its mark on the track (see `DeckTrack`): only the routine's
 * deck knows, and it fills as each hold runs, not just once a move. Whoever
 * is on top sets it; leaving the top, it clears it again — by the same
 * owner, so a card going down never clears the one coming up.
 */
const routineProgress = { owner: null as object | null, value: null as number | null, listeners: new Set<() => void>() };
const setRoutineProgress = (owner: object, value: number | null) => {
  if (value === null && routineProgress.owner !== owner) return;
  if (routineProgress.owner === owner && routineProgress.value === value) return;
  routineProgress.owner = value === null ? null : owner;
  routineProgress.value = value;
  routineProgress.listeners.forEach((listener) => listener());
};
const watchProgress = (listener: () => void) => {
  routineProgress.listeners.add(listener);
  return () => void routineProgress.listeners.delete(listener);
};
const useRoutineProgress = () => useSyncExternalStore(watchProgress, () => routineProgress.value);

function ToolsMenu({
  anchor,
  tools,
  onClose,
}: {
  anchor: Anchor;
  tools: Tool[];
  onClose: () => void;
}) {
  const { width: screen } = useWindowDimensions();
  const shown = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    countMenus(1);
    return () => countMenus(-1);
  }, []);
  useEffect(() => {
    Animated.timing(shown, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [shown]);

  // A trial (22 Dec 2026): the menu as a panel of ink hung from the ⋯, in
  // the card's own terms: each thing a disc of the card's colour, its name
  // in the condensed capitals, and a line under it saying what it does, so
  // nothing has to be tried to be understood. The card dims behind it.
  const field = useColors();
  const width = Math.min(screen - 2 * space.l, 310);
  // Its right edge on the button's, kept inside the screen's margins.
  const left = Math.max(space.l, Math.min(screen - space.l - width, anchor.x + anchor.width - width));
  const onInk = TEMPO.onInk;
  const quiet = mix(TEMPO.ink, onInk, 0.68);
  const rule = mix(TEMPO.ink, onInk, 0.16);
  const TAIL = 14;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: colors.shade, opacity: shown.interpolate({ inputRange: [0, 1], outputRange: [0, 0.3] }) }]} />
      <Pressable
        accessibilityLabel="Close menu"
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        accessibilityViewIsModal
        style={{
          position: "absolute",
          top: anchor.y + anchor.height + space.m,
          left,
          width,
          opacity: shown.interpolate({ inputRange: [0, 0.5], outputRange: [0, 1], extrapolate: "clamp" }),
          transformOrigin: "top right",
          transform: [{ scale: shown.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
        }}
      >
        {/* Its point, under the middle of the ⋯: where it came from. */}
        <View
          style={{
            position: "absolute",
            top: -TAIL / 2,
            left: anchor.x + anchor.width / 2 - left - TAIL / 2,
            width: TAIL,
            height: TAIL,
            backgroundColor: TEMPO.ink,
            transform: [{ rotate: "45deg" }],
          }}
        />
        <View style={{ overflow: "hidden", borderRadius: radii.card, borderCurve: "continuous", backgroundColor: TEMPO.ink }}>
          {tools.map((tool, i) => {
            const hint = TOOL_HINTS[tool.label];
            // Each row a moment after the one over it.
            const from = Math.min(0.5, i * 0.1);
            const along = shown.interpolate({ inputRange: [from, Math.min(1, from + 0.5)], outputRange: [0, 1], extrapolate: "clamp" });
            return (
              <Animated.View key={tool.label} style={{ opacity: along, transform: [{ translateY: along.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
                {i > 0 ? <View style={{ height: StyleSheet.hairlineWidth, marginLeft: space.l + MENU_DISC + space.m, backgroundColor: rule }} /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={tool.label}
                  accessibilityHint={hint}
                  onPress={() => {
                    onClose();
                    tool.onPress();
                  }}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: space.m,
                    minHeight: 68,
                    paddingVertical: space.m,
                    paddingHorizontal: space.l,
                    backgroundColor: pressed ? rule : undefined,
                  })}
                >
                  <View style={{ width: MENU_DISC, height: MENU_DISC, borderRadius: MENU_DISC / 2, alignItems: "center", justifyContent: "center", backgroundColor: field.blank }}>
                    <Icon name={tool.icon} size={22} color={TEMPO.ink} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text ui style={{ color: onInk, fontFamily: fonts.display, ...font.tile, textTransform: "uppercase" }}>{tool.label}</Text>
                    {hint ? <Text style={{ color: quiet, fontFamily: fonts.regular, ...font.small }}>{hint}</Text> : null}
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
        </View>
      </Animated.View>
    </View>
  );
}

/** The disc a menu's icon sits on. */
const MENU_DISC = 44;
/** What each thing in the ⋯ menu does, said under its name. */
const TOOL_HINTS: Record<string, string> = {
  "How to do it": "Shown and explained",
  "Warm-up sets": "Lighter rounds before set one",
  Swap: "Do another exercise in its place",
  "Swap for today": "Another one, just this once",
  "All steps": "Where it sits on the way up",
  "Add a note": "A reminder for next time",
};

/**
 * What the number is in: "kg"; "kg / hand" for a dumbbell in each hand; "kg
 * added" on a bodyweight lift with a belt or a dumbbell; "kg assist" where a
 * negative number is the machine's help, so it never reads as an error; and
 * "s hold" on a lift that progresses by holding, where it is seconds.
 */
function unitFor(
  { perHand, bodyweight, holds }: { perHand?: boolean; bodyweight?: boolean; holds?: boolean },
  weight: number,
) {
  if (holds) return "s hold";
  return [
    "kg",
    perHand ? "/ hand" : null,
    weight < 0 ? "assist" : bodyweight && weight > 0 ? "added" : null,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * A weight that changes rolls to its new number — up for heavier, down for
 * lighter — like the reps in a set circle (see `Roll`). Not while it is
 * being typed: then each key is the number.
 */
function Rolling({ weight, typing, size, children }: { weight: number | string; typing: boolean; size: number; children: ReactNode }) {
  if (typing || typeof weight !== "number") return <>{children}</>;
  return (
    <Roll value={weight} distance={size * 0.45}>
      {children}
    </Roll>
  );
}

/** A weight said short, where its unit's qualifier is already on the card: "9 kg", not "9 kg per hand". */
const shortWeight = (exercise: Exercise, weight: number): string => weightLabel(exercise, weight).replace(/ per hand$/, "");

/** The chip's height (see `WeightChange`). */
const CHANGE_HIGH = 28;

/**
 * Beside today's weight when it is not last time's: a small chip, green
 * with an arrow up or red with an arrow down, and what it was. Why the
 * number is what it is, next to the number.
 */
function WeightChange({ up, from, drop }: { up: boolean; from: string; drop: number }) {
  return (
    <View
      accessible
      accessibilityLabel={`${up ? "Up" : "Down"} from ${from} last time`}
      style={{ marginTop: Math.max(0, drop), height: CHANGE_HIGH, flexDirection: "row", alignItems: "center", gap: space.xs, paddingHorizontal: space.m, borderRadius: radii.pill, backgroundColor: up ? MOVE.up : MOVE.down }}
    >
      <View style={{ transform: [{ rotate: up ? "-90deg" : "90deg" }] }}>
        <Icon name="forward" size={12} color={TEMPO.onInk} />
      </View>
      <Text ui style={{ color: TEMPO.onInk, fontFamily: fonts.semibold, ...font.kicker }}>{`from ${from}`}</Text>
    </View>
  );
}

/** The weight and its unit, on one baseline. */
function Weight({
  weight,
  unit,
  size,
  line,
  faint,
  caret,
}: {
  /** A number, or what is being typed in its place. */
  weight: number | string;
  unit: string;
  size: number;
  /** Can be changed: dashes under the figures, a solid line while it is being changed. */
  line?: "dashed" | "solid";
  /** Held back like a placeholder: the weight before you type a new one. */
  faint?: boolean;
  /** Being typed: where the caret blinks. */
  caret?: "start" | "end";
}) {
  const colors = useColors();
  const text = String(weight);
  // A five-character weight (102.5) is set a size down, so it and its unit
  // still fit between the steppers.
  const fit = text.length > 4 ? Math.round(size * 0.84) : size;
  if (UNIT_BELOW) {
    // The unit after the figures, on their baseline: "kg", "s". What it
    // qualifies ("per hand", "added", "hold") in small type under it.
    const [said, ...rest] = unit === "s hold" ? ["s", "hold"] : unit.replace("/ hand", "per hand").split(" ");
    const u = Math.round(fit * UNIT_SIZE);
    return (
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: Math.round(fit * 0.08) }}>
        <Underline size={fit} line={line} caret={caret} below={DASH_GAP}>
          <Rolling weight={weight} typing={!!caret} size={fit}>
            {/* The font's own line, trimmed to the figures: from the top of
                the caps (its ascent less the cap height) to the baseline
                (less its descent). */}
            <Text
              style={{
                marginTop: -fit * (1 - FIGURE_CAP),
                marginBottom: -fit * 0.2,
                color: colors.text,
                opacity: faint ? 0.4 : 1,
                fontFamily: fonts.displayBold,
                fontSize: fit,
                letterSpacing: -fit * 0.012,
                fontVariant: ["lining-nums", "tabular-nums"],
              }}
            >
              {text}
            </Text>
          </Rolling>
        </Underline>
        {/* Laid out from the top, so it is the same on every platform: its
            baseline (0.878 of its size down its line, Archivo's ascent) on
            the figures' (their cap height down), and what it qualifies under it. */}
        <View style={{ marginTop: fit * FIGURE_CAP - u * 0.878 }}>
          <Text ui style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: u }}>
            {said}
          </Text>
          {rest.length ? (
            <Text ui style={{ marginTop: DASH_GAP - u * 0.21, color: colors.text, fontFamily: fonts.semibold, ...font.kicker }}>
              {rest.join(" ")}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: "row", alignItems: "baseline", gap: space.m }}>
      <Underline size={fit} line={line} caret={caret}>
        <Rolling weight={weight} typing={!!caret} size={fit}>
          <Text
            style={{
              color: colors.text,
              opacity: faint ? 0.4 : 1,
              fontFamily: fonts.semibold,
              fontSize: fit,
              letterSpacing: -fit * 0.02,
              fontVariant: ["lining-nums", "tabular-nums"],
            }}
          >
            {text}
          </Text>
        </Rolling>
      </Underline>
      <Text style={{ color: colors.text, fontFamily: fonts.regular, fontSize: font.heading.fontSize }}>{unit}</Text>
    </View>
  );
}

/**
 * Under whatever it wraps, as wide as it is and just below the baseline: a
 * row of short dashes, which says a number can be changed without drawing a
 * box round it, or a solid line while it is being changed. With a caret, the
 * text is being typed.
 */
function Underline({
  size,
  line,
  caret,
  children,
  below,
}: PropsWithChildren<{
  size: number;
  line?: "dashed" | "solid";
  caret?: "start" | "end";
  /** How far under the bottom of what it wraps, when that bottom is the baseline. */
  below?: number;
}>) {
  const colors = useColors();
  const [width, setWidth] = useState(0);
  const dash = 9;
  const gap = 5;
  const count = Math.max(1, Math.floor((width + gap) / (dash + gap)));
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {children}
      {line && width > 0 ? (
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            // The figures stand almost on the bottom of the line: this puts
            // the line a small gap under them.
            bottom: below !== undefined ? -below - 2 : -Math.round(size * 0.07),
            flexDirection: "row",
            justifyContent: "space-between",
            opacity: line === "solid" ? 1 : 0.35,
          }}
        >
          {line === "solid" ? (
            <View style={{ flex: 1, height: 2, borderRadius: radii.pill, backgroundColor: colors.text }} />
          ) : (
            Array.from({ length: count }, (_, i) => (
              <View
                key={i}
                style={{ width: dash, height: 2, borderRadius: radii.pill, backgroundColor: colors.text }}
              />
            ))
          )}
        </View>
      ) : null}
      {caret ? <Caret size={size} at={caret} /> : null}
    </View>
  );
}

/** The text cursor, blinking the way iOS's does: before a placeholder, after typing. */
function Caret({ size, at }: { size: number; at: "start" | "end" }) {
  const colors = useColors();
  const on = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const step = (toValue: number) =>
      Animated.timing(on, { toValue, duration: 0, useNativeDriver: true });
    const blink = Animated.loop(
      Animated.sequence([Animated.delay(530), step(0), Animated.delay(530), step(1)]),
    );
    blink.start();
    return () => blink.stop();
  }, [on]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        [at === "start" ? "left" : "right"]: -Math.max(5, Math.round(size * 0.06)),
        bottom: Math.round(size * 0.02),
        width: Math.max(2, Math.round(size * 0.03)),
        height: Math.round(size * 0.7),
        borderRadius: radii.hair,
        backgroundColor: colors.text,
        opacity: on,
      }}
    />
  );
}

/** The saved target and one result field, using the shared card title and menu. */
function Conditioning({ item }: { item: Item }) {
  const colors = useColors();
  const onTop = useCardActive();
  const targetTour = useTourTarget("cardio", onTop);
  const resultTour = useTourTarget("result", onTop);
  const barSpace = useBarSpace();
  const { state, setState } = useSession();
  const [swapping, setSwapping] = useState(false);
  const [noting, setNoting] = useState(false);
  const [guiding, setGuiding] = useState(false);
  const [menu, setMenu] = useState<Anchor | null>(null);
  // Where the orange top ends: under the target, or under the name while the
  // target is folded away for typing.
  const [titleBottom, setTitleBottom] = useState(0);
  const [targetBottom, setTargetBottom] = useState<number | null>(null);
  const root = useRef<View>(null);
  const cardio = currentCardio(state);
  const pool = conditioningPool(state, item);
  const note = cardio ? noteFor(state, cardio.id, "cardio") : "";
  if (!cardio) return null;
  const clockOnly = onTheClock(cardio);
  const target = item.course !== undefined ? `${item.course} ${cardio.metric.unit}` : `${item.minutes} min`;
  const effort = EFFORT[cardioEnd(item) === "open" ? "open" : "close"];
  const amount = item.course !== undefined
    ? { value: `${item.course}`, unit: cardio.metric.unit }
    : { value: `${item.minutes}`, unit: "min" };
  const openMenu = (button: View) => {
    Keyboard.dismiss();
    button.measureInWindow((x, y, width, height) => root.current?.measureInWindow((rx, ry) => setMenu({ x: x - rx, y: y - ry, width, height })));
  };
  const tools: Tool[] = [
    { icon: "info", label: "How to do it", onPress: () => setGuiding(true) },
    ...(pool.length > 1 ? [{ icon: "swap" as const, label: "Swap for today", onPress: () => setSwapping(true) }] : []),
    ...(!note ? [{ icon: "note" as const, label: "Add a note", onPress: () => setNoting(true) }] : []),
  ];

  return (
    <View ref={root} style={{ flex: 1, backgroundColor: colors.ground }}>
      <FootPrint family="cardio" />
      {titleBottom > 0 ? (
        <>
          <TempoTop height={targetBottom ?? titleBottom + space.l} color={cardTop("cardio")} print={cardPrint("cardio")} family="cardio" />
          {/* The machine, in shades of the card's colour as a lift's gear is:
              low and right behind the target, clear on a first go, fainter
              once last time and best are written over it. */}
          {targetBottom !== null ? (
            <View pointerEvents="none" style={{ position: "absolute", top: titleBottom - space.s, height: targetBottom - titleBottom, right: space.s, width: "58%" }}>
              <CardioArt id={cardio.id} under={!!cardioRecord(state, item)} />
            </View>
          ) : null}
        </>
      ) : null}
      <Header />
      <View style={{ flex: 1, paddingHorizontal: CARD_SIDE, width: "100%", maxWidth: COLUMN, alignSelf: "center" }}>
        {/* Out of the scrolling area, so it sits where every card's title does. */}
        <View onLayout={(e) => setTitleBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}>
        <LiftTitle family="cardio" name={cardio.name} gear="cardio" onMore={openMenu} style={{ marginTop: TITLE_TOP }}>
          {note ? <View style={{ paddingTop: space.s }}><NoteLine text={note} lines={1} center onPress={() => setNoting(true)} /></View> : null}
        </LiftTitle>
        </View>
        <CardioKeyboardArea fade={colors.ground}>

          {clockOnly ? (
            // No machine to read a number off: just the minutes, counting
            // down, and how hard. Running out is done.
            <CardioTarget onBottom={(y) => setTargetBottom(y)} within={root} row={CLOCK_ROW} at={titleBottom}>
            <FieldTop family="cardio">
            <CardioClock
              minutes={item.minutes ?? CARDIO_MINUTES}
              clock={item.clock}
              ran={item.ran}
              onStart={() => setState((s) => startClock(s, Date.now()))}
              onPause={() => setState((s) => pauseClock(s, Date.now()))}
              onFinish={() => setState((s) => finishClock(s))}
            >
              <Text style={{ color: topColors("cardio").text, fontFamily: fonts.semibold, ...font.body }}>{effort}</Text>
            </CardioClock>
            </FieldTop>
            </CardioTarget>
          ) : (
            <>
              {/* What to do, as one thing to read: the amount set large in ink,
                  its unit under it, like the weight's on a lift, and how hard,
                  in a line. No shape: no other card has one here. */}
              <CardioTarget onBottom={(y) => setTargetBottom(y)} within={root} at={titleBottom}>
              {/* Tempo: the amount huge on the orange, from the left, its unit
                  beside it in the same capitals; how hard, under the orange. */}
              <FieldTop family="cardio">
              <View ref={targetTour}>
                {/* Laid out from the top, like a lift's weight (`WeightFigure`),
                    not by baseline: a typed-in figure and a line of text
                    don't agree on where a baseline is, phone to phone. */}
                <View style={{ flexDirection: "row", alignItems: "flex-start", gap: Math.round(TARGET.size * 0.08), paddingTop: space.s + TARGET.over, paddingBottom: TARGET.under }}>
                  {/* Dashes under it, as under a lift's weight: it can be changed. */}
                  <Underline size={TARGET.size} line="dashed" below={DASH_GAP}>
                  <TargetFigure key={`${cardio.id}:${amount.unit}`} value={amount.value} unit={amount.unit} whole={item.course !== undefined && cardio.metric.decimals === 0}
                    onSet={(n) => setState((s) => setCardioLengthToday(s, item.course !== undefined ? { course: n } : { minutes: n }))} />
                  </Underline>
                  {/* The unit as on a lift: small, in the text face, its
                      baseline on the figures'. */}
                  <Text ui style={{ marginTop: TARGET.size * FIGURE_CAP - TARGET.unit * 0.878, color: topColors("cardio").text, fontFamily: fonts.semibold, fontSize: TARGET.unit }}>{amount.unit}</Text>
                  <CardioBefore cardio={cardio} item={item} record={cardioRecord(state, item)} />
                </View>
              </View>
              </FieldTop>
              </CardioTarget>

              {/* A trial (22 Dec 2026): the foot laid out like a lift's. What
                  you write in the middle, where the circles are, and how
                  hard at the bottom, where a lift's line of advice is. */}
              <AtRest><View style={{ flex: 1 }} /></AtRest>
              <View ref={resultTour}>
                <CardioResult key={`${cardio.id}:${item.course !== undefined ? "distance" : "time"}:${item.course ?? item.minutes}`}
                  cardio={cardio} item={item} onSet={(v) => setState((s) => setScore(s, v))} />
              </View>
              {/* While it is being written, the result is all there is: right
                  under the name, its label with it, over the keyboard. */}
              <AtRest>
                <View style={{ flex: 1 }} />
                <Text style={{ color: colors.text, fontFamily: fonts.medium, ...font.lead, textAlign: "center" }}>{effort}</Text>
              </AtRest>
            </>
          )}
        </CardioKeyboardArea>
      </View>

      <View style={{ paddingHorizontal: CARD_SIDE, paddingBottom: barSpace + space.l }}>
        {/* No Done: what you entered decides that it's done, and a swipe
            moves on. The small line every card has says where to, and works
            as a tap, for anyone who doesn't swipe. */}
        <View style={{ height: NEXT_ROOM, alignItems: "center", justifyContent: "center" }}>
          <NextButton
            next={nextItemName(state)}
            onPress={() => { Keyboard.dismiss(); setState((s) => (cardioDone(item) ? completeCardio(s) : s.active ? goToCard(s, s.active.cursor + 1) : s)); }}
          />
        </View>
      </View>

      <Sheet visible={swapping} title="Swap for today" onClose={() => setSwapping(false)}>
        <CardioChoices options={pool} current={item.exerciseId} onPick={(id) => {
          setSwapping(false);
          if (id !== item.exerciseId) setState((s) => swapConditioning(s, id));
        }} />
      </Sheet>
      <GuideSheet visible={guiding} id={cardio.id} name={cardio.name} cue={cardio.cue} onClose={() => setGuiding(false)} />
      {menu ? <ToolsMenu anchor={menu} tools={tools} onClose={() => setMenu(null)} /> : null}
      <NoteSheet visible={noting} id={cardio.id} kind="cardio" name={cardio.name} onClose={() => setNoting(false)} />
    </View>
  );
}

/** Part of a cardio card that is there only while nothing on it is being written (see `useCardioEditing`). */
function AtRest({ children }: PropsWithChildren) {
  return useCardioEditing() ? null : <>{children}</>;
}

/**
 * The cardio target's amount, typed over in place: tap the 1 and make it 1.5.
 * Just for today; the plan keeps its own. An empty or nonsense entry goes
 * back to what it was when the keyboard closes.
 */
function TargetFigure({ value, unit, whole, onSet }: { value: string; unit: string; whole: boolean; onSet: (n: number) => void }) {
  const colors = useColors();
  const [draft, setDraft] = useState(value);
  const parse = (text: string) => {
    const n = Number(text.trim().replace(",", "."));
    return text.trim() && Number.isFinite(n) && n > 0 && (!whole || Number.isInteger(n)) ? n : null;
  };
  const style = { color: colors.text, fontFamily: fonts.displayBold, fontSize: TARGET.size, fontVariant: ["lining-nums" as const] };
  // The font's own line, trimmed to the figures (see `WeightFigure`): the
  // box is the figures alone, top of the caps to the baseline.
  const over = TARGET.size * (1 - FIGURE_CAP);
  const under = TARGET.size * 0.2;
  return (
    <View>
      {/* Sized by its text, so the unit sits right after the number. */}
      <Text aria-hidden style={{ ...style, marginTop: -over, marginBottom: -under, opacity: 0 }}>{draft || "0"}</Text>
      <CardioInput stays value={draft} selectTextOnFocus keyboardType={whole ? "number-pad" : "decimal-pad"}
        accessibilityLabel={`Target, ${value} ${unit}. Change it for today`}
        onChangeText={(text) => { setDraft(text); const n = parse(text); if (n !== null && String(n) !== value) onSet(n); }}
        onBlur={() => { if (parse(draft) === null) setDraft(value); }}
        // The field over it is the font's whole line again, so what is typed
        // lies exactly where that text would.
        style={{ ...style, position: "absolute", top: -over, left: 0, right: 0, bottom: -under, padding: 0, margin: 0, borderWidth: 0 }} />
    </View>
  );
}

/**
 * The cardio target, folded away while the result is being written in: see
 * `useCardioEditing`. Says where the orange top under it should end — just
 * under its figures — or null once it is folded away.
 */
function CardioTarget({ children, onBottom, within, row = FIGURE_ROW, at }: PropsWithChildren<{
  onBottom: (y: number | null) => void;
  within: RefObject<View | null>;
  /** How tall its figures are: the target's, or the clock's. */
  row?: number;
  /** Where the title ends: measured again when it moves (a name that wraps). */
  at?: number;
}>) {
  const editing = useCardioEditing();
  const figures = useRef<View>(null);
  useEffect(() => {
    if (editing) onBottom(null);
  }, [editing, onBottom]);
  const measure = () =>
    figures.current?.measureInWindow((_x, y, _w, h) => within.current?.measureInWindow((_rx, ry) => onBottom(y - ry + h + space.l)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (!editing) requestAnimationFrame(measure); }, [at, editing]);
  if (editing) return null;
  return (
    <View>
      {/* The figures alone, measured: the orange ends under them. */}
      <View ref={figures} onLayout={measure} pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, height: row }} />
      {children}
    </View>
  );
}

/**
 * The cardio target's figures: their size, their unit's (as a lift's, `UNIT_SIZE`),
 * and the room over and under the figures that makes their row the height
 * of `font.figure`'s line.
 */
/**
 * What you did before, to the right of a cardio card's target: last time and
 * your best, read before you start. Laid over the row from its right, its
 * foot on the figures' baseline, so it takes no room and moves nothing;
 * nothing is here until there is a record.
 */
function CardioBefore({ cardio, item, record }: { cardio: NonNullable<ReturnType<typeof currentCardio>>; item: Item; record: ReturnType<typeof cardioRecord> }) {
  const top = topColors("cardio");
  if (!record) return null;
  const timed = isTimed(item);
  const counted = cardio.metric.unit === "skips" || cardio.metric.unit === "reps";
  const label = (value: number) => (timed ? timeLabel(value) : distanceLabel(cardio, value));
  const rows = [
    { word: "Last time", value: label(record.last), color: top.text },
    { word: timed ? "Fastest" : counted ? "Most reps" : "Furthest", value: label(record.best), color: fieldColors("cardio").bg },
  ];
  return (
    <View pointerEvents="none" style={{ position: "absolute", right: 0, top: space.s + TARGET.over + TARGET.size * FIGURE_CAP - BEFORE_HEIGHT, height: BEFORE_HEIGHT, justifyContent: "space-between", paddingLeft: space.m, borderLeftWidth: stroke.ink, borderLeftColor: top.raised }}>
      {rows.map((row) => (
        <View key={row.word}>
          <Text ui style={{ color: top.muted, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>{row.word}</Text>
          <Text style={{ color: row.color, fontFamily: fonts.display, ...font.title, lineHeight: font.title.fontSize, fontVariant: ["lining-nums", "tabular-nums"] }}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}
/** Two rows of a label and a number, and a gap between them. */
const BEFORE_HEIGHT = 2 * (font.kicker.lineHeight + font.title.fontSize) + space.s;

const TARGET = { size: font.figure.fontSize, unit: Math.round(font.figure.fontSize * UNIT_SIZE), over: 22, under: 11 };
/** The cardio target's row of figures: their line, and the room over them. */
const FIGURE_ROW = font.figure.lineHeight + space.s;
/** The same for a clock on its own (`CardioClock`). */
const CLOCK_ROW = font.numeral.lineHeight + space.s;

/**
 * The mobility routine: its name and ⋯ like any card, then its moves as a
 * stack you work down — see `MobilityDeck`. Finishing it counts as done, all
 * of it held or not (`finishRoutine`).
 */
function Mobility({ item }: { item: Item }) {
  const [titleBottom, setTitleBottom] = useState(0);
  const barSpace = useBarSpace();
  const { state, setState } = useSession();
  const [swapping, setSwapping] = useState(false);
  const [menu, setMenu] = useState<Anchor | null>(null);
  const root = useRef<View>(null);
  const colors = useColors();
  const routine = currentRoutine(state);
  const pool = conditioningPool(state, item);
  // The move on top of the deck: its name under the routine's, its guide under the ⋯.
  const [move, setMove] = useState<MobilityMove | null>(null);
  // How to do it, open: the routine waits until it is closed.
  const [guiding, setGuiding] = useState(false);
  // Paused by a tap: the card dims behind one big play button.
  const [paused, setPaused] = useState(false);
  const deck = useRef<{ resume: () => void } | null>(null);
  const onTop = useCardActive();
  if (!routine) return null;
  const shown = move ?? routine.moves[0];
  const openMenu = (button: View) =>
    button.measureInWindow((x, y, width, height) => root.current?.measureInWindow((rx, ry) => setMenu({ x: x - rx, y: y - ry, width, height })));
  // The same menu as a lift's: how to do the move on top, and a swap.
  const tools: Tool[] = [
    ...(shown ? [{ icon: "info" as const, label: "How to do it", onPress: () => setGuiding(true) }] : []),
    ...(pool.length > 1 ? [{ icon: "swap" as const, label: "Swap for today", onPress: () => setSwapping(true) }] : []),
  ];

  return (
    <View ref={root} style={{ flex: 1, backgroundColor: colors.ground }}>
      {/* Tempo: the routine's title on lilac, printed like every card's top. */}
      <FootPrint family="mobility" />
      {titleBottom > 0 ? <TempoTop height={titleBottom + space.l} color={cardTop("mobility")} print={cardPrint("mobility")} family="mobility" /> : null}
      <Header />

      {/* The same title row as every card, smaller and higher: the routine
          is the heading, the move on top is what you read, under it. */}
      <View style={{ paddingHorizontal: CARD_SIDE }} onLayout={(e) => setTitleBottom(e.nativeEvent.layout.y + e.nativeEvent.layout.height)}>
        <Column>
          <LiftTitle family="mobility" name={routine.name} gear="stretch" size={font.title.fontSize} onMore={tools.length ? openMenu : undefined} style={{ marginTop: TITLE_TOP }}>
            {shown ? (
              <WholeText style={{ marginTop: space.xxs, marginBottom: space.s, color: topColors("mobility").text, fontFamily: fonts.semibold, ...font.heading }}>
                {shown.name}
              </WholeText>
            ) : null}
          </LiftTitle>
        </Column>
      </View>

      <Sheet visible={swapping} title="Swap for today" onClose={() => setSwapping(false)}>
        <ConditioningSwap
          options={pool}
          current={item.exerciseId}
          onPick={(id) => {
            setSwapping(false);
            setState((s) => swapConditioning(s, id));
          }}
        />
      </Sheet>

      {/* Keyed by routine and its holds: a swap, or an edit in Plan, deals a
          fresh deck with fresh timers. */}
      <MobilityDeck
        key={`${routine.id}:${routine.moves.map((m) => `${m.id}/${m.seconds}/${m.perSide ? 2 : 1}`).join(",")}`}
        routine={routine}
        barSpace={barSpace}
        completed={item.moves}
        steps={item.routineSteps}
        finished={item.finished}
        controls={deck}
        guiding={guiding}
        onMove={setMove}
        onHeld={setPaused}
        onStep={(i, status) => setState((s) => resolveRoutineStep(s, i, status))}
        onDone={() => setState((s) => markRoutineFinished(s))}
        // Finished is done, however much of it you held: see `finishRoutine`.
        onFinish={() => setState((s) => finishRoutine(s))}
      />
      {/* Paused: everything sinks back, and one big button carries on. */}
      {paused && onTop && !guiding ? <PausedOver onResume={() => deck.current?.resume()} /> : null}
      {shown ? <GuideSheet visible={guiding} id={pictureOf(shown)} picture={mobilityArt(pictureOf(shown))} name={shown.name} cue={shown.cue} onClose={() => setGuiding(false)} /> : null}
      {/* Last, so it sits over the cards. */}
      {menu ? <ToolsMenu anchor={menu} tools={tools} onClose={() => setMenu(null)} /> : null}
    </View>
  );
}

/**
 * A routine paused: the card dims to a backdrop, and it says so, big, in the
 * middle: "Paused", and under it how to carry on. A tap anywhere does.
 */
function PausedOver({ onResume }: { onResume: () => void }) {
  return (
    <View style={[StyleSheet.absoluteFill, { zIndex: 10, elevation: 10 }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Paused. Tap to resume"
        onPress={() => {
          haptic.clock();
          onResume();
        }}
        style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space.xs, backgroundColor: PAUSED_BACKDROP }}
      >
        <Text style={{ color: paper.bg, fontFamily: fonts.display, ...font.display }}>PAUSED</Text>
        <Text style={{ color: paper.bg, fontFamily: fonts.regular, ...font.lead }}>Tap to resume</Text>
      </Pressable>
    </View>
  );
}
/** The card behind a pause, sunk well back: dark ink, the words still white over it. */
const PAUSED_BACKDROP = "rgba(28, 18, 12, 0.7)";


/**
 * Circles for timed holds — a plank, a dead hang, a goal's hold step. Tap an
 * empty one and it counts 3, 2, 1 with a tick a second, so there's time to
 * get your hands on the bar or down on the floor; a note says go, and it
 * counts down from the target. At zero a sound and a buzz say you're there,
 * and it stops by itself: the set is in, done — so the phone can stay on the
 * floor. Tapped before then, it stops, and what you held is logged: a set
 * short of the target. One side at a time, each side counts down in turn.
 * Tapped during 3, 2, 1, it's put away. A hold already in comes down a few
 * seconds a tap, like any set; holding a circle marks it not done.
 *
 * One clock at a time: another circle tapped meanwhile says so, where you
 * tapped, rather than doing nothing.
 */
function HoldSets({
  logged,
  target,
  hold,
  size,
  cheer = null,
  burst = null,
  onStart,
  onStop,
  onCancel,
  onTap,
  onReset,
  onBusy,
  sides = false,
}: {
  /** Another circle was tapped while a clock runs (true), for a moment: the card says so. */
  onBusy?: (busy: boolean) => void;
  logged: (number | null)[];
  target: number;
  /** The clock running on these circles, if any — see `HoldClock`. */
  hold: { set: number; startAt: number; sides?: number } | null;
  /** One side at a time: each circle's clock runs the first side, a switch, then the second. */
  sides?: boolean;
  /** See `Sets`. */
  size?: number;
  cheer?: number | null;
  burst?: Family | null;
  onStart: (index: number) => void;
  onStop: () => void;
  onCancel: () => void;
  onTap: (index: number) => void;
  onReset: (index: number) => void;
}) {
  const [now, setNow] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  // The last second announced, so each tick, the go and the target sound once.
  const said = useRef<string | null>(null);
  // At zero on the last side, the clock stops itself: the latest `onStop`.
  const stop = useRef(onStop);
  stop.current = onStop;
  const startAt = hold?.startAt ?? null;
  const perSide = hold?.sides;
  useEffect(() => {
    if (startAt === null) return;
    const where = (time: number) => holdPhase({ startAt, sides: perSide }, time);
    // Back to a clock already going: what has passed is not news.
    const first = where(Date.now());
    said.current = `${first.side}:${first.at}`;
    let side = first.side;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      const { side: on, at } = where(time);
      // The target reached on the last (or only) side: done, it stops.
      if (on !== "first" && on !== "switch" && at >= target) {
        clearInterval(timer);
        cue("end");
        haptic.done();
        stop.current();
        return;
      }
      const key = `${on}:${at}`;
      if (key === said.current) return;
      said.current = key;
      // The first side is done: it says so, and the switch counts down.
      if (on === "switch" && side === "first") {
        side = on;
        cue("end");
        haptic.done();
        return;
      }
      side = on;
      if (at < 0) haptic.tick();
      else if (at === 0) {
        cue("start");
        haptic.go();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [startAt, perSide, target]);
  useEffect(() => {
    onBusy?.(busy);
    if (!busy) return;
    const t = setTimeout(() => setBusy(false), 2500);
    return () => clearTimeout(t);
  }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps

  // Seconds on the side being held, below zero while getting ready or
  // changing sides: the ring fills, and the number counts, for one side.
  const phase = hold ? holdPhase(hold, now) : null;
  const t = hold ? (now - hold.startAt) / 1000 : 0;
  const at = hold?.sides && phase && phase.side !== "first" ? t - hold.sides - SWITCH : t;
  return (
    <View>
      <Sets
        size={size}
        logged={logged}
        target={target}
        seconds
        clocked
        sides={sides}
        clock={hold ? { index: hold.set, at, side: phase?.side ?? null } : null}
        cheer={cheer}
        burst={burst}
        onTap={(i) => {
          if (hold) {
            if (hold.set !== i) {
              haptic.blocked();
              return setBusy(true);
            }
            haptic.clock();
            return at < 0 ? onCancel() : onStop();
          }
          if (logged[i] === null) {
            haptic.clock();
            setNow(Date.now());
            return onStart(i);
          }
          onTap(i);
        }}
        onReset={(i) => {
          if (hold?.set === i) onCancel();
          onReset(i);
        }}
      />
    </View>
  );
}


/**
 * How long one side of a move runs: its own time, always. A move done for
 * reps says how long they take (`seconds`, see `Stretch`) — fifty quick
 * bounces are a minute, three slow world's greatest stretches thirty
 * seconds — so the clock never guesses from the count. On a step of 15
 * (`toStep`), so a routine of your own from before still reads 15, 30, 45.
 */
/**
 * Seconds between one move or side and the next, to get into position: tempo,
 * not a rest. A move at a bar or with kit to pick up gets longer (`setupOf`).
 */
const CHANGE_SECONDS = 5;

/** Tapped to start: you are in place, so only the count — or, with no voice, this long. */
const TAP_START_SECONDS = 3;

/** A beat after a routine's card arrives before it says what is first, so a swipe past it stays quiet. */
const ARRIVE_MS = 600;

/** The quiet between what is said arriving at a move and its count-in. */
const COUNT_BREATH_MS = 500;

/** What is said arriving at a move: its name, and which side first if it has two. */
const introOf = (m: MobilityMove): string[] => [`next:${pictureOf(m)}`, ...(m.perSide ? ["left"] : [])];

/**
 * The built-in routine this is, when it still goes by the name its own
 * lines say — not one of yours, nor one you renamed — so it can be named
 * aloud as it starts and ends. An away version is its home routine.
 */
const shippedAs = (routine: MobilityRoutine): string | null => {
  const id = routine.id.replace(/:away$/, "");
  return MOBILITY.find((r) => r.id === id)?.name === routine.name ? id : null;
};

// A move that grows goes up 5 seconds at a time, so it is not rounded to the step.
const holdOf = (m: MobilityMove) => (GROWS[pictureOf(m)] ? m.seconds : toStep(m.seconds));

/**
 * Where a move's sides sit in the session's record of the routine, which
 * keeps one step per side: see `resolveRoutineStep`.
 */
const stepsOf = (moves: MobilityMove[]) => {
  let at = 0;
  return moves.map((m) => {
    const first = at;
    at += m.perSide ? 2 : 1;
    return first;
  });
};

/**
 * The routine's moves, one at a time, drawn on its card. The arrows at its
 * foot go back and on: on, the move is thrown off upwards, like a note off a
 * pad, and the next comes in where it was; back, the last one comes down
 * onto it again. A move also goes by itself once its clock runs out, so the
 * phone can lie on the floor from the first move to the last. Every move
 * runs on a clock, one done for reps too (`holdOf`).
 *
 * A move with two sides is one clock: left, then a chime and "Now your right
 * side" as it starts again. Every hold ends with the chime and a buzz, so you
 * never have to look. A tap starts or pauses.
 */
function MobilityDeck({
  routine,
  barSpace,
  completed,
  steps,
  finished,
  controls,
  guiding = false,
  onMove,
  onHeld,
  onStep,
  onDone,
  onFinish,
}: {
  routine: MobilityRoutine;
  barSpace: number;
  completed?: boolean[];
  steps?: ("done" | "skipped" | null)[];
  /** The routine was finished: it shows as done, not as an empty table. */
  finished?: boolean;
  /** The move on screen, as it changes. */
  onMove?: (move: MobilityMove) => void;
  /** Where the card's paused button reaches in to carry on. */
  controls?: { current: { resume: () => void } | null };
  /** How to do it is open over the card: the routine waits, without a word. */
  guiding?: boolean;
  /** Paused by a tap, or not. */
  onHeld?: (held: boolean) => void;
  onStep: (index: number, status: "done" | "skipped") => void;
  /** The last move's hold is over: the routine counts as done, on its card. */
  onDone?: () => void;
  onFinish: () => void;
}) {
  const colors = useColors();
  const still = useReduceMotion();
  const cardActive = useCardActive();
  const moves = routine.moves;
  const first = stepsOf(moves);
  const sides = (m: MobilityMove) => (m.perSide ? 2 : 1);

  // Where each move is: which side it is on, and the seconds left on it. A
  // move on its last side with nothing left is done.
  const [at, setAt] = useState(() =>
    moves.map((m, i) => {
      if (completed?.[i]) return { side: sides(m) - 1, left: 0 };
      const leftDone = m.perSide && steps?.[first[i]] === "done";
      return { side: leftDone ? 1 : 0, left: holdOf(m) };
    }),
  );
  const [page, setPage] = useState(() => Math.max(0, at.findIndex((a, i) => !(a.left <= 0 && a.side === sides(moves[i]) - 1))));
  // The clock that is running, and when it runs out — an end time, so a slow
  // frame or a locked phone cannot stretch the hold.
  const [running, setRunning] = useState<{ endAt: number } | null>(null);
  // Started, and not paused since: each move then follows the last by itself.
  const [flowing, setFlowing] = useState(false);
  // A side just changed: said until the second side starts.
  const [turned, setTurned] = useState(false);
  // "Halfway", and the last fifteen seconds, said for this hold already.
  const halfSaid = useRef(false);
  const leftSaid = useRef(false);
  // A line said ahead, as the last move ended: which, and when it is over.
  const said = useRef<{ line: string; until: number } | null>(null);
  // The move whose name was said as you arrived, waiting for a tap; and
  // whether the tap that started it was just now, so it counts straight in.
  const announced = useRef<number | null>(null);
  // The routine's own name: said as it is first reached, never again on this
  // visit — not going back to the first move, nor coming back to the card.
  const nameSaid = useRef(false);
  const nameOnce = (): string[] => {
    if (nameSaid.current || page !== 0 || !fresh || !shipped) return [];
    nameSaid.current = true;
    return [`start:${shipped}`];
  };
  const tapped = useRef(false);
  // Moved on or back by hand: a sound belongs to the move it started on, so
  // the voice stops, and a count-in already timed for that move never comes.
  const epoch = useRef(0);
  const byHand = () => {
    epoch.current += 1;
    said.current = null;
    hush("moved by hand");
  };
  // Finished, and asked to go round again.
  const [again, setAgain] = useState(false);
  // Paused by a tap: it stays paused until the next tap.
  const [held, setHeld] = useState(false);
  // How to do it was opened over a running routine: it carries on after.
  const resumeAfterHow = useRef(false);
  // Pictures hidden in Settings: held down, the move's picture shows until let go.
  const { state: session } = useSession();
  const pictures = picturesShown(session);
  const [peek, setPeek] = useState(false);

  const move = moves[page];
  const here = at[page];
  const done = !!here && here.left <= 0 && here.side === sides(move) - 1;
  const last = page === moves.length - 1;

  // Told when the move on screen changes, not when its object does: an edited,
  // your own or a growing routine is rebuilt on every render, so its moves are
  // new objects each time, and telling the card each time loops forever.
  useEffect(() => {
    if (move) onMove?.(move);
  }, [page, move?.id, move?.name, move?.seconds, move?.cue]); // eslint-disable-line react-hooks/exhaustive-deps

  // Leaving this card stops the routine where it is, the voice mid-word
  // included; back on top, it gets going again after the usual moment to get
  // in position.
  const wasOnTop = useRef(cardActive);
  useEffect(() => {
    const left = wasOnTop.current && !cardActive;
    wasOnTop.current = cardActive;
    if (cardActive) return;
    // Only a card that was talking: one waiting under the deck has nothing to stop.
    if (left) {
      hush("routine card left the top");
      said.current = null;
    }
    // Back on it later, it says where it is again and waits for a tap.
    announced.current = null;
    setFlowing(false);
    if (!running) return;
    setHere({ left: Math.max(0, (running.endAt - Date.now()) / 1000) });
    setRunning(null);
  }, [cardActive]); // eslint-disable-line react-hooks/exhaustive-deps

  // Out of the workout altogether, the voice stops with it.
  useEffect(() => () => {
    if (wasOnTop.current) hush("workout closed");
  }, []);

  // Never by itself: arriving at a routine, you may still be on your way to
  // the bar or the mat, so it waits for a tap (see `announced`). Once
  // started, each move follows the last by itself.

  const setHere = (patch: Partial<{ side: number; left: number }>, p = page) =>
    setAt((all) => all.map((a, i) => (i === p ? { ...a, ...patch } : a)));

  /** Hold now: heard (unless the voice just said "go") and felt, and the clock runs. */
  const begin = (seconds: number, said = false) => {
    logSound("hold starts", `${move?.name}, ${Math.round(seconds)} s${here?.side ? ", side 2" : ""}`);
    if (!said) cue("start");
    haptic.go();
    // A fresh hold hears its moments again; one carried on after a pause
    // does not hear what it already heard.
    if (seconds >= holdOf(move) - 0.5) {
      halfSaid.current = false;
      leftSaid.current = false;
    }
    setTurned(false);
    setRunning({ endAt: Date.now() + seconds * 1000 });
  };

  // Once started, the routine runs itself to the end, so it can be followed
  // by ear: each move and each side gets a moment to get into position, then
  // starts on its own. With the voice, it says what is next as the moment
  // begins and counts you in at its end — the moment stretched, if need be,
  // so the words never run over the start. A tap pauses it all.
  const waiting = flowing && !running && !done;
  // Which way each moment is said today: the same all day, another tomorrow.
  const seed = `${routine.id}:${move?.id}:${here?.side}:${new Date().toDateString()}`;
  const fresh = !!here && here.side === 0 && here.left >= holdOf(move);
  const shipped = shippedAs(routine);
  // How long until the move starts, while you get set: shown, so a long
  // wait — to get to a bar, or for the grip to come back — is never a mystery.
  const [startsAt, setStartsAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startsAt === null) return;
    setNow(Date.now());
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(tick);
  }, [startsAt]);
  // Arriving at a routine that is not going: its name and the move's, and
  // that it waits for you — then nothing until a tap. Said once a visit.
  // Not over a tour's words: it waits, and speaks once the tour is done.
  const touring = useTourDue();
  useEffect(() => {
    if (!cardActive || touring || guiding || flowing || held || done || running || announced.current === page) return;
    const timer = setTimeout(() => {
      announced.current = page;
      // Back on a move's second side: its name, without "left side first".
      const name = here?.side ? [`next:${pictureOf(move)}`] : introOf(move);
      sayAll([...nameOnce(), ...name, "ready"]);
    }, ARRIVE_MS);
    return () => clearTimeout(timer);
  }, [cardActive, touring, guiding, flowing, held, done, page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!waiting) return;
    // Started by a tap: you are in place, so straight to the count.
    const byTap = tapped.current;
    tapped.current = false;
    // The routine's name as it starts, then the move's; a side switch says
    // so. Not again for a move already named as you arrived.
    const named = announced.current === page;
    // Named once: back on this move later, by hand, it is named again.
    announced.current = null;
    // The move is always named as it starts, tapped or not, unless it was
    // just named on arriving (a side switch says so instead).
    const lines = turned ? [variant("switch", seed)] : named ? [] : [...nameOnce(), ...introOf(move)];
    const line = lines.join("|");
    // Only on arriving at a move or a side, not on carrying on after a pause;
    // and not again if it was said ahead, as the last move ended.
    const ahead = said.current?.line === line ? said.current : null;
    said.current = null;
    // Said ahead, it is waited out whatever the move; said now, only on a
    // fresh move or side.
    const intro = ahead ? Math.max(0, ahead.until - Date.now()) : turned || fresh ? sayAllMs(lines) : 0;
    if (intro && !ahead) sayAll(lines);
    const count = sayMs("go");
    // Arriving at a move that needs setting up (a bar, a band, a bell) waits
    // longer; a switch of sides is the usual moment.
    const change = byTap ? TAP_START_SECONDS : fresh && !turned ? Math.max(CHANGE_SECONDS, setupOf(move)) : CHANGE_SECONDS;
    // A breath between the words and the count-in, so "three, two, one"
    // never starts on the tail of a line a phone was slow to begin.
    const gap = Math.max(change * 1000, intro + (intro ? COUNT_BREATH_MS : 0) + count);
    const at = epoch.current;
    const mine = (fn: () => void) => () => {
      if (epoch.current === at) fn();
      else logSound("count-in skipped", `${move?.name}: moved by hand since`);
    };
    logSound(
      "count-in timed",
      `${move?.name}${turned ? " (other side)" : ""}${byTap ? " (by tap)" : ""}: words ${intro} ms${ahead ? " (said ahead)" : ""}, "go" at ${count ? gap - count : "none"} ms, hold at ${gap} ms`,
    );
    const timers = [
      ...(count ? [setTimeout(mine(() => say("go")), gap - count)] : []),
      setTimeout(mine(() => begin(here.left, !!count)), gap),
    ];
    setStartsAt(Date.now() + gap);
    return () => {
      timers.forEach(clearTimeout);
      setStartsAt(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting, page, here?.side]);

  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => {
      const rem = (running.endAt - Date.now()) / 1000;
      const half = holdOf(move) / 2;
      const talked = holdOf(move) >= TALKED_THROUGH;
      if (!halfSaid.current && talked && rem <= half && rem > half - 1) {
        halfSaid.current = true;
        say(variant("halfway", seed));
      }
      if (!leftSaid.current && talked && rem <= 15 && rem > 14) {
        leftSaid.current = true;
        say(fifteenLeft(pictureOf(move), seed));
      }
      if (rem > 0) return setHere({ left: rem });
      clearInterval(tick);
      haptic.done();
      onStep(first[page] + here.side, "done");
      if (move.perSide && here.side === 0) {
        // The other side, after a moment to turn round: "Switch sides", or
        // the end chime.
        if (!sayMs("switch")) cue("end");
        setHere({ side: 1, left: holdOf(move) });
        setTurned(true);
        setRunning(null);
        return;
      }
      // The end of a move: on to the next by itself, after a beat to see it
      // is done, where the voice says what it is. On the last, the whole
      // routine is done, and counts as done right here.
      if (last) {
        if (!say(shipped ? `finished:${shipped}` : variant("done", seed))) cue("finish");
      } else {
        // The next move's name straight away, so most of it is said before
        // the card has even gone.
        const lines = introOf(moves[page + 1]);
        const ms = sayAll(lines);
        if (ms) said.current = { line: lines.join("|"), until: Date.now() + ms };
        else cue("end");
      }
      setHere({ left: 0 });
      setRunning(null);
      if (last) {
        setFlowing(false);
        onDone?.();
      } else setTimeout(() => throwAway(true), 900);
    }, 200);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const pause = () => {
    setHeld(true);
    setFlowing(false);
    // Whatever was being said stops: "paused" is the only word now.
    said.current = null;
    say("paused");
    if (!running) return;
    setHere({ left: Math.max(0, (running.endAt - Date.now()) / 1000) });
    setRunning(null);
  };

  // How far through the routine, for the ring round its mark on the track:
  // the sides behind you, and as much of this one as has run.
  const owner = useRef({}).current;
  const allSides = moves.reduce((n, m) => n + sides(m), 0);
  const over = !!finished || !!completed?.every(Boolean);
  const progress = !move || !allSides
    ? null
    : over && !again
      ? 1
      : (first[page] + here.side + (done ? 1 : Math.max(0, 1 - here.left / holdOf(move)))) / allSides;
  useEffect(() => {
    setRoutineProgress(owner, cardActive ? progress : null);
  });
  useEffect(() => () => setRoutineProgress(owner, null), [owner]);

  /** Carry on after a pause: straight on, with the count-in if there is one. */
  const start = () => {
    tapped.current = true;
    setHeld(false);
    setFlowing(true);
  };
  // How to do it: the clock waits, without a word, while it is open, and
  // carries on after if it was running.
  const wasGuiding = useRef(guiding);
  useEffect(() => {
    if (guiding === wasGuiding.current) return;
    wasGuiding.current = guiding;
    if (guiding) {
      // Reading how to do it: whatever was being said stops, and the move is
      // named again once it is closed.
      hush("how-to opened");
      said.current = null;
      announced.current = null;
      resumeAfterHow.current = flowing && !held;
      if (!resumeAfterHow.current) return;
      setFlowing(false);
      if (running) {
        setHere({ left: Math.max(0, (running.endAt - Date.now()) / 1000) });
        setRunning(null);
      }
    } else if (resumeAfterHow.current) {
      resumeAfterHow.current = false;
      setFlowing(true);
    }
  });
  // The paused button on the card carries on from here; and the card is told
  // when a tap has paused it.
  if (controls) controls.current = { resume: start };
  useEffect(() => {
    if (cardActive) onHeld?.(held && !done);
  }, [held, done, cardActive]);
  // The card in the air, thrown up and off.
  const [size, setSize] = useState({ width: 0, height: 0 });
  const lift = useSharedValue(0);
  // Which move is on top, on the UI thread: a throw hands the top to the next
  // card in the same frame it ends, so nothing is redrawn and nothing blinks.
  const topAt = useSharedValue(page);

  /** Done with this card: the next comes up, or the routine is finished. */
  const advance = (_automatic: boolean) => {
    setRunning(null);
    // A side never held is left unmarked; one cut short is skipped.
    if (!done && here.left < holdOf(move)) onStep(first[page] + here.side, "skipped");
    setTurned(false);
    if (last) {
      lift.value = 0;
      setAgain(false);
      return onFinish();
    }
    setPage(page + 1);
  };
  // Back a move: it comes down from above onto the stack, the way it left.
  const dropIn = useRef(false);
  // In step with the page however it changed: thrown (already there), back,
  // Reduce Motion, or Do it again.
  useLayoutEffect(() => {
    topAt.value = page;
    if (dropIn.current && !still && size.height) {
      lift.value = -size.height * MOVE_SWAP.away;
      lift.value = withTiming(0, { duration: MOVE_SWAP.ms, easing: Ease.out(Ease.cubic) });
    } else lift.value = 0;
    dropIn.current = false;
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps
  const advanceRef = useRef(advance);
  advanceRef.current = advance;
  // Handed to the UI thread's animation as it is, so the call comes back
  // here: a function made over there cannot be run on this side.
  const advanceLatest = (automatic: boolean) => advanceRef.current(automatic);
  const height = size.height;

  /** Thrown off: on the UI thread, the card underneath becomes the top at once. */
  const handOn = (automatic: boolean, isLast: boolean) => {
    "worklet";
    if (!isLast) {
      topAt.value = topAt.value + 1;
      lift.value = 0;
    }
    scheduleOnRN(advanceLatest, automatic);
  };

  const throwAway = (automatic = false) => {
    if (!automatic) byHand();
    if (still) return advanceRef.current(automatic);
    lift.value = withTiming(-height * MOVE_SWAP.away, { duration: MOVE_SWAP.ms, easing: Ease.inOut(Ease.cubic) }, (finished) => {
      if (finished) handOn(automatic, last);
    });
  };

  /**
   * Back a move. The move left counts as skipped if it was started and not
   * finished; the one before gets its whole clock again, from its first
   * side, and starts after a moment to get in position.
   */
  const back = () => {
    if (page === 0) return;
    byHand();
    setRunning(null);
    if (!done && here.left < holdOf(move)) onStep(first[page] + here.side, "skipped");
    setTurned(false);
    setAt((all) => all.map((a, k) => (k === page - 1 ? { side: 0, left: holdOf(moves[k]) } : a)));
    dropIn.current = true;
    setPage(page - 1);
  };


  // Done: the routine is over, so the stack is too. Back on this card later,
  // it says so — and offers another round.
  if ((finished || completed?.every(Boolean)) && !again && moves.length) {
    return (
      <View style={{ flex: 1, paddingHorizontal: CARD_SIDE, paddingTop: space.s, paddingBottom: barSpace + space.l }}>
        <Column style={{ flex: 1, gap: space.l }}>
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: space.m }}>
            <Icon name="check" size={44} color={colors.text} />
            <Text style={{ color: colors.text, fontFamily: fonts.medium, fontSize: font.title.fontSize }}>Done</Text>
            <Text style={{ textAlign: "center", color: colors.muted, fontFamily: fonts.regular, ...font.body }}>
              {moves.map((m) => m.name).join(" · ")}
            </Text>
          </View>
          <View style={{ flexDirection: "row" }}>
            <Action
              label="Do it again"
              onPress={() => {
                setAt(moves.map((m) => ({ side: 0, left: holdOf(m) })));
                setPage(0);
                setRunning(null);
                setFlowing(false);
                setTurned(false);
                setHeld(false);
                lift.value = 0;
                setAgain(true);
              }}
            />
          </View>
        </Column>
      </View>
    );
  }

  if (!moves.length) return <View style={{ flex: 1, justifyContent: "center", padding: space.xl }}><Text style={{ color: colors.text, fontSize: font.heading.fontSize }}>No movements in this routine.</Text><Action label="Continue" fill onPress={onFinish} /></View>;

  // What a tap on the card does now. The arrows at its foot go back and on.
  const tap = running || waiting
    ? { hint: "Tap to pause", onPress: pause }
    : done
      ? { hint: last ? "Tap to finish" : "Tap for the next move", onPress: () => throwAway() }
      : { hint: held ? "Tap to carry on" : "Tap to start", onPress: start };
  // Under the clock: what is happening now, when there is something to say;
  // otherwise the breath, where the picture keeps one.
  // One short line: there is room for one, over the move's own words.
  // Done says itself in the clock's place, and a pause on the card's cover:
  // neither again here.
  const startsIn = startsAt === null ? null : Math.max(1, Math.ceil((startsAt - now) / 1000));
  const status = running || done || held
    ? ""
    : !flowing && !startsIn
      ? "Tap to start"
      : turned
      ? startsIn ? `Right side in ${startsIn}` : "Now your right side"
      : startsIn ? `Starts in ${startsIn}` : "Get into position";

  // The moves as a stack: the one on top, the next under it, and the one
  // after, ready. Each keeps its key as it rises, so its picture is never
  // drawn twice.
  const shown = [page, page + 1, page + 2].filter((i) => i < moves.length);

  return (
    <>
      <View
        // Edge to edge: the picture runs to the card's sides; the words keep their own margin.
        style={{ flex: 1, paddingBottom: space.s }}
        onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      >
        {/* Clipped to its own room: a move thrown off leaves under the title
            row, not over it. Unclipped (until 16 December 2026) its picture
            flew up across the routine's name and the ⋯, which showed behind it. */}
        <View style={{ flex: 1, overflow: "hidden" }}>
            {shown.map((i) => (
              <MoveSheet key={i} index={i} topAt={topAt} lift={lift} height={height} onTop={i === page}>
                <Pressable
                  disabled={i !== page}
                  accessibilityRole="button"
                  accessibilityLabel={`${moves[i].name}${moves[i].perSide ? `, ${at[i].side === 0 ? "left side" : "right side"}` : ""}`}
                  accessibilityHint={i === page ? tap.hint : undefined}
                  accessibilityActions={[
                    { name: "activate" },
                    ...(page > 0 ? [{ name: "back", label: "Previous move" }] : []),
                    { name: "next", label: last ? "Finish" : "Next move" },
                  ]}
                  onAccessibilityAction={(e) =>
                    e.nativeEvent.actionName === "next" ? throwAway() : e.nativeEvent.actionName === "back" ? back() : tap.onPress()
                  }
                  onPress={tap.onPress}
                  // A hold shows the picture and changes nothing else: the clock runs on.
                  onLongPress={pictures ? undefined : () => {
                    haptic.tick();
                    setPeek(true);
                  }}
                  onPressOut={() => setPeek(false)}
                  style={{ flex: 1, paddingBottom: barSpace + space.l }}
                >
                  <MobilityCard
                    move={moves[i]}
                    side={moves[i].perSide ? (at[i].side === 0 ? "Left side" : "Right side") : null}
                    turned={i === page && turned}
                    left={at[i].left}
                    number={i + 1}
                    count={moves.length}
                    // Only the top move moves: the one underneath holds still until it is up.
                    paused={i !== page || held}
                    status={i === page ? status : ""}
                    pictures={pictures}
                    peek={i === page && peek}
                    top={i === page}
                    onBack={i > 0 ? back : undefined}
                    onNext={() => throwAway()}
                  />
                </Pressable>
              </MoveSheet>
            ))}
          </View>
      </View>
    </>
  );
}

/**
 * One move's card in the routine's stack: solid, the card's own white running
 * to grey, so the one under it never shows through. On top it rises a little
 * and fades out as it goes; the next lies just under it, a little smaller,
 * and grows into place (see `MOVE_SWAP`). Which is which is `topAt`, on the
 * UI thread.
 */
function MoveSheet({
  index,
  topAt,
  lift,
  height,
  onTop,
  children,
}: PropsWithChildren<{ index: number; topAt: SharedValue<number>; lift: SharedValue<number>; height: number; onTop: boolean }>) {
  const style = useAnimatedStyle(() => {
    const d = index - topAt.value;
    // How far the top one is on its way out, 0 to 1.
    const t = height ? Math.min(1, Math.max(0, -lift.value / (height * MOVE_SWAP.away))) : 0;
    if (d === 0) {
      return {
        zIndex: 3,
        opacity: 1 - t,
        shadowOpacity: 0,
        transform: [{ translateY: lift.value }, { rotate: "0deg" }, { scale: 1 }],
      };
    }
    if (d === 1) {
      return {
        zIndex: 2,
        opacity: 1,
        shadowOpacity: 0,
        // Wholly behind the one on top until that one lifts: it lay 24 lower
        // (until 15 December 2026), and the feet of its arrows showed under
        // the top card's, like a second pair cut off.
        transform: [{ translateY: 0 }, { rotate: "0deg" }, { scale: MOVE_SWAP.under + (1 - MOVE_SWAP.under) * t }],
      };
    }
    return { zIndex: 1, opacity: 0, shadowOpacity: 0, transform: [{ translateY: 0 }, { rotate: "0deg" }, { scale: MOVE_SWAP.under }] };
  });
  return (
    <Reanimated.View
      pointerEvents={onTop ? "auto" : "none"}
      aria-hidden={!onTop}
      style={[
        StyleSheet.absoluteFill,
        { shadowColor: colors.shade, shadowRadius: 18, shadowOffset: { width: 0, height: 10 } },
        style,
      ]}
    >
      {/* Square: it meets the coloured top along a straight line. */}
      <ClayGround from={0.55} />
      {children}
    </Reanimated.View>
  );
}

function MobilityCard({ move, side, turned, left, number, count, paused, status, pictures = true, peek = false, top = false, onBack, onNext }: {
  move: MobilityMove;
  /** The move on top of the routine's stack: the one a tour points at. */
  top?: boolean;
  side: "Left side" | "Right side" | null;
  /** The other side has just begun. */
  turned: boolean;
  left: number;
  /** Which move this is, of how many: said big, so it reads as a series. */
  number: number;
  count: number;
  /** Paused by a tap: the picture holds still. */
  paused?: boolean;
  /** What is happening now, under the clock; empty for nothing to say. */
  status: string;
  /**
   * The picture, as Settings has it. Hidden, the clock takes its room and
   * the move's words are said in full; held (`peek`), the picture comes back
   * over them until let go.
   */
  pictures?: boolean;
  peek?: boolean;
  /** Back a move; none on the first. */
  onBack?: () => void;
  /** On to the next move, or finish on the last. */
  onNext: () => void;
}) {
  // The breath, said under the clock rather than over the picture.
  const [breath, setBreath] = useState<"inhale" | "exhale" | null>(null);
  const colors = useColors();
  const cardOnTop = useCardActive();
  const movesTour = useTourTarget("moves", top && cardOnTop);
  const clockTour = useTourTarget("clock", top && cardOnTop && pictures);
  const done = left <= 0 && side !== "Left side";
  const active = useCardActive();
  // Use the mobility photos even when a drill shares its guide with a lift.
  const art = mobilityArt(pictureOf(move));
  const clay = hasClay(art) ? art : null;
  // A stretch done two ways holds one still picture for each half of a
  // side, changing with "halfway". Its pictures are of the left leg, so the
  // right side sees them the other way round.
  const halves = clay ? inHalves(clay) : false;
  const secondHalf = left <= holdOf(move) / 2;
  const frame: 0 | 1 | undefined = halves ? (secondHalf ? 1 : 0) : undefined;

  // The move's picture: the clay figure where the stretch has it, else its mark.
  const picture = (
    <>
      {clay ? (
        <ClayStretch
          id={clay}
          words={false}
          onBreath={setBreath}
          still={!active || !!paused || done}
          frame={frame}
          reverse={secondHalf && (clay === "arm_circles" || clay === "knee_circles")}
          mirror={(halves || isCutout(clay)) && side === "Right side"}
          style={{ flex: 1, backgroundColor: "transparent" }}
        />
      ) : (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Mark family="mobility" size={72} />
        </View>
      )}
    </>
  );
  const clock = done ? "Done" : timeLabel(Math.ceil(left));

  // The picture is the card: the clay figure, whole, as big as the words
  // leave room for, straight on the card's own white so it has no box round
  // it. Under it, quietly: the move, its clock, how to do it. Which move of
  // how many is the segments above; the full guide is under the card's ⋯.
  //
  // With pictures hidden (Settings), the clock is the card instead: as big
  // as a number gets, with the move's own words in full under it, and a hold
  // brings the picture back over them for as long as it is held.
  return (
    // No frame of its own: the move is drawn straight on the routine's card,
    // and thrown off it whole.
    <View style={{ flex: 1, gap: space.xs }}>
      {pictures ? (
        <>
          <View
            accessible
            accessibilityLabel={`Move ${number} of ${count}${side ? `, ${side.toLowerCase()}` : ""}`}
            style={{ flex: 1, minHeight: 160 }}
          >
            {picture}
          </View>

          <View ref={clockTour} style={{ alignItems: "center", gap: space.xxs, paddingHorizontal: space.xl }}>
            {/* The move's name is up top, under the routine's: here, its side. */}
            {side ? (
              <Text style={{ color: colors.text, fontFamily: turned ? fonts.medium : fonts.italic, fontSize: font.body.fontSize, opacity: turned ? 1 : 0.75 }}>
                {side}
              </Text>
            ) : null}
            <Text
              style={{
                textAlign: "center",
                color: colors.text,
                fontFamily: fonts.display,
                ...font.hero,
                fontVariant: ["lining-nums", "tabular-nums"],
              }}
            >
              {clock}
            </Text>
            {/* What is happening now, else the breath: always laid out, so the
                words changing move nothing. */}
            <Text
              accessibilityLiveRegion="polite"
              style={{ height: 26, textAlign: "center", color: colors.text, fontFamily: status && turned ? fonts.medium : fonts.italic, fontSize: font.lead.fontSize }}
            >
              {status || (breath === "inhale" ? "Breathe in" : breath === "exhale" ? "Breathe out" : "")}
            </Text>
            {/* The pace, for a move done for reps: every move runs on a clock;
                the reps are a pace, not a count. How to do it is under the ⋯. */}
            {move.reps ? (
              <Text style={{ color: colors.muted, fontFamily: fonts.regular, ...font.small }}>
                About {move.reps} slow reps{side ? " each side" : ""}
              </Text>
            ) : null}
          </View>
        </>
      ) : (
        <>
          <View
            accessible
            accessibilityLabel={`Move ${number} of ${count}${side ? `, ${side.toLowerCase()}` : ""}`}
            style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space.m, paddingHorizontal: CARD_SIDE }}
          >
            {side ? (
              <Text style={{ color: colors.text, fontFamily: fonts.medium, ...font.lead, opacity: turned ? 1 : 0.75 }}>
                {side}
              </Text>
            ) : null}
            <Text
              style={{
                textAlign: "center",
                color: colors.text,
                fontFamily: fonts.display,
                ...font.numeral,
                fontVariant: ["lining-nums", "tabular-nums"],
              }}
            >
              {clock}
            </Text>
            <Text
              accessibilityLiveRegion="polite"
              style={{ minHeight: font.lead.lineHeight, textAlign: "center", color: colors.text, fontFamily: fonts.medium, ...font.lead }}
            >
              {status}
            </Text>
            {move.reps ? (
              <Text style={{ color: colors.muted, fontFamily: fonts.regular, ...font.body }}>
                About {move.reps} slow reps{side ? " each side" : ""}
              </Text>
            ) : null}
            {move.cue ? (
              <Text style={{ textAlign: "center", color: colors.text, fontFamily: fonts.regular, ...font.lead }}>
                {move.cue}
              </Text>
            ) : null}
          </View>
          <Text style={{ textAlign: "center", color: colors.muted, fontFamily: fonts.regular, ...font.small }}>
            Hold to see the move
          </Text>
        </>
      )}
      {/* Back and on, always at the foot, with where you are between: the
          clock still moves on by itself when a move is done. */}
      <View ref={movesTour} style={{ marginTop: space.s, paddingHorizontal: CARD_SIDE, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <MoveArrow icon="previous" label="Previous move" onPress={onBack} />
        <Text style={{ color: colors.text, fontFamily: fonts.regular, ...font.body, fontVariant: ["tabular-nums"] }}>
          {number} of {count}
        </Text>
        <MoveArrow icon="open" label={number === count ? "Finish" : "Next move"} onPress={onNext} />
      </View>
      {!pictures && peek ? (
        <Reanimated.View
          entering={FadeIn.duration(duration.quick)}
          exiting={FadeOut.duration(duration.quick)}
          pointerEvents="none"
          style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, gap: space.s, backgroundColor: colors.bg }}
        >
          <View style={{ flex: 1 }}>{picture}</View>
          <Text style={{ textAlign: "center", color: colors.text, fontFamily: fonts.display, ...font.hero, fontVariant: ["lining-nums", "tabular-nums"] }}>
            {clock}
          </Text>
        </Reanimated.View>
      ) : null}
    </View>
  );
}

/** Back and on in a routine: bigger than the ⋯, as they are used every move. */
const MOVE_ARROW = 64;

/**
 * Back or on a move: a cream bump like the ⋯, and pressed like it.
 * With nowhere to go, its place is kept, empty, so the count stays centred.
 */
function MoveArrow({ icon, label, onPress }: { icon: "previous" | "open"; label: string; onPress?: () => void }) {
  const colors = useColors();
  if (!onPress) return <View style={{ width: MOVE_ARROW, height: MOVE_ARROW }} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        haptic.tick();
        onPress();
      }}
      style={({ pressed }) => ({
        width: MOVE_ARROW,
        height: MOVE_ARROW,
        borderRadius: (MOVE_ARROW) / 2,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: pressed ? colors.raised : CLAY_LOOK.well,
        borderWidth: stroke.ink,
        borderColor: CLAY_LOOK.ink,
      })}
    >
      <Icon name={icon} size={30} color={CLAY_LOOK.ink} />
    </Pressable>
  );
}

/** The machines or routines this block could use instead. */
function ConditioningSwap({
  options,
  current,
  onPick,
}: {
  options: { id: string; name: string }[];
  current: string;
  onPick: (id: string) => void;
}) {
  return (
    <View style={{ gap: space.s }}>
      {options.map((o) => (
        <ChoiceRow key={o.id} label={toolOf(o.id) ? moveName(o.name) : fullName(o.name)} gear={toolOf(o.id)} spoken={fullName(o.name)} current={o.id === current} action="swap" onPress={() => onPick(o.id)} />
      ))}
    </View>
  );
}

/**
 * The exercises that can fill this slot, each a lump of its own family's
 * clay — push orange, pull teal — so a swap is seen to keep to the same kind
 * of work as the lift it replaces. The one you are on is outlined and says
 * so.
 */
function SwapList({
  options,
  taken,
  current,
  onPick,
}: {
  options: string[];
  /** Exercises another slot in this module is using — shown, but unavailable. */
  taken: Set<string>;
  current: string;
  onPick: (id: string) => void;
}) {
  // All of them, the most common first: the search is above the list now,
  // so there is nothing a long list pushes out of reach.
  return (
    <View style={{ gap: space.s }}>
      {options.map((id) => (
        <ChoiceRow
          key={id}
          family={familyOf(byId(id))}
          label={moveName(byId(id)!.name)}
          gear={toolOf(id)}
          spoken={fullName(byId(id)!.name)}
          picture={id}
          current={id === current}
          taken={taken.has(id)}
          // A tap opens it to look at first, with "Swap to this" there.
          action="forward"
          onPress={() => onPick(id)}
        />
      ))}
    </View>
  );
}


/**
 * A number that rolls on to its next value, like a counter: counting down,
 * the old figure drops out below and the new one comes in from above;
 * counting up, the other way. Moved and faded, never scaled, so the figures
 * stay sharp the whole way. A tap before it has finished starts the next
 * roll from there.
 */
function Roll({ value, distance, children }: { value: number; distance: number; children: ReactNode }) {
  const reduce = useReduceMotion();
  const prev = useRef({ value, node: children });
  const [gone, setGone] = useState<{ node: ReactNode; key: number } | null>(null);
  const t = useSharedValue(1);
  const dir = useSharedValue(1);
  useLayoutEffect(() => {
    const before = prev.current;
    prev.current = { value, node: children };
    if (before.value === value || reduce) return;
    dir.value = value < before.value ? 1 : -1;
    setGone({ node: before.node, key: Date.now() });
    t.value = 0;
    t.value = withTiming(1, { duration: 260, easing: Ease.out(Ease.cubic) }, (finished) => {
      if (finished) scheduleOnRN(setGone, null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, children, reduce]);
  const coming = useAnimatedStyle(() => ({
    opacity: Math.min(1, t.value * 1.6),
    transform: [{ translateY: -(1 - t.value) * distance * dir.value }],
  }));
  const going = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - t.value * 1.6),
    transform: [{ translateY: t.value * distance * dir.value }],
  }));
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      {gone ? (
        <Reanimated.View key={gone.key} style={[{ position: "absolute" }, going]}>
          {gone.node}
        </Reanimated.View>
      ) : null}
      <Reanimated.View style={coming}>{children}</Reanimated.View>
    </View>
  );
}

/**
 * One circle per set. An empty circle is an outline with the target in it;
 * tapped, it fills solid at the target reps, counting down on each further
 * tap and clearing when it passes 1. A set short of the target fills with a
 * tint instead, so a miss reads at a glance without shouting.
 */
/** A set just tapped: how long it waits for another tap (a rep off) before the next set lights up. */
const SETTLE_SET_MS = 2500;

function Sets({
  logged,
  target,
  onTap,
  onReset,
  cheer = null,
  burst = null,
  seconds = false,
  clocked = false,
  clock = null,
  size: given,
  leading = true,
  sides = false,
  onSettling,
}: {
  logged: (number | null)[];
  target: number;
  onTap: (index: number) => void;
  /** Long press: back to the target in one go. */
  onReset: (index: number) => void;
  /** A lift done well, just now: see `useCheer`. */
  cheer?: number | null;
  /** The heavier weight earned, too: the circles let loose this family's marks. */
  burst?: Family | null;
  /** Holds: each circle counts seconds, and says so. */
  seconds?: boolean;
  /** Each empty circle starts a clock rather than filling — see `HoldSets`. */
  clocked?: boolean;
  /** The hold whose clock is running: seconds counted, below zero while getting ready or changing sides. */
  clock?: { index: number; at: number; side?: "first" | "switch" | "second" | null } | null;
  /** A circle's full size, where the card sets it (the tray card does, from the phone). */
  size?: number;
  /** Whether the set to do next is marked: only on the card in front. */
  leading?: boolean;
  /** Done one side at a time: the target is for each side, and the circle says so. */
  sides?: boolean;
  /** Told when a tapped set starts and stops settling, so the card's words can wait for it. */
  onSettling?: (on: boolean) => void;
}) {
  const colors = useColors();
  // The tour's first stop, on the card on top (see `components/tour.tsx`).
  const tourRef = useTourTarget("circles", useCardActive());
  // On target: a ripple runs through the circles, left to right, each one
  // swelling a touch and sending a thin ring out that fades. A fresh value
  // per cheer, so it starts at rest-before rather than flashing.
  const wave = useMemo(() => new Animated.Value(cheer === null ? 1 : 0), [cheer]);
  useEffect(() => {
    if (cheer === null) return;
    Animated.timing(wave, {
      toValue: 1,
      duration: RIPPLE_MS,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [cheer, wave]);
  // Two to four sets (see `SETS_RANGE`), in one row, each circle as big as
  // the row's width allows, up to `full`. The row is always `full` tall, so
  // the card keeps its shape whatever the count; four sit closer together.
  const [width, setWidth] = useState(0);
  const base = CIRCLES;
  const full = given ?? base.full;
  // Three or four sit close: just room for the next set's ring between them.
  const gap = logged.length >= 3 ? CIRCLE_GAP_TIGHT : base.gap;
  const font = Math.round((base.font * full) / base.full);
  // What a tap here has just made each set, shown at once; the session — and
  // the rest of the card with it — follows a moment later, as a transition,
  // so a count never waits on the whole card being drawn again. Cleared as
  // soon as the session says the same.
  const [pending, setPending] = useState<Record<number, number | null>>({});
  useEffect(() => setPending({}), [logged]);
  // Leading the way: a set just tapped settles for a moment — its ring runs
  // down, and another tap takes a rep off — then the next set to do lights
  // up. Reps only: a hold's own clock leads it.
  const counts = !seconds && !clocked;
  const [settling, setSettling] = useState<{ index: number; key: number } | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
  }, []);
  // The card's words wait while a count is being set, and are let go if
  // the circles leave mid-settle.
  const told = useRef(onSettling);
  told.current = onSettling;
  useEffect(() => told.current?.(settling !== null), [settling]);
  useEffect(() => () => told.current?.(false), []);
  const settle = (i: number) => {
    if (!counts) return;
    if (settleTimer.current) clearTimeout(settleTimer.current);
    setSettling({ index: i, key: Date.now() });
    settleTimer.current = setTimeout(() => {
      settleTimer.current = null;
      setSettling(null);
    }, SETTLE_SET_MS);
  };
  const tap = (touched: number) => {
    // Sets are done in order (22 Dec 2026): a tap on any circle not yet
    // done logs the next one due, wherever in the row the finger came down.
    // Nobody means to log the third set before the first; they mean "I did
    // a set", and the whole row of empty circles is the button for it.
    const reps = (k: number) => (k in pending ? pending[k] : logged[k]);
    const due = logged.findIndex((_, k) => reps(k) === null);
    const i = !clock && reps(touched) === null && due >= 0 ? due : touched;
    // The circle touched only gave under the finger: the firm tap of a set
    // logged is said here, for the one that filled.
    if (i !== touched && counts) haptic.set();
    if (counts) {
      const now = i in pending ? pending[i] : logged[i];
      const next = now === null ? target : now === 0 ? null : Math.max(0, now - 1);
      setPending((p) => ({ ...p, [i]: next }));
      if (next === null) {
        if (settleTimer.current) clearTimeout(settleTimer.current);
        setSettling(null);
      } else settle(i);
    }
    startTransition(() => onTap(i));
  };
  const reset = (i: number) => {
    settle(i);
    onReset(i);
  };
  const shownReps = logged.map((saved, i) => (i in pending ? pending[i] : saved));
  // The set to do next: the first not yet logged, once nothing is settling.
  const lead = leading && !settling && !clock ? shownReps.findIndex((r) => r === null) : -1;
  // The next set due, marked or not: the one an empty circle's tap fills.
  const due = shownReps.findIndex((r) => r === null);
  const n = logged.length;
  // One row (an older plan's longer list wraps, never past the card's edge).
  const perRow = n <= 4 ? Math.max(1, n) : Math.ceil(n / Math.ceil(n / 4));
  const rows = Math.max(1, Math.ceil(n / perRow));
  const across = width > 0 ? Math.floor((width - gap * (perRow - 1)) / perRow) : full;
  const down = rows === 1 ? full : (full * 1.5 - gap * (rows - 1)) / rows;
  const size = Math.max(36, Math.min(full, across, down));
  const tall = rows === 1 ? full : rows * size + (rows - 1) * gap;
  const fontSize = Math.round((font * size) / full);
  // Each circle's turn in the ripple, spread so the last starts by 0.4.
  const stagger = n > 1 ? Math.min(0.14, 0.4 / (n - 1)) : 0;
  const centre = (k: number) => {
    const row = Math.floor(k / perRow);
    const inRow = Math.min(perRow, n - row * perRow);
    const left = (width - inRow * size - (inRow - 1) * gap) / 2;
    return { x: left + (k - row * perRow) * (size + gap) + size / 2, y: (tall - (rows * size + (rows - 1) * gap)) / 2 + row * (size + gap) + size / 2 };
  };
  const circles = logged.map((saved, i) => {
        const reps = shownReps[i];
        const running = clock?.index === i;
        const ready = running && clock.at < 0;
        const filled = reps !== null && !running;
        const short = filled && reps < target;
        const zero = filled && reps === 0;
        // A running hold counts down: the seconds left on this side.
        const shown = running ? (ready ? Math.ceil(-clock.at) : Math.max(0, target - Math.floor(clock.at))) : filled ? reps : target;
        // One side at a time: while its clock runs, the circle says which side
        // it is on. That the number is for each side is said once, over the row.
        const captioned = sides && running;
        const shrink = captioned ? 0.8 : 1;
        // Three figures (a 120-second hold) come down to fit the circle.
        const figures = String(shown).length;
        const fit = figures > 2 ? 2.2 / (figures + 0.2) : 1;
        const big = Math.round(fontSize * shrink * fit);
        const note = Math.round(Math.max(size * 0.14, 10));
        const at = i * stagger;
        const ring = wave.interpolate({
          inputRange: [at, at + 0.55],
          outputRange: [1, 1.55],
          extrapolate: "clamp",
        });
        const ringFade = wave.interpolate({
          inputRange: [at, at + 0.04, at + 0.55],
          outputRange: [0, 0.7, 0],
          extrapolate: "clamp",
        });
        return (
          // The ripple runs through the ring of colour round each circle; the
          // circle itself never swells (a scaled view is drawn rough on iOS).
          <Animated.View key={i}>
            <SetCircle
              size={size}
              filled={filled}
              zero={zero}
              // Two colours a set can be: deep clay once it is done — on
              // target or short of it, as a short honest set is as done as
              // any; only its number is smaller — and the card's own colour,
              // hollow, not done (0). Cream is only ever a set not yet started.
              wash={colors.text}
              card={colors.bg}
              blank={colors.blank}
              line={colors.text}
              edge="transparent"
              // The dashed ring round the set to do next: the card's own colour.
              ringColor={colors.blank}
              active={lead === i}
              settling={settling?.index === i ? settling.key : null}
              settleMs={SETTLE_SET_MS}
              label={
                seconds
                  ? `Hold ${i + 1}${
                      running
                        ? ready
                          ? `, ${clock.side === "switch" ? "change sides" : "get ready"}, ${shown}`
                          : `, ${clock.side === "first" ? "first side, " : clock.side === "second" ? "second side, " : ""}${shown} seconds to go`
                        : filled
                          ? `, ${reps} seconds`
                          : `, target ${target} seconds${sides ? " each side" : ""}, not started`
                    }`
                  : `Set ${i + 1}${zero ? ", not done" : filled ? `, ${reps} reps${short ? ` of ${target}` : ""}` : `, target ${target}${sides ? " each side" : ""}, not logged${lead === i ? ", next up" : ""}`}`
              }
              hint={
                seconds
                  ? running
                    ? ready
                      ? "Tap to put the clock away."
                      : "Tap to stop and log what you held."
                    : "Tap to start its clock, or to take a few seconds off. Press and hold if you didn't do it."
                  : "Tap to log or count down. Press and hold if you didn't do it."
              }
              onTap={() => tap(i)}
              onReset={() => reset(i)}
              // Its own ink only where the tap is its own: an empty circle
              // that is not the next due passes its tap on (see `tap`).
              fillsOnTap={filled || (!clocked && i === due)}
            >
              {running ? <HoldRing size={size} fill={ready ? 0 : clock.at / target} /> : null}
              <Roll value={shown} distance={size * 0.34}>
              <Text
                style={{
                  // The figures sit a touch low in a circle: lift them to its
                  // optical centre.
                  marginTop: -Math.round(fontSize * 0.08) - (captioned ? Math.round(size * 0.1) : 0),
                  // On a done set, solid ink, the number is in the card's colour.
                  color: filled && !zero ? colors.bg : colors.text,
                  fontFamily: fonts.semibold,
                  // Made room for under it when the circle says each side.
                  fontSize: big,
                  fontVariant: ["lining-nums", "tabular-nums"],
                }}
              >
                {/* Just the number: that it is seconds, and for each side, is said once over the row. */}
                {shown}
              </Text>
              </Roll>
              {/* One side at a time: under the number, which side its clock is on. */}
              {captioned ? (
                <Text
                  style={{
                    position: "absolute",
                    bottom: Math.round(size * 0.15),
                    color: colors.text,
                    fontFamily: fonts.semibold,
                    fontSize: note,
                  }}
                >
                  {clock?.side === "switch" ? "Switch" : clock?.side === "second" ? "Side 2" : "Side 1"}
                </Text>
              ) : null}
            </SetCircle>
            <Animated.View
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: size,
                height: size,
                borderRadius: radii.pill,
                borderWidth: 2,
                borderColor: colors.text,
                opacity: ringFade,
                transform: [{ scale: ring }],
                pointerEvents: "none",
              }}
            />
          </Animated.View>
        );
      });
  return (
    <View ref={tourRef} collapsable={false} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: tall, justifyContent: "center", gap, marginHorizontal: -CIRCLES_REACH }}>
        {/* First, so the circles cover where the marks start from. */}
        {burst && cheer !== null ? (
          <Burst
            key={cheer}
            family={burst}
            from={logged.map((_, i) => ({ ...centre(i), at: i * stagger }))}
            radius={size / 2}
          />
        ) : null}
        {Array.from({ length: rows }, (_, r) => (
          <View key={r} style={{ flexDirection: "row", justifyContent: "center", gap }}>
            {circles.slice(r * perRow, (r + 1) * perRow)}
          </View>
        ))}
    </View>
  );
}

/**
 * A running hold's ring: a faint track, and the time held as an arc from
 * the top, growing clockwise until it closes at the target.
 */
function HoldRing({ size, fill }: { size: number; fill: number }) {
  const colors = useColors();
  const r = (size - 3) / 2;
  const round = 2 * Math.PI * r;
  return (
    <Svg
      width={size}
      height={size}
      style={{ position: "absolute", left: 0, top: 0, transform: [{ rotate: "-90deg" }] }}
    >
      <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.line} strokeWidth={3} />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={colors.text}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={`${Math.max(0, Math.min(1, fill)) * round} ${round}`}
      />
    </Svg>
  );
}

/**
 * Hears every touch on the lift screen before anything else does, so a
 * control can put itself away on a tap anywhere but on it: the control marks
 * the touches that land on it, and once a touch has been handed out an
 * unmarked one closes it.
 */
type TapAway = { close: (() => void) | null; inside: boolean };

/** Keeps decimals only, with a dot whichever separator you type. */
function cleanNumber(typed: string) {
  const [whole, ...rest] = typed.replace(",", ".").replace(/[^0-9.]/g, "").split(".");
  return (rest.length > 0 ? `${whole}.${rest.join("").slice(0, 2)}` : whole).slice(0, 6);
}

/**
 * The weight. Klay sets it and you rarely change it, so it stands alone,
 * its figures underlined in dashes to say they can be changed.
 *
 * Tap it and it is being changed, all at once: the number pad comes up, the
 * dashes turn to a solid line, and − and + come in at the row's ends. Until
 * you type, the weight is held back like a placeholder, with the caret before
 * it; what you type is drawn in its place at the same size, so nothing
 * jumps. − and + still step it while the pad is up. A tap on the number or
 * anywhere else keeps what you typed and puts it all away.
 * VoiceOver steps it with a swipe up or down without opening anything.
 */
function WeightControl({
  weight,
  bodyweight,
  assistable,
  holds,
  perHand,
  size,
  tapAway,
  onNudge,
  onSet,
}: {
  weight: number;
  bodyweight?: boolean;
  /** An assist machine can take it below zero. */
  assistable?: boolean;
  /** Progresses by holding: the number is seconds, from bodyweight up. */
  holds?: boolean;
  /** Held in each hand: the number shown is one dumbbell, marked per hand. */
  perHand?: boolean;
  /** How big the number is drawn — see `LAYOUT`. */
  size: number;
  tapAway: RefObject<TapAway>;
  onNudge: (direction: 1 | -1) => void;
  onSet: (weight: number) => void;
}) {
  const colors = useColors();
  const tourRef = useTourTarget("weight", useCardActive());
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  // Finishing runs once, whichever way it comes: a tap on the number or
  // anywhere else, or Return on a hardware keyboard. Not on the pad going down: iOS reports that as soon
  // as a field takes focus with no pad to show (a hardware keyboard).
  const open = useRef(false);
  const input = useRef<NativeTextInput>(null);
  const shown = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(shown, {
      toValue: editing ? 1 : 0,
      duration: editing ? 160 : 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [editing, shown]);

  // The number pad has no minus: on an assist machine already below zero,
  // what you type is the help, so 17.5 there means −17.5. − steps across zero.
  const assist = !!assistable && weight < 0;
  const keep = () => {
    const typed = parseFloat(draft);
    if (draft !== "" && !Number.isNaN(typed)) onSet(assist ? -typed : typed);
    setDraft("");
  };
  const start = () => {
    open.current = true;
    setDraft("");
    setEditing(true);
  };
  const finish = () => {
    if (!open.current) return;
    open.current = false;
    keep();
    setEditing(false);
  };
  const close = () => {
    finish();
    Keyboard.dismiss();
  };
  // A step keeps what you typed, then steps from it; the pad stays up, and
  // the field keeps the keys (a click on the web moves focus off it).
  const nudge = (direction: 1 | -1) => {
    keep();
    onNudge(direction);
    input.current?.focus();
  };

  useEffect(() => {
    const away = tapAway.current;
    if (!editing || !away) return;
    away.close = close;
    return () => {
      away.close = null;
    };
  });

  // A touch on the number or on − and + is the weight's own; anything else,
  // even the empty ends of its row, puts it away.
  const mine = () => {
    if (tapAway.current) tapAway.current.inside = true;
    return false;
  };

  const typed = editing && draft !== "";
  const typedNumber = (assist ? -1 : 1) * parseFloat(draft);
  const unit = unitFor(
    { perHand, bodyweight, holds },
    typed && !Number.isNaN(typedNumber) ? typedNumber : weight,
  );
  const line = editing ? "solid" : "dashed";
  const caret = editing ? (typed ? "end" : "start") : undefined;
  // An unloaded bodyweight lift has no number worth showing — a bare "0 kg"
  // reads as an error — until you type a load (belt, dumbbell).
  const label = !typed && bodyweight && weight === 0;
  const half = Math.round(size * 0.5);

  return (
    <View style={{ height: UNIT_BELOW ? weightHigh(size) : size, alignItems: "flex-start", justifyContent: "flex-start" }}>
      <View ref={tourRef} collapsable={false} onStartShouldSetResponderCapture={mine}>
        <Pressable
          accessibilityRole="adjustable"
          accessibilityLabel={holds ? "Hold" : "Weight"}
          aria-valuenow={weight}
          aria-valuetext={label ? (holds ? "Bodyweight, no hold" : "Bodyweight") : `${weight} ${unit}`}
          accessibilityHint={holds ? "Tap to type a hold" : "Tap to type a weight"}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) => onNudge(e.nativeEvent.actionName === "increment" ? 1 : -1)}
          onPress={() => (editing ? close() : start())}
          hitSlop={12}
          style={({ pressed }) => ({ opacity: pressed && !editing ? dimmed.pressedText : 1 })}
        >
          {label ? (
            <Underline size={half} line={line} caret={caret}>
              <Text
                style={{
                  color: colors.text,
                  opacity: editing ? 0.4 : 1,
                  fontFamily: fonts.display,
                  fontSize: half,
                  textTransform: "uppercase",
                }}
              >
                Bodyweight
              </Text>
            </Underline>
          ) : (
            <Weight
              weight={typed ? (assist ? `-${draft}` : draft) : weight}
              unit={unit}
              size={size}
              line={line}
              faint={editing && !typed}
              caret={caret}
            />
          )}
        </Pressable>
      </View>

      {/* The field you type into is never seen: the number above draws what
          you type, so it stays exactly where it was. */}
      {editing ? (
        <TextInput
          ref={input}
          autoFocus
          value={draft}
          onChangeText={(t) => setDraft(cleanNumber(t))}
          onSubmitEditing={close}
          keyboardType="decimal-pad"
          returnKeyType="done"
          caretHidden
          contextMenuHidden
          accessibilityLabel={holds ? "Hold in seconds" : "Weight in kilograms"}
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            opacity: 0,
            pointerEvents: "none",
          }}
        />
      ) : null}

      {/* At the row's ends, each on its own so the number between them
          stays tappable. */}
      {([-1, 1] as const).map((direction) => (
        <Animated.View
          key={direction}
          onStartShouldSetResponderCapture={mine}
          aria-hidden={!editing}
          style={{
            position: "absolute",
            // Level with the figures, whatever hangs under them.
            top: (size - 48) / 2 + (UNIT_BELOW ? 4 : 0),
            // Tempo: both at the right, over the gear; the number keeps the left.
            right: direction < 0 ? STEP_TOUCH + space.s : 0,
            opacity: shown,
            pointerEvents: editing ? "auto" : "none",
          }}
        >
          <Step label={direction < 0 ? "−" : "+"} onPress={() => nudge(direction)} />
        </Animated.View>
      ))}
    </View>
  );
}

/**
 * − or +: a soft circle in a tint of the field. Letterpress keeps them quiet —
 * a faint pressed ring, smaller, the glyph stepped back — so the number
 * between them stays the thing; the touch area is still a full 48.
 */
function Step({ label, onPress }: { label: "−" | "+"; onPress: () => void }) {
  const colors = useColors();
  // Quiet: a fine ring, not a filled button.
  const size = 38;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label === "+" ? "More" : "Less"}
      onPress={() => {
        haptic.tick();
        onPress();
      }}
      hitSlop={9}
      style={({ pressed }) => ({
        width: 48,
        height: 48,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? dimmed.pressedText : 1,
      })}
    >
      <View
        style={{
          width: size,
          height: size,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radii.pill,
          backgroundColor: TEMPO.foot,
          borderWidth: 1.5,
          borderColor: TEMPO.ink,
        }}
      >
        <View style={{ opacity: 0.7 }}>
          <Icon name={label === "+" ? "plus" : "minus"} size={16} color={colors.text} />
        </View>
      </View>
    </Pressable>
  );
}

/**
 * Klay's line on a lift once its sets are in: one of the lines for how it
 * went, or — the first time ever a set is stopped short, and at the 10th,
 * 25th, 50th… honest set — a line of its own, found rather than promised.
 * The text shown and the recording said, from the same seed.
 */
const quipOf = (state: ReturnType<typeof useSession>["state"], say: Say, seed: string): { text: string; key: string } => {
  const honest = honestMilestone(state);
  return honest
    ? { text: HONEST_LINES[honest], key: `honest:${honest}` }
    : { text: pickLine(OUTCOME_LINES[say], seed), key: quipKey(say, seed) };
};

/**
 * The line under a lift's last circle, said in your ear as well, so the
 * phone can stay in the pocket: once the circles have settled, once a lift.
 * The same line the card shows (same seed). Coming back to a lift already
 * done is not the moment, and correcting a circle afterwards says nothing.
 */
function useSpokenVerdict(state: ReturnType<typeof useSession>["state"]) {
  const cardActive = useCardActive();
  const active = state.active;
  const item = active && !isComplete(state) ? active.items[active.cursor] : undefined;
  const lift = !!item && isLift(item) && currentWarmup(state).length === 0;
  const verdict = lift && allSetsLogged(state) ? nextTime(state) : null;
  const key = active && item ? `${active.startedAt}:${active.cursor}` : "";
  const line = verdict ? quipOf(state, verdict.say, key).key : null;
  const circles = item ? item.logged.join() : "";
  const spoken = useRef(new Set<string>());
  const arrived = useRef("");
  if (arrived.current !== key) {
    arrived.current = key;
    if (line) spoken.current.add(key);
  }
  useEffect(() => {
    if (!cardActive || !line || spoken.current.has(key)) return;
    const settled = setTimeout(() => {
      spoken.current.add(key);
      say(line);
    }, SETTLE_MS + 250);
    return () => clearTimeout(settled);
  }, [cardActive, line, key, circles]);
}

/** A lift done well, just now: on target, or the heavier weight earned (`big`). */
type Cheer = { id: number; key: string; big: boolean };

/** How long a cheer stands: past its longest movement, then it is spent. */
const CHEER_MS = 2600;

/**
 * How long the circles must sit still before a lift done well is cheered.
 * A short set passes through the target on its way down — tap for 6, tap
 * again for 5 — so the moment waits to see where the circles settle. Long
 * enough for a quick count down, short enough to still feel like an answer.
 */
const SETTLE_MS = 650;

/**
 * When a lift gets its moment. On target — every set at its reps — and more
 * so when that earns the heavier weight. Never for a set short or a weight
 * going down: those keep their plain, calm line. A goal's step gets the same:
 * on target, and more so when that owns the step.
 *
 * It comes once the circles have settled on target, whether the last one
 * just filled or a correction made it a hit, and once per lift: putting a
 * circle right afterwards does not play it again, and coming back to a lift
 * already done well is not the moment. A circle put wrong while it plays
 * takes it away at once. A success buzz says it under the thumb; the
 * heavier weight gets a second, firmer one.
 */
function useCheer(state: ReturnType<typeof useSession>["state"]): {
  cheer: Cheer | null;
} {
  const cardActive = useCardActive();
  const active = state.active;
  const item = active && !isComplete(state) ? active.items[active.cursor] : undefined;
  const lift = !!item && isLift(item) && currentWarmup(state).length === 0;
  const say = lift && allSetsLogged(state) ? nextTime(state)?.say : undefined;
  const good = say === "hit" || say === "owned";
  const big = say === "owned";
  const key = active && item ? `${active.startedAt}:${active.cursor}` : "";
  // What the circles say now: any tap starts the wait again.
  const circles =
    lift && item
      ? item.logged.join()
      : "";

  const [track, setTrack] = useState<{
    key: string;
    done: string[];
    count: number;
    cheer: Cheer | null;
  }>(() => ({ key, done: good ? [key] : [], count: 0, cheer: null }));
  if (track.key !== key) {
    // Arriving at a lift already done well — Back to it — is not the moment.
    const done = good && !track.done.includes(key) ? [...track.done, key] : track.done;
    setTrack({ ...track, key, done, cheer: null });
  } else if (!good && track.cheer) {
    setTrack({ ...track, cheer: null });
  }

  const waiting = cardActive && good && track.key === key && !track.done.includes(key);
  useEffect(() => {
    if (!waiting) return;
    const settled = setTimeout(
      () =>
        setTrack((t) =>
          t.key !== key || t.done.includes(key)
            ? t
            : {
                key,
                done: [...t.done, key],
                count: t.count + 1,
                cheer: { id: t.count + 1, key, big },
              },
        ),
      SETTLE_MS,
    );
    return () => clearTimeout(settled);
  }, [waiting, key, circles, big]);

  const id = track.cheer?.id;
  const firm = track.cheer?.big;
  useEffect(() => {
    if (id === undefined) return;
    haptic.done();
    const second = firm
      ? setTimeout(haptic.set, 220)
      : undefined;
    // Spent once it has played, so a line drawn again later stays still.
    const spent = setTimeout(
      () => setTrack((t) => (t.cheer?.id === id ? { ...t, cheer: null } : t)),
      CHEER_MS,
    );
    return () => {
      clearTimeout(second);
      clearTimeout(spent);
    };
  }, [id, firm]);

  return { cheer: good && track.cheer?.key === key ? track.cheer : null };
}

/** How long the ripple takes to run through the circles and settle. */
const RIPPLE_MS = 1100;

/**
 * The heavier weight earned: each circle lets loose a few marks of the
 * lift's family as the ripple reaches it. They come out from behind it and
 * fan upward and away from the middle, turning a little, and fade before
 * they get far — around the weight rather than over it. A handful, not a
 * shower, some fainter so they sit at different depths. Touches nothing.
 */
function Burst({
  family,
  from,
  radius,
}: {
  family: Family;
  /** Each circle's centre in the row, and its turn in the ripple (0–1). */
  from: { x: number; y: number; at: number }[];
  radius: number;
}) {
  const colors = useColors();
  // Worked out once, as it appears: the screen redraws every second while
  // resting, and the marks must not start again each time.
  const [pieces] = useState(() => {
    const per = from.length > 3 ? 2 : 3;
    const middle = (from.length - 1) / 2;
    return from.flatMap((c, i) =>
      Array.from({ length: per }, (_, j) => {
        // A fan over the top of the circle, leaning away from the middle.
        const spread = per === 3 ? (j - 1) * 50 : (j - 0.5) * 60;
        const angle =
          ((-90 + spread + (i - middle) * 24 + (Math.random() - 0.5) * 24) * Math.PI) / 180;
        const far = radius * 0.9 + 40 + Math.random() * 45;
        return {
          x: c.x,
          y: c.y,
          dx: Math.cos(angle) * far,
          dy: Math.sin(angle) * far,
          turn: Math.round((Math.random() < 0.5 ? -1 : 1) * (40 + Math.random() * 80)),
          size: 13 + Math.round(Math.random() * 7),
          delay: Math.round(c.at * RIPPLE_MS + 40 + Math.random() * 120),
          duration: 1100 + Math.round(Math.random() * 400),
          soft: (i + j) % 3 === 0,
          t: new Animated.Value(0),
        };
      }),
    );
  });
  useEffect(() => {
    Animated.parallel(
      pieces.map((p) =>
        Animated.timing(p.t, {
          toValue: 1,
          delay: p.delay,
          duration: p.duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ),
    ).start();
  }, [pieces]);

  return (
    <View
      aria-hidden
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        pointerEvents: "none",
      }}
    >
      {pieces.map((p, i) => {
        const along = (to: number) => p.t.interpolate({ inputRange: [0, 1], outputRange: [0, to] });
        const turn = p.t.interpolate({ inputRange: [0, 1], outputRange: ["0deg", `${p.turn}deg`] });
        const grow = p.t.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0.5, 1, 0.8] });
        return (
          <Animated.View
            key={i}
            style={{
              position: "absolute",
              left: p.x - p.size / 2,
              top: p.y - p.size / 2,
              opacity: p.t.interpolate({
                inputRange: [0, 0.1, 0.55, 1],
                outputRange: [0, p.soft ? 0.5 : 0.95, p.soft ? 0.4 : 0.75, 0],
              }),
              transform: [
                { translateX: along(p.dx) },
                { translateY: along(p.dy) },
                { rotate: turn },
                { scale: grow },
              ],
            }}
          >
            <Mark family={family} size={p.size} color={colors.text} />
          </Animated.View>
        );
      })}
    </View>
  );
}

/** A soft light behind a line, coming up and going again: the heavier weight, earned. */
function Glow() {
  const colors = useColors();
  const t = useMemo(() => new Animated.Value(0), []);
  useEffect(() => {
    Animated.timing(t, {
      toValue: 1,
      delay: 520,
      duration: 1500,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [t]);
  return (
    <Animated.View
      style={{
        position: "absolute",
        top: -3,
        bottom: -3,
        left: -14,
        right: -14,
        borderRadius: radii.button,
        backgroundColor: colors.white,
        opacity: t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0, 0.26, 0] }),
        transform: [
          { scale: t.interpolate({ inputRange: [0, 0.3, 1], outputRange: [0.92, 1, 1.04] }) },
        ],
        pointerEvents: "none",
      }}
    />
  );
}

/**
 * The line under the circles, which follows the exercise through. Before the
 * first set, where today's number came from — last time's weight and reps,
 * the reps in small circles like the ones above, or why it changed. Between
 * sets, how to own the next one: the position to hold. Once every set is in,
 * what that means for next time: a line from Klay, and the plain fact
 * under it.
 */
/** The widest an answer gets, on a screen wider than a phone. */
const FEEL_WIDEST = 132;
const FEEL_LABEL: Record<Feel, string> = { light: "Too light", right: "About right", heavy: "Too heavy" };

/**
 * The house tempo under the circles: up with control, a second's pause, two
 * seconds down — in the order this lift goes, down first for one that
 * starts at the top (`tempoFor`). Each lights in turn at that pace, so the
 * rhythm can be followed from the corner of an eye, mid-rep, without
 * reading; still, with Reduce Motion on.
 */
const TEMPO_MS: Record<string, number> = { [FORM.tempo.down.say]: 2000, [FORM.tempo.pause.say]: 1000, [FORM.tempo.up.say]: 1000 };

function Tempo({ exercise }: { exercise: Exercise }) {
  const colors = useColors();
  const still = useReduceMotion();
  const steps = tempoFor(exercise);
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (still) return;
    const timer = setTimeout(() => setAt((i) => (i + 1) % steps.length), TEMPO_MS[steps[at].say]);
    return () => clearTimeout(timer);
  }, [at, still]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <View
      accessible
      accessibilityLabel={`Every rep: ${steps.map((t) => t.say).join(", ")}.`}
      style={{ flexDirection: "row", alignItems: "center", gap: space.m }}
    >
      {steps.map((t, i) => {
        const lit = still || i === at;
        return (
          <View key={t.say} style={{ flexDirection: "row", alignItems: "center", gap: space.xs, opacity: lit ? 1 : dimmed.unlit }}>
            <Text style={{ color: colors.text, fontFamily: fonts.bold, ...font.body }}>{t.mark}</Text>
            <Text style={{ color: colors.text, fontFamily: fonts.medium, ...font.small }}>{t.say}</Text>
          </View>
        );
      })}
    </View>
  );
}

/**
 * The tray at the foot of a lift card: pressed into the clay, always the
 * same height, the one place on the card where anything changes. It holds
 * one thing at a time — a first-time tip; else the warm-up, or where the
 * numbers came from, before the first set; the rest clock between sets;
 * how it felt, or next time, at the end — and passes from one to the next
 * with a cross-fade, never a change of size.
 */
type TraySays = "tip" | "warmup" | "start" | "rest" | "holding" | "feel" | "result";
function Tray({
  hold = false,
  tip,
  says,
  next,
  last,
  cue,
  onHowWarm,
  children,
}: {
  /** A set is still settling: keep saying what was said, and change once it is final. */
  hold?: boolean;
  tip: TrayTipId | undefined;
  says: Exclude<TraySays, "tip">;
  /** The next set to do, from 0; -1 once all are in. */
  next: number;
  /** Last time's reps, when it was this same weight. */
  last: number[] | null;
  cue: string;
  onHowWarm: () => void;
  /** Where the numbers came from, how it felt and next time: `Why`, held to the tray. */
  children: ReactNode;
}) {
  const colors = useColors();
  useTipExpiry(tip);
  // Whether there is more above or below what shows: the edge fades into
  // the card there, rather than the words being cut by a hard line.
  const [edges, setEdges] = useState({ top: false, bottom: false });
  const box = useRef({ height: 0, content: 0, y: 0 });
  const look = () => {
    const { height, content, y } = box.current;
    const next = { top: y > 2, bottom: y + height < content - 2 };
    setEdges((e) => (e.top === next.top && e.bottom === next.bottom ? e : next));
  };
  // The warm-up's tip is what the tray says before set 1 anyway: it shows
  // that, with its How?, rather than covering it with the tip.
  const now: TraySays = tip && tip !== "warmup" ? "tip" : says;
  const small = { textAlign: "center", color: colors.text, fontFamily: fonts.regular, ...font.body } as const;

  const content = (() => {
    switch (now) {
      case "tip":
        return (
          // A long tip is set smaller, never cut.
          <Text style={{ ...small, fontFamily: fonts.medium, ...(tipText(tip!).length > 110 ? font.small : null) }}>
            {tipText(tip!)}
          </Text>
        );
      case "warmup":
        return (
          <View style={{ alignItems: "center", gap: space.s }}>
            <Text style={{ color: colors.text, fontFamily: fonts.bold, ...font.lead }}>Warm up first</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="How to warm up"
              hitSlop={8}
              onPress={onHowWarm}
              style={({ pressed }) => ({ minHeight: 32, justifyContent: "center", opacity: pressed ? dimmed.pressedText : 1 })}
            >
              <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: font.body.fontSize, textDecorationLine: "underline" }}>How?</Text>
            </Pressable>
          </View>
        );
      case "rest":
        return (
          <View style={{ alignItems: "center", gap: space.xs }}>
            {/* Which set is next, the circles already show (its dashed ring):
                only what they can't — last time's count for it. */}
            {next >= 0 && last && last[next] !== undefined ? (
              <Text style={{ ...small, fontFamily: fonts.medium }}>Last time {last[next]}</Text>
            ) : null}
            <Text style={small}>{cue}</Text>
          </View>
        );
      case "holding":
        return (
          <Text style={small}>
            <Text style={{ fontFamily: fonts.bold }}>Own it: </Text>
            {cue.charAt(0).toLowerCase() + cue.slice(1)}
          </Text>
        );
      default:
        return children;
    }
  })();
  // While a set settles, what shows stays as it was; the words change once,
  // when the ring has run down and the next set lights up.
  const key = now === "tip" ? `tip-${tip}` : now;
  const shown = useRef<{ key: string; content: ReactNode } | null>(null);
  if (!hold || !shown.current) shown.current = { key, content };

  return (
    <View
      style={{
        // What the card has left, within limits: a fixed height for the
        // card, since the card itself never changes size while it is open.
        // Open on the card: no panel of its own.
        flex: 1,
        minHeight: TRAY.tray,
        marginBottom: space.s,
        overflow: "hidden",
      }}
    >
      {/* One thing at a time, on top of each other: the next fades in as
          the last fades out, so the tray never changes size. */}
      <Reanimated.View
        key={shown.current.key}
        entering={FadeIn.duration(220)}
        exiting={FadeOut.duration(160)}
        style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
      >
        {/* Every word is shown: on a phone where it is longer than the tray,
            it scrolls inside the tray rather than being cut. */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={32}
          onLayout={(e) => {
            box.current.height = e.nativeEvent.layout.height;
            look();
          }}
          onContentSizeChange={(_w, h) => {
            box.current.content = h;
            look();
          }}
          onScroll={(e) => {
            box.current.y = e.nativeEvent.contentOffset.y;
            look();
          }}
          contentContainerStyle={{ flexGrow: 1, alignItems: "center", justifyContent: "flex-start", paddingHorizontal: CARD_SIDE, paddingTop: space.s, paddingBottom: space.l }}
        >
          {shown.current.content}
        </ScrollView>
      </Reanimated.View>
      {edges.top ? <EdgeFade color={colors.bg} edge="top" height={28} /> : null}
      {edges.bottom ? <EdgeFade color={colors.bg} height={40} /> : null}
    </View>
  );
}

function Why({
  prescription,
  result,
  feel = null,
  lighter = null,
  started,
  glow = null,
  tight = false,
}: {
  prescription: ReturnType<typeof currentPrescription>;
  /** Every set is in: what it means for next time, shown in the hint's place. */
  result: { fact: string; quip: string } | null;
  /**
   * The first time on a lift: how it felt, asked in the remark's place, and
   * next time's weight under the answer once it is given.
   */
  feel?: { said: Feel | undefined; onSay: (feel: Feel) => void; now?: boolean } | null;
  /**
   * Done lighter than the lift was due: whether that is for today only,
   * asked in the remark's place, in the room the remark had, so nothing on
   * the card moves. The line under it says what next time will be.
   */
  lighter?: { todayOnly: boolean; onSay: (todayOnly: boolean) => void } | null;
  /** A set is logged, so where the number came from has been read. */
  started: boolean;
  /** The heavier weight earned, just now: its line lights up for a moment. */
  glow?: number | null;
  /** In the tray, which never grows: every line held to its count. */
  tight?: boolean;
}) {
  const colors = useColors();
  // A tour's words sit over this line: unseen meanwhile, its room kept.
  const touring = useTourDue();
  if (!prescription) return null;
  const line = { textAlign: "center", color: colors.text, fontFamily: fonts.regular, ...font.lead, opacity: touring ? 0 : 1 } as const;

  // Between sets (`now`) there is no result yet: the answer changes the
  // weight on the card, which says it for itself.
  if (feel && (result || feel.now)) {
    return (
      <View accessibilityLiveRegion="polite" style={{ alignSelf: "stretch", alignItems: "center", gap: space.m }}>
        {/* One line over the answers, in one place: the question, and once
            it is answered, what the answer means for next time. Never a
            third row under them: the tray has no room for it, and it sat
            out of sight until scrolled to (21 Dec 2026). */}
        {feel.said && result ? (
          <Text style={{ ...line, fontFamily: fonts.medium, minHeight: font.heading.lineHeight }}>{result.fact}</Text>
        ) : (
          <Text style={{ textAlign: "center", color: colors.text, fontFamily: fonts.italic, ...font.heading }}>
            How did that feel?
          </Text>
        )}
        {/* All three across the tray, whatever its width: each takes a
            third, so none runs off the edge. */}
        <View style={{ flexDirection: "row", alignSelf: "stretch", justifyContent: "center", gap: space.s }}>
          {(Object.keys(FEEL_LABEL) as Feel[]).map((f) => {
            const on = feel.said === f;
            return (
              <Pressable
                key={f}
                accessibilityRole="radio"
                aria-checked={on}
                onPress={() => {
                  haptic.tick();
                  feel.onSay(f);
                }}
                style={({ pressed }) => ({
                  flex: 1,
                  maxWidth: FEEL_WIDEST,
                  minHeight: 44,
                  paddingHorizontal: space.xs,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: radii.button,
                  borderWidth: 2,
                  borderColor: colors.text,
                  backgroundColor: on ? colors.text : "transparent",
                  opacity: pressed ? dimmed.pressed : 1,
                })}
              >
                <Text style={{ textAlign: "center", color: on ? colors.bg : colors.text, fontFamily: fonts.uiMedium, fontSize: font.small.fontSize }}>
                  {FEEL_LABEL[f]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  if (result) {
    // Two voices, told apart by weight and strength, not by a box: the
    // fact that matters — what happens next time — in bold, and Klay's
    // remark over it, lighter and softer.
    const remark = { textAlign: "center", color: colors.text, opacity: 0.72, fontFamily: fonts.regular, ...font.body } as const;
    return (
      <View accessibilityLiveRegion="polite" style={{ alignItems: "center", gap: space.s }}>
        {lighter ? (
          <View accessibilityRole="radiogroup" accessibilityLabel="Lighter than last time" style={{ flexDirection: "row", alignSelf: "stretch", justifyContent: "center", gap: space.s }}>
            {([true, false] as const).map((today) => {
              const on = lighter.todayOnly === today;
              return (
                <Pressable
                  key={String(today)}
                  accessibilityRole="radio"
                  aria-checked={on}
                  onPress={() => {
                    haptic.tick();
                    lighter.onSay(today);
                  }}
                  style={({ pressed }) => ({
                    flex: 1,
                    maxWidth: FEEL_WIDEST * 1.5,
                    minHeight: 44,
                    paddingHorizontal: space.xs,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: radii.button,
                    borderWidth: 2,
                    borderColor: colors.text,
                    backgroundColor: on ? colors.text : "transparent",
                    opacity: pressed ? dimmed.pressed : 1,
                  })}
                >
                  <Text style={{ textAlign: "center", color: on ? colors.bg : colors.text, fontFamily: fonts.uiMedium, fontSize: font.small.fontSize }}>
                    {today ? "Lighter just today" : "Lighter from now on"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Text style={remark}>
            {result.quip}
          </Text>
        )}
        <View>
          {glow !== null ? <Glow key={glow} /> : null}
          <FitText least={0.8} style={{ textAlign: "center", color: colors.text, fontFamily: fonts.bold, fontSize: font.lead.fontSize }}>
            {result.fact}
          </FitText>
        </View>
      </View>
    );
  }
  const { last, deloaded, skippedLast, exercise } = prescription;

  if (exercise.unloaded) {
    return (
      <Text style={line}>
        Maximum effort every rep. Rest as long as you need between sets.
      </Text>
    );
  }

  if (started) {
    // Every cue opens on a verb, so it carries on the sentence: "Own it: pause…".
    const cue = ownCue(exercise.id, exercise.holds ? prescription.weight : 0);
    return (
      <View style={{ alignItems: "center", gap: space.s }}>
        {/* Every rep's rhythm, while the sets are going (data/form.ts). A hold
            is its own clock, so it has none. */}
        {exercise.timed ? null : <Tempo exercise={exercise} />}
        <Text style={line}>
          <Text style={{ fontFamily: fonts.bold }}>Own it: </Text>
          {cue.charAt(0).toLowerCase() + cue.slice(1)}
        </Text>
      </View>
    );
  }

  const text = prescription.decay
    ? `Lighter this time: ${weightLabel(exercise, prescription.weight)}. Build it up again.`
    : skippedLast
      ? "Skipped last time. Same weight and reps as before."
      : deloaded
        ? exercise.holds || exercise.timed
          ? "Easier after two sessions short of target. Build it up again."
          : prescription.deloadHeld
            ? `Same weight, back to ${prescription.reps} reps after two sessions short of target. Build it up again.`
            : `Easier after two sessions short of target: ${weightLabel(exercise, prescription.weight)}. Build it up again.`
        : prescription.reload === "start"
          ? `Same ${exercise.holds ? "hold" : "weight"}, back to ${prescription.reps} reps. Own it before the next step.`
          : last
            ? null
            : exercise.id === "kb_swing"
              ? "First time on this one. Practise the hip hinge before adding swings. Use a light bell."
            : exercise.timed
              ? "First time on this one. Stop while your form is still good."
            : exercise.bodyweight && !exercise.assistable
              ? "First time on this one. Slow, controlled reps, with two to spare."
              : "First time on this one. Pick a weight you control, with two reps to spare.";

  if (text !== null || !last) {
    return (
      <Text style={line}>
        {text}
      </Text>
    );
  }

  const weight = weightLabel(exercise, last.weight);
  // Five or more sets would crowd the row, so their circles come down a size.
  const mini = last.reps.length > 4 ? 24 : 28;
  // Set like a row of a table, not a sentence: a small heading at the left,
  // and at the right last time's weight (short: the top says "per hand") and
  // its reps, on one line that never wraps, under a hairline. The circles
  // are drawn exactly as the big ones were: solid at the target, a tint
  // where a set fell short of it.
  return (
    <View
      accessible
      accessibilityLabel={`Last time: ${weight}, ${last.reps.join(", ")} reps`}
      style={{ alignSelf: "stretch", flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 44, paddingTop: space.s, borderTopWidth: 1, borderTopColor: colors.line }}
    >
      <Text ui style={{ flex: 1, color: colors.text, opacity: 0.7, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>Last time</Text>
      {last.weight > 0 ? (
        <Text style={{ color: colors.text, fontFamily: fonts.semibold, ...font.body, fontVariant: ["lining-nums", "tabular-nums"] }}>{shortWeight(exercise, last.weight)}</Text>
      ) : null}
      <View style={{ flexDirection: "row", gap: space.xs }}>
        {last.reps.map((r, i) => (
          <View
            key={i}
            style={{
              width: mini,
              height: mini,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: radii.pill,
              backgroundColor: r < last.target ? colors.raised : colors.cloud,
            }}
          >
            <Text
              style={{
                marginTop: -space.xxs,
                color: r < last.target ? colors.text : colors.ink,
                fontFamily: fonts.semibold,
                fontSize: Math.round(mini * 0.56),
                fontVariant: ["lining-nums", "tabular-nums"],
              }}
            >
              {r}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

/**
 * The way on: a full-width slab under the thumb. Waiting, it is a soft tint
 * with its label held back; ready, it turns solid — white or navy on a
 * field, blue on white — with an arrow.
 */
function Action({
  label,
  onPress,
  fill,
  arrow,
  disabled,
}: {
  label: string;
  onPress: () => void;
  /** The affirmative action: solid once it can be pressed. */
  fill?: boolean;
  /** Points on to what comes next. */
  arrow?: boolean;
  disabled?: boolean;
}) {
  // The shared big button, in the card's colours: see `Button`.
  return (
    <Button
      label={label}
      kind={fill ? "primary" : "secondary"}
      size="large"
      flex={1}
      trailingIcon={arrow && fill && !disabled ? "forward" : undefined}
      disabled={disabled}
      onPress={onPress}
    />
  );
}

/**
 * The deck's last card, made like the others: a dark top in the day's
 * colour, the foot under it. The time leads, as one big figure, counted
 * from the first thing logged and set against what Today said. Under it
 * only what is different next time: each lift going up or down, from what
 * to what, and one line for all that stay. Then any best set today. What
 * was passed over is named last, as "You skipped", each a block in its own
 * card's colour so it is plain they are not done; a tap goes back to one,
 * and nothing about them is scolded. The button ends it either way.
 */
function EndCard({ family, left, nothing, quip, minutes, planned, sets, changes, bests, onFinish }: {
  family: Family;
  /** The cards not done, by index. */
  left: number[];
  /** Not one card done. */
  nothing: boolean;
  quip: string;
  /** How long it has taken, from the first thing logged; null before anything is, or left open for hours. */
  minutes: number | null;
  /** What Today said it would take, when all of it was done: else null. */
  planned: number | null;
  sets: number;
  /** Next time against this time, a row a lift: see `changesNextTime`. */
  changes: Change[];
  /** Cardio bests set today: see `bestsToday`. */
  bests: { name: string; from: string; to: string }[];
  onFinish: () => void;
}) {
  const { state, setState } = useSession();
  const colors = useColors();
  const top = topColors(family);
  const items = state.active?.items ?? [];
  const moved = changes.filter((c) => c.way !== "same");
  const same = changes.length - moved.length;
  const off = minutes !== null && planned !== null ? planned - minutes : 0;
  const under = [
    Math.abs(off) >= 3 ? `${Math.abs(off)} min ${off > 0 ? "quicker" : "longer"} than planned` : null,
    sets > 0 ? `${sets} ${sets === 1 ? "set" : "sets"}` : null,
  ].filter(Boolean).join(" · ");
  const kicker = { fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" as const };
  return (
    <View style={{ flex: 1, backgroundColor: colors.ground }}>
      <View style={{ backgroundColor: cardTop(family), paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: space.l }}>
        <Text ui style={{ color: top.text, ...kicker }}>
          {`${dayName(currentWorkout(state).name) || "Workout"} · ${nothing ? "end of workout" : "done"}`}
        </Text>
        {nothing ? (
          <>
            <Text accessibilityRole="header" style={{ color: top.text, fontFamily: fonts.display, ...font.hero, textTransform: "uppercase" }}>Nothing done yet</Text>
            <Text style={{ color: top.text, fontFamily: fonts.regular, ...font.body }}>
              Swipe back to start, or end it here. It won't count, and {dayName(currentWorkout(state).name) || "this workout"} stays next.
            </Text>
          </>
        ) : (
          <>
            {minutes !== null ? (
              <View accessible accessibilityRole="header" accessibilityLabel={`${minutes} minutes`} style={{ flexDirection: "row", alignItems: "baseline", gap: space.s }}>
                <Text style={{ color: top.text, fontFamily: fonts.display, ...font.numeral, fontVariant: ["lining-nums", "tabular-nums"] }}>{minutes}</Text>
                <Text style={{ color: top.text, fontFamily: fonts.semibold, ...font.lead }}>min</Text>
              </View>
            ) : (
              <Text accessibilityRole="header" style={{ color: top.text, fontFamily: fonts.display, ...font.hero, textTransform: "uppercase" }}>Done</Text>
            )}
            {under ? <Text style={{ color: top.text, fontFamily: fonts.medium, ...font.small }}>{under}</Text> : null}
            <Text style={{ color: top.text, fontFamily: fonts.italic, ...font.body, paddingTop: space.xs }}>{quip}</Text>
          </>
        )}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: space.m }} showsVerticalScrollIndicator={false}>
        {!nothing && changes.length > 0 ? (
          <EndPart title="Next time" wash={END_WASH}>
            {moved.map((c, i) => (
              <EndRow key={`${c.name}:${i}`} mark={c.way === "up" ? "up" : "down"} name={fullName(c.name)} from={c.from} to={c.to}
                label={`${fullName(c.name)}: ${c.way === "up" ? "up" : "down"} from ${c.from} to ${c.to} next time`} />
            ))}
            {same > 0 ? (
              <EndRow mark="same" quiet name={moved.length > 0 ? `${same} ${same === 1 ? "other stays" : "others stay"} the same` : same === 1 ? "The same again" : `All ${same} stay the same`} />
            ) : null}
          </EndPart>
        ) : null}

        {!nothing && bests.length > 0 ? (
          <EndPart title="Best today">
            {bests.map((b) => (
              <EndRow key={b.name} mark="best" name={b.name} from={b.from} to={b.to} label={`${b.name}: ${b.to}, your best. Before: ${b.from}`} />
            ))}
          </EndPart>
        ) : null}

        {left.length > 0 && !nothing ? (
          <EndPart title="You skipped">
            <View style={{ gap: space.s, paddingTop: space.xs }}>
              {left.map((i) => (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={`${fullName(cardName(state, i))}, skipped. Go back to it`}
                  onPress={() => setState((s) => goToCard(s, i))}
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: space.m,
                    minHeight: 48,
                    paddingHorizontal: space.l,
                    borderRadius: radii.button,
                    borderCurve: "continuous",
                    // The card's own colour, whole: not done, and whose it is.
                    backgroundColor: FAMILY[itemFamily(items[i])].mark,
                    borderWidth: TRACK.edge,
                    borderColor: TEMPO.ink,
                    opacity: pressed ? dimmed.pressed : 1,
                  })}
                >
                  <WholeText style={{ flex: 1, color: TEMPO.ink, fontFamily: fonts.semibold, ...font.body }}>{fullName(cardName(state, i))}</WholeText>
                  <Icon name="back" size={15} color={TEMPO.ink} />
                </Pressable>
              ))}
            </View>
          </EndPart>
        ) : null}
      </ScrollView>

      <View style={{ paddingHorizontal: space.l, paddingBottom: space.xl, paddingTop: space.s }}>
        <Button
          kind="primary"
          // In the card's own ink, not its clay pressed deeper: the one button here was the quietest thing on it.
          fill={colors.text}
          onFill={colors.ground}
          size="large"
          // The same words whatever was skipped: a workout ended is a workout done.
          label={nothing ? "End without training" : "That's a wrap"}
          onPress={onFinish}
        />
      </View>
    </View>
  );
}

/** How much lighter the end card's first part is than its foot. */
const END_WASH = 0.42;
/** The mark at the head of an end card's row. */
const END_MARK = 22;

/** A part of the end card: a small heading and its rows, on a band from edge to edge. */
function EndPart({ title, wash = 0, children }: PropsWithChildren<{ title: string; wash?: number }>) {
  const colors = useColors();
  return (
    <View style={{ paddingHorizontal: space.xl, paddingTop: space.m, paddingBottom: space.s }}>
      {wash > 0 ? <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, backgroundColor: TEMPO.foot, opacity: wash }} /> : null}
      <Text ui accessibilityRole="header" style={{ color: colors.text, opacity: 0.7, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>{title}</Text>
      {children}
    </View>
  );
}

/**
 * A row of the end card: a round mark (up in green, down in red, the same
 * as a ring, a best in ink), the name, and at its end what it was, quiet,
 * then what it is now, bold.
 */
function EndRow({ mark, name, from, to, quiet, label }: { mark: "up" | "down" | "same" | "best"; name: string; from?: string; to?: string; quiet?: boolean; label?: string }) {
  const colors = useColors();
  // "10 kg per hand" to "9 kg per hand" is said "10" then "9 kg per hand": the unit once.
  const unit = (x?: string) => x?.replace(/^\S+/, "");
  const was = from && unit(from) === unit(to) ? from.split(" ")[0] : from;
  const fill = mark === "up" ? MOVE.up : mark === "down" ? MOVE.down : mark === "best" ? TEMPO.ink : undefined;
  return (
    <View accessible accessibilityLabel={label ?? name} style={{ flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 44, paddingVertical: space.xs }}>
      <View style={{ width: END_MARK, height: END_MARK, borderRadius: END_MARK / 2, alignItems: "center", justifyContent: "center", backgroundColor: fill, borderWidth: fill ? 0 : TRACK.hollow, borderColor: colors.text, opacity: quiet ? 0.7 : 1 }}>
        {mark === "up" || mark === "down" ? (
          <View style={{ transform: [{ rotate: mark === "up" ? "-90deg" : "90deg" }] }}>
            <Icon name="forward" size={13} color={TEMPO.onInk} />
          </View>
        ) : mark === "best" ? (
          <Icon name="check" size={13} color={TEMPO.onInk} />
        ) : null}
      </View>
      <WholeText style={{ flex: 1, color: colors.text, opacity: quiet ? 0.7 : 1, fontFamily: fonts.medium, ...font.body }}>{name}</WholeText>
      {was ? <Text style={{ color: colors.text, opacity: 0.6, fontFamily: fonts.regular, ...font.small, fontVariant: ["tabular-nums"] }}>{was}</Text> : null}
      {to ? <Text style={{ color: colors.text, fontFamily: fonts.bold, ...font.body, fontVariant: ["tabular-nums"] }}>{to}</Text> : null}
    </View>
  );
}

/** A workout just finished, for the moment after Finish: see `FinishMoment`. */
type Moment = {
  name: string;
  family: Family;
  quip: string;
  mood: FinishedMood;
  numbers: { minutes: number | null; sets: number; up: number };
  /** Lifts whose weight step was learned this time: see `stepsLearned`. */
  steps: { name: string; step: string }[];
};
/** Set as Finish is pressed, cleared as the moment closes. */
let justDone: Moment | null = null;

/**
 * The moment after Finish: the workout is in, and this says so before Today
 * moves on to the next one, so the next one never reads as "now?". The
 * whole screen in the workout's colour: "Done.", Klay's word on how it went,
 * three numbers, and the week so far. It arrives a line at a time, and Close
 * goes to Today, which says you have trained today.
 */
function FinishMoment({ moment }: { moment: Moment }) {
  return (
    <Field family={moment.family}>
      <FinishMomentBody moment={moment} />
    </Field>
  );
}

function FinishMomentBody({ moment }: { moment: Moment }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { state } = useSession();
  const still = useReduceMotion();
  useEffect(() => {
    haptic.done();
  }, []);
  const week = workoutsThisWeek(state);
  const { minutes, sets, up } = moment.numbers;
  const numbers = [
    minutes !== null ? { value: minutes, label: "min" } : null,
    sets > 0 ? { value: sets, label: sets === 1 ? "set" : "sets" } : null,
    up > 0 ? { value: up, label: "going up" } : null,
  ].filter((n): n is { value: number; label: string } => n !== null);
  // A line at a time, each a beat after the last; with Reduce Motion, a fade.
  const arrive = (i: number) =>
    (still ? FadeIn : FadeInDown).duration(duration.base).delay(i * 90);
  const close = () => {
    justDone = null;
    router.replace("/");
  };
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.ground,
        paddingTop: insets.top + space.xxl,
        paddingHorizontal: space.xl,
        paddingBottom: insets.bottom + space.xl,
        justifyContent: "space-between",
      }}
    >
      <View style={{ gap: space.xl }}>
        <Reanimated.View entering={arrive(0)} style={{ gap: space.s }}>
          <Text ui style={{ color: colors.text, opacity: 0.75, fontSize: font.caption.fontSize, fontWeight: "600" }}>
            {moment.name}
          </Text>
          <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.display, ...font.hero }}>
            Done.
          </Text>
        </Reanimated.View>
        {moment.mood !== "done" ? (
          <Reanimated.View entering={arrive(1)}>
            <Text style={{ color: colors.text, fontFamily: fonts.voice, ...font.heading }}>{moment.quip}</Text>
          </Reanimated.View>
        ) : null}
        {numbers.length > 0 ? (
          <Reanimated.View entering={arrive(2)} style={{ flexDirection: "row", gap: space.xl, paddingTop: space.s }}>
            {numbers.map((n) => (
              <View key={n.label} accessible accessibilityLabel={`${n.value} ${n.label}`} style={{ gap: space.xxs }}>
                <Text style={{ color: colors.text, fontFamily: fonts.displayBold, ...font.display, fontVariant: ["tabular-nums"] }}>
                  {n.value}
                </Text>
                <Text style={{ color: colors.text, opacity: 0.85, fontFamily: fonts.regular, ...font.body }}>{n.label}</Text>
              </View>
            ))}
          </Reanimated.View>
        ) : null}
        <Reanimated.View entering={arrive(3)} style={{ borderTopWidth: 1, borderTopColor: colors.line, paddingTop: space.m }}>
          <Text style={{ color: colors.text, fontFamily: fonts.regular, ...font.lead }}>
            This week: {week} {week === 1 ? "workout" : "workouts"}.
          </Text>
          {/* You set another weight than the one offered: said once, as it is learned. */}
          {moment.steps.map((l) => (
            <Text key={l.name} style={{ color: colors.text, opacity: 0.85, fontFamily: fonts.regular, paddingTop: space.s, ...font.body }}>
              {`${fullName(l.name)} now goes up ${l.step} at a time, as you set it. Change it under Exercises.`}
            </Text>
          ))}
        </Reanimated.View>
      </View>
      <Button kind="primary" fill={colors.text} onFill={colors.ground} size="large" label="Close" onPress={close} />
    </View>
  );
}


function Finished({
  hasSession,
  onCard,
}: {
  hasSession: boolean;
  /** Drawn as the deck's last card. */
  onCard?: boolean;
}) {
  const { state, setState } = useSession();
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  // What is left, said plainly and never asked about: leaving early counts.
  const left = onCard
    ? (state.active?.items ?? []).map((_, i) => i).filter((i) => cardMark(state, i) === "todo")
    : [];

  // How it went, before the session is committed and gone.
  const t = sessionTally(state);
  const scored = t.hit + t.miss + t.drop;
  const mood: FinishedMood =
    t.lifts === 0
      ? "done"
      : t.unfinished * 2 >= t.lifts
        ? "partial"
        : t.drop > 0 || t.miss > t.hit
          ? "rough"
          : t.miss > 0 || t.unfinished > 0
            ? "mixed"
            : "perfect";
  const quip = pickLine(FINISHED_LINES[mood], String(state.active?.startedAt ?? ""));
  const nextUp = nextAfterSession(state);
  // How long it has taken, from the first thing logged: the clock that says
  // how long this workout is next time (`workoutPace`).
  const took = state.active?.beganAt !== undefined ? sessionNumbers(state).minutes : null;
  const facts = [
    scored > 0 ? `${t.hit} of ${scored} ${scored === 1 ? "lift" : "lifts"} done with every rep.` : null,
    t.drop > 0 ? `${t.drop} ${t.drop === 1 ? "lift goes" : "lifts go"} back a step next time.` : null,
    t.reload > 0 ? `${t.reload} ${t.reload === 1 ? "lift starts" : "lifts start"} the climb again next time.` : null,
    // Tomorrow's workout is tomorrow's business; only the full screen says it.
    !onCard && nextUp ? `Next up: ${nextUp.name || "Untitled"}.` : null,
  ].filter(Boolean);

  const close = () => {
    const items = state.active?.items ?? [];
    const trained = onCard && hasSession && !(items.length > 0 && left.length === items.length);
    if (trained) {
      // Finished for real: the moment after it, said before the session is
      // committed and gone (see `FinishMoment`). Today comes after it.
      const w = currentWorkout(state);
      justDone = { name: dayName(w.name) || "Workout", family: workoutFamily(state, w), quip, mood, numbers: sessionNumbers(state), steps: stepsLearned(state) };
      setState((s) => finishWorkout(s));
      return;
    }
    if (hasSession) setState((s) => finishWorkout(s));
    router.replace("/");
  };

  if (onCard) {
    const items = state.active?.items ?? [];
    return (
      <Field family={workoutFamily(state, currentWorkout(state))}>
        <EndCard
          family={workoutFamily(state, currentWorkout(state))}
          left={left}
          nothing={items.length > 0 && left.length === items.length}
          quip={quip}
          minutes={took}
          // Against what Today said only when all of it was done: a part of it was never planned at that.
          planned={left.length === 0 ? workoutMinutes(state, currentWorkout(state)) : null}
          sets={sessionNumbers(state).sets}
          changes={changesNextTime(state)}
          bests={bestsToday(state)}
          onFinish={close}
        />
      </Field>
    );
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "space-between",
        backgroundColor: colors.bg,
        paddingTop: insets.top + 90,
        paddingHorizontal: space.xl,
        // The floating bar sits over the foot of the screen; clear it.
        paddingBottom: barSpace + space.l,
      }}
    >
      <Column style={{ gap: space.m }}>
        <Text style={{ color: colors.text, fontFamily: fonts.display, ...font.hero }}>
          Done.
        </Text>
        {hasSession ? (
          <>
            <Text
              style={{
                color: mood === "perfect" ? colors.rise : colors.text,
                fontFamily: fonts.italic,
                ...font.title,
              }}
            >
              {quip}
            </Text>
            <Text style={{ color: colors.muted, fontFamily: fonts.regular, ...font.lead }}>
              {facts.join(" ")}
            </Text>
          </>
        ) : null}
      </Column>
      <Column>
        <Action label="Close" fill onPress={close} />
      </Column>
    </View>
  );
}
