import { ExercisePreview } from "@/components/exercise-preview";
import { useState, type ReactNode } from "react";
import { Button, ChoiceRow, LinkButton } from "@/components/buttons";
import { Pressable, View } from "react-native";

import { Icon } from "@/components/icon";
import { Mark } from "@/components/mark";
import { SectionLabel, Sheet } from "@/components/sheet";
import { Text, TextInput } from "@/components/text";
import { CLAY_LOOK, CLAY_TONE, colors, PICTURE_WHITE, pictureList, radii, font, space, dimmed, touch } from "@/constants/theme";
import { CATEGORY_LABEL, categoriesOf, type Category, type Exercise, type Pattern } from "@/data/exercises";
import { colourFamily, familyOf, type Family } from "@/data/families";
import { newId, type EntryPart, type Workout } from "@/data/split";
import { needsOf, type Gear } from "@/data/kit";
import { chainFor, levelsNote } from "@/data/chains";
import { movementsOf, musclesOf, MOVEMENT_LABEL, MUSCLE_LABEL, bodyAreasOf, BODY_AREA_LABEL, BODY_AREA_MUSCLES, type BodyArea, type Muscle } from "@/data/exercise-tags";
import { byMovement, filterExercises, GEAR_NAME, hasName } from "@/lib/find-exercise";
import { fitsKind, kindOf, type WorkoutKind } from "@/data/kinds";
import {
  addExerciseToWorkout,
  servedIn,
  createExerciseInWorkout,
  doableHere,
  everyExercise,
  useSession,
} from "@/store/session";

/**
 * Add exercise, made to find one fast: a search over everything, a few
 * suggestions for this workout, then the movement groups — tap one and
 * you see only its exercises, with what you lift to narrow it further. Never
 * one long list to scroll. When the search finds nothing, the last row makes
 * it — two plain questions and it is in.
 *
 * Under the hood a workout is still a list of movement slots, so Swap knows
 * what to offer; the slot takes its movement from the exercise you pick.
 */
/**
 * Something other than an exercise that this part of a workout takes — its
 * cardio, its mobility or stretches — offered first, and chosen in this same
 * sheet. `choose` draws the choice; it calls `done` once one is picked.
 */
export type AddBlock = {
  id: string;
  label: string;
  detail: string;
  family: Family;
  choose: (done: () => void) => ReactNode;
};

export function AddExerciseSheet({
  workout,
  part,
  blocks = [],
  visible,
  onClose,
}: {
  workout: Workout;
  /** Add to the workout's warm-up or cool-down; absent, among the exercises. */
  part?: EntryPart;
  /** Offered above the exercises: the warm-up's cardio and mobility, say. */
  blocks?: AddBlock[];
  visible: boolean;
  onClose: () => void;
}) {
  const { state, setState } = useSession();
  // A block opened from the top — choosing a cardio machine, say.
  const [block, setBlock] = useState<string | null>(null);

  const close = () => {
    setBlock(null);
    setPeek(null);
    onClose();
  };

  const name = workout.name || "this workout";
  const inIt = servedIn(state, workout);
  // Only what this plan's equipment can do.
  const all = doableHere(state, everyExercise(state));
  const kind = kindOf(workout);
  // A few to start from: what this kind of workout doesn't train yet. The
  // warm-up and cool-down take anything, so they get none.
  const suggested = part ? [] : suggestFor(all, kind, workout, inIt, state.hidden);

  const chosenBlock = blocks.find((b) => b.id === block);

  // An exercise looked at before it is added: see `ExercisePreview`.
  const [peek, setPeek] = useState<string | null>(null);
  const add = (id: string) => {
    setState((s) => addExerciseToWorkout(s, workout.id, id, undefined, part));
    setPeek(null);
    close();
  };

  return (
    <Sheet
      visible={visible}
      title={part === "start" ? "Add to Start" : part === "finish" ? "Add to Finish" : `Add to ${name}`}
      onClose={close}
      background={peek ? PICTURE_WHITE : pictureList()}
      over={peek ? <ExercisePreview id={peek} verb="Add this" taken={inIt.has(peek)} onBack={() => setPeek(null)} onPick={() => add(peek)} /> : undefined}
    >
      {chosenBlock ? (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          <BackRow label="Everything" onPress={() => setBlock(null)} />
          <Text style={{ color: colors.text, fontSize: font.title.fontSize, fontWeight: "700" }}>{chosenBlock.label}</Text>
          {chosenBlock.choose(close)}
        </View>
      ) : (
        <LibraryBrowser
          key={visible ? "open" : "shut"}
          mode="add"
          exercises={all}
          blocks={blocks}
          onBlock={setBlock}
          suggested={suggested}
          suggestedLabel={`Suggested for ${name}`}
          inIt={inIt}
          onPick={setPeek}
        />
      )}
    </Sheet>
  );
}

/** What a tap on an exercise does: add it, open it to edit, or swap it in. */
type Mode = "add" | "edit" | "swap";

/**
 * "Any exercise…": the last row of a swap list, for when the same kind of
 * exercise isn't what you want. Opens `SwapBrowser`.
 */
export function AnyExerciseRow({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Any exercise: search the whole library"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: space.m,
        minHeight: 58,
        paddingHorizontal: space.l,
        borderRadius: radii.row,
        borderCurve: "continuous",
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: colors.line,
        opacity: pressed ? dimmed.pressedText : 1,
      })}
    >
      <Icon name="search" size={18} color={colors.text} />
      <View style={{ flex: 1, gap: space.xxs, paddingVertical: space.s }}>
        <Text style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "600" }}>Any exercise…</Text>
        <Text style={{ color: colors.muted, ...font.small }}>Search the whole library</Text>
      </View>
      <Icon name="forward" size={16} color={colors.muted} />
    </Pressable>
  );
}

/**
 * The whole library to swap from, the same browser as Add. `note` says
 * anything that narrows it — away from a full gym, only what is there. The
 * way back is the sheet's own back, in its header: never a second one here.
 */
export function SwapBrowser({
  exercises,
  inIt,
  note,
  onPick,
}: {
  exercises: Exercise[];
  inIt: Set<string>;
  note?: string;
  onPick: (id: string) => void;
}) {
  return (
    <View style={{ gap: space.m, paddingTop: space.s }}>
      {note ? <Text style={{ color: colors.muted, ...font.small }}>{note}</Text> : null}
      <LibraryBrowser mode="swap" exercises={exercises} blocks={[]} onBlock={() => {}} inIt={inIt} onPick={onPick} />
    </View>
  );
}

/** One level of browsing; every variation remains directly selectable. */
const GROUPS: { id: Category; fallback: Pattern }[] = [
  { id: "push", fallback: "horizontal_push" },
  { id: "pull", fallback: "horizontal_pull" },
  { id: "legs", fallback: "squat" },
  { id: "hinge", fallback: "hinge" },
  { id: "carry", fallback: "carry" },
  { id: "core", fallback: "abs" },
];

/**
 * Up to five to add to a workout: for each area its kind trains that the
 * workout doesn't yet, the first exercise there you already have in your
 * catalogue; then more that fit, to make five.
 */
const suggestFor = (
  all: Exercise[],
  kind: WorkoutKind,
  workout: Workout,
  inIt: Set<string>,
  hidden: string[],
): Exercise[] => {
  const yours = all.filter((e) => !hidden.includes(e.id) && !inIt.has(e.id) && fitsKind(kind, e)).sort(byMovement);
  const trained = new Set(workout.exercises.map((e) => e.pattern));
  const picks: Exercise[] = [];
  for (const group of GROUPS) {
    if (trained.has(group.fallback)) continue;
    const first = yours.find((e) => !picks.includes(e) && categoriesOf(e).includes(group.id));
    if (first) picks.push(first);
  }
  for (const e of yours) if (picks.length < 5 && !picks.includes(e)) picks.push(e);
  return picks.slice(0, 5);
};

/** The four ways to narrow the library, each a chip over the list. */
type Facet = "movement" | "area" | "muscle" | "equipment";
/** A movement group, or every exercise with levels. */
type Movement = Category | "skills";

/**
 * The library, the same wherever you meet it — adding to a workout, swapping,
 * or the Library tab. One way to narrow it, always in view: a search, then
 * four chips — Movement, Body area, Muscle, Equipment. A chip opens its
 * choices right under the row; one in use is filled and names what it is
 * set to, with an × to drop it. Nothing opens a page of its own, so there is
 * never a back to find: the movement tiles on the first look only set the
 * Movement chip. Only what a tap on an exercise does differs: `add` puts it
 * in the workout, `swap` swaps it in, `edit` opens it to change it.
 */
export function LibraryBrowser({
  mode,
  exercises,
  blocks,
  onBlock,
  suggested = [],
  suggestedLabel,
  inIt = new Set<string>(),
  onPick,
  moves = [],
  onMove,
}: {
  mode: Mode;
  exercises: Exercise[];
  blocks: { id: string; label: string; detail: string; family: Family }[];
  onBlock: (id: string) => void;
  suggested?: Exercise[];
  suggestedLabel?: string;
  inIt?: Set<string>;
  onPick: (id: string) => void;
  /** Stretches and mobility moves, found by the same search; a tap opens one. */
  moves?: { id: string; name: string }[];
  onMove?: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [movement, setMovement] = useState<Movement | undefined>();
  const [areas, setAreas] = useState<BodyArea[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [equipment, setEquipment] = useState<(Gear | "none")[]>([]);
  // The chip whose choices are open under the row: one at a time.
  const [open, setOpen] = useState<Facet | null>(null);

  const typed = query.trim();
  const category = movement === "skills" ? undefined : movement;
  const withLevels = exercises.filter((e) => chainFor(e.id));
  const pool = movement === "skills" ? withLevels : exercises;
  const list = filterExercises(pool, { category, areas, muscles, equipment }, typed);
  const active = { movement: !!movement, area: areas.length > 0, muscle: muscles.length > 0, equipment: equipment.length > 0 };
  const anyActive = Object.values(active).some(Boolean);
  const narrowed = active.area || active.muscle || active.equipment;

  // Only choices that would still find something, plus any already chosen.
  const scope = pool.filter((e) => !category || categoriesOf(e).includes(category));
  const availableAreas = new Set(scope.flatMap(bodyAreasOf));
  const availableMuscles = new Set(scope.flatMap(musclesOf));
  const muscleOptions = (Object.keys(MUSCLE_LABEL) as Muscle[]).filter((m) =>
    (availableMuscles.has(m) || muscles.includes(m)) &&
    (!areas.length || areas.some((area) => BODY_AREA_MUSCLES[area].includes(m))));
  const availableGear = new Set(filterExercises(pool, { category, areas, muscles }).flatMap((e) => needsOf(e).length ? needsOf(e) : ["none" as const]));
  const toggle = <T,>(values: T[], value: T): T[] => values.includes(value) ? values.filter((x) => x !== value) : [...values, value];
  const changeAreas = (next: BodyArea[]) => {
    setAreas(next);
    setMuscles((selected) => selected.filter((m) => !next.length || next.some((area) => BODY_AREA_MUSCLES[area].includes(m))));
  };
  const gearName = (g: Gear | "none") => g === "none" ? "No equipment" : GEAR_NAME[g];
  const movementName = (m: Movement) => m === "skills" ? "Skills" : CATEGORY_LABEL[m];
  // What a chip in use says: its one choice, or the first and how many more.
  const summary = (names: string[]) => names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0];
  const clear: Record<Facet, () => void> = {
    movement: () => setMovement(undefined),
    area: () => changeAreas([]),
    muscle: () => setMuscles([]),
    equipment: () => setEquipment([]),
  };
  const clearAll = () => { (Object.keys(clear) as Facet[]).forEach((f) => clear[f]()); setOpen(null); };
  const chips: { id: Facet; label: string; value?: string }[] = [
    { id: "movement", label: "Movement", value: movement && movementName(movement) },
    { id: "area", label: "Body area", value: areas.length ? summary(areas.map((a) => BODY_AREA_LABEL[a])) : undefined },
    { id: "muscle", label: "Muscle", value: muscles.length ? summary(muscles.map((m) => MUSCLE_LABEL[m])) : undefined },
    { id: "equipment", label: "Equipment", value: equipment.length ? summary(equipment.map(gearName)) : undefined },
  ];
  const options: { id: string; label: string; on: boolean; choose: () => void }[] = open === "movement"
    ? [
      ...GROUPS.map((g) => ({ id: g.id, label: CATEGORY_LABEL[g.id], on: movement === g.id,
        choose: () => { setMovement(movement === g.id ? undefined : g.id); setOpen(null); } })),
      ...(withLevels.length ? [{ id: "skills", label: "Skills", on: movement === "skills",
        choose: () => { setMovement(movement === "skills" ? undefined : "skills"); setOpen(null); } }] : []),
    ] : open === "area"
    ? (Object.keys(BODY_AREA_LABEL) as BodyArea[]).filter((a) => availableAreas.has(a) || areas.includes(a)).map((a) => ({
      id: a, label: BODY_AREA_LABEL[a], on: areas.includes(a), choose: () => changeAreas(toggle(areas, a)) }))
    : open === "muscle"
    ? muscleOptions.map((m) => ({ id: m, label: MUSCLE_LABEL[m], on: muscles.includes(m), choose: () => setMuscles(toggle(muscles, m)) }))
    : open === "equipment"
    ? (["none", ...Object.keys(GEAR_NAME)] as (Gear | "none")[]).filter((g) => availableGear.has(g) || equipment.includes(g)).map((g) => ({
      id: g, label: gearName(g), on: equipment.includes(g), choose: () => setEquipment(toggle(equipment, g)) }))
    : [];

  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const foundMoves = typed && !anyActive && onMove
    ? moves.filter((m) => words.every((w) => m.name.toLowerCase().includes(w))) : [];
  const showingList = anyActive || !!typed;

  return (
    <View style={{ gap: space.l, paddingTop: space.s }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 54,
        paddingHorizontal: space.l, borderRadius: radii.pill, borderWidth: 1.5,
        borderColor: colors.line, backgroundColor: colors.bg }}>
        <Icon name="search" size={18} color={colors.muted} />
        <TextInput value={query} onChangeText={setQuery}
          placeholder="Search exercises"
          placeholderTextColor={colors.muted} accessibilityLabel="Search exercises"
          autoCorrect={false} autoCapitalize="none" clearButtonMode="while-editing" returnKeyType="search"
          style={{ flex: 1, minHeight: 54, color: colors.text, ...font.body }} />
      </View>

      <View style={{ gap: space.m }}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s }}>
          {chips.map((c) => (
            <FilterChip key={c.id} label={c.label} value={c.value} open={open === c.id}
              onPress={() => setOpen(open === c.id ? null : c.id)}
              onClear={() => { clear[c.id](); if (open === c.id) setOpen(null); }} />
          ))}
        </View>
        {open ? (
          // The open chip's choices, right under the row: a tap sets one at
          // once; Movement takes one and closes, the rest take several.
          <View style={{ gap: space.m, padding: space.m, borderRadius: radii.card, borderCurve: "continuous", backgroundColor: colors.surface }}>
            <Text style={{ color: colors.muted, ...font.small }}>
              {open === "movement" ? "Choose one" : "Choose any"}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s }}>
              {options.map((o) => <OptionChip key={o.id} label={o.label} on={o.on} onPress={o.choose} />)}
            </View>
            {open === "movement" ? null : (
              <LinkButton label="Done" onPress={() => setOpen(null)} />
            )}
          </View>
        ) : null}
        {showingList ? (
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.m }}>
            <Text style={{ color: colors.muted, ...font.small }}>{`${list.length} ${list.length === 1 ? "exercise" : "exercises"}`}</Text>
            {anyActive ? <LinkButton label="Clear all" onPress={clearAll} /> : null}
          </View>
        ) : null}
      </View>

      {showingList ? (
        <>
          {movement === "skills" && !typed && !narrowed ? (
            <Text style={{ color: colors.muted, ...font.small }}>
              Each has levels, from easiest to hardest. You start on the one you can do, and go up a level when it gets easy.
            </Text>
          ) : null}
          {list.length === 0 && foundMoves.length === 0 ? (
            <Text style={{ color: colors.muted, ...font.body }}>No exercises match{typed ? " your search" : ""}{typed && anyActive ? " with these filters" : anyActive ? " these filters" : ""}.</Text>
          ) : category && !typed && !narrowed ? (
            // Headings describe the movement, independent of workout-slot patterns.
            [...new Set(list.map((e) => movementsOf(e)[0]))].map((m) => (
              <View key={m} style={{ gap: space.s }}>
                <SectionLabel>{MOVEMENT_LABEL[m]}</SectionLabel>
                <Rows list={list.filter((e) => movementsOf(e)[0] === m)} mode={mode} inIt={inIt} onPick={onPick} />
              </View>
            ))
          ) : <Rows list={list} mode={mode} inIt={inIt} onPick={onPick} />}
          {foundMoves.length ? <MoveRows list={foundMoves} onPick={onMove!} /> : null}
          {!typed || (list.length === 0 && foundMoves.length === 0 && !hasName(exercises, typed)) ? <AskForIt typed={typed} /> : null}
        </>
      ) : (
        <>
          {suggested.length > 0 ? (
            <View style={{ gap: space.s }}>
              <SectionLabel>{suggestedLabel ?? "Suggested"}</SectionLabel>
              <Rows list={suggested} mode={mode} inIt={inIt} onPick={onPick} />
            </View>
          ) : null}
          <View style={{ gap: space.s }}>
            <SectionLabel>By movement</SectionLabel>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.m }}>
              {GROUPS.map((g) => (
                <Tile key={g.id} label={CATEGORY_LABEL[g.id]} family={colourFamily(g.id)}
                  detail={`${exercises.filter((e) => categoriesOf(e).includes(g.id)).length} exercises`}
                  onPress={() => { setMovement(g.id); setOpen(null); }} />
              ))}
            </View>
            {withLevels.length > 0 ? (
              <ChoiceRow
                label="Skills"
                detail={`${withLevels.length} exercises you learn level by level`}
                action="forward"
                onPress={() => { setMovement("skills"); setOpen(null); }}
              />
            ) : null}
          </View>
          {blocks.length > 0 ? (
            <View style={{ gap: space.s }}>
              <SectionLabel>Cardio and mobility</SectionLabel>
              {blocks.map((b) => <ChoiceRow key={b.id} family={b.family} label={b.label} detail={b.detail}
                action="forward" onPress={() => onBlock(b.id)} />)}
            </View>
          ) : null}
          <AskForIt typed="" />
        </>
      )}
    </View>
  );
}

/**
 * One way to narrow the library. Not in use: its name and a chevron, on the
 * sheet's grey. In use: filled, saying what it is set to, with an × that
 * drops it — so what is narrowing the list is always in plain sight.
 */
function FilterChip({ label, value, open, onPress, onClear }: {
  label: string;
  value?: string;
  open: boolean;
  onPress: () => void;
  onClear: () => void;
}) {
  const on = !!value;
  const ink = on ? colors.white : colors.text;
  return (
    // Two to a row, the four always in the same places.
    <View style={{ flexBasis: "47%", flexGrow: 1, flexDirection: "row", alignItems: "center", minHeight: touch.min, borderRadius: radii.pill,
      backgroundColor: on ? colors.text : colors.surface, borderWidth: 1.5, borderColor: open ? colors.text : "transparent" }}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={open}
        accessibilityLabel={on ? `${label}: ${value}. Change` : `Filter by ${label.toLowerCase()}`}
        onPress={onPress}
        style={({ pressed }) => ({ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.xs, minHeight: touch.min,
          paddingLeft: space.l, paddingRight: on ? space.xs : space.m, opacity: pressed ? dimmed.pressedText : 1 })}
      >
        <Text ui numberOfLines={1} style={{ flexShrink: 1, color: ink, fontSize: font.small.fontSize, fontWeight: "600" }}>{on ? value : label}</Text>
        {on ? null : <Icon name={open ? "collapse" : "expand"} size={14} color={ink} />}
      </Pressable>
      {on ? (
        <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${label.toLowerCase()}`} hitSlop={6} onPress={onClear}
          style={({ pressed }) => ({ minHeight: touch.min, justifyContent: "center", paddingLeft: space.xs, paddingRight: space.m, opacity: pressed ? dimmed.pressedText : 1 })}>
          <Icon name="close" size={14} color={ink} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** One choice under an open filter chip: filled with a tick when chosen. */
function OptionChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={on}
      onPress={onPress}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: space.xs, minHeight: touch.min,
        paddingHorizontal: space.m, borderRadius: radii.pill,
        backgroundColor: on ? colors.text : colors.bg, opacity: pressed ? dimmed.pressed : 1 })}
    >
      {on ? <Icon name="check" size={14} color={colors.white} /> : null}
      <Text ui style={{ color: on ? colors.white : colors.text, fontSize: font.small.fontSize, fontWeight: on ? "600" : "400" }}>{label}</Text>
    </Pressable>
  );
}

/** Stretches and mobility moves found by a search: in the stretch's pink, the name, an arrow. */
function MoveRows({ list, onPick }: { list: { id: string; name: string }[]; onPick: (id: string) => void }) {
  const tone = CLAY_TONE.mobility;
  return (
    <View style={{ gap: space.s }}>
      {list.map((m) => (
        <Pressable
          key={m.id}
          accessibilityRole="button"
          accessibilityLabel={m.name}
          onPress={() => onPick(m.id)}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: space.m,
            minHeight: 64,
            paddingHorizontal: space.l,
            paddingVertical: space.m,
            borderRadius: radii.button,
            borderCurve: "continuous",
            backgroundColor: tone.card,
            boxShadow: CLAY_LOOK.bump,
            opacity: pressed ? dimmed.pressed : 1,
          })}
        >
          <View style={{ flex: 1, gap: space.xxs }}>
            <Text style={{ color: tone.ink, fontSize: font.body.fontSize, fontWeight: "600" }}>{m.name}</Text>
            <Text style={{ color: tone.ink, opacity: 0.75, fontSize: font.caption.fontSize }}>Stretch</Text>
          </View>
          <Icon name="forward" size={18} color={tone.ink} />
        </Pressable>
      ))}
    </View>
  );
}

/** Back out of an area or a block, to where you were. */
function BackRow({ label, onPress }: { label: string; onPress: () => void }) {
  return <LinkButton kind="back" label={label} accessibilityLabel={`Back to ${label.toLowerCase()}`} onPress={onPress} />;
}

/**
 * A big square to tap: an area of the body, or cardio. A lump of its
 * family's clay, like the workouts on Plan, so the groups can be told
 * apart at a glance: its shape, then its name on a line of its own so a long
 * one wraps cleanly, then how many — and an arrow, saying it opens.
 */
function Tile({
  label,
  detail,
  family,
  onPress,
}: {
  label: string;
  detail: string;
  family: Family;
  onPress: () => void;
}) {
  // In its family's clay, as every exercise is in the library: push orange,
  // pull teal.
  const ink = CLAY_TONE[family].ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${detail}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexBasis: "47%",
        flexGrow: 1,
        minHeight: 108,
        gap: space.s,
        padding: space.l,
        overflow: "hidden",
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: CLAY_TONE[family].card,
        boxShadow: CLAY_LOOK.bump,
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", gap: space.s }}>
          <Mark family={family} size={22} color={ink} />
        </View>
        <Icon name="forward" size={16} color={ink} />
      </View>
      <Text numberOfLines={2} style={{ color: ink, ...font.lead, fontWeight: "600" }}>{label}</Text>
      <Text style={{ marginTop: "auto", color: ink, fontSize: font.small.fontSize, fontStyle: "italic" }}>{detail}</Text>
    </Pressable>
  );
}

/**
 * The exercises: the name, what it uses — and at the end what a tap does.
 * One already in the workout says so, with a tick, and can't be picked again.
 */
function Rows({
  list,
  mode,
  inIt,
  onPick,
}: {
  list: Exercise[];
  mode: Mode;
  inIt: Set<string>;
  onPick: (id: string) => void;
}) {
  // Each a lump of its family's clay — push orange, pull teal — the same
  // wherever the library is met: adding, swapping, or the Library tab. What
  // a tap does is said at the end: a + to add, a swap, or an arrow to open.
  return (
    <View style={{ gap: space.s }}>
      {list.map((e) => (
        <ChoiceRow
          key={e.id}
          family={familyOf(e)}
          label={e.name}
          // An exercise with levels says so first: "4 levels", or "Level 2 of Pull-up".
          detail={[...(levelsNote(e.id) ? [levelsNote(e.id)!] : []), ...(needsOf(e).length ? needsOf(e).map((g) => GEAR_NAME[g]) : ["No equipment"]), ...musclesOf(e).map((m) => MUSCLE_LABEL[m])].join(" · ")}
          taken={mode !== "edit" && inIt.has(e.id)}
          picture={e.id}
          // Adding and swapping both open the exercise to look at first.
          action="forward"
          accessibilityLabel={mode !== "edit" && inIt.has(e.id) ? undefined : e.name}
          onPress={() => onPick(e.id)}
        />
      ))}
    </View>
  );
}

/**
 * Klay's exercises are its own — each with pictures, a guide and a video —
 * so you don't make new ones: you ask for what is missing, and it comes in
 * an update, for everyone. Not working yet: the form is a placeholder.
 */
function AskForIt({ typed }: { typed: string }) {
  const [open, setOpen] = useState(false);
  const [what, setWhat] = useState(typed);
  return (
    <>
      <CreateButton label={typed ? `Missing “${typed}”? Ask for it` : "Missing something? Ask for it"} onPress={() => { setWhat(typed); setOpen(true); }} />
      <Sheet visible={open} title="Ask for an exercise" onClose={() => setOpen(false)}>
        <View style={{ gap: space.l, paddingTop: space.m }}>
          <Text style={{ color: colors.text, ...font.body }}>
            Tell us what is missing, and we add it for everyone — with pictures, a guide and a video — in an update.
          </Text>
          <TextInput
            value={what}
            onChangeText={setWhat}
            placeholder="What is it? A link to a video helps"
            accessibilityLabel="What is missing"
            placeholderTextColor={colors.faint}
            multiline
            style={{ minHeight: 96, padding: space.l, borderRadius: radii.row, backgroundColor: colors.surface, color: colors.text, ...font.body, textAlignVertical: "top" }}
          />
          <Button label="Send" kind="primary" disabled onPress={() => setOpen(false)} />
          <Text style={{ color: colors.muted, ...font.small, textAlign: "center" }}>Sending isn't working yet.</Text>
        </View>
      </Sheet>
    </>
  );
}

/** A dashed button, the same as the workout editor's + Add. */
function CreateButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: space.s,
        minHeight: 54,
        borderRadius: radii.card,
        borderCurve: "continuous",
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: colors.muted,
        opacity: pressed ? dimmed.pressedText : 1,
      })}
    >
      <Icon name="plus" size={16} color={colors.text} />
      <Text style={{ color: colors.text, fontSize: font.lead.fontSize, fontWeight: "600" }}>{label}</Text>
    </Pressable>
  );
}
