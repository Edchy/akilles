import type { PropsWithChildren, ReactNode } from "react";
import { Modal, Platform, Pressable, ScrollView, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  SafeAreaProvider,
  initialWindowMetrics,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Text } from "@/components/text";

import { Plain } from "@/components/field";
import { Column } from "@/components/screen";
import { Icon } from "@/components/icon";
import { BackButton, Button, LinkButton } from "@/components/buttons";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import { colors, radii, font, space, dimmed } from "@/constants/theme";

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
}>) {
  const reduce = useReduceMotion();
  const scroll = (
        <ScrollView
          key={scrollKey}
          scrollEnabled={scrollEnabled}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          // Keeps a field low in the sheet — a note under the weight — above the keyboard.
          automaticallyAdjustKeyboardInsets
          contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.xxxl }}
        >
          <Column>{children}</Column>
        </ScrollView>
  );
  const body = page ?? (
    <View style={{ flex: 1, backgroundColor: background, display: over ? "none" : "flex" }}>
        <Column
          style={{
            flexDirection: onBack ? "column" : "row",
            alignItems: onBack ? "stretch" : "center",
            gap: onBack ? space.s : space.m,
            paddingHorizontal: space.xl,
            paddingTop: full ? space.s : space.l,
            paddingBottom: space.s,
          }}
        >
          {onBack ? <BackButton onPress={onBack} /> : null}
          <Text style={{ flex: onBack ? undefined : 1, color: colors.text, fontSize: onBack ? font.heading.fontSize : font.lead.fontSize, fontWeight: "700" }}>
            {title}
          </Text>
          {onBack ? null : <Pressable
            accessibilityRole="button"
            onPress={onClose}
            hitSlop={8}
            style={({ pressed }) => ({
              justifyContent: "center",
              minHeight: 44,
              paddingHorizontal: space.xs,
              opacity: pressed ? dimmed.pressedText : 1,
            })}
          >
            <Text ui
              style={{
                color: closeLabel === "Done" ? colors.text : colors.muted,
                fontSize: font.small.fontSize,
                fontWeight: "700",
              }}
            >
              {closeLabel}
            </Text>
          </Pressable>}
        </Column>
        {scroll}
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
 * apart. Put groups in a column `space.xxl` apart.
 */
export function Section({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.m }}>
      {label ? <SectionLabel>{label}</SectionLabel> : null}
      {children}
    </View>
  );
}

/** A small heading over a group in a sheet. */
export function SectionLabel({ children }: { children: string }) {
  return (
    <Text
      ui
      style={{
        color: colors.muted,
        fontSize: font.caption.fontSize,
        fontWeight: "600",
      }}
    >
      {children}
    </Text>
  );
}

/**
 * Long enough for one sheet to slide away before the next opens. iOS will
 * not show a sheet over one that is still leaving.
 */
export const SHEET_SWAP_MS = 450;

/** A full-width action at the foot of a sheet. */
export function BigButton({
  label,
  danger,
  quiet,
  disabled,
  onPress,
}: {
  label: string;
  /** The second tap of a removal. */
  danger?: boolean;
  /** The first tap of a removal. */
  quiet?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Button label={label} kind={danger ? "danger" : quiet ? "remove" : "primary"} disabled={disabled} onPress={onPress} />
  );
}

/** A quiet way out: "Cancel", "Keep it". Centred under the action it undoes. */
export function TextButton({ label, onPress, disabled = false }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <LinkButton kind="quiet" label={label} disabled={disabled} onPress={onPress} />;
}

/**
 * A tappable row that opens something: a name, one detail, a chevron. Large
 * on the Plan lists themselves; standard inside a sheet.
 */
export function OpenRow({
  title,
  detail,
  tag,
  large,
  muted,
  dropdown = false,
  onPress,
}: {
  title: string;
  detail?: string;
  /** A short marker on the right, like "Next". */
  tag?: string;
  large?: boolean;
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
        flexDirection: "row",
        alignItems: "center",
        gap: space.m,
        minHeight: large ? 84 : 64,
        paddingHorizontal: large ? space.xl : space.l,
        paddingVertical: space.m,
        borderRadius: large ? radii.card : radii.row,
        borderCurve: "continuous",
        backgroundColor: colors.surface,
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      <View style={{ flex: 1, gap: space.xs }}>
        <Text
          style={{
            color: muted ? colors.muted : colors.text,
            fontSize: large ? font.lead.fontSize : font.body.fontSize,
            fontWeight: large ? "700" : "600",
          }}
        >
          {title}
        </Text>
        {detail ? (
          <Text ui style={{ color: colors.faint, fontSize: large ? font.caption.fontSize : font.caption.fontSize }}>{detail}</Text>
        ) : null}
      </View>
      {tag ? (
        <Text
          style={{
            color: colors.rise,
            fontSize: font.small.fontSize,
            fontStyle: "italic",
          }}
        >
          {tag}
        </Text>
      ) : null}
      <View style={dropdown ? { transform: [{ rotate: "90deg" }] } : undefined}>
        <Icon name="open" size={large ? 15 : 13} color={colors.faint} />
      </View>
    </Pressable>
  );
}
