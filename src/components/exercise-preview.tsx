import { View } from "react-native";

import { GuideVideo } from "@/components/guide-video";
import { hasIllustration, Illustration } from "@/components/illustration";
import { PreviewHeading, PreviewPage } from "@/components/preview-page";
import { Text } from "@/components/text";
import { cardFormat } from "@/lib/find-exercise";
import { cardGround, colors, font, fonts, PICTURE_WHITE, space } from "@/constants/theme";
import { chainFor } from "@/data/chains";
import { byId, comboMoves } from "@/data/exercises";
import { guideFor } from "@/data/guides";
import { fullName } from "@/lib/exercise-name";

/** The picture at the top, and the room a step's number takes at the start of its line. */
const PREVIEW_PICTURE = 220;
const COUNT_WIDE = 28;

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
  name: given,
  cue: givenCue,
  moves,
  verb,
  taken = false,
  takenNote,
  also,
  onBack,
  onPick,
}: {
  id: string;
  /** Its name, where it is not a lift: a cardio machine, a mobility routine. */
  name?: string;
  /** Its one line to remember, likewise. */
  cue?: string;
  /** What it is made of, likewise: a routine's moves, each with how long. */
  moves?: { id: string; name: string; line: string }[];
  /** What picking it does: "Swap to this", "Add this". */
  verb: string;
  /** Already in the workout, or the one in use now: it can be looked at, not picked. */
  taken?: boolean;
  /** Why not, when it is something other than "Already in this workout.". */
  takenNote?: string;
  /** A second way to pick it, under the first: "From now on". */
  also?: { label: string; onPress: () => void };
  onBack: () => void;
  onPick: () => void;
}) {
  const exercise = byId(id);
  const format = exercise && cardFormat(exercise);
  const name = given ?? (exercise ? fullName(exercise.name) : "Exercise");
  const cue = givenCue ?? exercise?.cue;
  // A lift's combo and a routine are both a list of moves, set the same way.
  const parts = moves ?? (exercise?.combo ? comboMoves(exercise) : []);
  // A ladder's goal: choosing it is choosing the ladder, so it says so, and
  // shows the steps.
  const ladder = chainFor(id);
  const steps = ladder?.steps.map((s) => ({ ...s, name: byId(s.exerciseId)?.name ?? s.exerciseId })) ?? [];
  const guide = guideFor(id);
  // One column, read top to bottom, on the page every pick shares (`PreviewPage`):
  //   the picture, moving, and the one line to remember
  //   How to do it     the steps, as a plain numbered list
  //   Watch out        the one mistake
  //   The levels       a ladder's, with their pictures
  //   the demo video   last, for whoever wants to see a person do it
  // No cards in it: headings and space do the dividing.
  return (
    <PreviewPage background={format ? cardGround(format) : undefined} name={name} verb={verb} taken={taken} takenNote={takenNote} also={also} onBack={onBack} onPick={onPick}>
          {hasIllustration(id) || cue || exercise?.sides ? (
          <View style={{ gap: space.s, alignSelf: "stretch" }}>
            {hasIllustration(id) ? (
            <Illustration
              key={id}
              id={id}
              melt={PICTURE_WHITE}
              style={{ height: PREVIEW_PICTURE, backgroundColor: PICTURE_WHITE }}
            />
            ) : null}
            {cue ? <Text style={{ color: colors.text, ...font.body }}>{cue}</Text> : null}
            {exercise?.sides ? (
              <Text style={{ color: colors.muted, ...font.caption }}>One side at a time: the reps are for each side.</Text>
            ) : null}
          </View>
          ) : null}
          {guide ? (
            <View style={{ gap: space.s, alignSelf: "stretch" }}>
              <PreviewHeading>How to do it</PreviewHeading>
              {guide.steps.map((step, i) => (
                <View key={i} style={{ flexDirection: "row", gap: space.s, alignItems: "flex-start" }}>
                  <Text aria-hidden style={{ width: COUNT_WIDE, color: colors.muted, fontFamily: fonts.strong, ...font.body }}>{i + 1}</Text>
                  <Text style={{ flex: 1, color: colors.text, ...font.body }}>
                    {guide.stepTitles?.[i] ? <Text style={{ fontFamily: fonts.strong }}>{`${guide.stepTitles[i]}. `}</Text> : null}
                    {step}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {guide?.avoid ? (
            <View style={{ gap: space.s, alignSelf: "stretch" }}>
              <PreviewHeading>Watch out</PreviewHeading>
              <Text style={{ color: colors.text, ...font.body }}>{guide.avoid}</Text>
            </View>
          ) : null}
          {parts.length > 0 ? (
            <View style={{ gap: space.s, alignSelf: "stretch" }}>
              <PreviewHeading>The moves</PreviewHeading>
              {exercise?.combo ? (
                <Text style={{ color: colors.text, ...font.body }}>A combo: these are done one after the other, without resting. All of them together are one set.</Text>
              ) : null}
              {parts.map((m, i) => (
                <View key={m.id} style={{ flexDirection: "row", gap: space.s, alignItems: "flex-start" }}>
                  <Text aria-hidden style={{ width: COUNT_WIDE, color: colors.muted, fontFamily: fonts.strong, ...font.body }}>{i + 1}</Text>
                  <View style={{ flex: 1, gap: space.xs }}>
                    <Text style={{ color: colors.text, fontFamily: fonts.strong, ...font.body }}>{m.name}</Text>
                    <Text style={{ color: colors.muted, ...font.caption }}>{m.line}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          {ladder && steps.length > 1 ? (
            <View style={{ gap: space.s, alignSelf: "stretch" }}>
              <PreviewHeading>The levels</PreviewHeading>
              <Text style={{ color: colors.text, ...font.body }}>You start on the one you can do, and move up when it gets easy.</Text>
              {steps.map((s, i) => (
                <View key={s.exerciseId} accessible accessibilityLabel={`Level ${i + 1}: ${fullName(s.name)}. ${s.why}`} style={{ flexDirection: "row", gap: space.s, alignItems: "flex-start" }}>
                  <Illustration id={s.exerciseId} compact style={{ width: STEP_PICTURE, height: STEP_PICTURE }} />
                  <View style={{ flex: 1, gap: space.xs }}>
                    <Text style={{ color: colors.text, fontFamily: fonts.strong, ...font.body }}>{`${i + 1} · ${fullName(s.name)}`}</Text>
                    <Text style={{ color: colors.muted, ...font.caption }}>{s.why}</Text>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          <View style={{ alignSelf: "stretch" }}>
            <GuideVideo key={`video:${id}`} id={id} />
          </View>
    </PreviewPage>
  );
}
