import { Asset } from "expo-asset";
import { ymoveMode } from "@/lib/exercise-media";
import { Image, Platform, View, type ViewStyle } from "react-native";
import { CLAY } from "@/data/clay";
import { baseId } from "@/data/chains";
import { Text } from "@/components/text";

import { useCardActive } from "@/components/card-context";
import { ClayStill, ClayStretch, hasClay, isCutout } from "@/components/clay";
import { EdgeMelt } from "@/components/edge-fade";
import { Icon } from "@/components/icon";
import { colors, font, space, iconSize, PICTURE_WHITE } from "@/constants/theme";

/** Whether there is a picture: the clay figure's. */
export const hasIllustration = (id: string): boolean => !ymoveMode && hasClay(baseId(id));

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

  if (ymoveMode) return null;
  if (hasClay(id)) {
    // A library row needs only its resting pose. Never load a whole
    // animation per thumbnail when browsing hundreds of movements.
    if (compact) {
      const { frames, effort, restFrame, strip } = CLAY[id];
      const index = restFrame ?? (frames.length === 2 && !effort ? 1 : 0);
      const source = frames[index];
      const uri = Platform.OS !== "web" ? undefined
        : typeof source === "number" || typeof source === "string" ? Asset.fromModule(source).uri
        : Array.isArray(source) ? source[0]?.uri : source.uri;
      return (
        <View aria-hidden style={[{ overflow: "hidden", backgroundColor: isCutout(id) ? "transparent" : PICTURE_WHITE }, style]}>
          {uri && strip ? (
            // Two pictures in one file: a window one picture wide, fitted whole, the file moved behind it.
            <div style={{ width: "100%", height: "100%", containerType: "size", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: `min(100cqw, calc(100cqh * ${strip}))`, aspectRatio: String(strip), overflow: "hidden" }}>
                <img loading="lazy" decoding="async" alt="" src={uri} style={{ display: "block", width: "200%", height: "100%", marginLeft: index ? "-100%" : 0 }} />
              </div>
            </div>
          ) : uri ? (
            <img loading="lazy" decoding="async" alt="" src={uri} style={{ objectFit: "contain", width: "100%", height: "100%" }} />
          ) : (
            <ClayStill id={id} at={index} style={{ width: "100%", height: "100%" }} />
          )}
        </View>
      );
    }
    const fade = !isCutout(id) && melt;
    const picture = <ClayStretch key={id} id={id} style={fade ? { flex: 1 } : style} still={!active || plays === 0} />;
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
