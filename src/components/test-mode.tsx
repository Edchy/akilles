import { Button, LinkButton } from "@/components/buttons";
import { useEffect, useState } from "react";
import { Pressable, Switch, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SHEET_SWAP_MS } from "@/components/sheet";
import { Text } from "@/components/text";
import { colors, radii, font, space, dimmed, fonts, touch } from "@/constants/theme";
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
          minHeight: touch.min,
          paddingLeft: space.m,
          paddingRight: space.s,
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.text,
        }}
      >
        <Text style={{ flex: 1, color: colors.ink, ...font.caption }} numberOfLines={1}>
          <Text style={{ color: colors.ink, ...font.caption, fontFamily: fonts.strong }}>Test mode</Text>
          {fixed ? " · from your Mac" : " · your real training is safe"}
        </Text>
        {fixed ? null : <Pressable
          accessibilityRole="button"
          accessibilityLabel="Leave test mode"
          onPress={leave}
          style={({ pressed }) => ({
            minHeight: touch.min,
            paddingHorizontal: space.m,
            justifyContent: "center",
            opacity: pressed ? dimmed.pressedText : 1,
          })}
        >
          <Text style={{ color: colors.ink, ...font.caption, fontFamily: fonts.strong }}>Leave</Text>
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
    <View style={{ gap: space.s }}>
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
      <View style={{ gap: space.l, paddingTop: space.s }}>
        <Text style={{ color: colors.muted, ...font.caption }}>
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
        <View style={{ gap: space.s }}>
          <Text style={{ color: colors.faint, ...font.caption, fontStyle: "italic" }}>
            {canResume ? "Or start again" : "Start test mode"}
          </Text>
          {starts}
        </View>
      </View>
    );
  }

  return (
    <View style={{ gap: space.l, paddingTop: space.s }}>
      <Text style={{ color: colors.muted, ...font.caption }}>
        {fixed
          ? "Running from your Mac, Klay is always in test mode, so nothing you try here can reach your real training. That only changes in the app you train with."
          : "You are in test mode. Your real training is saved and waiting, exactly as you left it."}
      </Text>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: space.m,
          minHeight: touch.button,
          paddingHorizontal: space.m,
          paddingVertical: space.m,
          borderRadius: radii.corner,
          borderCurve: "continuous",
          backgroundColor: colors.surface,
        }}
      >
        <View style={{ flex: 1, gap: space.xs }}>
          <Text style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>
            Short workouts
          </Text>
          <Text style={{ color: colors.muted, ...font.caption }}>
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
        <View style={{ gap: space.s }}>
          <Text style={{ color: colors.faint, ...font.caption, fontStyle: "italic" }}>
            Start over, throwing this test away
          </Text>
          {starts}
          <LinkButton kind="quiet" label="Keep this test" onPress={() => setStartingOver(false)} />
        </View>
      ) : (
        <View style={{ gap: space.s }}>
          {fixed ? null : <Button kind="primary" label="Leave test mode" onPress={() => after(leave)} />}
          <Button kind="remove" label="Start over" onPress={() => setStartingOver(true)} />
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
        minHeight: touch.button,
        justifyContent: "center",
        paddingHorizontal: space.l,
        paddingVertical: space.m,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: colors.surface,
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      <Text style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>{title}</Text>
      <Text style={{ color: colors.muted, ...font.caption }}>{detail}</Text>
    </Pressable>
  );
}
