import { useEffect, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";

import { ChoiceRow } from "@/components/buttons";
import { useColors } from "@/components/field";
import { Text } from "@/components/text";
import { CardioInput } from "@/components/cardio-keyboard";
import { fonts, font, space, radii, dimmed, touch } from "@/constants/theme";
import { CARDIO_MINUTES, defaultCourse, onTheClock, type CardioExercise, type CardioLength } from "@/data/conditioning";

/** The same two target choices in a session and in the saved plan. */
export function CardioTarget({ exercise, target, onChange }: {
  exercise: CardioExercise;
  target: CardioLength;
  onChange: (target: CardioLength) => void;
}) {
  const colors = useColors();
  const distance = target.course !== undefined;
  const value = target.course ?? target.minutes;
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [exercise.id, distance, value]);
  const counted = exercise.metric.unit === "skips" || exercise.metric.unit === "reps";
  const unit = distance ? exercise.metric.unit : "min";
  const parsed = Number(draft.replace(",", "."));
  const valid = draft.trim() !== "" && Number.isFinite(parsed) && parsed > 0 && (!distance || exercise.metric.decimals > 0 || Number.isInteger(parsed));

  return (
    <View style={{ gap: space.s }}>
      {/* On the clock alone, minutes are the only target there is. */}
      {onTheClock(exercise) ? null : <View accessibilityRole="tablist" style={{ flexDirection: "row", borderRadius: radii.corner, padding: space.xs, gap: space.xs, backgroundColor: colors.surface }}>
        {(["distance", "time"] as const).map((mode) => {
          const selected = distance === (mode === "distance");
          return (
            <Pressable key={mode} accessibilityRole="tab" aria-selected={selected}
              onPress={() => { Keyboard.dismiss(); if (!selected) onChange(mode === "distance" ? { course: defaultCourse(exercise) } : { minutes: CARDIO_MINUTES }); }}
              style={({ pressed }) => ({ flex: 1, minHeight: touch.min, alignItems: "center", justifyContent: "center", borderRadius: radii.corner, backgroundColor: selected ? colors.cloud : "transparent", opacity: pressed ? dimmed.pressed : 1 })}>
              <Text style={{ color: selected ? colors.ink : colors.text, fontFamily: selected ? fonts.strong : fonts.text, ...font.body }}>
                {mode === "time" ? "Time" : counted ? "Reps" : "Distance"}
              </Text>
            </Pressable>
          );
        })}
      </View>}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
        <Text style={{ color: colors.text, ...font.body }}>{distance ? counted ? "Rep target" : "Distance target" : "Time target"}</Text>
        <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "flex-end", gap: space.s }}>
          <CardioInput value={draft} selectTextOnFocus keyboardType={distance && counted ? "number-pad" : "decimal-pad"}
            accessibilityLabel={`${distance ? counted ? "Rep" : "Distance" : "Time"} target in ${unit}`}
            onChangeText={(text) => {
              setDraft(text);
              const n = Number(text.trim().replace(",", "."));
              if (text.trim() && Number.isFinite(n) && n > 0 && (!distance || exercise.metric.decimals > 0 || Number.isInteger(n))) {
                onChange(distance ? { course: n } : { minutes: n });
              }
            }}
            onBlur={() => { if (!valid) setDraft(String(value)); }}
            style={{ minWidth: 74, maxWidth: 132, minHeight: touch.row, paddingHorizontal: space.s, paddingVertical: space.xs, color: colors.text, fontFamily: fonts.strong, ...font.display, textAlign: "right", fontVariant: ["lining-nums"] }} />
          <Text style={{ color: colors.text, ...font.body }}>{unit}</Text>
        </View>
      </View>
      {!valid ? <Text style={{ color: colors.text, ...font.caption }}>{counted && distance ? "Enter a whole number greater than zero." : "Enter a target greater than zero."}</Text> : null}
    </View>
  );
}

/** Shared picker vocabulary: cardio can use equipment, a rope, or just you. */
export function CardioChoices({ options, current, onPick }: {
  options: { id: string; name: string }[];
  current: string;
  onPick: (id: string) => void;
}) {
  return (
    <View style={{ gap: space.s }}>
      {options.map((exercise) => (
        <ChoiceRow key={exercise.id} family="cardio" label={exercise.name} current={exercise.id === current} onPress={() => onPick(exercise.id)} />
      ))}
    </View>
  );
}
