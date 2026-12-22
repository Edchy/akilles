import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, Button } from "@/components/buttons";
import { GuideVideo } from "@/components/guide-video";
import { Illustration } from "@/components/illustration";
import { Column } from "@/components/screen";
import { BigButton } from "@/components/sheet";
import { Text } from "@/components/text";
import { colors, font, PICTURE_WHITE, space } from "@/constants/theme";
import { chainFor } from "@/data/chains";
import { byId, comboMoves } from "@/data/exercises";
import { guideFor } from "@/data/guides";
import { fullName } from "@/lib/exercise-name";

/** A level's picture in a ladder's list of levels. */
const STEP_PICTURE = 64;

/**
 * An exercise looked at before it is picked — from a swap list, Plan's
 * replacements or adding to a workout — since a name alone is not always
 * enough to know a movement by. Laid over the sheet it was opened from (see
 * `Sheet`'s `over`): its picture moving, the one line to remember, whether
 * it goes one side at a time, then how to do it, what to watch out for, a
 * ladder's levels and the demo video, in one plain column. The button that
 * picks it is held at the foot. (Until 16 December 2026 the button sat in
 * the middle, with the video and the guide's grey and navy cards under it:
 * nowhere to look first.) Back is back to the list, as it was.
 */
export function ExercisePreview({
  id,
  verb,
  taken = false,
  also,
  onBack,
  onPick,
}: {
  id: string;
  /** What picking it does: "Swap to this", "Add this". */
  verb: string;
  /** Already in the workout, or the one in use now: it can be looked at, not picked. */
  taken?: boolean;
  /** A second way to pick it, under the first: "From now on". */
  also?: { label: string; onPress: () => void };
  onBack: () => void;
  onPick: () => void;
}) {
  const exercise = byId(id);
  const name = exercise ? fullName(exercise.name) : "Exercise";
  // A ladder's goal: choosing it is choosing the ladder, so it says so, and
  // shows the steps.
  const ladder = chainFor(id);
  const steps = ladder?.steps.map((s) => ({ ...s, name: byId(s.exerciseId)?.name ?? s.exerciseId })) ?? [];
  const guide = guideFor(id);
  const insets = useSafeAreaInsets();
  const heading = { color: colors.text, fontSize: font.lead.fontSize, fontWeight: "700" } as const;
  // One column, read top to bottom, and the way to pick it always in reach:
  //   the picture, moving, and the one line to remember
  //   How to do it     the steps, as a plain numbered list
  //   Watch out        the one mistake
  //   The levels       a ladder's, with their pictures
  //   the demo video   last, for whoever wants to see a person do it
  //   [ the buttons ]  held at the foot, over whatever is scrolled
  // No cards in it: headings and space do the dividing.
  return (
    <View style={{ flex: 1 }}>
      {/* The margin outside the column, as below, so the name starts where the words under it do. */}
      <View style={{ paddingHorizontal: space.xl, paddingTop: space.l, paddingBottom: space.s }}>
        <Column style={{ gap: space.s }}>
          <BackButton onPress={onBack} accessibilityLabel="Back to the list" />
          <Text accessibilityRole="header" style={{ color: colors.text, fontSize: font.heading.fontSize, fontWeight: "700" }}>
            {name}
          </Text>
        </Column>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.xl }}>
        <Column style={{ gap: space.xxl, paddingTop: space.s }}>
          <View style={{ gap: space.m, alignSelf: "stretch" }}>
            <Illustration
              key={id}
              id={id}
              melt={PICTURE_WHITE}
              style={{ height: 220, backgroundColor: PICTURE_WHITE }}
            />
            {exercise?.cue ? <Text style={{ color: colors.text, ...font.lead }}>{exercise.cue}</Text> : null}
            {exercise?.sides ? (
              <Text style={{ color: colors.muted, ...font.small }}>One side at a time: the reps are for each side.</Text>
            ) : null}
          </View>
          {guide ? (
            <View style={{ gap: space.m, alignSelf: "stretch" }}>
              <Text accessibilityRole="header" style={heading}>How to do it</Text>
              {guide.steps.map((step, i) => (
                <View key={i} style={{ flexDirection: "row", gap: space.m, alignItems: "flex-start" }}>
                  <Text aria-hidden style={{ width: 20, color: colors.muted, ...font.body, fontWeight: "700" }}>{i + 1}</Text>
                  <Text style={{ flex: 1, color: colors.text, ...font.body }}>
                    {guide.stepTitles?.[i] ? <Text style={{ fontWeight: "700" }}>{`${guide.stepTitles[i]}. `}</Text> : null}
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {guide?.avoid ? (
            <View style={{ gap: space.s, alignSelf: "stretch" }}>
              <Text accessibilityRole="header" style={heading}>Watch out</Text>
              <Text style={{ color: colors.text, ...font.body }}>{guide.avoid}</Text>
            </View>
          ) : null}
          {exercise?.combo ? (
            <View style={{ gap: space.m, alignSelf: "stretch" }}>
              <Text accessibilityRole="header" style={heading}>The moves</Text>
              <Text style={{ color: colors.text, ...font.body }}>A combo: these are done one after the other, without resting. All of them together are one set.</Text>
              {comboMoves(exercise).map((m, i) => (
                <View key={m.id} style={{ flexDirection: "row", gap: space.m, alignItems: "flex-start" }}>
                  <Text aria-hidden style={{ width: 20, color: colors.muted, ...font.body, fontWeight: "700" }}>{i + 1}</Text>
                  <View style={{ flex: 1, gap: space.xxs }}>
                    <Text style={{ color: colors.text, ...font.body, fontWeight: "700" }}>{m.name}</Text>
                    <Text style={{ color: colors.muted, ...font.small }}>{m.line}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          {ladder && steps.length > 1 ? (
            <View style={{ gap: space.m, alignSelf: "stretch" }}>
              <Text accessibilityRole="header" style={heading}>The levels</Text>
              <Text style={{ color: colors.text, ...font.body }}>You start on the one you can do, and move up when it gets easy.</Text>
              {steps.map((s, i) => (
                <View key={s.exerciseId} accessible accessibilityLabel={`Level ${i + 1}: ${fullName(s.name)}. ${s.why}`} style={{ flexDirection: "row", gap: space.m, alignItems: "flex-start" }}>
                  <Illustration id={s.exerciseId} compact style={{ width: STEP_PICTURE, height: STEP_PICTURE }} />
                  <View style={{ flex: 1, gap: space.xxs }}>
                    <Text style={{ color: colors.text, ...font.body, fontWeight: "700" }}>{`${i + 1} · ${fullName(s.name)}`}</Text>
                    <Text style={{ color: colors.muted, ...font.small }}>{s.why}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          <View style={{ alignSelf: "stretch" }}>
            <GuideVideo key={`video:${id}`} id={id} />
          </View>
        </Column>
      </ScrollView>
      {/* The way to pick it, always in reach: what is above scrolls under a hairline. */}
      <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingHorizontal: space.xl, paddingTop: space.m, paddingBottom: Math.max(insets.bottom, space.l) }}>
        <Column style={{ gap: space.s }}>
          <BigButton label={verb} disabled={taken} onPress={onPick} />
          {also && !taken ? <Button kind="secondary" label={also.label} onPress={also.onPress} /> : null}
          {taken ? <Text style={{ color: colors.muted, ...font.small, textAlign: "center" }}>Already in this workout.</Text> : null}
        </Column>
      </View>
    </View>
  );
}
