import { useContext } from "react";
import { Pressable, View } from "react-native";
import { AppearanceContext } from "@/store/appearance";
import { Section } from "@/components/sheet";
import { Text } from "@/components/text";
import { appearances, samples, cardAccent, stroke, radii, colors, fonts, font, space } from "@/constants/theme";

export function AppearancePicker() {
  const { current, select, failed } = useContext(AppearanceContext);
  return (
    <Section label="Appearance">
      <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: space.s }}>
        {appearances.map(name => {
          const selected = name === current;
          const sample = samples[name];
          const label = name[0].toUpperCase() + name.slice(1);
          return (
            <Pressable key={name} accessibilityRole="radio" accessibilityLabel={label}
              aria-checked={selected} onPress={() => select(name)}
              style={{ flex: 1, padding: space.xs, gap: space.xs, borderRadius: radii.corner,
                borderWidth: stroke.outline, borderColor: selected ? colors.text : "transparent" }}>
              <View aria-hidden style={{ backgroundColor: sample.page, aspectRatio: 1.25, padding: space.s,
                gap: space.xs, borderRadius: radii.corner, borderWidth: stroke.hair, borderColor: colors.line }}>
                {(["push", "pull", "legs"] as const).map(family => (
                  <View key={family} style={{ flex: 1, borderRadius: radii.hair,
                    backgroundColor: name === "original" ? cardAccent(family) : sample.panel,
                    borderLeftWidth: space.xs, borderLeftColor: cardAccent(family) }} />
                ))}
              </View>
              <Text style={{ ...font.body, textAlign: "center", fontFamily: fonts.strong, color: colors.text }}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      {failed && <Text style={{ ...font.caption, color: colors.danger }}>Couldn’t save this theme. Tap it to retry.</Text>}
    </Section>
  );
}
