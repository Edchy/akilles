import { createContext, useContext, type PropsWithChildren, type ReactNode } from "react";
import { Pressable, View, type ViewStyle } from "react-native";
import { useOnCard } from "@/components/card-context";
import { Text } from "@/components/text";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon, type IconName } from "@/components/icon";
import { COLUMN } from "@/components/screen";
import { BAR, fonts, radii, space, TEMPO } from "@/constants/theme";

/** The bar's words and the current tab's fill. */
type Ink = { ink: string; quiet: string; pressed: string };
// Tempo: a bar of ink, the tabs you are not on sat back in grey, the one you
// are on in light words on a lozenge a shade lighter than the bar.
const WHITE_INK: Ink = { ink: TEMPO.onInk, quiet: TEMPO.barQuiet, pressed: TEMPO.barOn };
const InkContext = createContext<Ink>(WHITE_INK);

/** How far the capsule floats above the bottom edge of the screen. */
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

/**
 * The bar chrome: Tempo's capsule of ink floating over the screen, the same
 * over Today and over a card (until 19 December 2026 it was Liquid Glass,
 * taking on what it sat over). Mounted once for the life of the app so it
 * never animates with the screens; only its buttons change as you navigate.
 */
export function BottomBar({ children }: PropsWithChildren) {
  const bottom = useBarBottom();
  const ink = WHITE_INK;

  const capsule: ViewStyle = {
    width: "100%",
    maxWidth: COLUMN,
    height: BAR.height,
    // Tempo's bar: a little rounder than the cards.
    borderRadius: radii.bar,
    padding: BAR.padding,
    flexDirection: "row",
  };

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
      <InkContext.Provider value={ink}>
        {/* Tempo: the same flat ink everywhere, over Today and over a card alike. */}
        <View style={[capsule, { backgroundColor: TEMPO.ink }]}>{children}</View>
      </InkContext.Provider>
    </View>
  );
}

/** The bar's labels: the interface face, in sentence case like everything else. */
const barLabel = {
  // Read when drawn: a look from the Lab can change the face.
  get fontFamily() {
    return fonts.strong;
  },
  fontSize: BAR.label,
  lineHeight: BAR.label + 3,
} as const;

/**
 * One slot of the capsule: a glyph over its label. The current tab is in
 * full ink and bold; a press dims a slot for a moment; nothing is ever
 * filled in behind it. Every button
 * in the bar — tab or workout action — is one of these, so the bar keeps one
 * shape whatever it carries.
 */
export function Slot({
  icon,
  label,
  tint,
  fill,
  strong = false,
  dim = false,
  children,
}: {
  icon: IconName;
  label: string;
  tint: string;
  fill?: string;
  /** The tab you are on: its label in bold. */
  strong?: boolean;
  /** Under a pressing thumb: dimmed for a moment, never filled. */
  dim?: boolean;
  /** Drawn behind the glyph, inside the lozenge. */
  children?: ReactNode;
}) {
  return (
    <View
      style={{
        flex: 1,
        // Inside the capsule, its curve less the inset: the two follow each other.
        borderRadius: radii.bar - BAR.padding,
        alignItems: "center",
        justifyContent: "center",
        gap: 0,
        overflow: "hidden",
        backgroundColor: fill ?? "transparent",
        opacity: dim ? 0.45 : 1,
      }}
    >
      {children}
      <Icon name={icon} size={BAR.glyph} color={tint} />
      <Text style={[barLabel, { color: tint }, strong ? { fontFamily: fonts.strong } : null]}>{label}</Text>
    </View>
  );
}


/** One of the three tabs. The current one is in full ink, the rest quiet. */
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
  const { ink, quiet, pressed: pill } = useContext(InkContext);
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      aria-selected={active}
      onPress={onPress}
      style={{ flex: 1 }}
    >
      {({ pressed }) => (
        <Slot
          icon={icon}
          label={label}
          // The tab you are on sits on a soft pill, in full ink with a bold
          // label; the others are a quieter ink. Bold alone was too little to
          // find at a glance. A press only dims it, for a moment.
          tint={active ? ink : quiet}
          strong={active}
          dim={pressed}
          fill={active ? pill : undefined}
        />
      )}
    </Pressable>
  );
}
