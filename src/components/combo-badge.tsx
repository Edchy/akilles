import { View } from "react-native";
import { Text } from "@/components/text";
import { LevelsMark } from "@/components/levels-mark";
import type { CardFormat } from "@/lib/find-exercise";
import { appearance, colors, iconSize, FORMAT_TONE, TEMPO, kicker, radii, slant, space } from "@/constants/theme";

export function FormatMark({ format, color, count = 3 }: { format: CardFormat; color: string; count?: number }) {
  return format === "ladder" ? <LevelsMark count={count} color={color} size={iconSize.s} /> : (
    <View aria-hidden style={{ flexDirection: "row", gap: space.xs, transform: [{ skewX: slant.track }] }}>
      {Array.from({ length: count }, (_, i) => <View key={i} style={{ width: 4, height: 11, backgroundColor: color }} />)}
    </View>
  );
}

export function FormatBadge({ format, count }: { format: CardFormat; count: number }) {
  const color = FORMAT_TONE[format];
  return (
    <View style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: space.s,
      backgroundColor: appearance === "black" ? colors.bg : TEMPO.ink, paddingHorizontal: space.s, paddingVertical: space.xs, borderRadius: radii.hair }}>
      <FormatMark format={format} color={color} count={count} />
      <Text ui style={{ ...kicker, color, flexShrink: 1 }}>{format === "combo" ? `Combo · ${count} moves` : `Ladder · ${count} levels`}</Text>
    </View>
  );
}
