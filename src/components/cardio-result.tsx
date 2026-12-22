import { useState } from "react";
import { View } from "react-native";
import { useColors } from "@/components/field";
import { Text } from "@/components/text";
import { CardioInput } from "@/components/cardio-keyboard";
import { fonts, radii, font, space } from "@/constants/theme";
import { distanceLabel, parseTime, timeLabel, type CardioExercise } from "@/data/conditioning";
import { cardioRecord, isTimed, scoreOf, type Item } from "@/store/session";

/** The result's figures: full size up to this many characters, then smaller. */
const FIGURES_FIT = 7;
const FIGURE_SIZE = 96;
/** The room the figures are written in: their line, whole. */
const FIGURE_ROOM = 104;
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
export function CardioResult({ cardio, item, record, onSet }: {
  cardio: CardioExercise;
  item: Item;
  /** Last time and best, when they are to be said here; the workout card says them on its top. */
  record?: ReturnType<typeof cardioRecord>;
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
  const label = (value: number) => timed ? timeLabel(value) : distanceLabel(cardio, value);

  const ink = colors.text;
  const size = figureSize(draft);
  return (
    // A trial (22 Dec 2026): written straight on the card's foot, like a
    // lift's circles: a small label in capitals, then the figures in ink, big,
    // with dashes under them to say they are yours to write. No box: a box
    // of ink here was a card inside the card.
    <View style={{ gap: space.xs }}>
      <Text ui style={{ color: ink, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>
        {/* The unit in the label, where it is read before writing: not left beside the number. */}
        {timed ? "Your time" : counted ? "Reps completed" : `Your distance (${cardio.metric.unit})`}
      </Text>
      <View>
        <CardioInput value={draft} placeholder={blank}
          placeholderTextColor={colors.dim} selectTextOnFocus keyboardType={timed || counted ? "number-pad" : "decimal-pad"}
          returnKeyType="done" submitBehavior="blurAndSubmit" accessibilityLabel={timed ? "Your time, minutes and seconds" : `Result in ${cardio.metric.unit}`}
          onChangeText={(typed) => { const text = timed ? clocked(typed) : typed; setDraft(text); onSet(parse(text)); }}
          onBlur={() => { const value = parse(draft); if (value !== null) setDraft(timed ? timeLabel(value) : value.toFixed(cardio.metric.decimals)); }}
          // The card's whole width, so 1020 or 20.00 is seen whole: in a
          // narrower one iOS scrolls the figures and shows only some of them.
          // Past what fits at full size, they come down rather than be cut.
          // Tall enough for the whole of the figures: shorter, and iOS cuts
          // their foot off.
          style={{ minWidth: 0, height: FIGURE_ROOM, paddingVertical: 0, paddingHorizontal: 0, color: ink, fontFamily: fonts.displayBold, fontSize: size, fontVariant: ["lining-nums", "tabular-nums"], textAlign: "left" }} />
        {/* As wide as the figures, unseen, to carry the dashes under them. */}
        <View aria-hidden pointerEvents="none" style={{ alignSelf: "flex-start" }}>
          <Text style={{ height: 0, opacity: 0, fontFamily: fonts.displayBold, fontSize: size, fontVariant: ["lining-nums", "tabular-nums"] }}>{draft || blank}</Text>
          <Dashes color={ink} />
        </View>
      </View>
      {invalid ? <Text style={{ color: ink, fontSize: font.small.fontSize }}>
        {timed ? "Enter a valid time." : "Enter a result greater than zero."}
      </Text> : null}
      {record ? (
        <Text style={{ paddingTop: space.s, color: ink, fontFamily: fonts.regular, fontSize: font.body.fontSize }}>
          Last time: {label(record.last)}
          {` · ${timed ? "Fastest" : counted ? "Most reps" : "Furthest"}: ${label(record.best)}`}
        </Text>
      ) : null}
    </View>
  );
}

/** Dashes across whatever it is in: what a lift's weight has under it, for "this can be changed". */
function Dashes({ color }: { color: string }) {
  const [width, setWidth] = useState(0);
  const dash = 9;
  const gap = 5;
  const count = Math.max(1, Math.floor((width + gap) / (dash + gap)));
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: 2, flexDirection: "row", justifyContent: "space-between", opacity: 0.35 }}>
      {width > 0 ? Array.from({ length: count }, (_, i) => <View key={i} style={{ width: dash, height: 2, borderRadius: radii.pill, backgroundColor: color }} />) : null}
    </View>
  );
}
