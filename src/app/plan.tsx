import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePathname } from "expo-router";

import { useBarSpace } from "@/components/bottom-bar";
import { Icon } from "@/components/icon";
import { PlansSheet } from "@/components/plans-sheet";
import { Sheet } from "@/components/sheet";
import { EXAMPLES } from "@/lib/plan-advice";
import { Text } from "@/components/text";
import { Tour, useTourTarget, type TourStep } from "@/components/tour";
import { Modules } from "@/components/modules";
import { COLUMN } from "@/components/screen";
import { colors, dimmed, fonts, font, space, screenEdge, stroke, iconSize, touch } from "@/constants/theme";
import { loopInUse, planTitle, seeTip, seenTip, useSession, wantsIntro, wantsOnboarding } from "@/store/session";

/**
 * Your plan: the workouts you do, in turn, and nothing said about them that
 * the list does not say itself (the one up next is marked "Next"). A tap on
 * a workout opens it. What changes the list is on the list (see `Modules`):
 * there is no Edit to turn on, and a line under the heading says what can
 * be done. (It said "Push, pull, legs is where you start": true on day
 * one, tired by day ten. The first run says that, once.)
 *
 * The heading is the plan's name, "My plan" until you name it, and opens
 * your plans (`PlansSheet`): the one you are on, any others, and New plan.
 * A plan you leave waits exactly as it was, so another plan is how you
 * train somewhere else, or try something without losing what you have.
 * Everyone has one plan until they make another, and nothing about plans
 * is on this screen but the name.
 *
 * (The same list of plans was here until 16 December 2026. For a day it
 * was two places, Gym and Home, with three sizes of gym plan under Edit;
 * that was three ideas for what is one: a list of workouts, one in use.)
 */
/** The round Ask Klay button: a thumb's width, the heading's height. */
const ASK_SIZE = 44;

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  const scroll = useRef<ScrollView>(null);
  // The plan's name opens the list of plans: the one place to change plan.
  const { state, setState } = useSession();
  const [plansOpen, setPlansOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  // The first visit gets a tour (see `components/tour.tsx`): what the list
  // is, where it is changed, and the heading that opens the other plans.
  const listTour = useTourTarget("plan-list");
  const placeTour = useTourTarget("plan-place");
  const onPlan = usePathname() === "/plan";
  // Not over the first run, which lies over this screen when it is begun here.
  const tourDue = onPlan && !wantsOnboarding(state) && !wantsIntro(state) && !seenTip(state, "tour-plan-2");
  const [touring, setTouring] = useState(false);
  useEffect(() => {
    setTouring(false);
    if (!tourDue) return;
    const wait = setTimeout(() => setTouring(true), 500);
    return () => clearTimeout(wait);
  }, [tourDue]);
  const many = state.workouts.length;
  // What the plan is and everything that can be done to it, one thing at a
  // time: the turn, a workout opened, moved, paused and deleted, one added,
  // and other plans. (Two steps until 17 December 2026, before pausing came
  // back and plans could be made and switched between.)
  const tourSteps: TourStep[] = [
    {
      target: "plan-list",
      title: "Your plan",
      text: many > 1
        ? "These are your workouts. You do them in turn, one each time you train, then from the top again."
        : "This is your workout, the one you do each time you train.",
    },
    {
      target: "plan-card",
      title: "A workout opens",
      text: "A tap opens it, to change its exercises, sets and name.",
    },
    {
      target: "plan-card",
      title: "Move it, pause it, delete it",
      text: "The handle on the left drags it to another place in the turn. Swiped left, it shows Pause and Delete. A paused workout sits out and keeps its place until you resume it.",
    },
    {
      target: "plan-add",
      title: "Add your own",
      text: "A workout you add joins the turn with the others.",
    },
    {
      target: "plan-place",
      title: "More than one plan",
      text: "The name up here opens your plans. Make another to train somewhere else, or to try something, and switch between them whenever you like. The plan you leave waits exactly as it was.",
    },
  ];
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
        paddingHorizontal: space.l,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        paddingBottom: barSpace + space.l,
        gap: space.l,
      }}
    >
      <View style={{ gap: space.l }}>
        {/* The heading, and Edit: the one door to everything that changes the list. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, minHeight: touch.min }}>
          <Pressable
            accessibilityLabel={`${planTitle(state, loopInUse(state))}. Your plans`}
            accessibilityRole="button"
            onPress={() => setPlansOpen(true)}
            hitSlop={touch.slop}
            style={({ pressed }) => ({ flex: 1, flexDirection: "row", alignItems: "center", gap: space.s, opacity: pressed ? dimmed.pressedText : 1 })}
          >
            <View ref={placeTour} style={{ flexShrink: 1, flexDirection: "row", alignItems: "center", gap: space.s }}>
            <Text accessibilityRole="header" style={{ flexShrink: 1, color: colors.text, fontFamily: fonts.display, ...font.title }}>
              {planTitle(state, loopInUse(state))}
            </Text>
            <Icon name="expand" size={iconSize.m} color={colors.text} />
            </View>
          </Pressable>
          {/* Ask Klay: a small round "?" beside the name. A placeholder (see `lib/plan-advice`). */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ask Klay"
            accessibilityHint="Help with changing your plan."
            hitSlop={touch.slop}
            onPress={() => setAsking(true)}
            style={({ pressed }) => ({
              width: ASK_SIZE,
              height: ASK_SIZE,
              borderRadius: ASK_SIZE / 2,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: stroke.outline,
              borderColor: colors.text,
              opacity: pressed ? dimmed.pressedText : 1,
            })}
          >
            <Text ui style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>?</Text>
          </Pressable>
        </View>
        <Text style={{ color: colors.muted, ...font.body }}>
          Add, edit, reorder, pause or remove your workouts.
        </Text>
        <View ref={listTour}>
          <Modules onDragChange={setDragging} />
        </View>
      </View>
    </ScrollView>
    {touring ? <Tour steps={tourSteps} onDone={() => { setTouring(false); setState((s) => seeTip(s, "tour-plan-2")); }} /> : null}
    <PlansSheet visible={plansOpen} onClose={() => setPlansOpen(false)} />
    <Sheet visible={asking} title="Ask Klay" closeLabel="Close" onClose={() => setAsking(false)}>
      <View style={{ gap: space.m, paddingTop: space.m }}>
        <Text style={{ color: colors.text, ...font.body }}>
          Not built yet. The idea: say or type what you want, and Klay shows the change it would make to your plan. Nothing changes until you say yes.
        </Text>
        <View style={{ gap: space.s }}>
          <Text style={{ color: colors.muted, ...font.caption }}>Things you could ask</Text>
          {EXAMPLES.map((q) => (
            <Text key={q} style={{ color: colors.text, ...font.body }}>{`“${q}”`}</Text>
          ))}
        </View>
      </View>
    </Sheet>
    </View>
  );
}
