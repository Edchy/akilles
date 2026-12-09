import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { BackButton } from "@/components/buttons";
import { Button } from "@/components/buttons";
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
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + screenEdge.top,
        paddingHorizontal: space.xl,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        paddingBottom: barSpace + screenEdge.bottom,
        gap: space.xl,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.m }}>
        <BackButton accessibilityLabel="Back to You" onPress={() => (router.canGoBack() ? router.back() : router.replace("/profile"))} />
        <Button label="New" icon="plus" kind="primary" accessibilityLabel="New exercise" onPress={() => setAsking(true)} />
      </View>
      <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.display, ...font.hero }}>
        Exercises
      </Text>
      <InlineTip id="library" />
      <Catalogue make={make} onMaking={made} />
      <Sheet visible={asking} title="New exercise" onClose={() => setAsking(false)}>
        <View style={{ gap: space.m, paddingTop: space.m }}>
          <Text style={{ color: colors.muted, ...font.body }}>What kind?</Text>
          <OpenRow large title="One move" detail="A single exercise, done in sets. Like a cable fly your gym has." onPress={() => pick("one")} />
          <OpenRow large title="A routine" detail="A few moves in a row, timed, one after another. Like your own warm-up." onPress={() => pick("routine")} />
          <OpenRow large title="An exercise with levels" detail="Easier to harder versions of one move. Klay starts you on yours and moves you up." onPress={() => pick("ladder")} />
          <Text style={{ color: colors.muted, ...font.small }}>
            Whatever you make is here with the rest, and Add on a workout puts it in.
          </Text>
        </View>
      </Sheet>
    </ScrollView>
  );
}
