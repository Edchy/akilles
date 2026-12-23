import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BackButton, Button } from "@/components/buttons";
import { Column } from "@/components/screen";
import { Text } from "@/components/text";
import { colors, font, fonts, space } from "@/constants/theme";

/**
 * Something looked at before it is picked: an exercise, a cardio machine, a
 * mobility routine. One page for all of them, laid over the sheet it was
 * opened from (see `Sheet`'s `over`): Back to the list and its name at the
 * top, what there is to know about it in one scrolling column, and the
 * button that picks it held at the foot, always in reach. A swap, an add
 * and a replacement in Plan all go through it, so picking feels the same
 * whatever is picked.
 */
export function PreviewPage({
  name,
  background,
  verb,
  taken = false,
  takenNote = "Already in this workout.",
  also,
  onBack,
  onPick,
  children,
}: {
  name: string;
  background?: string;
  /** What picking it does: "Swap for today", "Add this". */
  verb: string;
  /** Already in the workout, or the one in use now: it can be looked at, not picked. */
  taken?: boolean;
  takenNote?: string;
  /** A second way to pick it, under the first: "Swap from now on". */
  also?: { label: string; onPress: () => void };
  onBack: () => void;
  onPick: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: background }}>
      {/* The margin outside the column, as below, so the name starts where the words under it do. */}
      <View style={{ paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: space.s }}>
        <Column style={{ gap: space.s }}>
          <BackButton onPress={onBack} accessibilityLabel="Back to the list" />
          <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.strong, ...font.heading }}>
            {name}
          </Text>
        </Column>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: space.l, paddingBottom: space.l }}>
        <Column style={{ gap: space.l, paddingTop: space.s }}>{children}</Column>
      </ScrollView>
      {/* The way to pick it, always in reach: what is above scrolls under a hairline. */}
      <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingHorizontal: space.l, paddingTop: space.m, paddingBottom: Math.max(insets.bottom, space.m) }}>
        <Column style={{ gap: space.s }}>
          <Button kind="primary" label={verb} disabled={taken} onPress={onPick} />
          {also && !taken ? <Button kind="secondary" label={also.label} onPress={also.onPress} /> : null}
          {taken ? <Text style={{ color: colors.muted, ...font.caption, textAlign: "center" }}>{takenNote}</Text> : null}
        </Column>
      </View>
    </View>
  );
}

/** A heading inside a preview's column: "How to do it", "The moves". */
export function PreviewHeading({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.strong, ...font.body }}>
      {children}
    </Text>
  );
}
