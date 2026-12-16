import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { Icon } from "@/components/icon";
import { PlansSheet } from "@/components/plans-sheet";
import { Text } from "@/components/text";
import { Modules } from "@/components/modules";
import { COLUMN } from "@/components/screen";
import { colors, dimmed, fonts, font, space, screenEdge } from "@/constants/theme";
import { loopInUse, loopName, useSession } from "@/store/session";


/**
 * Your plan: its name, one line on what a plan is, and its workouts in the
 * order you do them. Only that — the exercises they could hold are in You ›
 * Exercises. Tap a workout to change what is in it.
 *
 * Klay is one plan, Push, Pull, Legs, that everyone starts on and makes
 * their own a card at a time. Until 16 December 2026 the name here opened a
 * list of other plans (the advanced one, Kettlebell Flow, Glutes at home:
 * kept in `archive/plans`) and a + made a new workout. Both are gone from
 * this page. A phone already on another plan still gets the list, from the
 * name, so it is not left there with no way back.
 */
export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  const scroll = useRef<ScrollView>(null);
  // The plan's name opens the list of plans: the one place to change plan.
  const { state } = useSession();
  const count = state.workouts.length;
  const [plansOpen, setPlansOpen] = useState(false);
  const elsewhere = loopInUse(state) !== "ppl";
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
        paddingBottom: barSpace + space.xl,
        gap: space.xl,
      }}
    >
      <View style={{ gap: space.xxl }}>
        {/* The plan's name, one line beside its chevron: the button that changes plan. */}
        <View style={{ gap: space.s }}>
          <Pressable
            accessibilityLabel={elsewhere ? `Your plan: ${loopName(state, loopInUse(state))}. Change plan` : "Your plan"}
            disabled={!elsewhere}
            accessibilityRole={elsewhere ? "button" : "header"}
            onPress={() => setPlansOpen(true)}
            hitSlop={8}
            style={({ pressed }) => ({ alignSelf: "flex-start", maxWidth: "100%", opacity: pressed ? dimmed.pressedText : 1 })}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, minHeight: 44 }}>
              <Text
                accessibilityRole="header"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                style={{ flexShrink: 1, color: colors.text, fontFamily: fonts.display, ...font.title }}
              >
                {/* One plan, so no name to tell it from another: "PPL" said nothing here. */}
                {elsewhere ? loopName(state, loopInUse(state)) : "Your plan"}
              </Text>
              {elsewhere ? <Icon name="expand" size={22} color={colors.text} /> : null}
            </View>
          </Pressable>
          <Text style={{ color: colors.muted, ...font.body }}>
            {count === 0
              ? "No workouts yet."
              : count === 1
                ? "Each time you train, you do this workout."
                : "Each time you train, you do the next workout on this list."}
          </Text>
        </View>
        <Modules onDragChange={setDragging} />
      </View>
    </ScrollView>
    {elsewhere ? <PlansSheet visible={plansOpen} onClose={() => setPlansOpen(false)} /> : null}
    </View>
  );
}
