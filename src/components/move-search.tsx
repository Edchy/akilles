import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Chip } from "@/components/buttons";
import { Text, TextInput } from "@/components/text";
import { colors, font, radii, space, touch } from "@/constants/theme";
import { ACTIVITIES, type Activity } from "@/data/activities";
import { distinctMoves, ROUTINE_MOVES } from "@/data/conditioning";
import { matchesMove } from "@/data/exercise-details";

/** Share discovery between the library and the routine editor. */
export function useMoveSearch() {
  const [query, setQuery] = useState("");
  const [activity, setActivity] = useState<Activity | null>(null);
  const moves = distinctMoves(ROUTINE_MOVES.filter(move => matchesMove(move, query, activity)));
  const clear = () => {
    setQuery("");
    setActivity(null);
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
        style={{ minHeight: touch.min, paddingHorizontal: space.m, borderRadius: radii.corner, backgroundColor: colors.surface, color: colors.text, ...font.body }}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: space.s }}>
        {([null, ...ACTIVITIES] as const).map(tag => (
          <Chip key={tag ?? "all"} label={tag ?? "All"} radio on={activity === tag} onPress={() => setActivity(tag)} />
        ))}
      </ScrollView>
      {moves.length === 0 && (
        <Text accessibilityLiveRegion="polite" style={{ color: colors.muted, ...font.body }}>No matching moves. Try another activity or search.</Text>
      )}
    </View>
  );
  return { moves, controls, clear };
}
