import { router } from "expo-router";
import { View } from "react-native";

import { Button, LinkButton } from "@/components/buttons";
import { Text } from "@/components/text";
import { colors, radii, font, space } from "@/constants/theme";
import type { Track } from "@/data/growth";
import {
  keepGrowth,
  moveUp,
  moveUpDue,
  readyWorkouts,
  stayOnBeginner,
  undoGrowth,
  useSession,
  type GrowthChange,
} from "@/store/session";

/** "Cable crossover in Push, Face pull in Pull and Leg curl in Legs." */
const where = (changes: GrowthChange[], track: Track): string => {
  const parts = track === "lift"
    ? changes.map((c) => `${c.what} in ${c.workout}`)
    : [`${changes.map((c) => c.workout).join(", ").replace(/, ([^,]*)$/, " and $1")}`];
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0];
};

/**
 * One round on Beginner earns a question, on Next up: more exercises in
 * each workout, or keep it like this. Nothing changes until you answer,
 * and "Keep it like this" asks again twelve workouts on. Never asked of a
 * plan you have built out yourself (see `moveUpDue`).
 *
 * Until 17 December 2026 the plan took a step by itself and said so here
 * with Keep it and Not yet. A step taken then and not yet answered is
 * still shown that way.
 */
export function GrowthOffer() {
  const { state, setState } = useSession();
  const grew = state.growth?.grew;
  if (state.active) return null;
  if (!grew) {
    if (!moveUpDue(state)) return null;
    const count = (level: "beginner" | "intermediate") => Math.max(...readyWorkouts(state, level).map((w) => w.exercises.length));
    return (
      <Card>
        <Text style={{ color: colors.text, ...font.heading, fontWeight: "700" }}>
          {state.growth?.stayed === undefined ? "One round done. How does it feel?" : "How does it feel now?"}
        </Text>
        <Text style={{ color: colors.text, ...font.lead }}>
          {`Keep going like this, or add more exercises? Each workout has ${count("beginner")} lifts now. More makes it ${count("intermediate")}, with cardio and a longer stretch to finish. Your weights and swaps stay.`}
        </Text>
        <View style={{ gap: space.s }}>
          <Button kind="secondary" label="Add more exercises" onPress={() => setState((s) => moveUp(s))} />
          <View style={{ alignItems: "center" }}>
            <LinkButton kind="quiet" label="Keep it like this" onPress={() => setState((s) => stayOnBeginner(s))} />
          </View>
        </View>
      </Card>
    );
  }
  const said = SAID[grew.track];
  return (
    <Card>
      <Text style={{ color: colors.text, ...font.heading, fontWeight: "700" }}>
        Twelve workouts done. Your plan grew.
      </Text>
      <Text style={{ color: colors.text, ...font.lead }}>
        {`${said} ${where(grew.changes, grew.track)}.`}
      </Text>
      <View style={{ gap: space.s }}>
        <Button kind="secondary" label="Keep it" onPress={() => setState((s) => keepGrowth(s))} />
        <View style={{ flexDirection: "row", justifyContent: "center", gap: space.xl }}>
          <LinkButton kind="quiet" label="Not yet" onPress={() => setState((s) => undoGrowth(s))} />
          <LinkButton kind="link" label="See it in Plan" onPress={() => { setState((s) => keepGrowth(s)); router.navigate("/plan"); }} />
        </View>
      </View>
    </Card>
  );
}

/** How each step is said: "Added Face pull in Pull, …". */
const SAID: Record<Track, string> = {
  lift: "Added",
  cardio: "Five easy minutes of cardio to finish, in",
  stretch: "The Yoga flow to finish, in",
};

function Card({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ gap: space.l, padding: space.xl, borderRadius: radii.card, borderCurve: "continuous", backgroundColor: colors.surface }}>
      {children}
    </View>
  );
}
