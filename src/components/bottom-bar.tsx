import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import type { PropsWithChildren } from "react";
import { Platform, Pressable, View, type ViewStyle } from "react-native";
import { useOnCard } from "@/components/card-context";
import { Icon, type IconName } from "@/components/icon";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLUMN } from "@/components/screen";
import { appearance, BAR, CLAY_LOOK, dimmed, radii, TEMPO } from "@/constants/theme";

const nativeGlass = isGlassEffectAPIAvailable() && isLiquidGlassAvailable();
const webGlass = Platform.OS === "web" && typeof CSS !== "undefined" &&
  (CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)"));

const barStyle: ViewStyle = {
  width: "100%",
  maxWidth: COLUMN,
  height: BAR.height,
  borderRadius: radii.bar,
  borderCurve: "continuous",
  padding: BAR.padding,
  flexDirection: "row",
};

const fallback = (): ViewStyle => ({
  backgroundColor: webGlass ? TEMPO.barGlass : TEMPO.onInk,
  boxShadow: CLAY_LOOK.float,
  ...(webGlass ? {
    backdropFilter: "blur(22px) saturate(155%)",
    boxShadow: `inset 0 1px 1px ${TEMPO.onInk}, inset 0 -1px 1px ${TEMPO.edge}, ${CLAY_LOOK.float}`,
  } : null),
});

/** How far the bar floats above the bottom edge of the screen. */
function useBarBottom() {
  const insets = useSafeAreaInsets();
  // Tucked into the home-indicator area, as the system tab bar is; phones
  // without one get a margin instead.
  return Math.max(insets.bottom - 8, BAR.margin);
}

/**
 * The room a screen leaves at its foot so its last line or its buttons sit
 * clear of the floating bar. Scrolling content still passes under it.
 */
export function useBarSpace() {
  const onCard = useOnCard();
  const bottom = useBarBottom();
  // A card of the workout's row sits clear of everything by itself.
  return onCard ? 0 : bottom + BAR.height + 8;
}

/** The glass stays fixed as the screens and their content move underneath. */
export function BottomBar({ children }: PropsWithChildren) {
  const bottom = useBarBottom();
  return (
    <View
      style={{
        pointerEvents: "box-none",
        position: "absolute",
        left: BAR.margin,
        right: BAR.margin,
        bottom,
        alignItems: "center",
      }}
    >
      {nativeGlass ? (
        <GlassView glassEffectStyle="regular" colorScheme={appearance === "black" ? "dark" : "light"} isInteractive style={barStyle}>
          {children}
        </GlassView>
      ) : (
        <View style={[barStyle, fallback()]}>{children}</View>
      )}
    </View>
  );
}

export function TabButton({
  icon,
  label,
  onPress,
  active,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      aria-selected={active}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        // Set by eye against the glass (27 December 2026): the bar's corner less the gap (6) is true
        // on paper and looked too sharp beside it; a button's own corner sits right.
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: active ? TEMPO.barOn : "transparent",
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      <View aria-hidden>
        <Icon name={icon} size={BAR.glyph} color={active ? TEMPO.ink : TEMPO.barQuiet} />
      </View>
    </Pressable>
  );
}
