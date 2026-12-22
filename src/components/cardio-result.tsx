import { useState } from "react";
import { View } from "react-native";
import { useColors } from "@/components/field";
import { Text } from "@/components/text";
import { CardioInput } from "@/components/cardio-keyboard";
import { dimmed, FAMILY, fonts, radii, font, space, stroke, kicker } from "@/constants/theme";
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
export function CardioResult({ cardio, item, onSet }: {
  cardio: CardioExercise;
  item: Item;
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

  const ink = colors.text;
  const size = figureSize(draft);
  return (
    // What you write, in one wide lane of cardio's own green (22 December
    // 2026): the foot's one thing to press, as a lift's circles are. Before
    // it was figures alone on the field, and the foot read as empty.
    <View style={{ gap: space.s }}>
      <Text ui style={{ color: ink, ...kicker }}>
        {/* The unit in the label, where it is read before writing: not left beside the number. */}
        {timed ? "Your time" : counted ? "Reps completed" : `Your distance (${cardio.metric.unit})`}
      </Text>
      <View style={{ height: LANE, justifyContent: "center", borderRadius: radii.pill, backgroundColor: FAMILY.cardio.mark }}>
        <CardioInput value={draft} placeholder={blank}
          placeholderTextColor={colors.dim} selectTextOnFocus keyboardType={timed || counted ? "number-pad" : "decimal-pad"}
          returnKeyType="done" submitBehavior="blurAndSubmit" accessibilityLabel={timed ? "Your time, minutes and seconds" : `Result in ${cardio.metric.unit}`}
          onChangeText={(typed) => { const text = timed ? clocked(typed) : typed; setDraft(text); onSet(parse(text)); }}
          onBlur={() => { const value = parse(draft); if (value !== null) setDraft(timed ? timeLabel(value) : value.toFixed(cardio.metric.decimals)); }}
          // The lane's whole width, so 1020 or 20.00 is seen whole: in a
          // narrower one iOS scrolls the figures and shows only some of them.
          // Past what fits at full size, they come down rather than be cut.
          // Tall enough for the whole of the figures: shorter, and iOS cuts
          // their foot off.
          style={{ minWidth: 0, height: FIGURE_ROOM, paddingVertical: 0, paddingHorizontal: space.m, textAlign: "center", color: ink, fontFamily: fonts.display, fontSize: size, fontVariant: ["lining-nums", "tabular-nums"] }} />
      </View>
      {/* One line under the lane, always there, so nothing on the card moves when it changes. */}
      <Text style={{ minHeight: font.caption.lineHeight, textAlign: "center", color: ink, opacity: invalid ? 1 : dimmed.quiet, ...font.caption }}>
        {invalid ? (timed ? "Enter a valid time." : "Enter a result greater than zero.") : draft.trim() === "" ? "Tap to write it when you're done" : ""}
      </Text>
    </View>
  );
}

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
