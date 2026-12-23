import { useState } from "react";
import { View } from "react-native";
import { useColors } from "@/components/field";
import { Text } from "@/components/text";
import { CardioInput } from "@/components/cardio-keyboard";
import { dimmed, FAMILY, fonts, font, mix, radii, space, stroke, kicker, TEMPO, touch } from "@/constants/theme";
import { distanceLabel, parseTime, timeLabel, type CardioExercise } from "@/data/conditioning";
import { cardioRecord, isTimed, scoreOf, type Item } from "@/store/session";

/** The result's figures: full size up to this many characters, then smaller. */
const FIGURES_FIT = 7;
const FIGURE_SIZE = font.numeral.fontSize;
/** The room the figures are written in: their line, whole. */
const FIGURE_ROOM = font.numeral.lineHeight;
/** The lane they are written in: that line, and room over and under it. */
const LANE = FIGURE_ROOM + 2 * space.m;
const figureSize = (text: string) =>
  text.length <= FIGURES_FIT ? FIGURE_SIZE : Math.max(40, Math.floor((FIGURE_SIZE * FIGURES_FIT) / text.length));

/**
 * A time as it is typed on a pad of numbers alone, which has no colon: the
 * colons put in for you, before the last two figures (530 is 5:30) and the
 * two before those (10203 is 1:02:03).
 */
const clocked = (typed: string) => {
  // Anything else (pasted, or from a keyboard with more on it) is left as it is, to be read or refused as typed.
  if (/[^\d:]/.test(typed)) return typed;
  const digits = typed.replace(/\D/g, "").slice(0, 6);
  if (digits.length <= 2) return digits;
  const seconds = digits.slice(-2);
  const rest = digits.slice(0, -2);
  return rest.length > 2 ? `${rest.slice(0, -2)}:${rest.slice(-2)}:${seconds}` : `${rest}:${seconds}`;
};

/** One result field: 5:30 and 530 both mean five minutes, thirty seconds. */
export function CardioResult({ cardio, item, record, onSet, handle }: {
  /** Filled with a way to start writing, for the button in the band. */
  handle?: { current: (() => void) | null };
  cardio: CardioExercise;
  item: Item;
  /**
   * Last time and the best, said small beside the label (23 December 2026):
   * on the top they were two more rows to read, and pushed the lane off the
   * card on a phone.
   */
  record?: { last: number; best: number } | null;
  onSet: (score: number | null) => void;
}) {
  const colors = useColors();
  const timed = isTimed(item);
  const score = scoreOf(item);
  const counted = cardio.metric.unit === "skips" || cardio.metric.unit === "reps";
  const [draft, setDraft] = useState(score === null ? "" : timed ? timeLabel(score) : score.toFixed(cardio.metric.decimals));
  const parse = (text: string): number | null => {
    const value = timed ? parseTime(text) : text.trim() ? Number(text.replace(",", ".")) : null;
    return value !== null && Number.isFinite(value) && value > 0 && (timed || !counted || Number.isInteger(value)) ? value : null;
  };
  const invalid = draft.trim() !== "" && parse(draft) === null;
  const blank = timed ? "0:00" : counted || cardio.metric.decimals === 0 ? "0" : "0.00";

  // The words round the lane are the dock's, light; what is written on the
  // lane is ink on cardio's green, wherever the lane sits.
  const ink = colors.text;
  const onLane = TEMPO.ink;
  const size = figureSize(draft);
  const past = (value: number) => (timed ? timeLabel(value) : distanceLabel(cardio, value));
  return (
    // Today's line on the label (23 December 2026, late; the user's choice
    // from the board): a ruled row like the target's over it, what you write
    // at its right end in the card's figures. (It was a round-ended field in
    // the band at the foot, under a label of its own.)
    <View>
      <View style={{ minHeight: touch.button, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.m, borderBottomWidth: stroke.ink, borderColor: TEMPO.ink }}>
        <Text ui style={{ color: ink, ...kicker }}>
          {/* The unit in the label, where it is read before writing: not left beside the number. */}
          {timed ? "Today · your time" : counted ? "Today · reps" : `Today · your distance (${cardio.metric.unit})`}
        </Text>
        <CardioInput handle={handle} value={draft} placeholder={blank}
          placeholderTextColor={mix(FAMILY.cardio.mark, TEMPO.ink, 0.45)} selectTextOnFocus keyboardType={timed || counted ? "number-pad" : "decimal-pad"}
          returnKeyType="done" submitBehavior="blurAndSubmit" accessibilityLabel={timed ? "Your time, minutes and seconds" : `Result in ${cardio.metric.unit}`}
          onChangeText={(typed) => { const text = timed ? clocked(typed) : typed; setDraft(text); onSet(parse(text)); }}
          onBlur={() => { const value = parse(draft); if (value !== null) setDraft(timed ? timeLabel(value) : value.toFixed(cardio.metric.decimals)); }}
          // Half the row, from the right: room for 1020 or 20.00 whole, and tall enough that iOS never cuts the figures' foot.
          style={{ flex: 1, minWidth: 0, height: touch.button, paddingVertical: 0, paddingHorizontal: 0, textAlign: "right", color: onLane, fontFamily: fonts.card, ...font.display, fontVariant: ["lining-nums", "tabular-nums"] }} />
      </View>
      {/* Only when what was typed can't be read. */}
      {invalid ? <Text style={{ paddingTop: space.xs, textAlign: "right", color: ink, ...font.caption }}>{timed ? "Enter a valid time." : "Enter a result greater than zero."}</Text> : null}
    </View>
  );
}

/** A past result as the card says it: a time, or a distance in the machine's unit. */
export const pastResult = (cardio: CardioExercise, item: Item, value: number): string => (isTimed(item) ? timeLabel(value) : distanceLabel(cardio, value));

/**
 * Last time and the best, under the lane: a label and a number to a ruled
 * row, as a lift card says its last time.
 */
export function CardioRecord({ cardio, item, record }: { cardio: CardioExercise; item: Item; record: NonNullable<ReturnType<typeof cardioRecord>> }) {
  const colors = useColors();
  const timed = isTimed(item);
  const counted = cardio.metric.unit === "skips" || cardio.metric.unit === "reps";
  const label = (value: number) => (timed ? timeLabel(value) : distanceLabel(cardio, value));
  const rows = [
    { word: "Last time", value: label(record.last) },
    { word: timed ? "Fastest" : counted ? "Most reps" : "Furthest", value: label(record.best) },
  ];
  return (
    <View style={{ gap: space.s, paddingTop: space.m, marginHorizontal: space.m, borderTopWidth: stroke.hair, borderTopColor: colors.dim }}>
      {rows.map((row) => (
        <View key={row.word} accessible accessibilityLabel={`${row.word}: ${row.value}`} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text ui style={{ color: colors.muted, ...kicker }}>{row.word}</Text>
          <Text style={{ color: colors.text, fontFamily: fonts.strong, ...font.heading, fontVariant: ["lining-nums", "tabular-nums"] }}>{row.value}</Text>
        </View>
      ))}
    </View>
  );
}
