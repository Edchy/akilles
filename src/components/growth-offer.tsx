import { router } from "expo-router";
import { useEffect } from "react";
import { View } from "react-native";

import { Button, LinkButton } from "@/components/buttons";
import { Text } from "@/components/text";
import { colors, radii, font, space } from "@/constants/theme";
import type { Track } from "@/data/growth";
import {
  growIfDue,
  growthOffer,
  keepGrowth,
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
 * Twelve workouts earn a bit more, and the plan takes it by itself (see
 * `growIfDue`): someone who just keeps coming ends up on the full plan
 * without having to say yes to anything. Next up then says exactly what
 * changed, with Keep it, and Not yet to put the plan back as it was. It
 * tries again after three more weeks of showing up.
 */
export function GrowthOffer() {
  const { state, setState } = useSession();
  const due = !state.active && growthOffer(state) !== null;
  useEffect(() => {
    if (due) setState((s) => growIfDue(s));
  }, [due, setState]);

  const grew = state.growth?.grew;
  if (!grew || state.active) return null;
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
