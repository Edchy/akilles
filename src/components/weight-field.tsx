import { useEffect, useState } from "react";
import { View } from "react-native";
import { Chip } from "@/components/buttons";
import { Text, TextInput } from "@/components/text";

import { SectionLabel } from "@/components/sheet";
import { colors, font, space, radii, fonts, touch } from "@/constants/theme";
import { unitNow, unitSpoken } from "@/lib/units";
import { HOLD_MAX } from "@/lib/progression";
import { editExercise, lookup, nextWeight, setExerciseWeight, useSession } from "@/store/session";

/**
 * A typed weight in kg, or null while it is not one yet. Below zero only
 * where an assist machine makes that mean something.
 */
export const parseWeight = (text: string, negative = false): number | null => {
  const normalized = text.trim().replace(",", ".");
  const pattern = negative ? /^-?\d+(\.\d*)?$/ : /^\d+(\.\d*)?$/;
  return pattern.test(normalized) ? Number(normalized) : null;
};

/**
 * The weight an exercise opens at next time. Before any history it is where
 * the exercise starts; after, it moves the working weight. Saved as you type,
 * like everything else in these sheets — and a workout you stepped out of
 * picks it up on anything not yet started.
 */
export function WeightField({ exerciseId }: { exerciseId: string }) {
  const { state, setState } = useSession();
  const stored = nextWeight(state, exerciseId);
  const [text, setText] = useState(String(stored));
  const exercise = lookup(state, exerciseId);
  // Counted another way, the number may have been rounded: show what is stored.
  const steps = !!exercise?.steps;
  useEffect(() => setText(String(nextWeight(state, exerciseId))), [steps]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!exercise || exercise.unloaded) return null;

  const assisted = !!exercise.assistable;
  const holds = !!exercise.holds;
  const valid = parseWeight(text, assisted) !== null;
  const perDumbbell = exercise.perHand ? ", per hand" : "";
  const hint = holds
    ? `Seconds to hold at the hardest point of every rep, up to ${HOLD_MAX}. 0 is just the reps.`
    : exercise.bodyweight
    ? assisted
      ? "0 is bodyweight. Above adds weight; below is help from the assist machine."
      : "0 is bodyweight. Above adds weight."
    : steps
    ? "The step you will set the machine to next time."
    : `What you will lift next time${perDumbbell}.`;

  return (
    <View style={{ gap: space.s }}>
      <SectionLabel>{holds ? "Hold" : steps ? "Current step" : "Current weight"}</SectionLabel>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
        <TextInput
          value={text}
          onChangeText={(next) => {
            setText(next);
            const weight = parseWeight(next, assisted);
            if (weight !== null) setState((s) => setExerciseWeight(s, exerciseId, weight));
          }}
          onBlur={() => setText(String(stored))}
          // The decimal pad has no minus key.
          keyboardType={assisted ? "numbers-and-punctuation" : "decimal-pad"}
          selectTextOnFocus
          accessibilityLabel={holds ? "Hold in seconds" : exercise.steps ? "Step on the machine" : `Weight in ${unitSpoken()}`}
          selectionColor={colors.text}
          style={{
            flex: 1,
            // A text field on the web is as wide as twenty characters unless told otherwise, and pushed the unit off the screen.
            minWidth: 0,
            minHeight: touch.row,
            paddingHorizontal: space.m,
            borderRadius: radii.corner,
            backgroundColor: colors.surface,
            color: colors.text,
            ...font.heading,
            fontFamily: fonts.strong,
          }}
        />
        <Text style={{ flexShrink: 0, color: colors.muted, ...font.body }}>
          {holds ? "s" : exercise.steps ? "step" : exercise.perHand ? `${unitNow()} per hand` : unitNow()}
        </Text>
      </View>
      <Text style={{ color: valid ? colors.muted : colors.bend, ...font.caption }}>
        {valid
          ? `${hint} Shared by every workout using this exercise. Changes save automatically.`
          : holds
            ? "Enter a number of seconds, 0 or more. The previous one is kept until then."
            : `Enter a ${exercise.steps ? "step" : `weight in ${unitNow()}`}${assisted ? "" : ", 0 or more"}. The previous one is kept until then.`}
      </Text>
      {/* Some machines are only numbered, 1, 2, 3 down the stack: those are
          steps, not a weight, and it moves one at a time (22 December 2026). */}
      {holds || exercise.bodyweight || exercise.timed ? null : (
        <View style={{ gap: space.s, paddingTop: space.m }}>
          <SectionLabel>Counted in</SectionLabel>
          <View accessibilityRole="radiogroup" accessibilityLabel="Counted in" style={{ flexDirection: "row", gap: space.s }}>
            <Chip radio label={unitNow()} on={!steps} style={{ flex: 1 }} onPress={() => setState((s) => editExercise(s, exerciseId, { steps: false }))} />
            <Chip radio label="Numbered steps" on={steps} style={{ flex: 1 }} onPress={() => setState((s) => editExercise(s, exerciseId, { steps: true }))} />
          </View>
          <Text style={{ color: colors.muted, ...font.caption }}>
            {steps
              ? "For a machine that shows no weight. It goes up one step at a time."
              : "Choose numbered steps for a machine that shows no weight."}
          </Text>
        </View>
      )}
    </View>
  );
}
