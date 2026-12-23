import type { PropsWithChildren } from "react";
import { Pressable, View, type ViewStyle } from "react-native";

import { useColors } from "@/components/field";
import { Icon, type IconName } from "@/components/icon";
import { Text } from "@/components/text";
import { dimmed, font, fonts, iconSize, radii, slant, space, stroke, touch } from "@/constants/theme";
import { haptic } from "@/lib/haptics";

/**
 * A lane mark: the slanted stripe of the workout's track, big enough to
 * press (23 December 2026). Only the shape leans; what is written on it
 * stands upright. Its corners run a little past its box each side
 * (`slant.reach` of its height), so a row of them keeps that much clear.
 */
export function Lane({ color, line, dashed = false, style, children }: PropsWithChildren<{
  /** What it is filled with; left out, it is open. */
  color?: string;
  /** A line drawn just inside it: an open lane's outline. */
  line?: string;
  dashed?: boolean;
  style?: ViewStyle;
}>) {
  return (
    <View style={[{ alignItems: "center", justifyContent: "center" }, style]}>
      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          // Under what is written on it, a text field included (on the web a
          // leaning view is drawn over a plain one that comes after it).
          zIndex: -1,
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          borderRadius: radii.hair,
          backgroundColor: color,
          borderWidth: line ? stroke.ink : 0,
          borderColor: line,
          borderStyle: dashed ? "dashed" : "solid",
          transform: [{ skewX: slant.lane }],
        }}
      />
      {children}
    </View>
  );
}

/**
 * A button in a lane's shape: filled, or an outline in the colour of its
 * words. For the foot of a workout card, where every card has the same two.
 */
export function LaneButton({ label, icon, color, ink, accessibilityLabel, onPress }: {
  label: string;
  icon?: IconName;
  /** Filled with this; left out, an outline. */
  color?: string;
  /** Its words, and its outline. */
  ink: string;
  accessibilityLabel?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      hitSlop={touch.slop}
      onPress={() => {
        haptic.tick();
        onPress();
      }}
      style={({ pressed }) => ({ opacity: pressed ? dimmed.pressed : 1 })}
    >
      <Lane color={color} line={color ? undefined : ink} style={{ minHeight: touch.min, paddingHorizontal: space.m, flexDirection: "row", gap: space.s }}>
        {icon ? <Icon name={icon} size={iconSize.s} color={ink} /> : null}
        <Text ui style={{ color: ink, fontFamily: fonts.strong, ...font.caption }}>{label}</Text>
      </Lane>
    </Pressable>
  );
}

/**
 * One answer among a few, on a workout card: an open lane, filled once it is
 * the one picked. In the colours of where it sits (the card's top, its dock).
 */
export function LaneChoice({ label, on, style, onPress }: { label: string; on: boolean; style?: ViewStyle; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      aria-checked={on}
      onPress={onPress}
      style={({ pressed }) => ({ opacity: pressed ? dimmed.pressed : 1, ...style })}
    >
      {/* A pill, not a slanted lane (23 December 2026): the label card has no lanes on it. */}
      <View style={{ minHeight: touch.min, paddingHorizontal: space.s, alignItems: "center", justifyContent: "center", borderRadius: radii.pill, borderWidth: stroke.ink, borderColor: colors.text, backgroundColor: on ? colors.text : "transparent" }}>
        <Text ui style={{ textAlign: "center", color: on ? colors.bg : colors.text, fontFamily: fonts.strong, ...font.caption }}>{label}</Text>
      </View>
    </Pressable>
  );
}
