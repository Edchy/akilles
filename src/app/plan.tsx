import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, usePathname } from "expo-router";

import { useBarSpace } from "@/components/bottom-bar";
import { LinkButton } from "@/components/buttons";
import { Icon } from "@/components/icon";
import { PlansSheet } from "@/components/plans-sheet";
import { Text } from "@/components/text";
import { Tour, useTourTarget, type TourStep } from "@/components/tour";
import { Modules } from "@/components/modules";
import { COLUMN } from "@/components/screen";
import { CLAY_LOOK, colors, dimmed, fonts, font, radii, space, screenEdge, stroke } from "@/constants/theme";
import { goToPlace, loopInUse, loopName, placeNow, seeTip, seenTip, useSession, type Place } from "@/store/session";


/** The two places, in the order of the switch. */
const PLACES: { id: Place; label: string }[] = [
  { id: "gym", label: "Gym" },
  { id: "home", label: "Home" },
];
/** How long "a workout is under way" stays after a tap on the other place. */
const REFUSED_MS = 5000;
/** Between the switch's ring and the half that is on. */
const PLACE_INSET = 3;

/**
 * Your plan: the workouts you do, in turn, and nothing said about them that
 * the list does not say itself (the one up next is marked "Next"). A tap on
 * a workout opens it. Edit turns on everything that changes the list:
 * reorder, remove, add a workout, start over (see `Modules`).
 *
 * Above the list, where you train: Gym or Home, each with a list of its
 * own. Away for a month is a month on Home; the Gym list waits as it was.
 *
 * Until 16 December 2026 the name here opened a list of other plans (the
 * advanced one, Kettlebell Flow, Glutes at home: kept in `archive/plans`),
 * a line under it explained what a plan is, and workouts were paused by a
 * swipe. A phone still on one of those plans gets the list of plans, from
 * the name, so it is not left there with no way back.
 */
export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  const scroll = useRef<ScrollView>(null);
  // The plan's name opens the list of plans: the one place to change plan.
  const { state, setState } = useSession();
  const [plansOpen, setPlansOpen] = useState(false);
  const place = placeNow(state);
  // A phone on one of the plans from before places keeps the list of plans, from the name.
  const elsewhere = !place;
  const [editing, setEditing] = useState(false);
  // The other place was tapped while a workout is under way: say why not.
  const [refused, setRefused] = useState(false);
  // Said for a few seconds, then gone; and gone on leaving the screen or ending the workout.
  const pathNow = usePathname();
  const underWay = !!state.active;
  useEffect(() => {
    if (!refused) return;
    if (!underWay || pathNow !== "/plan") return setRefused(false);
    const gone = setTimeout(() => setRefused(false), REFUSED_MS);
    return () => clearTimeout(gone);
  }, [refused, underWay, pathNow]);
  // The first visit gets a tour (see `components/tour.tsx`): what the list
  // is, where it is changed, and the other place. Edit is the one door to
  // the ready-made plans, and nothing else says it is there.
  const listTour = useTourTarget("plan-list");
  const editTour = useTourTarget("plan-edit");
  const placeTour = useTourTarget("plan-place", !!place);
  const onPlan = usePathname() === "/plan";
  const tourDue = onPlan && !elsewhere && !editing && !seenTip(state, "tour-plan");
  const [touring, setTouring] = useState(false);
  useEffect(() => {
    setTouring(false);
    if (!tourDue) return;
    const wait = setTimeout(() => setTouring(true), 500);
    return () => clearTimeout(wait);
  }, [tourDue]);
  const many = state.workouts.length;
  const tourSteps: TourStep[] = [
    {
      target: "plan-list",
      title: "Your workouts",
      text: many > 1
        ? "You do these in turn, one each time you train, then from the top again. Tap one to see what's in it."
        : "This is your workout. Tap it to see what's in it.",
    },
    {
      target: "plan-edit",
      title: "Change your plan",
      text: place === "home"
        ? "Edit lets you reorder or remove workouts and add your own."
        : "Edit lets you reorder or remove workouts, add your own, or pick a bigger or smaller ready-made plan.",
    },
    {
      target: "plan-place",
      title: "Away from the gym?",
      text: "Switch to Home for workouts that need no equipment. Your gym plan waits here, just as you left it.",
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
        paddingHorizontal: space.xl,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        paddingBottom: barSpace + space.xl,
        gap: space.xl,
      }}
    >
      <View style={{ gap: space.xl }}>
        {/* The heading, and Edit: the one door to everything that changes the list. */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 44 }}>
          <Pressable
            accessibilityLabel={elsewhere ? `Your plan: ${loopName(state, loopInUse(state))}. Change plan` : "Your plan"}
            disabled={!elsewhere}
            accessibilityRole={elsewhere ? "button" : undefined}
            onPress={() => setPlansOpen(true)}
            hitSlop={8}
            style={({ pressed }) => ({ flex: 1, flexDirection: "row", alignItems: "center", gap: space.s, opacity: pressed ? dimmed.pressedText : 1 })}
          >
            <Text accessibilityRole="header" style={{ flexShrink: 1, color: colors.text, fontFamily: fonts.display, ...font.title }}>
              {/* One plan, so no name to tell it from another: "PPL" said nothing here. */}
              {elsewhere ? loopName(state, loopInUse(state)) : "Your plan"}
            </Text>
            {elsewhere ? <Icon name="expand" size={22} color={colors.text} /> : null}
          </Pressable>
          <View ref={editTour}>
            <LinkButton label={editing ? "Done" : "Edit"} accessibilityLabel={editing ? "Done editing your plan" : "Edit your plan"} onPress={() => setEditing((on) => !on)} />
          </View>
        </View>
        {/* Where you train: each place has its own list, and the other waits as it was. */}
        {place ? (
          <View style={{ gap: space.s }}>
            <View ref={placeTour} accessibilityRole="radiogroup" accessibilityLabel="Where you train" style={{ flexDirection: "row", padding: PLACE_INSET, gap: PLACE_INSET, borderRadius: radii.pill, borderWidth: stroke.ink, borderColor: CLAY_LOOK.ink }}>
              {PLACES.map((p) => {
                const on = p.id === place;
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="radio"
                    aria-checked={on}
                    accessibilityLabel={p.label}
                    // Mid-workout the other place can't be gone to: a tap says why, and only then.
                    aria-disabled={!!state.active && !on}
                    onPress={() => {
                      if (on) return;
                      if (state.active) return setRefused(true);
                      setState((s) => goToPlace(s, p.id));
                    }}
                    style={({ pressed }) => ({
                      flex: 1,
                      minHeight: 40,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: radii.pill,
                      backgroundColor: on ? CLAY_LOOK.ink : "transparent",
                      opacity: state.active && !on ? dimmed.disabled : pressed && !on ? dimmed.pressedText : 1,
                    })}
                  >
                    <Text ui style={{ color: on ? colors.white : colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>{p.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {state.active && refused ? (
              // Why the switch is still, and the way to what would free it: Today, where the workout waits.
              <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", columnGap: space.s }}>
                <Text style={{ color: colors.muted, ...font.small }}>A workout is under way.</Text>
                <LinkButton label="Finish it first" accessibilityLabel="Finish it first: go to Today" onPress={() => router.navigate("/")} />
              </View>
            ) : null}
          </View>
        ) : null}
        <View ref={listTour}>
          <Modules editing={editing} onDragChange={setDragging} />
        </View>
      </View>
    </ScrollView>
    {touring ? <Tour steps={tourSteps} onDone={() => { setTouring(false); setState((s) => seeTip(s, "tour-plan")); }} /> : null}
    {elsewhere ? <PlansSheet visible={plansOpen} onClose={() => setPlansOpen(false)} /> : null}
    </View>
  );
}
