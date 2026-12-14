import { ScrollView, View } from "react-native";

import { BackButton } from "@/components/buttons";
import { GuideInstructions } from "@/components/guide";
import { GuideVideo } from "@/components/guide-video";
import { Illustration } from "@/components/illustration";
import { Column } from "@/components/screen";
import { BigButton } from "@/components/sheet";
import { Text } from "@/components/text";
import { colors, font, PICTURE_WHITE, space } from "@/constants/theme";
import { chainFor } from "@/data/chains";
import { byId } from "@/data/exercises";
import { fullName } from "@/lib/exercise-name";

/** A level's picture in a ladder's list of levels. */
const STEP_PICTURE = 64;

/**
 * An exercise looked at before it is picked — from a swap list, Plan's
 * replacements or adding to a workout — since a name alone is not always
 * enough to know a movement by. Laid over the sheet it was opened from (see
 * `Sheet`'s `over`): its picture moving, the one line to remember, whether
 * it goes one side at a time, then the button that picks it, then the video
 * and the steps for whoever wants more. Back is back to the list, as it was.
 */
export function ExercisePreview({
  id,
  verb,
  taken = false,
  onBack,
  onPick,
}: {
  id: string;
  /** What picking it does: "Swap to this", "Add this". */
  verb: string;
  /** Already in the workout, or the one in use now: it can be looked at, not picked. */
  taken?: boolean;
  onBack: () => void;
  onPick: () => void;
}) {
  const exercise = byId(id);
  const name = exercise ? fullName(exercise.name) : "Exercise";
  // A ladder's goal: choosing it is choosing the ladder, so it says so, and
  // shows the steps.
  const ladder = chainFor(id);
  const steps = ladder?.steps.map((s) => ({ ...s, name: byId(s.exerciseId)?.name ?? s.exerciseId })) ?? [];
  return (
    <View style={{ flex: 1 }}>
      <Column style={{ gap: space.s, paddingHorizontal: space.xl, paddingTop: space.l, paddingBottom: space.s }}>
        <BackButton onPress={onBack} accessibilityLabel="Back to the list" />
        <Text accessibilityRole="header" style={{ color: colors.text, fontSize: font.heading.fontSize, fontWeight: "700" }}>
          {name}
        </Text>
      </Column>
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.xxxl }}>
        <Column style={{ gap: space.xl, paddingTop: space.s }}>
          <Illustration
            key={id}
            id={id}
            melt={PICTURE_WHITE}
            style={{ height: 220, backgroundColor: PICTURE_WHITE }}
          />
          {exercise?.cue || exercise?.sides ? (
            <View style={{ gap: space.xs, alignSelf: "stretch" }}>
              {exercise.cue ? <Text style={{ color: colors.text, ...font.body }}>{exercise.cue}</Text> : null}
              {exercise.sides ? (
                <Text style={{ color: colors.muted, ...font.small }}>One side at a time: the reps are for each side.</Text>
              ) : null}
            </View>
          ) : null}
          {ladder && steps.length > 1 ? (
            <Text style={{ color: colors.text, ...font.body, alignSelf: "stretch" }}>
              {`${steps.length} levels, from ${steps[0].name.toLowerCase()} to ${steps[steps.length - 1].name.toLowerCase()}. You start on the one you can do, and move up when it gets easy.`}
            </Text>
          ) : null}
          <View style={{ gap: space.s, alignSelf: "stretch" }}>
            <BigButton label={verb} disabled={taken} onPress={onPick} />
            {taken ? <Text style={{ color: colors.muted, ...font.small, textAlign: "center" }}>Already in this workout.</Text> : null}
          </View>
          {ladder && steps.length > 1 ? (
            <View style={{ gap: space.m, alignSelf: "stretch" }}>
              <Text accessibilityRole="header" style={{ color: colors.text, fontSize: font.lead.fontSize, fontWeight: "700" }}>The levels</Text>
              {steps.map((s, i) => (
                <View key={s.exerciseId} accessible accessibilityLabel={`Level ${i + 1}: ${s.name}. ${s.why}`} style={{ flexDirection: "row", gap: space.m, alignItems: "flex-start" }}>
                  <Illustration id={s.exerciseId} compact style={{ width: STEP_PICTURE, height: STEP_PICTURE }} />
                  <View style={{ flex: 1, gap: space.xxs }}>
                    <Text style={{ color: colors.text, ...font.body, fontWeight: "700" }}>{`Level ${i + 1} · ${s.name}`}</Text>
                    <Text style={{ color: colors.muted, ...font.small }}>{s.why}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          <GuideVideo key={`video:${id}`} id={id} />
          <GuideInstructions key={`steps:${id}`} id={id} />
        </Column>
      </ScrollView>
    </View>
  );
}
