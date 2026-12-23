import { Pressable, View } from "react-native";

import { Text } from "@/components/text";
import { colors, dimmed, font, fonts, space, stroke, touch } from "@/constants/theme";
import { haptic } from "@/lib/haptics";

/** How thick the line under the tab you are on is. */
const UNDER = 3;

/**
 * Tabs as words on a hairline, the one you are on underlined in `mark`: for
 * the back of a workout card, which is plain paper with no boxes on it
 * (23 December 2026). Elsewhere a choice of views is `Segments`.
 */
export function Tabs<T extends string>({ options, value, mark = colors.text, onChange }: {
  options: { value: T; label: string }[];
  value: T;
  /** The underline's colour: the card's family. */
  mark?: string;
  onChange: (value: T) => void;
}) {
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: options.length > 3 ? space.s : space.l, borderBottomWidth: stroke.hair, borderBottomColor: colors.line }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="tab" aria-selected={active}
            onPress={() => { if (!active) { haptic.tick(); onChange(o.value); } }}
            style={({ pressed }) => ({ minHeight: touch.min, justifyContent: "center", borderBottomWidth: UNDER, borderBottomColor: active ? mark : "transparent", opacity: pressed ? dimmed.pressed : 1 })}>
            <Text style={{ color: active ? colors.text : colors.muted, ...font.body, fontFamily: active ? fonts.strong : fonts.text }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
