import { useEffect, type PropsWithChildren, type ReactNode } from "react";
import { Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import {
  SafeAreaProvider,
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Text } from "@/components/text";

import { Plain } from "@/components/field";
import { Column } from "@/components/screen";
import { Icon } from "@/components/icon";
import { PageGround } from "@/components/filter-row";
import { BackButton, Button, LinkButton } from "@/components/buttons";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import { colors, radii, font, space, dimmed, touch, kicker, fonts, rowBox, iconSize, stroke } from "@/constants/theme";

/** The dimming behind a short drawer. */
const SCRIM = "rgba(23, 25, 20, 0.45)";

/**
 * A native iOS sheet for picking from a list mid-workout.
 *
 * Lists used to open inline, which pushed the circles down and off the
 * screen. A sheet slides over the workout instead, so nothing underneath
 * moves; swipe it down or press Cancel to leave without choosing.
 */
export function Sheet({
  visible,
  embedded = false,
  page,
  onBack,
  title,
  onClose,
  closeLabel = "Cancel",
  scrollEnabled = true,
  scrollKey,
  swipeToDismiss = true,
  full = false,
  background = colors.bg,
  over,
  foot,
  short = false,
  children,
}: PropsWithChildren<{
  visible: boolean;
  /** A page inside an existing modal, with no modal of its own. */
  embedded?: boolean;
  /** A child page replaces the header and body while this modal stays mounted. */
  page?: ReactNode;
  onBack?: () => void;
  title: string;
  onClose: () => void;
  /** "Done" where edits apply as you make them; "Cancel" where you are picking. */
  closeLabel?: string;
  /** Frozen while a row inside is being dragged, or the drag scrolls the sheet. */
  scrollEnabled?: boolean;
  /** Reset scrolling when the sheet changes between a list, guide and settings. */
  scrollKey?: string;
  /** Let iOS dismiss this sheet with a downward swipe. */
  swipeToDismiss?: boolean;
  /**
   * Cover the whole screen. For a sheet with rows you drag: iOS's page sheet
   * has a swipe-down of its own that takes a vertical drag over once the
   * scroll is frozen, and the row is dropped. A full screen has none.
   */
  full?: boolean;
  /** The sheet's ground, when not the page's sand: the how-to's is the pictures' own white. */
  background?: string;
  /**
   * A page laid over the sheet — an exercise looked at before it is picked —
   * with the sheet kept as it was underneath: back from it, the list is
   * where you left it, search and scroll and all.
   */
  over?: ReactNode;
  /**
   * The drawer's main button, held at its foot by the thumb whatever is
   * above it (23 December 2026): a drawer's one action is always there.
   */
  foot?: ReactNode;
  /**
   * A drawer as tall as what it holds, at the foot of the screen with the
   * screen dimmed behind it: for a sentence and a button. A tap outside closes it.
   */
  short?: boolean;
}>) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const scroll = (
        <ScrollView
          key={scrollKey}
          scrollEnabled={scrollEnabled}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          // Keeps a field low in the sheet — a note under the weight — above the keyboard.
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{ paddingHorizontal: space.l, paddingBottom: space.xl }}
        >
          <Column><PageGround.Provider value={background}>{children}</PageGround.Provider></Column>
        </ScrollView>
  );
  const body = page ?? (
    <View style={{ flex: short ? undefined : 1, backgroundColor: background, display: over ? "none" : "flex" }}>
        <Column
          style={{
            flexDirection: onBack ? "column" : "row",
            alignItems: onBack ? "stretch" : "center",
            gap: onBack ? space.s : space.m,
            paddingHorizontal: space.l,
            paddingTop: full ? space.s : space.m,
            paddingBottom: space.s,
          }}
        >
          {onBack ? <BackButton onPress={onBack} /> : null}
          {/* The drawer's name, big, in the card's capitals, over a line of ink: one head for every drawer. */}
          <Text accessibilityRole="header" style={{ flex: onBack ? undefined : 1, color: colors.text, fontFamily: fonts.card, ...font.title }}>
            {title}
          </Text>
          {onBack || short ? null : <Pressable
            accessibilityRole="button"
            onPress={onClose}
            hitSlop={touch.slop}
            style={({ pressed }) => ({
              justifyContent: "center",
              minHeight: touch.min,
              paddingHorizontal: space.xs,
              opacity: pressed ? dimmed.pressedText : 1,
            })}
          >
            {/* As big as the name beside it: it is the way out. */}
            <Text style={{ color: colors.text, fontFamily: fonts.card, ...font.heading }}>{closeLabel}</Text>
          </Pressable>}
        </Column>
        {short ? <Column style={{ paddingHorizontal: space.l }}><PageGround.Provider value={background}>{children}</PageGround.Provider></Column> : scroll}
        {foot ? <Column style={{ paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.m + (embedded ? 0 : insets.bottom) }}>{foot}</Column> : null}
    </View>
  );
  // Always the same shape, so the sheet underneath stays mounted as a page
  // comes over it and goes.
  const content = (
    <View style={{ flex: 1 }}>
      {body}
      {over ? <View style={{ flex: 1, backgroundColor: background }}>{over}</View> : null}
    </View>
  );
  if (embedded) return content;
  if (short) return (
    // The dimming fades in on its own; only the drawer slides (it used to
    // ride up with the drawer, which looked wrong).
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} aria-label={title}>
      <Plain>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <View style={{ flex: 1, justifyContent: "flex-end" }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: SCRIM }} />
            <ShortDrawer background={background} onClose={onClose} still={reduce}>{body}</ShortDrawer>
          </View>
        </GestureHandlerRootView>
      </Plain>
    </Modal>
  );
  return (
    <Modal
      visible={visible}
      animationType={reduce ? "fade" : "slide"}
      presentationStyle={full ? "fullScreen" : "pageSheet"}
      allowSwipeDismissal={swipeToDismiss && !full}
      // On iOS this is the swipe down, and the sheet is gone whatever we do:
      // so it closes. Were it to step back, the app would still think the
      // sheet open, and an unseen one would lie over the card and take every
      // tap. Android's back button (and Escape on the web) step back.
      onRequestClose={Platform.OS === "ios" ? onClose : onBack ?? onClose}
      aria-label={title}
    >
      <Plain>
        {/* A modal is its own window: swipes inside it (a row swiped to
            delete) need their own gesture root. */}
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider initialMetrics={initialWindowMetrics}>
            <Clear full={full} background={background}>{content}</Clear>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </Plain>
    </Modal>
  );
}

/** How far a short drawer is pulled down, or how fast, before letting go closes it. */
const PULL = { far: 80, fast: 800, from: 400 };

/**
 * A short drawer's panel: it slides up from the foot, and its handle means
 * what it says: pulled down and let go, it closes; let go early, it
 * springs back.
 */
function ShortDrawer({ background, onClose, still, children }: PropsWithChildren<{ background: string; onClose: () => void; still: boolean }>) {
  const y = useSharedValue(still ? 0 : PULL.from);
  useEffect(() => {
    y.value = still ? 0 : withTiming(0, { duration: 220 });
  }, [still, y]);
  const pull = Gesture.Pan()
    .activeOffsetY(8)
    .onUpdate((e) => { y.value = Math.max(0, e.translationY); })
    .onEnd((e) => {
      if (e.translationY > PULL.far || e.velocityY > PULL.fast) runOnJS(onClose)();
      else y.value = withTiming(0, { duration: 160 });
    });
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  return (
    <GestureDetector gesture={pull}>
      <Animated.View style={[{ backgroundColor: background, borderTopLeftRadius: radii.bar, borderTopRightRadius: radii.bar, overflow: "hidden" }, slide]}>
        <View aria-hidden style={{ alignSelf: "center", marginTop: space.s, width: touch.min, height: space.xs, borderRadius: radii.pill, backgroundColor: colors.text, opacity: dimmed.quiet }} />
        {children}
      </Animated.View>
    </GestureDetector>
  );
}

/**
 * The sheet's body, kept clear of the clock and the notch when it covers the
 * whole screen. Inside a full-screen modal on a phone the measured top can
 * come back as 0, so it never goes below the top the app measured when it
 * started — the same phone, the same notch.
 */
function Clear({ full, background, children }: PropsWithChildren<{ full: boolean; background: string }>) {
  const insets = useSafeAreaInsets();
  const top = full ? Math.max(insets.top, initialWindowMetrics?.insets.top ?? 0) : 0;
  return <View style={{ flex: 1, paddingTop: top, backgroundColor: background }}>{children}</View>;
}

/**
 * A group on a screen or in a sheet: its label, then its rows, `space.m`
 * apart. Put groups in a column `space.l` apart.
 */
export function Section({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.s }}>
      {label ? <SectionLabel>{label}</SectionLabel> : null}
      {children}
    </View>
  );
}

/** A small heading over a group: in a sheet, on a screen, on a card (then in the card's `color`). See `label`. */
export function SectionLabel({ children, color = colors.muted }: { children: string; color?: string }) {
  return (
    <Text ui accessibilityRole="header" style={{ color, ...kicker }}>
      {children}
    </Text>
  );
}

/**
 * Long enough for one sheet to slide away before the next opens. iOS will
 * not show a sheet over one that is still leaving.
 */
export const SHEET_SWAP_MS = 450;

/**
 * A tappable row that opens something: a name, one detail, a chevron. Large
 * on the Plan lists themselves; standard inside a sheet.
 */
export function OpenRow({
  title,
  detail,
  tag,
  mark,
  muted,
  dropdown = false,
  onPress,
}: {
  title: string;
  detail?: string;
  /** A shape or symbol the row starts with. */
  mark?: ReactNode;
  /** A short marker on the right, like "Next". */
  tag?: string;
  /** Something on its way out or not yet yours, like a library entry. */
  muted?: boolean;
  /** Opens a value selector rather than navigating to another page. */
  dropdown?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        ...rowBox,
        backgroundColor: colors.surface,
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      {mark ? <View style={{ width: iconSize.l, alignItems: "center" }}>{mark}</View> : null}
      <View style={{ flex: 1, gap: space.xs }}>
        <Text
          style={{
            color: muted ? colors.muted : colors.text,
            ...font.body,
            fontFamily: fonts.strong,
          }}
        >
          {title}
        </Text>
        {detail ? (
          <Text style={{ color: colors.faint, ...font.caption }}>{detail}</Text>
        ) : null}
      </View>
      {tag ? (
        <Text
          style={{
            color: colors.rise,
            ...font.caption,
            fontStyle: "italic",
          }}
        >
          {tag}
        </Text>
      ) : null}
      <View style={dropdown ? { transform: [{ rotate: "90deg" }] } : undefined}>
        <Icon name="open" size={iconSize.s} color={colors.faint} />
      </View>
    </Pressable>
  );
}
