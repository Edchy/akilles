import { View } from "react-native";

import { radii } from "@/constants/theme";

/**
 * The sign of a ladder (an exercise done in levels, like the pull-up): bars
 * that climb, one a level. Wherever a ladder is met (a list to swap from,
 * its card in a workout) this is how it is known at a glance. With `at`, the
 * bars up to your level are filled and the rest are outlines; without, all
 * are filled.
 */
export function LevelsMark({ count, at, color, size = 16 }: {
  /** How many levels. */
  count: number;
  /** Your level, from 0; none where the ladder is only being named. */
  at?: number;
  color: string;
  /** Its height; the width follows from the bars. */
  size?: number;
}) {
  const bars = Math.max(2, Math.min(count, 6));
  const wide = Math.max(3, Math.round(size / 4));
  const gap = 2;
  return (
    <View aria-hidden style={{ height: size, flexDirection: "row", alignItems: "flex-end", gap }}>
      {Array.from({ length: bars }, (_, i) => (
        <View
          key={i}
          style={{
            width: wide,
            height: Math.round(size * (0.4 + (0.6 * i) / (bars - 1))),
            borderRadius: radii.hair,
            borderWidth: 1.5,
            borderColor: color,
            backgroundColor: at === undefined || i <= at ? color : "transparent",
          }}
        />
      ))}
    </View>
  );
}
