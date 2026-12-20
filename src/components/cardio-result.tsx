import { useState } from "react";
import { View } from "react-native";
import { useColors } from "@/components/field";
import { Text } from "@/components/text";
import { CardioInput } from "@/components/cardio-keyboard";
import { Icon } from "@/components/icon";
import { fonts, radii, font, space, TEMPO } from "@/constants/theme";
import { distanceLabel, parseTime, timeLabel, type CardioExercise } from "@/data/conditioning";
import { cardioRecord, isTimed, scoreOf, type Item } from "@/store/session";

/** The result's figures: full size up to this many characters, then smaller. */
const FIGURES_FIT = 7;
const FIGURE_SIZE = 58;
const figureSize = (text: string) =>
  text.length <= FIGURES_FIT ? FIGURE_SIZE : Math.max(32, Math.floor((FIGURE_SIZE * FIGURES_FIT) / text.length));

/** One result field: 5:30 and 530 both mean five minutes, thirty seconds. */
export function CardioResult({ cardio, item, record, onSet }: {
  cardio: CardioExercise;
  item: Item;
  record: ReturnType<typeof cardioRecord>;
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
  const label = (value: number) => timed ? timeLabel(value) : distanceLabel(cardio, value);

  return (
    // Tempo: a box of ink, the one place on the card you write in. Its label
    // in small cream capitals, the figures in the condensed extra bold.
    <View style={{ gap: space.xs, paddingTop: space.m, paddingBottom: space.m, paddingHorizontal: space.l, borderRadius: radii.row, borderCurve: "continuous", backgroundColor: TEMPO.ink }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
        <Icon name="timer" size={18} color={TEMPO.onInk} />
        <Text ui style={{ flex: 1, color: TEMPO.onInk, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>
          {/* The unit in the label, where it is read before writing: not left beside the number. */}
          {timed ? "Your time" : counted ? "Reps completed" : `Your distance (${cardio.metric.unit})`}
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
        <CardioInput value={draft} placeholder={timed ? "0:00" : counted || cardio.metric.decimals === 0 ? "0" : "0.00"}
          placeholderTextColor={TEMPO.onInk} selectTextOnFocus keyboardType={timed ? "numbers-and-punctuation" : counted ? "number-pad" : "decimal-pad"}
          returnKeyType="done" submitBehavior="blurAndSubmit" accessibilityLabel={timed ? "Your time, minutes and seconds" : `Result in ${cardio.metric.unit}`}
          onChangeText={(text) => { setDraft(text); onSet(parse(text)); }}
          onBlur={() => { const value = parse(draft); if (value !== null) setDraft(timed ? timeLabel(value) : value.toFixed(cardio.metric.decimals)); }}
          // The box's whole width, so 1020 or 20.00 is seen whole: in a
          // narrower one iOS scrolls the figures and shows only some of them.
          // Past what fits at full size, they come down rather than be cut.
          // Tall enough for the whole of the figures: shorter, and iOS cuts
          // their foot off.
          style={{ flex: 1, minWidth: 0, height: 70, paddingVertical: 0, paddingHorizontal: 0, color: TEMPO.onInk, fontFamily: fonts.displayBold, fontSize: figureSize(draft), fontVariant: ["lining-nums", "tabular-nums"], textAlign: "left" }} />
        <View aria-hidden pointerEvents="none"><Icon name="edit" size={20} color={TEMPO.pencil} /></View>
      </View>
      {invalid ? <Text style={{ color: TEMPO.onInk, fontSize: font.small.fontSize }}>
        {timed ? "Enter a valid time." : "Enter a result greater than zero."}
      </Text> : null}
      {record ? (
        <Text style={{ color: TEMPO.onInk, opacity: 0.8, fontFamily: fonts.regular, fontSize: font.body.fontSize }}>
          Last time: {label(record.last)}
          {` · ${timed ? "Fastest" : counted ? "Most reps" : "Furthest"}: ${label(record.best)}`}
        </Text>
      ) : null}
    </View>
  );
}
