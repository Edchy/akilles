import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useBarSpace } from "@/components/bottom-bar";
import { Catalogue } from "@/components/catalogue";
import { Icon } from "@/components/icon";
import { PlansSheet } from "@/components/plans-sheet";
import { Text } from "@/components/text";
import { Modules, NEW_SIZE, NewWorkoutButton } from "@/components/modules";
import { COLUMN } from "@/components/screen";
import { InlineTip } from "@/components/tips";
import { Segments } from "@/components/segments";
import { colors, dimmed, font, space, screenEdge } from "@/constants/theme";
import { loopInUse, loopName, useSession } from "@/store/session";


type Segment = "modules" | "exercises";

/**
 * Two views of the same thing: what your week is made of, and what it can be
 * made of. Kept on one tab because you rarely need the raw catalogue — but
 * kept as separate lists, since a program and a catalogue answer different
 * questions.
 */
export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  const router = useRouter();
  const { view } = useLocalSearchParams<{ view?: Segment }>();
  const segment: Segment = view === "exercises" ? "exercises" : "modules";
  const scroll = useRef<ScrollView>(null);
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [segment]);
  // The plan's name opens the list of plans, to change it without going to Profile.
  const { state } = useSession();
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
        paddingBottom: barSpace + (segment === "modules" ? NEW_SIZE + space.xl : space.xxl),
        gap: space.xl,
      }}
    >
      <Segments
        options={[
          { value: "modules", label: "Workouts" },
          { value: "exercises", label: "Library" },
        ]}
        value={segment}
        onChange={(value: Segment) => router.setParams({ view: value })}
      />

      {/* The first time the Library is seen, a line on what it is (see `components/tips.tsx`).
          Workouts says its own, once, at the top of its list. */}
      {segment === "exercises" ? <InlineTip id="library" /> : null}

      {segment === "modules" ? (
        <View style={{ gap: space.l }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Plan: ${loopName(state, loopInUse(state))}. Change plan`}
            onPress={() => setPlansOpen(true)}
            hitSlop={8}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              alignSelf: "flex-start",
              gap: space.xs,
              minHeight: 44,
              opacity: pressed ? dimmed.pressedText : 1,
            })}
          >
            <Text style={{ color: colors.text, ...font.heading, fontWeight: "700" }}>{loopName(state, loopInUse(state))}</Text>
            <Icon name="expand" size={18} color={colors.text} />
          </Pressable>
          <Modules onDragChange={setDragging} />
        </View>
      ) : (
        <Catalogue />
      )}
    </ScrollView>
    {segment === "modules" ? <NewWorkoutButton bottom={barSpace + 4} /> : null}
    <PlansSheet visible={plansOpen} onClose={() => setPlansOpen(false)} />
    </View>
  );
}
