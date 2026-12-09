import { useState } from "react";
import { Pressable, View } from "react-native";

import { LinkButton } from "@/components/buttons";
import { Icon } from "@/components/icon";
import { Mark } from "@/components/mark";
import { BigButton, SectionLabel, Sheet } from "@/components/sheet";
import { Text, TextInput } from "@/components/text";
import { colors, dimmed, font, radii, space, touch } from "@/constants/theme";
import { familyOf } from "@/data/families";
import { catalogue, createLadder, hiddenExercises, useSession } from "@/store/session";

/** How many matches the level search shows: enough to find one, few enough to read. */
const SHOWN = 24;

/**
 * Making an exercise with levels: a name, its levels from easiest to hardest,
 * and a tap on the one you can do now. Saved, it is one of your exercises:
 * a workout holds it as one, serves your level, and moves you up.
 */
export function LadderMaker({ visible, onClose, onMade }: { visible: boolean; onClose: () => void; onMade?: (id: string) => void }) {
  const { state, setState } = useSession();
  const [name, setName] = useState("");
  const [levels, setLevels] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState("");
  // Any exercise Klay knows, in your list or not.
  const all = [...catalogue(state), ...hiddenExercises(state)];
  const nameOf = (id: string) => all.find((e) => e.id === id)?.name ?? id;
  const typed = query.trim().toLowerCase();
  const matches = all
    .filter((e) => !levels.includes(e.id) && (!typed || e.name.toLowerCase().includes(typed)))
    .slice(0, SHOWN);
  const ready = !!name.trim() && levels.length >= 2;

  const close = () => {
    setName("");
    setLevels([]);
    setAt(0);
    setAdding(false);
    setQuery("");
    onClose();
  };
  const save = () => {
    if (!ready) return;
    let made: string | undefined;
    setState((s) => {
      const next = createLadder(s, name, levels, at);
      made = next.ladders?.[next.ladders.length - 1]?.id;
      return next;
    });
    close();
    if (made) onMade?.(made);
  };
  const removeLevel = (i: number) => {
    setLevels((l) => l.filter((_, j) => j !== i));
    setAt((a) => (a > i ? a - 1 : a === i ? 0 : a));
  };

  return (
    <Sheet
      visible={visible}
      full
      title={adding ? "Add a level" : "Exercise with levels"}
      closeLabel="Cancel"
      onBack={adding ? () => setAdding(false) : undefined}
      onClose={close}
    >
      {adding ? (
        <View style={{ gap: space.m, paddingTop: space.m }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 54, paddingHorizontal: space.l, borderRadius: radii.pill, borderWidth: 1.5, borderColor: colors.line }}>
            <Icon name="search" size={18} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              autoFocus
              placeholder="Search exercises"
              accessibilityLabel="Search exercises"
              placeholderTextColor={colors.muted}
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              style={{ flex: 1, minHeight: 54, color: colors.text, ...font.body }}
            />
          </View>
          {matches.map((e) => (
            <Pressable
              key={e.id}
              accessibilityRole="button"
              accessibilityLabel={`Add ${e.name} as level ${levels.length + 1}`}
              onPress={() => {
                setLevels((l) => [...l, e.id]);
                setQuery("");
                setAdding(false);
              }}
              style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: space.m, minHeight: touch.choice, paddingHorizontal: space.l, borderRadius: radii.row, backgroundColor: colors.surface, opacity: pressed ? dimmed.pressed : 1 })}
            >
              <Mark family={familyOf(e)} size={16} color={colors.text} />
              <Text style={{ flex: 1, color: colors.text, ...font.body }}>{e.name}</Text>
              <Icon name="plus" size={18} color={colors.muted} />
            </Pressable>
          ))}
          {matches.length === 0 ? <Text style={{ color: colors.muted, ...font.body }}>Nothing by that name.</Text> : null}
        </View>
      ) : (
        <View style={{ gap: space.xxl, paddingTop: space.m }}>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name, like Push-up"
            accessibilityLabel="Name"
            placeholderTextColor={colors.faint}
            returnKeyType="done"
            style={{ minHeight: 64, paddingHorizontal: space.l, borderRadius: radii.row, backgroundColor: colors.surface, color: colors.text, fontSize: font.title.fontSize, fontWeight: "700" }}
          />
          <View style={{ gap: space.m }}>
            <SectionLabel>Levels</SectionLabel>
            <Text style={{ color: colors.muted, ...font.small }}>
              {levels.length < 2
                ? "Easiest first, two or more. Each level is an exercise."
                : "Easiest first. Tap the one you can do now: Klay starts you there and moves you up."}
            </Text>
            {levels.map((id, i) => {
              const here = i === at;
              return (
                <View key={id} style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
                  <Pressable
                    accessibilityRole="radio"
                    aria-checked={here}
                    accessibilityLabel={`Level ${i + 1}, ${nameOf(id)}${here ? ", you are here" : ""}`}
                    onPress={() => setAt(i)}
                    style={({ pressed }) => ({ flex: 1, flexDirection: "row", alignItems: "center", gap: space.m, minHeight: touch.choice, paddingHorizontal: space.l, borderRadius: radii.row, backgroundColor: colors.surface, borderWidth: 1.5, borderColor: here ? colors.text : "transparent", opacity: pressed ? dimmed.pressed : 1 })}
                  >
                    <View style={{ width: 28, height: 28, borderRadius: radii.pill, alignItems: "center", justifyContent: "center", backgroundColor: here ? colors.text : colors.raised }}>
                      <Text style={{ color: here ? colors.bg : colors.text, ...font.small, fontWeight: "800" }}>{String(i + 1)}</Text>
                    </View>
                    <Text style={{ flex: 1, color: colors.text, ...font.body }}>{nameOf(id)}</Text>
                    {here ? <Text style={{ color: colors.text, ...font.caption, fontWeight: "700" }}>You are here</Text> : null}
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Take out ${nameOf(id)}`}
                    onPress={() => removeLevel(i)}
                    hitSlop={8}
                    style={({ pressed }) => ({ width: touch.min, height: touch.min, alignItems: "center", justifyContent: "center", opacity: pressed ? dimmed.pressed : 1 })}
                  >
                    <Icon name="close" size={18} color={colors.muted} />
                  </Pressable>
                </View>
              );
            })}
            <LinkButton label="+ Add a level" onPress={() => setAdding(true)} />
          </View>
          <BigButton label="Save" disabled={!ready} onPress={save} />
        </View>
      )}
    </Sheet>
  );
}
