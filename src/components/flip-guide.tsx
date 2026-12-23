import {
  createContext,
  useCallback,
  useRef,
  useContext,
  useState,
  useEffect,
  useLayoutEffect,
  type ReactNode,
} from "react";
import {
  Platform,
  Pressable,
  ScrollView as WebScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type ViewStyle,
} from "react-native";
import { ScrollView as NativeScrollView, type GestureType } from "react-native-gesture-handler";
import { GuideInstructions, GuidePicture } from "@/components/guide";
import { Numeral } from "@/components/numeral";
import { guideFor } from "@/data/guides";
import { fullName } from "@/lib/exercise-name";
import { ComboGuide } from "@/components/combo";
import { Segments } from "@/components/segments";
import { useCardActive } from "@/components/card-context";
import { Plain } from "@/components/field";
import { duration } from "@/constants/motion";
import Animated, {
  type SharedValue,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { Family } from "@/data/families";
import { Lane } from "@/components/lane";
import { mobilityArt } from "@/components/clay";
import { Text } from "@/components/text";
import { type CardTone, colors, fonts, font, PICTURE_WHITE, space, radii, touch, dimmed, stroke, TEMPO, FAMILY, cardGround, cardBand, kicker, slant } from "@/constants/theme";
import { ExerciseTitle } from "@/components/exercise-title";
import { ExerciseDetails } from "@/components/exercise-details";
import { exerciseDetails } from "@/data/exercise-details";
import { byId, comboMoves } from "@/data/exercises";
import { haptic } from "@/lib/haptics";
import { useReduceMotion } from "@/lib/use-reduce-motion";

export type FlipMode = "button" | "surface";

export function FlipAction({ label, onPress, family = "mobility" }: { label: string; onPress: () => void; /** The card it is on: its words are that card's colour. */ family?: Family }) {
  // A lane in mobility's own colour, on the card's ink dock (23 December 2026; it was an ink pill).
  const ink = TEMPO.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={(e) => {
        e.stopPropagation();
        haptic.tick();
        onPress();
      }}
      style={({ pressed }) => ({ opacity: pressed ? dimmed.pressed : 1 })}
    >
      {/* A solid pill of ink (23 December 2026; it was a slanted lane): the card's one big button. */}
      <View style={{ minHeight: touch.row, minWidth: 148, paddingHorizontal: space.l, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s, borderRadius: radii.pill, backgroundColor: ink }}>
        {label === "Guide" ? (
          <Svg
            width={22}
            height={22}
            viewBox="0 0 24 24"
            fill="none"
            stroke={cardGround(family)}
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d="M6 9V4Q6 2 8 2H16Q18 2 18 4V9M6 18V20Q6 22 8 22H16Q18 22 18 20V18M3 10C-4 17 26 17 21 10L19 8M10 12L14 15L10 18" />
          </Svg>
        ) : null}
        <Text style={{ ...font.heading, fontFamily: fonts.card, color: cardGround(family) }}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const ScrollView = Platform.OS === "web" ? WebScrollView : NativeScrollView;

export const GuideScroll = createContext<{
  setReading: (open: boolean) => void;
  pull: React.RefObject<GestureType | undefined>;
  offset: SharedValue<number>;
  bodyTop: SharedValue<number>;
} | null>(null);

type GuideDetails = {
  id: string;
  title?: string;
  movementName?: string;
  bottomInset?: number;
  cue?: string;
  /** A combo's card: the page its guide opens at, and the reps of each move. */
  comboAt?: number;
  reps?: number;
  /** The card's family and the small capitals over its name, so the back's head is the front's. */
  family?: CardTone;
  kicker?: string;
  /** Where you are on the front, said at the back's foot: "Set 1 of 3". */
  status?: string;
  onClose: () => void;
};

type TapTarget = { current: (() => void) | null };
const FrontTap = createContext<TapTarget | null>(null);

// The routine menu lives above the move stack. Resolve the current move
// when the option is pressed, just as a tap on the card does.
export function useOpenCardGuide() {
  const target = useContext(FrontTap);
  return useCallback(() => target?.current?.(), [target]);
}

// Gesture-handler controls (especially the set circles) can complete a
// native tap without claiming React Native's parent press responder.
export const CardControl = createContext<(() => void) | undefined>(undefined);

// The scroll view can release a touch inside the same card after a drag.
// Only a short stationary press outside a nested control turns the card.
function TapFace({ children, onTap, inScroll }: { children: ReactNode; onTap: () => void; inScroll?: boolean }) {
  const blocked = useRef(false);
  const mark = useCallback(() => {
    blocked.current = true;
  }, []);
  const start = useRef({ x: 0, y: 0, moved: false });
  return (
    <CardControl.Provider value={mark}>
      <Pressable
        onStartShouldSetResponderCapture={() => {
          blocked.current = false;
          return false;
        }}
        accessible={false}
        focusable={false}
        style={inScroll ? { flexGrow: 1, padding: space.l, gap: space.l } : { flex: 1 }}
        onTouchStart={({ nativeEvent: e }) => {
          start.current = { x: e.pageX, y: e.pageY, moved: false };
        }}
        onTouchMove={({ nativeEvent: e }) => {
          const point = start.current;
          if (Math.hypot(e.pageX - point.x, e.pageY - point.y) > 8) point.moved = true;
        }}
        onLongPress={() => {
          start.current.moved = true;
        }}
        onPress={(event) => {
          // Browser clicks from native gesture buttons can bubble after
          // the touch responder has already been released.
          if (Platform.OS === "web") {
            const target = event.target as unknown as Element;
            if (target.closest?.('button, input, textarea, a, [role="button"], [role="radio"], [role="tab"]'))
              return;
          }
          if (!blocked.current && !start.current.moved) onTap();
        }}
      >
        {children}
      </Pressable>
    </CardControl.Provider>
  );
}

/** The family's mark by the kicker: a track stripe, as on the front. */
const MARK = { width: 22, height: 9 } as const;

const DeckGuide = createContext<((guide: GuideDetails | null) => void) | null>(null);

// The outline and ground belong to the rotating faces. Only the deck's
// position and swipe transform live outside this component.
export function FlipCard({ children }: { children: ReactNode }) {
  const [guide, setGuide] = useState<GuideDetails | null>(null);
  const target = useRef<(() => void) | null>(null);
  return (
    <DeckGuide.Provider value={setGuide}>
      <TurningCard guide={guide} framed>
        <FrontTap.Provider value={target}>
          <TapFace onTap={() => target.current?.()}>{children}</TapFace>
        </FrontTap.Provider>
      </TurningCard>
    </DeckGuide.Provider>
  );
}

// Each move owns its timer and guide state. Present its guide on the
// enclosing workout card, or locally in the standalone comparison.
export function FlipGuide({
  children,
  onOpen,
  open,
  id,
  title,
  movementName,
  bottomInset,
  cue,
  comboAt,
  reps,
  family,
  kicker: kick,
  status,
  onClose,
}: GuideDetails & { children: ReactNode; open: boolean; onOpen?: () => void }) {
  const present = useContext(DeckGuide);
  const target = useContext(FrontTap);
  useLayoutEffect(() => {
    if (!target || !onOpen) return;
    target.current = onOpen;
    return () => {
      target.current = null;
    };
  }, [target, onOpen]);
  const close = useRef(onClose);
  useLayoutEffect(() => {
    close.current = onClose;
  }, [onClose]);
  useLayoutEffect(() => {
    if (!present || !open) return;
    present({ id, title, movementName, bottomInset, cue, comboAt, reps, family, kicker: kick, status, onClose: () => close.current() });
    return () => present(null);
  }, [present, open, id, title, movementName, bottomInset, cue, comboAt, reps, family, kick, status]);

  if (present) return <View style={{ flex: 1 }}>{children}</View>;
  return (
    <TurningCard guide={open ? { id, title, movementName, bottomInset, cue, comboAt, reps, family, kicker: kick, status, onClose } : null}>
      {children}
    </TurningCard>
  );
}

function TurningCard({
  guide,
  children,
  framed,
}: {
  guide: GuideDetails | null;
  children: ReactNode;
  framed?: boolean;
}) {
  const open = !!guide;
  const [tab, setTab] = useState<"steps" | "details">("steps");
  const [retained, setRetained] = useState<GuideDetails | null>(null);

  const reduce = useReduceMotion();
  const turn = useSharedValue(Number(open));

  // Keep the outgoing face alive through the turn, then release its player.
  useEffect(() => {
    if (guide) {
      setRetained(guide);
      return;
    }
    if (!retained) return;
    const timer = setTimeout(
      () => {
        setRetained(null);
        setTab("steps");
      },
      reduce ? 0 : duration.base + duration.press,
    );
    return () => clearTimeout(timer);
  }, [guide, retained, reduce]);

  useLayoutEffect(() => {
    turn.value = reduce
      ? Number(open)
      : withTiming(Number(open), {
          duration: duration.base,
          easing: Easing.bezier(0.32, 0.08, 0.24, 1),
        });
  }, [open, reduce, turn]);

  const front = useFace(turn, 0);
  const back = useFace(turn, 1);
  const details = guide ?? retained;
  return (
    // Keep each 3D transform in its own native parent. A coplanar sibling
    // can otherwise occlude the receding half of the card on iOS.
    <View collapsable={false} style={{ flex: 1 }}>
      <View
        collapsable={false}
        pointerEvents={open ? "none" : "auto"}
        aria-hidden={open}
        style={StyleSheet.absoluteFill}
      >
        <Animated.View collapsable={false} style={[styles.face, front]}>
          {children}
        </Animated.View>
      </View>
      {details && (
        <View
          collapsable={false}
          pointerEvents={open ? "auto" : "none"}
          aria-hidden={!open}
          style={StyleSheet.absoluteFill}
        >
          <Animated.View
            collapsable={false}
            style={[styles.face, framed && styles.frame, { backgroundColor: details.family ? cardGround(details.family) : PICTURE_WHITE }, back]}
          >
            <GuideBack {...details} open={open} tab={tab} setTab={setTab} />
            {framed ? <View pointerEvents="none" style={styles.outline} /> : null}
          </Animated.View>
        </View>
      )}
    </View>
  );
}

/** How much of the back's scrolling room the picture takes: the rest shows the first of the words. */
const PICTURE_SHARE = 0.7;

function GuideBack({
  id,
  title,
  movementName,
  bottomInset = 0,
  cue,
  comboAt,
  reps,
  family,
  kicker: kick,
  status,
  onClose,
  open,
  tab,
  setTab,
}: GuideDetails & {
  open: boolean;
  tab: "steps" | "details";
  setTab: (tab: "steps" | "details") => void;
}) {
  const active = useCardActive();
  const whole = byId(id);
  // A combo's back is its own guide: how a combo goes, then a page a move.
  const combo = whole?.combo ? whole : undefined;
  const [comboPage, setComboPage] = useState(comboAt ?? 0);
  // Which step the band shows; back to the first when another exercise turns over.
  const [stepAt, setStepAt] = useState(0);
  // How tall the back is: the picture takes nearly all of it.
  const [box, setBox] = useState(0);
  useEffect(() => setStepAt(0), [id]);
  // A combo opened from one of its moves shows that move.
  useEffect(() => {
    if (open && comboAt !== undefined) setStepAt(Math.max(0, comboAt - 1));
  }, [open, comboAt]);
  useEffect(() => {
    if (open) setComboPage(comboAt ?? 0);
  }, [open, comboAt]);
  const data = exerciseDetails(id, whole);
  const deck = useContext(GuideScroll);
  // Steps stays mounted when switching tabs, so restore its scroll position.
  const stepsY = useRef(0);
  const [webAtTop, setWebAtTop] = useState(true);
  // Let the browser scroll upward swipes, reserving downward pulls at the top.
  const webPan =
    Platform.OS === "web" && deck && webAtTop ? ({ touchAction: "pan-down" } as ViewStyle) : undefined;
  useLayoutEffect(() => {
    if (!deck || !open) return;
    deck.setReading(true);
    return () => deck.setReading(false);
  }, [deck, open]);
  useLayoutEffect(() => {
    if (!deck || !open) return;
    const offset = combo ? stepsY.current : 0;
    deck.offset.value = offset;
    if (Platform.OS === "web") setWebAtTop(offset <= 1);
  }, [deck, open, tab]);
  const scrollProps = {
    ...(Platform.OS === "web" ? {} : { waitFor: deck?.pull }),
    scrollEventThrottle: 16,
    onLayout: ({ nativeEvent }: LayoutChangeEvent) => {
      if (deck && open && nativeEvent.layout.height > 0) deck.bodyTop.value = nativeEvent.layout.y;
    },
  };
  // The name and the switch at the top, where they stay; under them the
  // picture, then the words, scrolling together (23 December 2026, night).
  // The picture takes a share of the card, not all of it, so the first
  // words show under it and say there is more. (For an hour it filled the
  // card, with the switch as two words at its foot: the user found that
  // terrible, and the switch lost.)
  const moves = combo ? comboMoves(combo) : [];
  const at = Math.min(stepAt, Math.max(0, moves.length - 1));
  const details = tab === "details";
  const multi = family === "ladder" || family === "combo";
  return (
    <Plain>
      <View style={{ flex: 1, backgroundColor: multi ? cardGround(family) : PICTURE_WHITE }}>
      <View style={{ paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.m, gap: space.s }}>
        <TapFace onTap={onClose}>
          <View>
            <Text ui style={{ color: colors.text, ...kicker }}>{kick ? `${kick} · how to` : "How to"}</Text>
            <Text style={{ color: colors.text, fontFamily: fonts.card, ...font.heading }}>{title ?? movementName ?? ""}</Text>
          </View>
        </TapFace>
        <Segments
          options={[{ value: "steps", label: "Instructions" }, { value: "details", label: "About it" }]}
          value={tab}
          onChange={(v) => setTab(v as "steps" | "details")}
        />
      </View>
      <ScrollView
        {...scrollProps}
        onLayout={(e: LayoutChangeEvent) => {
          setBox(e.nativeEvent.layout.height);
          scrollProps.onLayout(e);
        }}
        onScroll={(e) => {
          if (!deck || !open) return;
          deck.offset.value = e.nativeEvent.contentOffset.y;
          if (Platform.OS === "web") setWebAtTop(e.nativeEvent.contentOffset.y <= 1);
        }}
        style={[{ flex: 1 }, webPan]}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: bottomInset + space.l }}
        nestedScrollEnabled
        canCancelContentTouches
      >
        {details ? null : (
          <TapFace inScroll onTap={onClose}>
            {/* The picture: a share of what is left, so the first words are in sight under it. */}
            <View style={{ height: Math.round(box * PICTURE_SHARE), marginBottom: space.m, ...(multi ? { marginHorizontal: space.l, borderRadius: radii.corner, overflow: "hidden" } : null) }}>
              <GuidePicture key={combo ? moves[at]?.id : id} id={combo ? (moves[at]?.id ?? id) : id} picture={combo ? undefined : movementName ? mobilityArt(id) : id} paused={!active || !open} />
            </View>
          </TapFace>
        )}
        <View style={{ paddingHorizontal: space.l, gap: space.m }}>
          {details ? (
            <ExerciseDetails data={data} />
          ) : combo ? (
            <ComboGuide exercise={combo} reps={reps ?? 0} at={at + 1} onAt={(page) => setStepAt(Math.max(0, page - 1))} paused={!active || !open} />
          ) : guideFor(id) ? (
            <GuideInstructions key={`steps:${id}`} id={id} plain />
          ) : (
            <Text style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>{cue ?? "No guide for this one yet."}</Text>
          )}
        </View>
      </ScrollView>
      </View>
    </Plain>
  );
}

// Both sides share a pivot and a clock, including on a quick reversal.
function useFace(turn: SharedValue<number>, side: 0 | 1) {
  return useAnimatedStyle(() => {
    const t = turn.value;
    return {
      // Fade only the thin edge. This also covers nested Android views
      // whose children can otherwise draw through their reversed parent.
      opacity: Math.max(0, Math.min(1, (0.5 - Math.abs(t - side)) * 16)),
      transform: [
        { perspective: 2300 },
        { scale: 1 - 0.18 * Math.sin(Math.PI * t) },
        { rotateY: `${(side - t) * 180}deg` },
      ],
    };
  });
}

const styles = StyleSheet.create({
  face: { ...StyleSheet.absoluteFill, backfaceVisibility: "hidden" },
  frame: { borderRadius: radii.hair, borderCurve: "continuous", overflow: "hidden" },
  outline: {
    ...StyleSheet.absoluteFill,
    borderRadius: radii.hair,
    borderCurve: "continuous",
    borderWidth: stroke.ink,
    borderColor: TEMPO.ink,
  },
  // The front's name: condensed capitals, the same size (`TITLE_SIZE` in the workout).
});
