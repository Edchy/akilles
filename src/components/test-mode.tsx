import { useEffect, useState } from "react";
import { Pressable, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BigButton, SHEET_SWAP_MS, TextButton } from "@/components/sheet";
import { Text } from "@/components/text";
import { colors, radii, font, space, dimmed } from "@/constants/theme";
import { useSession } from "@/store/session";
import { hasSaved } from "@/store/storage";
import { useTestMode, type TestStart } from "@/store/test-mode";

/**
 * Across the top of every screen while test mode is on, under the status
 * bar: what you are looking at, and the way back. Navy, the colour of no
 * family, so it reads as the app talking rather than part of a workout.
 */
export function TestStrip() {
  const { on, leave, fixed } = useTestMode();
  const insets = useSafeAreaInsets();
  if (!on) return null;
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: colors.bg }}>
      <View
        accessible
        accessibilityLabel={fixed ? "Test mode, from your Mac. Your real training is never changed." : "Test mode. Your real training is safe."}
        style={{
          minHeight: 40,
          paddingLeft: space.l,
          paddingRight: space.s,
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.text,
        }}
      >
        <Text style={{ flex: 1, color: colors.ink, fontSize: font.small.fontSize }} numberOfLines={1}>
          <Text style={{ color: colors.ink, fontSize: font.small.fontSize, fontWeight: "700" }}>Test mode</Text>
          {fixed ? " · from your Mac" : " · your real training is safe"}
        </Text>
        {fixed ? null : <Pressable
          accessibilityRole="button"
          accessibilityLabel="Leave test mode"
          onPress={leave}
          style={({ pressed }) => ({
            minHeight: 40,
            paddingHorizontal: space.m,
            justifyContent: "center",
            opacity: pressed ? dimmed.pressedText : 1,
          })}
        >
          <Text style={{ color: colors.ink, fontSize: font.small.fontSize, fontWeight: "700" }}>Leave</Text>
        </Pressable>}
      </View>
    </View>
  );
}

/**
 * Progress › Test mode. Off: what it is, and three ways in. On: short
 * workouts, starting over, and the way back to your real training.
 *
 * Every way in or out closes this sheet first and switches after it has
 * gone, so the intro — a new phone's first sight — has room to open.
 */
export function TestMode({ onDone }: { onDone: () => void }) {
  const { on, start, leave, fixed } = useTestMode();
  const { state, setState } = useSession();
  const [canResume, setCanResume] = useState(false);
  const [startingOver, setStartingOver] = useState(false);

  useEffect(() => {
    if (!on) hasSaved("test").then(setCanResume);
  }, [on]);

  const after = (task: () => Promise<void>) => {
    onDone();
    setTimeout(() => void task(), SHEET_SWAP_MS);
  };
  const begin = (from: TestStart) => after(() => start(from));

  const starts = (
    <View style={{ gap: space.m }}>
      <Choice
        title="Like a new phone"
        detail="The intro, the starting workouts, nothing trained yet."
        onPress={() => begin("fresh")}
      />
      <Choice
        title="A copy of my training"
        detail="Your workouts, weights and history, to try changes on."
        onPress={() => begin("copy")}
      />
    </View>
  );

  if (!on) {
    return (
      <View style={{ gap: space.xl, paddingTop: space.s }}>
        <Text style={{ color: colors.muted, ...font.small }}>
          Try things out without changing your real training. While test mode is on, a dark strip
          runs across the top of the screen, and nothing you do reaches your real workouts,
          weights or history.
        </Text>
        {canResume ? (
          <Choice
            title="Carry on testing"
            detail="From where you left it last time."
            onPress={() => begin("resume")}
          />
        ) : null}
        <View style={{ gap: space.m }}>
          <Text style={{ color: colors.faint, fontSize: font.small.fontSize, fontStyle: "italic" }}>
            {canResume ? "Or start again" : "Start test mode"}
          </Text>
          {starts}
        </View>
      </View>
    );
  }

  return (
    <View style={{ gap: space.xxl, paddingTop: space.s }}>
      <Text style={{ color: colors.muted, ...font.small }}>
        {fixed
          ? "Running from your Mac, Klay is always in test mode, so nothing you try here can reach your real training. That only changes in the app you train with."
          : "You are in test mode. Your real training is saved and waiting, exactly as you left it."}
      </Text>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: space.l,
          minHeight: 72,
          paddingHorizontal: space.l,
          paddingVertical: space.l,
          borderRadius: radii.card,
          borderCurve: "continuous",
          backgroundColor: colors.surface,
        }}
      >
        <View style={{ flex: 1, gap: space.xs }}>
          <Text style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>
            Short workouts
          </Text>
          <Text style={{ color: colors.muted, ...font.small }}>
            Each workout runs only its first two exercises.
          </Text>
        </View>
        {/* A switch sits at the top of its row unless it is given the height. */}
        <View style={{ alignSelf: "stretch", justifyContent: "center" }}>
          <Switch
            accessibilityLabel="Short workouts"
            value={!!state.shortWorkouts}
            trackColor={{ true: colors.rise }}
            onValueChange={(v) => setState((s) => ({ ...s, shortWorkouts: v }))}
          />
        </View>
      </View>

      {startingOver ? (
        <View style={{ gap: space.m }}>
          <Text style={{ color: colors.faint, fontSize: font.small.fontSize, fontStyle: "italic" }}>
            Start over, throwing this test away
          </Text>
          {starts}
          <TextButton label="Keep this test" onPress={() => setStartingOver(false)} />
        </View>
      ) : (
        <View style={{ gap: space.m }}>
          {fixed ? null : <BigButton label="Leave test mode" onPress={() => after(leave)} />}
          <BigButton label="Start over" quiet onPress={() => setStartingOver(true)} />
        </View>
      )}
    </View>
  );
}

/** One way in: what it is, and what you get. */
function Choice({
  title,
  detail,
  onPress,
}: {
  title: string;
  detail: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${detail}`}
      onPress={onPress}
      style={({ pressed }) => ({
        gap: space.xs,
        minHeight: 76,
        justifyContent: "center",
        paddingHorizontal: space.xl,
        paddingVertical: space.l,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: colors.surface,
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      <Text style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>{title}</Text>
      <Text style={{ color: colors.muted, ...font.small }}>{detail}</Text>
    </Pressable>
  );
}
