import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { BackButton } from "@/components/buttons";
import { AddButton, NEW_SIZE } from "@/components/modules";
import { Catalogue, type NewKind } from "@/components/catalogue";
import { OpenRow, SHEET_SWAP_MS, Sheet } from "@/components/sheet";
import { COLUMN } from "@/components/screen";
import { Text } from "@/components/text";
import { InlineTip } from "@/components/tips";
import { colors, fonts, font, space, screenEdge } from "@/constants/theme";

/**
 * Every exercise and stretch Klay knows, with how to do each: opened from
 * You, to look things up. Plan is only your workouts; this is where the rest
 * of what they could hold lives.
 */
export default function ExercisesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  // New asks one thing — what kind? — then opens that maker.
  const [asking, setAsking] = useState(false);
  const [make, setMake] = useState<NewKind | null>(null);
  const pick = (kind: NewKind) => {
    setAsking(false);
    setTimeout(() => setMake(kind), SHEET_SWAP_MS);
  };
  const made = useCallback(() => setMake(null), []);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + screenEdge.top,
        paddingHorizontal: space.xl,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        // Room for the round + above the bar.
        paddingBottom: barSpace + NEW_SIZE + space.xl,
        gap: space.xl,
      }}
    >
      <BackButton accessibilityLabel="Back to You" onPress={() => (router.canGoBack() ? router.back() : router.replace("/profile"))} />
      <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.display, ...font.hero }}>
        Exercises
      </Text>
      <InlineTip id="library" />
      <Catalogue make={make} onMaking={made} />
      <Sheet visible={asking} title="New exercise" onClose={() => setAsking(false)}>
        <View style={{ gap: space.m, paddingTop: space.m }}>
          <Text style={{ color: colors.muted, ...font.body }}>What kind?</Text>
          <OpenRow large title="One exercise" detail="Done in sets, like a machine your gym has." onPress={() => pick("one")} />
          <OpenRow large title="A routine" detail="A few stretches or moves done one after another, each for a set time. Like a warm-up." onPress={() => pick("routine")} />
          <OpenRow large title="An exercise with levels" detail="From easiest to hardest, like push-ups against a wall, then on the floor. You start on the one you can do, and go up a level when it gets easy." onPress={() => pick("ladder")} />
          <Text style={{ color: colors.muted, ...font.small }}>
            What you make shows up here, and you can add it to any workout.
          </Text>
        </View>
      </Sheet>
    </ScrollView>
    <AddButton bottom={barSpace + 4} label="New exercise" onPress={() => setAsking(true)} />
    </View>
  );
}
