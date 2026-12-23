import { useWindowDimensions, View } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { Text } from "@/components/text";
import { colors, font, fonts, kicker, radii, space, TEMPO, dayTop } from "@/constants/theme";
import { MUSCLE_LABEL, type Muscle } from "@/data/exercise-tags";
import paths from "@/data/muscle-paths.json";
import type { exerciseDetails } from "@/data/exercise-details";

type Details = ReturnType<typeof exerciseDetails>;
const focus = TEMPO.top;
const support = dayTop("legs");

function Figure({ view, data }: { view: "Front" | "Back"; data: Details }) {
  const { height } = useWindowDimensions();
  const regions = { ...paths.shared, ...paths[view] };
  return (
    <View style={{ flex: 1, alignItems: "center", gap: space.xs }}>
      <Svg width="100%" height={height < 680 ? 142 : 194} viewBox="0 0 120 252">
        <G stroke={TEMPO.ink} strokeLinejoin="round" strokeLinecap="round">
          {[false, true].map((mirror) => (
            <G key={String(mirror)} transform={mirror ? "translate(120 0) scale(-1 1)" : undefined}>
              <Path d={paths.outline} fill={TEMPO.blank} strokeWidth={2.6} />
              {Object.entries(regions).map(([key, d]) => {
                const muscle = key as Muscle;
                const active = data.muscles.includes(muscle);
                return (
                  <Path
                    key={key}
                    d={d}
                    strokeWidth={active ? 2 : 1.1}
                    strokeOpacity={active ? 1 : 0.32}
                    fill={data.supporting.includes(muscle) ? support : active ? focus : TEMPO.blank}
                  />
                );
              })}
            </G>
          ))}
          <Path
            d={
              view === "Front"
                ? "M53 34Q60 39 67 34 M38 173Q46 179 54 173 M66 173Q74 179 82 173"
                : "M60 42V104 M46 185V205 M74 185V205"
            }
            strokeWidth={1.5}
            strokeOpacity={0.55}
            fill="none"
          />
        </G>
      </Svg>
      <Text ui style={{ ...kicker, color: TEMPO.onInk }}>
        {view}
      </Text>
    </View>
  );
}

function Key({ label, muscles, color }: { label: string; muscles: Muscle[]; color: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "flex-start", gap: space.s }}>
      <View
        style={{
          width: 18,
          height: 10,
          marginTop: space.xs,
          borderRadius: radii.pill,
          backgroundColor: color,
          transform: [{ skewX: "-18deg" }],
        }}
      />
      <Text ui style={{ ...kicker, color: colors.text }}>
        {label}
      </Text>
      <Text style={{ flex: 1, textAlign: "right", ...font.caption, fontFamily: fonts.strong, color: colors.text }}>
        {muscles.map((m) => MUSCLE_LABEL[m]).join(", ")}
      </Text>
    </View>
  );
}

export function ExerciseDetails({ data }: { data: Details }) {
  const { muscles, primary, supporting, rows } = data;
  return (
    <View style={{ width: "100%", maxWidth: 520, alignSelf: "center", gap: space.m }}>
      {muscles.length > 0 && (
        <>
          <View
            aria-hidden
            pointerEvents="none"
            style={{
              backgroundColor: TEMPO.ink,
              overflow: "hidden",
              borderRadius: radii.corner,
              flexDirection: "row",
              padding: space.m,
            }}
          >
            <Svg
              width="100%"
              height="100%"
              viewBox="0 0 320 240"
              preserveAspectRatio="none"
              style={{ position: "absolute", left: 0, top: 0 }}
            >
              {[0, 1, 2, 3].map((i) => (
                <Path
                  key={i}
                  d="M-20 58C94 -22 180 147 340 16"
                  transform={`translate(0 ${i * 52})`}
                  fill="none"
                  stroke={TEMPO.onInk}
                  strokeOpacity={0.12}
                />
              ))}
            </Svg>
            <Figure view="Front" data={data} />
            <Figure view="Back" data={data} />
          </View>
          <View style={{ gap: space.s }}>
            <Key
              label={primary.length ? "Primary" : "Involved"}
              muscles={primary.length ? primary : muscles}
              color={focus}
            />
            {supporting.length > 0 && <Key label="Supporting" muscles={supporting} color={support} />}
          </View>
        </>
      )}
      <View>
        {rows.map(([label, values]) => (
          <View
            key={label}
            style={{
              flexDirection: "row",
              alignItems: "baseline",
              paddingVertical: space.s,
              gap: space.s,
              borderTopWidth: 1,
              borderColor: colors.line,
            }}
          >
            <Text ui style={{ ...font.caption, color: colors.muted }}>
              {label}
            </Text>
            <Text
              style={{ flex: 1, textAlign: "right", ...font.body, fontFamily: fonts.strong, color: colors.text }}
            >
              {values.join(" · ")}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
