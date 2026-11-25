import { useEffect, useState } from "react";
import { Keyboard, Pressable, View } from "react-native";

import { ChoiceRow } from "@/components/buttons";
import { useColors } from "@/components/field";
import { Text } from "@/components/text";
import { CardioInput } from "@/components/cardio-keyboard";
import { fonts, font, space, radii, dimmed } from "@/constants/theme";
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
    <View style={{ gap: space.m }}>
      {/* On the clock alone, minutes are the only target there is. */}
      {onTheClock(exercise) ? null : <View accessibilityRole="tablist" style={{ flexDirection: "row", borderRadius: radii.button, padding: space.xxs, gap: space.xxs, backgroundColor: colors.surface }}>
        {(["distance", "time"] as const).map((mode) => {
          const selected = distance === (mode === "distance");
          return (
            <Pressable key={mode} accessibilityRole="tab" accessibilityState={{ selected }}
              onPress={() => { Keyboard.dismiss(); if (!selected) onChange(mode === "distance" ? { course: defaultCourse(exercise) } : { minutes: CARDIO_MINUTES }); }}
              style={({ pressed }) => ({ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: radii.button, backgroundColor: selected ? colors.cloud : "transparent", opacity: pressed ? dimmed.pressed : 1 })}>
              <Text style={{ color: selected ? colors.ink : colors.text, fontFamily: selected ? fonts.medium : fonts.regular, fontSize: font.lead.fontSize }}>
                {mode === "time" ? "Time" : counted ? "Reps" : "Distance"}
              </Text>
            </Pressable>
          );
        })}
      </View>}
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.m }}>
        <Text style={{ color: colors.text, fontSize: font.body.fontSize }}>{distance ? counted ? "Rep target" : "Distance target" : "Time target"}</Text>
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
            style={{ minWidth: 74, maxWidth: 132, minHeight: 52, paddingHorizontal: space.s, paddingVertical: space.xxs, color: colors.text, fontFamily: fonts.medium, fontSize: font.display.fontSize, textAlign: "right", fontVariant: ["lining-nums"] }} />
          <Text style={{ color: colors.text, fontSize: font.lead.fontSize }}>{unit}</Text>
        </View>
      </View>
      {!valid ? <Text style={{ color: colors.text, fontSize: font.small.fontSize }}>{counted && distance ? "Enter a whole number greater than zero." : "Enter a target greater than zero."}</Text> : null}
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
