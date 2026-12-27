import { useState } from "react";
import { View } from "react-native";
import { FilterRow } from "@/components/filter-row";
import { Chip } from "@/components/buttons";
import { Text, TextInput } from "@/components/text";
import { colors, filterFill, filterStyle, font, radii, space, touch } from "@/constants/theme";
import { ACTIVITIES, type Activity } from "@/data/activities";
import { distinctMoves, ROUTINE_MOVES } from "@/data/conditioning";
import { matchesMove } from "@/data/exercise-details";
import { DIFFICULTIES, type Difficulty } from "@/data/difficulty";
import { filterByDifficulty } from "@/lib/find-exercise";

export function DifficultyChips({ value, onChange }: {
  value: Difficulty | null;
  onChange: (value: Difficulty | null) => void;
}) {
  return (
    <View accessibilityLabel="Difficulty" style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s }}>
      {DIFFICULTIES.map(level => (
        <Chip key={level} label={level} on={value === level}
          style={{ flexGrow: 1, paddingHorizontal: space.s, ...filterStyle(value === level) }}
          onPress={() => onChange(value === level ? null : level)} />
      ))}
    </View>
  );
}

/** Share discovery between the library and the routine editor. */
export function useMoveSearch() {
  const [query, setQuery] = useState("");
  const [activity, setActivity] = useState<Activity | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const moves = distinctMoves(filterByDifficulty(ROUTINE_MOVES, difficulty).filter(move => matchesMove(move, query, activity)));
  const clear = () => {
    setQuery("");
    setActivity(null);
    setDifficulty(null);
  };
  const controls = (
    <View style={{ gap: space.s }}>
      <TextInput
        ui
        value={query}
        onChangeText={setQuery}
        placeholder="Search moves, muscles or equipment"
        placeholderTextColor={colors.faint}
        accessibilityLabel="Search moves"
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        style={{ minHeight: touch.min, paddingHorizontal: space.m, borderRadius: radii.corner, backgroundColor: filterFill(), color: colors.text, ...font.body }}
      />
      <FilterRow label="Activity">
        {([null, ...ACTIVITIES] as const).map(tag => (
          <Chip key={tag ?? "all"} label={tag ?? "All"} radio on={activity === tag && (tag !== null || !difficulty)}
            style={filterStyle(activity === tag && (tag !== null || !difficulty))}
            onPress={() => { setActivity(tag); if (tag === null) setDifficulty(null); }} />
        ))}
      </FilterRow>
      <DifficultyChips value={difficulty} onChange={setDifficulty} />
      {moves.length === 0 && (
        <Text accessibilityLiveRegion="polite" style={{ color: colors.muted, ...font.body }}>No matching moves. Try another activity or search.</Text>
      )}
    </View>
  );
  return { moves, controls, clear };
}
