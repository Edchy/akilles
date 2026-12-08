import { useState, type ReactNode } from "react";
import { Pressable, View } from "react-native";

import { Icon } from "@/components/icon";
import { Text } from "@/components/text";
import { colors, dimmed, font, radii, space } from "@/constants/theme";

/**
 * How many choices a list shows before "More": the slot's own and the most
 * common of the rest. The library is authored common first, so the top of a
 * list is the everyday version of the movement.
 */
export const SHOWN_FIRST = 6;

/**
 * A long list of exercises to pick from, short at first: the first few, and
 * one row that opens the rest. Thirty presses at once reads as homework;
 * six reads as "try one". Anything in `always` (the one you are on, say) is
 * shown even if it comes later.
 */
export function ShortList({
  ids,
  always = [],
  render,
  gap = space.s,
}: {
  ids: string[];
  always?: string[];
  render: (id: string) => ReactNode;
  gap?: number;
}) {
  const [open, setOpen] = useState(false);
  const first = ids.slice(0, SHOWN_FIRST);
  const shown = open ? ids : [...first, ...ids.slice(SHOWN_FIRST).filter((id) => always.includes(id))];
  const more = ids.length - shown.length;
  return (
    <View style={{ gap }}>
      {shown.map((id) => render(id))}
      {more > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Show ${more} more`}
          onPress={() => setOpen(true)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: space.s,
            minHeight: 48,
            borderRadius: radii.row,
            opacity: pressed ? dimmed.pressedText : 1,
          })}
        >
          <Text style={{ color: colors.text, ...font.body, fontWeight: "600" }}>{`${more} more`}</Text>
          <Icon name="expand" size={16} color={colors.text} />
        </Pressable>
      ) : null}
    </View>
  );
}
