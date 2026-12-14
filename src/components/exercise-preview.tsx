import { ScrollView, View } from "react-native";

import { BackButton } from "@/components/buttons";
import { GuideInstructions } from "@/components/guide";
import { GuideVideo } from "@/components/guide-video";
import { Illustration } from "@/components/illustration";
import { Column } from "@/components/screen";
import { BigButton } from "@/components/sheet";
import { Text } from "@/components/text";
import { colors, font, PICTURE_WHITE, radii, space } from "@/constants/theme";
import { byId } from "@/data/exercises";
import { fullName } from "@/lib/exercise-name";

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
            style={{ height: 220, borderRadius: radii.card, borderCurve: "continuous", backgroundColor: PICTURE_WHITE }}
          />
          {exercise?.cue || exercise?.sides ? (
            <View style={{ gap: space.xs, alignSelf: "stretch" }}>
              {exercise.cue ? <Text style={{ color: colors.text, ...font.body }}>{exercise.cue}</Text> : null}
              {exercise.sides ? (
                <Text style={{ color: colors.muted, ...font.small }}>One side at a time: the reps are for each side.</Text>
              ) : null}
            </View>
          ) : null}
          <View style={{ gap: space.s, alignSelf: "stretch" }}>
            <BigButton label={verb} disabled={taken} onPress={onPick} />
            {taken ? <Text style={{ color: colors.muted, ...font.small, textAlign: "center" }}>Already in this workout.</Text> : null}
          </View>
          <GuideVideo key={`video:${id}`} id={id} />
          <GuideInstructions key={`steps:${id}`} id={id} />
        </Column>
      </ScrollView>
    </View>
  );
}
