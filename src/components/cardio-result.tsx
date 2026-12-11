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
const FIGURE_SIZE = 64;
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
    // A soft panel: the one place on the card you write in.
    <View style={{ alignItems: "center", gap: space.s, paddingTop: space.l, paddingBottom: space.l, paddingHorizontal: space.l, borderRadius: radii.card, borderCurve: "continuous", backgroundColor: colors.surface }}>
      <Text style={{ color: colors.muted, fontFamily: fonts.regular, fontSize: font.body.fontSize }}>
        {/* The unit in the label, where it is read before writing: not left beside the number. */}
        {timed ? "Your time" : counted ? "Reps completed" : `Your distance (${cardio.metric.unit})`}
      </Text>
      <CardioInput value={draft} placeholder={timed ? "0:00" : counted || cardio.metric.decimals === 0 ? "0" : "0.00"}
        placeholderTextColor={colors.dim} selectTextOnFocus keyboardType={timed ? "numbers-and-punctuation" : counted ? "number-pad" : "decimal-pad"}
        returnKeyType="done" submitBehavior="blurAndSubmit" accessibilityLabel={timed ? "Your time, minutes and seconds" : `Result in ${cardio.metric.unit}`}
        onChangeText={(text) => { setDraft(text); onSet(parse(text)); }}
        onBlur={() => { const value = parse(draft); if (value !== null) setDraft(timed ? timeLabel(value) : value.toFixed(cardio.metric.decimals)); }}
        // The panel's whole width, so 1020 or 20.00 is seen whole: in a
        // narrower box iOS scrolls the figures and shows only some of them.
        // Past what fits at full size, they come down rather than be cut.
        // Tall enough for the whole of the figures: shorter, and iOS cuts
        // their foot off.
        style={{ alignSelf: "stretch", height: 96, paddingVertical: 0, paddingHorizontal: space.xs, color: colors.text, fontFamily: fonts.medium, fontSize: figureSize(draft), fontVariant: ["lining-nums", "tabular-nums"], textAlign: "center" }} />
      {invalid ? <Text style={{ color: colors.text, fontSize: font.small.fontSize, textAlign: "center" }}>
        {timed ? "Enter a valid time." : "Enter a result greater than zero."}
      </Text> : null}
      {record ? (
        <Text style={{ color: colors.muted, fontFamily: fonts.regular, fontSize: font.body.fontSize, textAlign: "center" }}>
          Last time: {label(record.last)}
          <Text style={{ fontFamily: fonts.italic, fontSize: font.body.fontSize }}>
            {` · ${timed ? "Fastest" : counted ? "Most reps" : "Furthest"}: ${label(record.best)}`}
          </Text>
        </Text>
      ) : null}
    </View>
  );
}
