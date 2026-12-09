import { useRouter } from "expo-router";
import { ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { BackButton } from "@/components/buttons";
import { Catalogue } from "@/components/catalogue";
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
      <BackButton accessibilityLabel="Back to You" onPress={() => (router.canGoBack() ? router.back() : router.replace("/profile"))} />
      <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.display, ...font.hero }}>
        Exercises
      </Text>
      <InlineTip id="library" />
      <Catalogue />
    </ScrollView>
  );
}
