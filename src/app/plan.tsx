import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { Icon } from "@/components/icon";
import { PlansSheet } from "@/components/plans-sheet";
import { Text } from "@/components/text";
import { Modules, NEW_SIZE, NewWorkoutButton } from "@/components/modules";
import { COLUMN } from "@/components/screen";
import { colors, dimmed, fonts, font, space, screenEdge } from "@/constants/theme";
import { loopInUse, loopName, useSession } from "@/store/session";


/**
 * Your plan: its name, one line on what a plan is, and its workouts in the
 * order you do them. Only that — the exercises they could hold are in You ›
 * Exercises — and the one place to change plan: tap its name.
 */
export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  const scroll = useRef<ScrollView>(null);
  // The plan's name opens the list of plans: the one place to change plan.
  const { state } = useSession();
  const count = state.workouts.length;
  const [plansOpen, setPlansOpen] = useState(false);
  // Frozen while a row is being dragged, or the drag would scroll the page too.
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const elements = [document.documentElement, document.body];
    const previous = elements.map((element) => element.style.overscrollBehaviorX);
    elements.forEach((element) => { element.style.overscrollBehaviorX = "none"; });
    return () => elements.forEach((element, index) => { element.style.overscrollBehaviorX = previous[index]; });
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
    <ScrollView
      ref={scroll}
      scrollEnabled={!dragging}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + screenEdge.top,
        paddingHorizontal: space.xl,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        // Room for the floating New workout button above the bar.
        paddingBottom: barSpace + NEW_SIZE + space.xl,
        gap: space.xl,
      }}
    >
      <View style={{ gap: space.l }}>
        {/* "Your plan" over its name, the name one line beside its chevron:
            the whole of it is the button that changes plan. */}
        <View style={{ gap: space.s }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Your plan: ${loopName(state, loopInUse(state))}. Change plan`}
            onPress={() => setPlansOpen(true)}
            hitSlop={8}
            style={({ pressed }) => ({ alignSelf: "flex-start", maxWidth: "100%", gap: space.xxs, opacity: pressed ? dimmed.pressedText : 1 })}
          >
            <Text style={{ color: colors.muted, ...font.small }}>Your plan</Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, minHeight: 44 }}>
              <Text
                accessibilityRole="header"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={{ flexShrink: 1, color: colors.text, fontFamily: fonts.display, ...font.title }}
              >
                {loopName(state, loopInUse(state))}
              </Text>
              <Icon name="expand" size={22} color={colors.text} />
            </View>
          </Pressable>
          <Text style={{ color: colors.muted, ...font.body }}>
            {count === 0
              ? "No workouts yet. Add one with +."
              : count === 1
                ? "Each time you train, you do this workout."
                : "Each time you train, you do the next workout on this list."}
          </Text>
        </View>
        <Modules onDragChange={setDragging} />
      </View>
    </ScrollView>
    <NewWorkoutButton bottom={barSpace + 4} />
    <PlansSheet visible={plansOpen} onClose={() => setPlansOpen(false)} />
    </View>
  );
}
