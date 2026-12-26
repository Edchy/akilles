import { View, type ViewStyle } from "react-native";
import { baseId } from "@/data/chains";
import { Text } from "@/components/text";

import { useCardActive } from "@/components/card-context";
import { ClayStretch, hasClay, isCutout } from "@/components/clay";
import { EdgeMelt } from "@/components/edge-fade";
import { Icon } from "@/components/icon";
import { colors, font, space, iconSize } from "@/constants/theme";

/** Whether there is a picture: the clay figure's. */
export const hasIllustration = (id: string): boolean => hasClay(id);

/**
 * The picture of a movement — a lift, a machine or a stretch — by its id: the
 * clay figure's pictures (see `components/clay.tsx`), a stretch with its
 * breath, a lift at lifting pace. Still as a thumbnail, on a card that isn't
 * the one in front, or with `plays` 0. Anything without one (an exercise you
 * added yourself) shows a quiet placeholder.
 *
 * Every screen asks for its picture here, so changing the art is a change to
 * this file and `components/clay.tsx` alone. (The flat stick-figure films of
 * `src/motion/` were retired on 23 November 2026, once every movement had clay.)
 */
export function Illustration({
  id: named,
  style,
  compact,
  plays,
  melt,
}: {
  /** The page's colour: the picture's edges melt into it, so it shows no box. */
  melt?: string;
  id: string;
  style?: ViewStyle;
  /** A thumbnail in a list: still, and the placeholder is just a small icon, no words. */
  compact?: boolean;
  /** 0 keeps the picture still; otherwise it moves as long as it shows. */
  plays?: number;
}) {
  const active = useCardActive();
  // A ladder's goal on its own has the goal's picture.
  const id = baseId(named);

  if (hasClay(id)) {
    const fade = !isCutout(id) && melt;
    const picture = <ClayStretch key={id} id={id} style={fade ? { flex: 1 } : style} still={compact || !active || plays === 0} />;
    return fade ? (
      <View style={style}>
        {picture}
        <EdgeMelt color={fade} />
      </View>
    ) : picture;
  }

  return (
    <View
      aria-hidden
      style={[
        {
          alignItems: "center",
          justifyContent: "center",
          gap: space.s,
          backgroundColor: colors.raised,
        },
        style,
      ]}
    >
      <Icon name="stretch" size={compact ? iconSize.m : 56} color={colors.line} />
      {compact ? null : (
        <Text
          style={{
            color: colors.faint,
            ...font.caption,
            fontStyle: "italic",
          }}
        >
          No picture
        </Text>
      )}
    </View>
  );
}
