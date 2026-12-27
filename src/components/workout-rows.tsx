import { createContext, useContext, type ReactNode } from "react";
import { Pressable, View } from "react-native";

import { ROW_GEAR } from "@/components/buttons";
import type { Drag } from "@/components/drag-list";
import { WholeText } from "@/components/fit-text";
import { kindWord, type Pictured } from "@/components/gear-icon";
import { Icon } from "@/components/icon";
import { hasIllustration, Illustration } from "@/components/illustration";
import { Mark } from "@/components/mark";
import { SectionLabel } from "@/components/sheet";
import { Swipe, swipedRecently } from "@/components/swipe";
import { Text, TextInput } from "@/components/text";
import { cardGround, colors, dimmed, font, fonts, iconSize, kicker, mix, PICTURE_WHITE, radii, space, stroke, TEMPO, touch } from "@/constants/theme";
import type { Family } from "@/data/families";
import type { CardFormat } from "@/lib/find-exercise";

/**
 * What a workout's editor and a routine's are both made of: a part, a row, a
 * name to type. Here, in a file of their own, so `modules.tsx` and
 * `routine.tsx` don't have to import each other.
 */

/** What a workout's lines lie on, in its editor: the band of its own card. */
export const RowGround = createContext<string | undefined>(undefined);

/** One part of a workout: its name, small, and what is in it. */
export function Part({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.s }}>
      <SectionLabel color={TEMPO.ink}>{label}</SectionLabel>
      {children}
    </View>
  );
}

/**
 * One thing in a workout. Tap to change it (the › says so), swipe left to
 * remove it — as a workout swipes in Plan. `drag` makes it one you hold and
 * move, and shows the ≡ that says so.
 */
export function Row({
  family,
  format,
  gear,
  picture,
  title,
  detail,
  onPress,
  onRemove,
  drag,
  a11y,
}: {
  /** A stretch's id: its clay picture, small, in a window of the pictures' white, in place of the symbol. */
  picture?: string;
  /** Its type: the row is that colour, so a workout reads at a glance as mostly legs, say. */
  family: Family;
  format?: CardFormat;
  /** A lift's tool, as the symbol the row starts with, in place of the family's shape: the row's colour says the family already. */
  gear?: Pictured | null;
  title: string;
  detail?: string;
  onPress: () => void;
  onRemove: () => void;
  drag?: Drag;
  a11y?: object;
}) {
  const lifted = !!drag?.active;
  const ink = TEMPO.ink;
  const ground = useContext(RowGround);
  // A ruled line of the workout's card (23 December 2026, night; it was a
  // rounded block in the kind's colour): the kind's shape, the name big,
  // what it comes to in small capitals at the end. Lifted to be moved, it
  // takes its kind's colour so it is plain which line is in the hand.
  return (
    <Swipe ground={ground} actions={[{ label: "Remove", onPress: onRemove, destructive: true }]} disabled={lifted} radius={radii.corner}>
      <Pressable
        accessibilityRole="button"
        accessibilityActions={[{ name: "remove", label: "Remove" }]}
        onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === "remove") onRemove(); }}
        {...a11y}
        onPress={() => { if (!swipedRecently()) onPress(); }}
        onLongPress={drag?.start}
        onPressOut={drag?.cancel}
        delayLongPress={250}
        unstable_pressDelay={90}
        style={({ pressed }) => ({
          // Each in its own kind's colour again (23 December 2026, late: all on
          // the card's band, cardio, mobility and lifts were hard to tell apart).
          minHeight: touch.row,
          flexDirection: "row",
          alignItems: "center",
          gap: space.m,
          paddingVertical: space.s,
          paddingHorizontal: space.m,
          borderRadius: radii.corner,
          borderWidth: stroke.ink,
          borderColor: ink,
          backgroundColor: cardGround(family),
          opacity: pressed && !lifted ? dimmed.pressed : 1,
        })}
      >
        {drag ? <Icon name="grip" size={iconSize.s} color={ink} /> : null}
        {picture && hasIllustration(picture) ? (
          <View aria-hidden style={{ width: ROW_WINDOW, height: ROW_WINDOW, alignItems: "center", justifyContent: "center", overflow: "hidden", backgroundColor: PICTURE_WHITE }}>
            <Illustration id={picture} compact style={{ width: ROW_WINDOW, height: ROW_WINDOW }} />
          </View>
        ) : (
          <View style={{ width: ROW_GEAR, alignItems: "center" }}><Mark family={family} size={iconSize.s} color={ink} /></View>
        )}
        <View style={{ flex: 1 }}>
          {/* An exercise's name is never cut: it comes down a little, then wraps. */}
          <WholeText least={0.85} style={{ color: ink, fontFamily: fonts.card, ...font.heading }}>{title}</WholeText>
          {/* What it is done with and what it comes to, under the name: beside it, a long one squeezed the name onto two lines. */}
          {gear || detail ? <Text ui style={{ color: ink, ...kicker }}>{[gear ? kindWord(gear) : "", detail].filter(Boolean).join(" · ")}</Text> : null}
        </View>
      </Pressable>
    </Swipe>
  );
}

/** The white window a row's picture sits in: inside the row's own height, so every row stays as tall as one without. */
const ROW_WINDOW = 40;

/** A name typed straight in: a workout's, a routine's. */
export function Field({
  value,
  placeholder,
  size,
  autoFocus,
  onChange,
  onSubmit,
  onFocus,
  onCard,
}: {
  /** On the workout's own card: no box, ink on the card's colour, the name in the card's capitals. */
  onCard?: boolean;
  onFocus?: () => void;
  value: string;
  placeholder: string;
  /** The workout's name: the heading of its sheet, set at heading size. */
  size?: "large";
  autoFocus?: boolean;
  onChange: (text: string) => void;
  onSubmit?: () => void;
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      onFocus={onFocus}
      placeholder={placeholder}
      autoFocus={autoFocus}
      // Opened to be named — a new workout or a copy — the name starts
      // selected, so typing replaces "Push 2" rather than adding to it.
      selectTextOnFocus={autoFocus}
      returnKeyType="done"
      placeholderTextColor={onCard ? mix(TEMPO.ink, TEMPO.onInk, 0.45) : colors.faint}
      style={onCard ? {
        minHeight: size ? touch.row : touch.min,
        paddingHorizontal: 0,
        color: TEMPO.ink,
        fontSize: size ? font.display.fontSize : font.body.fontSize,
        fontFamily: size ? fonts.card : fonts.strong,
      } : {
        minHeight: size ? 64 : 52,
        paddingHorizontal: space.m,
        borderRadius: radii.corner,
        backgroundColor: colors.surface,
        color: colors.text,
        fontSize: size ? font.title.fontSize : font.caption.fontSize,
        fontFamily: fonts.strong,
      }}
    />
  );
}
