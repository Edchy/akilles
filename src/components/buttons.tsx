import Animated, { FadeInDown } from "react-native-reanimated";
import { useState } from "react";
import { duration, easeOut } from "@/constants/motion";
import { Pressable, View, type ViewStyle } from "react-native";

import { kindWord, type Pictured } from "@/components/gear-icon";
import { Icon, type IconName } from "@/components/icon";
import { Text } from "@/components/text";
import { FormatBadge } from "@/components/combo-badge";
import { chainFor, levelsNote } from "@/data/chains";
import { byId, comboMembership } from "@/data/exercises";
import { useColors } from "@/components/field";
import { familyMarked, pictureList, cardGround, TEMPO, CLAY_LOOK, CLAY_TONE, colors, dimmed, font, fonts, inkOver, PICTURE_WHITE, radii, space, stroke, touch, flat, type Palette, iconSize, kicker, rowBox } from "@/constants/theme";
import type { Family } from "@/data/families";
import { selectedButton } from "@/lib/a11y";
import { Mark } from "@/components/mark";
import { hasIllustration, Illustration } from "@/components/illustration";

/**
 * Every button in the app, by what it does — so the same kind of action
 * always looks the same, wherever it is.
 *
 * Button, for doing something:
 * - primary — the one main thing on a screen. One per screen. On paper,
 *   flat in the day's colour; ink where there is no day.
 * - secondary — another thing you might do: the quiet grey slab (Skip).
 * - remove — taking something away: a red outline. Where it can't be
 *   undone in a tap, it asks first, and the second tap is a danger button.
 * - danger — the second tap, that does it: filled red.
 *
 * LinkButton, for small text actions in a list or under a button:
 * - add — "+ Add exercise", "New routine": blue, with a plus.
 * - back — "‹ All areas": blue, with a caret.
 * - link — "Rename", "Undo": blue.
 * - quiet — "Keep it", "Cancel": grey, centred, the way out.
 *
 * Chip, for choosing among a few: a filter, an answer, an amount.
 *
 * All in the interface face (see `Text ui`), sentence case, no capitals.
 */

type ButtonKind = "primary" | "secondary" | "remove" | "danger";

/**
 * Each kind, in the palette it sits on: on the page, ink and sand; on a
 * family's card (`Field`), the card's clay pressed deeper for the primary,
 * a step off the card for the secondary. Red stays red everywhere.
 */
const lookOf = (palette: Palette): Record<ButtonKind, { bg: string; border: string; text: string }> => ({
  primary: { bg: palette.cloud, border: palette.cloud, text: palette.ink },
  secondary: { bg: palette.surface, border: palette.surface, text: palette.text },
  remove: { bg: palette.bg, border: colors.danger, text: colors.danger },
  danger: { bg: colors.danger, border: colors.danger, text: colors.onDanger },
});

/**
 * Two sizes. `regular` for everything; `large` for the one big button you
 * move on with — Start, Continue, Finish, Leave for now — rounder, with
 * bigger words.
 */
type ButtonSize = "regular" | "large";

export function Button({
  label,
  kind = "secondary",
  icon,
  fill,
  onFill = colors.white,
  disabled,
  on,
  flex,
  size = "regular",
  trailingIcon,
  accessibilityLabel,
  bar,
  onPress,
  children,
}: {
  /** Part of a bar along a card's foot (Today's Start): square, with no line round it. */
  bar?: boolean;
  label: string;
  kind?: ButtonKind;
  size?: ButtonSize;
  /** An icon after the words: the arrow on Next. */
  trailingIcon?: IconName;
  /** Drawn over the button, clipped to it: a shine when a lift is done. */
  children?: React.ReactNode;
  icon?: IconName;
  /** A primary in a family's colour — Start on Next up — instead of navy. */
  fill?: string;
  /** The words' colour on that fill. */
  onFill?: string;
  disabled?: boolean;
  /** Open, for a button that shows something below it (Swap, Remove): drawn filled. */
  on?: boolean;
  /** Share a row with another button: Start takes twice the room of Skip. */
  flex?: number;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  const palette = useColors();
  const LOOK = lookOf(palette);
  const large = size === "large";
  // Drawn in ink: a line round it, and a press lays a shade of ink over it
  // (on an ink-filled one, where a shade can't show, it fades) — the set
  // circles' press, the same everywhere. Never moved, never scaled.
  const raised = (kind === "primary" || kind === "secondary" || on) && !disabled;
  const look = on ? LOOK[kind === "remove" ? "danger" : "primary"] : LOOK[kind];
  const bg = kind === "primary" && fill ? fill : look.bg;
  const text = kind === "primary" && fill ? onFill : look.text;
  return (
    <Animated.View style={{ flex }}>
    <Animated.View>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      aria-disabled={disabled} aria-expanded={on}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: space.s,
        minHeight: large ? touch.button : touch.row,
        paddingHorizontal: space.m,
        borderRadius: bar ? 0 : radii.corner,
        borderCurve: "continuous",
        backgroundColor: bg,
        ...(bar
          ? { boxShadow: inkOver(false, pressed), opacity: pressed ? dimmed.pressed : 1 }
          : raised
          ? // Ink: its own border is the line; a press shades it.
            // Tempo: a button filled with colour is flat, no line round it.
            { borderWidth: stroke.ink, borderColor: kind === "primary" && fill ? fill : CLAY_LOOK.ink, boxShadow: inkOver(false, pressed) }
          : {
              borderWidth: stroke.outline,
              borderColor: kind === "primary" && fill ? fill : look.border,
              boxShadow: raised ? (pressed ? CLAY_LOOK.dent : CLAY_LOOK.bump) : undefined,
            }),
        ...(bar ? null : { opacity: disabled ? dimmed.disabled : pressed && (!raised || (kind === "primary" && !fill)) ? dimmed.pressed : 1 }),
      })}
    >
      {icon ? <Icon name={icon} size={iconSize.m} color={text} /> : null}
      {/* Tempo: a big button's words in the condensed capitals; the rest in the interface's bold. */}
      <Text ui numberOfLines={1} style={large ? { flexShrink: 1, color: text, fontFamily: fonts.display, ...font.title, textTransform: "uppercase" } : { flexShrink: 1, color: text, ...font.body, fontFamily: fonts.strong }}>
        {label}
      </Text>
      {trailingIcon ? <Icon name={trailingIcon} size={iconSize.m} color={text} /> : null}
      {children}
    </Pressable>
    </Animated.View>
    </Animated.View>
  );
}

type LinkKind = "add" | "back" | "link" | "quiet";

export function LinkButton({
  label,
  kind = "link",
  disabled,
  accessibilityLabel,
  onPress,
}: {
  label: string;
  kind?: LinkKind;
  disabled?: boolean;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  const quiet = kind === "quiet";
  const tint = quiet ? colors.muted : colors.rise;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      aria-disabled={disabled}
      disabled={disabled}
      hitSlop={touch.slop}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        alignSelf: quiet ? "center" : "flex-start",
        gap: space.s,
        minHeight: touch.min,
        paddingHorizontal: quiet ? space.l : 0,
        opacity: disabled ? dimmed.disabled : pressed ? dimmed.pressedText : 1,
      })}
    >
      {kind === "add" ? <Icon name="plus" size={iconSize.s} color={tint} /> : null}
      {kind === "back" ? <Icon name="previous" size={iconSize.s} color={tint} /> : null}
      <Text ui style={{ color: tint, ...(quiet ? font.caption : font.body), fontFamily: fonts.strong }}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * One thing you turn on in a short run of them: a filter, an answer. Filled
 * with ink while on. `outline` is for a chip on a card's colour, where the
 * page's surface would not sit; `radio` says only one of the run is on.
 */
export function Chip({
  label,
  on,
  outline = false,
  radio = false,
  style,
  onPress,
}: {
  label: string;
  on: boolean;
  outline?: boolean;
  radio?: boolean;
  /** Its place in the run: a share of the width, a widest. */
  style?: ViewStyle;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={radio ? "radio" : "button"}
      accessibilityLabel={label}
      {...(radio ? { "aria-checked": on } : selectedButton(on))}
      onPress={onPress}
      style={({ pressed }) => ({
        alignItems: "center",
        justifyContent: "center",
        minHeight: touch.min,
        paddingHorizontal: outline ? space.xs : space.m,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        ...(outline ? { borderWidth: stroke.outline, borderColor: colors.text } : null),
        backgroundColor: on ? colors.text : outline ? "transparent" : colors.surface,
        opacity: pressed ? dimmed.pressed : 1,
        ...style,
      })}
    >
      <Text style={{ textAlign: "center", color: on ? colors.bg : colors.text, ...font.caption, fontFamily: fonts.strong }}>
        {label}
      </Text>
    </Pressable>
  );
}

/**
 * Taking something away, the one way the app does it: a red outline first
 * ("Delete plan"); tapped, it says plainly what will go and what stays, then
 * "Keep it" first, a full button, and the filled red button that does it under that.
 * Every delete, remove, reset and forget in the app is this, so they all
 * read alike. `disabled` with a `reason` says why it can't be done, right
 * under the button.
 */
export function ConfirmRemove({
  label,
  confirmLabel = label,
  warning,
  disabled,
  reason,
  onConfirm,
  onAsking,
  question,
}: {
  /** Asked over the warning, in the strong face: "Delete Home?". */
  question?: string;
  /** The first tap: "Delete plan", "Remove from this workout". */
  label: string;
  /** The second tap, when it says more: "Delete it and its progress". */
  confirmLabel?: string;
  /** What goes, what stays, and whether it can come back. A full sentence. */
  warning?: string;
  disabled?: boolean;
  /** Why it can't be removed. Shown under the button when disabled. */
  reason?: string;
  onConfirm: () => void;
  /** Told when the question is on screen and when it goes, so a page can put its other ways out away meanwhile. */
  onAsking?: (asking: boolean) => void;
}) {
  const [asking, setAskingTo] = useState(false);
  const setAsking = (now: boolean) => {
    setAskingTo(now);
    onAsking?.(now);
  };
  if (asking) {
    return (
      <ConfirmStep
        question={question}
        warning={warning}
        confirmLabel={confirmLabel}
        onConfirm={() => {
          setAsking(false);
          onConfirm();
        }}
        onKeep={() => setAsking(false)}
      />
    );
  }
  return (
    <View style={{ gap: space.s }}>
      <Button label={label} kind="remove" disabled={disabled} onPress={() => setAsking(true)} />
      {disabled && reason ? (
        <Text ui variant="caption" style={{ color: colors.faint, textAlign: "center" }}>
          {reason}
        </Text>
      ) : null}
    </View>
  );
}

/**
 * The second half of `ConfirmRemove` on its own, for a removal that starts
 * somewhere else (a file picked to restore from): the warning, "Keep it",
 * and the filled red button.
 */
export function ConfirmStep({
  warning,
  confirmLabel,
  keepLabel = "Keep it",
  onConfirm,
  onKeep,
  question,
}: {
  question?: string;
  warning?: string;
  confirmLabel: string;
  keepLabel?: string;
  onConfirm: () => void;
  onKeep: () => void;
}) {
  // The question arrives: it comes up into place, so it is seen to have taken the button's.
  return (
    <Animated.View entering={FadeInDown.duration(duration.base).easing(easeOut)} style={{ gap: space.s }}>
      {question || warning ? (
        <View style={{ gap: space.xs, paddingBottom: space.xs }}>
          {question ? <Text style={{ color: colors.text, ...font.heading, fontFamily: fonts.strong }}>{question}</Text> : null}
          {warning ? (
            <Text variant="body" style={{ color: colors.text }}>
              {warning}
            </Text>
          ) : null}
        </View>
      ) : null}
      {/* Keeping it is the first answer, a full button, everywhere (27 December 2026;
          the red button was on top, with Keep it a quiet link under it). */}
      <Button label={keepLabel} kind="primary" onPress={onKeep} />
      <Button label={confirmLabel} kind="danger" onPress={onConfirm} />
    </Animated.View>
  );
}

/**
 * The way back, everywhere: top left, a chevron and the word "Back". On a
 * screen, in a sheet's page, in a picker inside a sheet. Swiping from the
 * left edge does the same where the platform allows it.
 */
export function BackButton({
  onPress,
  accessibilityLabel,
  color = colors.text,
}: {
  onPress: () => void;
  /** Where it goes, for a screen reader: "Back to Profile". */
  accessibilityLabel?: string;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? "Back"}
      onPress={onPress}
      hitSlop={space.s}
      style={({ pressed }) => ({
        alignSelf: "flex-start",
        flexDirection: "row",
        alignItems: "center",
        gap: space.xs,
        minWidth: touch.min * 2,
        minHeight: touch.min,
        opacity: pressed ? dimmed.pressedText : 1,
      })}
    >
      <Icon name="back" size={iconSize.m} color={color} />
      <Text ui variant="body" style={{ color, fontFamily: fonts.strong }}>
        Back
      </Text>
    </Pressable>
  );
}

/**
 * Said right after something was removed with a swipe: what went, and Undo.
 * The swipe removes at once (it was already a deliberate gesture), so the
 * way back is always right there. Every swipe-to-remove in the app shows
 * this, in the same words and the same place: under the list it left.
 */
export function UndoLine({ text, onUndo }: { text: string; onUndo: () => void }) {
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
      <Text variant="body" style={{ flex: 1, color: colors.text }}>
        {text}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Undo: ${text}`}
        hitSlop={space.s}
        onPress={onUndo}
        style={({ pressed }) => ({ minHeight: touch.min, justifyContent: "center", opacity: pressed ? dimmed.pressedText : 1 })}
      >
        <Text ui variant="body" style={{ color: colors.text, fontFamily: fonts.strong }}>
          Undo
        </Text>
      </Pressable>
    </View>
  );
}

/**
 * One choice in a list you pick from: swap for today, choose cardio, add an
 * exercise. A lump of its family's clay (or the page's surface), the name,
 * one line of detail. The one you have now is outlined and says "Now"; one
 * that can't be picked (already in this workout) is faded, with a tick and
 * "Already in". Otherwise the end says what a tap does: + adds, ⇄ swaps.
 */
/** The picture at the start of an exercise's row: about the row's own height. */
export const ROW_PICTURE = 48;
/** A tool's symbol before a name in a list: about the height of the name's letters. */
export const ROW_GEAR = 20;
/** The white window a row's picture sits in, at the start of its card. */
export const PICTURE_WINDOW = 64;

/** A row's gear, over its name: in words and small capitals, as a lift card's is. */
function GearLine({ gear, color }: { gear: Pictured; color: string }) {
  return (
    <Text ui style={{ color, ...kicker }}>
      {kindWord(gear)}
    </Text>
  );
}

/** A family's mark beside small capitals. */
const KICKER_MARK = 12;

/**
 * "+ Add" where a list you edit ends: a dashed row the list's own width. A
 * workout's blocks, a routine's moves, your plans.
 */
export function AddRow({ label = "Add", accessibilityLabel, accessibilityHint, onPress }: { label?: string; accessibilityLabel?: string; accessibilityHint?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => ({
        ...rowBox,
        justifyContent: "center",
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: colors.muted,
        opacity: pressed ? dimmed.pressedText : 1,
      })}
    >
      <Icon name="plus" size={iconSize.s} color={colors.text} />
      <Text ui style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>{label}</Text>
    </Pressable>
  );
}

export function ChoiceRow({
  label,
  detail,
  family,
  current,
  selected,
  selectionMode = "multiple",
  taken,
  action,
  accessibilityLabel,
  picture,
  gear,
  spoken,
  onPress,
}: {
  label: string;
  /** What it is done with, said over the name in small capitals ("DUMBBELLS"), as a card says it: then `label` is the movement alone. */
  gear?: Pictured | null;
  /** The whole name, for a screen reader, when `label` leaves the tool to the symbol. */
  spoken?: string;
  detail?: string;
  /** An exercise's id: its clay picture, still, at the start of the row, so it is known by sight as well as by name. */
  picture?: string;
  /** Drawn in this family's clay; the page's surface without one. */
  family?: Family;
  /** The one in use now: outlined, "Now". */
  current?: boolean;
  /** A checked option in a multi-select list; distinct from the exercise in use. */
  selected?: boolean;
  selectionMode?: "single" | "multiple";
  /** Already in the workout: can't be picked again. */
  taken?: boolean;
  /** What a tap does, at the end of the row. */
  action?: IconName;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  // A row with a picture is a card of its own, in its family's clay: orange
  // for a push, blue for a pull, so what matches the one you are on is seen
  // at a glance. Its picture has a window of the pictures' white at the
  // card's start. The one in use now is said by its weight and the word
  // "Now", never a second outline. See the early return below.
  const tone = picture ? { card: pictureList(), ink: CLAY_LOOK.ink } : family ? CLAY_TONE[family] : { card: colors.surface, ink: colors.text };
  const inked = !!(family || picture);
  // A ladder's goal says it is a ladder, wherever it is offered.
  const note = detail ?? (picture ? levelsNote(picture) ?? comboMembership(picture) : undefined);
  const picked = !!current || !!selected;
  const blocked = !!taken && !current;
  const said = spoken ?? label;
  // In Black and White the row is grey whatever it is: its family's mark, in
  // the family's colour, sits by the small capitals. A ladder or a combo has
  // its badge.
  const mark = family && familyMarked() && !(picture && (chainFor(picture) || byId(picture)?.combo))
    ? <Mark family={family} size={KICKER_MARK} color={tone.ink} /> : null;
  if (picture) {
    const clay = family ? CLAY_TONE[family] : { card: pictureList(), ink: CLAY_LOOK.ink };
    // A ladder is known by its sign, the climbing bars, and how many levels.
    const ladder = chainFor(picture);
    const combo = byId(picture)?.combo;
    const format = ladder ? "ladder" : combo ? "combo" : undefined;
    return (
      <Pressable
        accessibilityRole={selected === undefined ? "button" : selectionMode === "single" ? "radio" : "checkbox"}
        accessibilityLabel={accessibilityLabel ?? (blocked ? `${said}, already in this workout` : current ? `${said}, the one now` : selected ? `${said}, selected` : combo ? `${said}, combo, ${combo.moves.length} moves` : note ? `${said}, ${note}` : said)}
        {...(selected === undefined ? selectedButton(picked) : { "aria-checked": selected })}
        aria-disabled={blocked}
        disabled={blocked}
        onPress={onPress}
        style={({ pressed }) => ({
          ...rowBox,
          alignItems: "stretch",
          gap: 0,
          paddingHorizontal: 0,
          paddingVertical: 0,
          overflow: "hidden",
          backgroundColor: format ? cardGround(format) : clay.card,
          ...flat(false, pressed),
          // A line of ink round it, as round every card (23 December 2026).
          borderWidth: stroke.ink,
          borderColor: TEMPO.ink,
          ...(blocked ? { opacity: dimmed.disabled } : null),
        })}
      >
        {hasIllustration(picture) && <View aria-hidden style={{ width: PICTURE_WINDOW, alignItems: "center", justifyContent: "center", backgroundColor: PICTURE_WHITE, borderRightWidth: stroke.ink, borderColor: TEMPO.ink }}>
          <Illustration id={picture} compact style={{ width: ROW_PICTURE, height: ROW_PICTURE }} />
        </View>}
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: space.s, paddingHorizontal: space.m, paddingVertical: space.s }}>
          <View style={{ flex: 1, gap: space.xs }}>
            <View>
              {gear || mark ? <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>{mark}{gear ? <GearLine gear={gear} color={clay.ink} /> : null}</View> : null}
              {/* A ladder is named as one: "Pull-up ladder". */}
              <Text variant="body" style={{ color: clay.ink, fontFamily: fonts.strong }}>
                {ladder ? `${label} ladder` : label}
              </Text>
            </View>
            {ladder ? (
              <FormatBadge format="ladder" count={ladder.steps.length} />
            ) : combo ? <FormatBadge format="combo" count={combo.moves.length} /> : note ? (
              <Text variant="caption" style={{ color: clay.ink }}>{note}</Text>
            ) : null}
          </View>
          {current ? (
            <Text ui variant="caption" style={{ color: clay.ink, fontFamily: fonts.strong }}>Now</Text>
          ) : selected ? (
            <Icon name="check" size={iconSize.s} color={clay.ink} />
          ) : blocked ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
              <Icon name="check" size={iconSize.s} color={clay.ink} />
              <Text ui variant="caption" style={{ color: clay.ink }}>Already in</Text>
            </View>
          ) : action ? (
            <Icon name={action} size={iconSize.s} color={clay.ink} />
          ) : null}
        </View>
      </Pressable>
    );
  }
  return (
    <Pressable
      accessibilityRole={selected === undefined ? "button" : selectionMode === "single" ? "radio" : "checkbox"}
      accessibilityLabel={accessibilityLabel ?? (blocked ? `${said}, already in this workout` : current ? `${said}, the one now` : selected ? `${said}, selected` : said)}
      {...(selected === undefined ? selectedButton(picked) : { "aria-checked": selected })}
      aria-disabled={blocked}
      disabled={blocked}
      onPress={onPress}
      style={({ pressed }) => ({
        ...rowBox,
        backgroundColor: tone.card,
        // A family's row is drawn in ink: its border the line, picked a
        // second line inside it, pressed a shade of ink.
        ...(inked
          ? flat(picked, pressed)
          : {
              borderWidth: stroke.outline,
              borderColor: picked ? tone.ink : "transparent",
              boxShadow: inked ? (pressed ? CLAY_LOOK.dent : CLAY_LOOK.bump) : undefined,
            }),
        ...(blocked ? { opacity: dimmed.disabled } : pressed && !inked ? { opacity: dimmed.pressed } : null),
      })}
    >
      {picture && hasIllustration(picture) ? (
        <View aria-hidden style={{ width: ROW_PICTURE, height: ROW_PICTURE }}>
          <Illustration id={picture} compact style={{ width: ROW_PICTURE, height: ROW_PICTURE }} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: space.xs }}>
        <View>
          {gear || mark ? <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>{mark}{gear ? <GearLine gear={gear} color={tone.ink} /> : null}</View> : null}
          <Text variant="body" style={{ color: tone.ink, fontFamily: fonts.strong }}>
            {label}
          </Text>
        </View>
        {note ? (
          <Text variant="caption" style={{ color: tone.ink, opacity: dimmed.quiet }}>
            {note}
          </Text>
        ) : null}
      </View>
      {current ? (
        <Text ui variant="caption" style={{ color: tone.ink, fontFamily: fonts.strong }}>
          Now
        </Text>
      ) : selected ? (
        <Icon name="check" size={iconSize.s} color={tone.ink} />
      ) : blocked ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
          <Icon name="check" size={iconSize.s} color={tone.ink} />
          <Text ui variant="caption" style={{ color: tone.ink }}>
            Already in
          </Text>
        </View>
      ) : action ? (
        <Icon name={action} size={iconSize.s} color={tone.ink} />
      ) : null}
    </Pressable>
  );
}
