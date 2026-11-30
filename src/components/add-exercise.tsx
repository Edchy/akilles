import { useState, type ReactNode } from "react";
import { Button, Chip, ChoiceRow, LinkButton } from "@/components/buttons";
import { Pressable, View } from "react-native";

import { Icon } from "@/components/icon";
import { Mark } from "@/components/mark";
import { OpenRow, SectionLabel, Sheet, TextButton } from "@/components/sheet";
import { Text, TextInput } from "@/components/text";
import { CLAY_LOOK, CLAY_TONE, colors, radii, font, space, dimmed } from "@/constants/theme";
import { CATEGORY_LABEL, categoriesOf, type Category, type Exercise, type Pattern } from "@/data/exercises";
import { colourFamily, familyOf, type Family } from "@/data/families";
import { newId, type EntryPart, type Workout } from "@/data/split";
import { needsOf, type Gear } from "@/data/kit";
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
  // The name typed before Create your own, to start the form with it.
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  // The body area Create your own was opened from, for its first guess.
  const [from, setFrom] = useState<Pattern | null>(null);
  // A block opened from the top — choosing a cardio machine, say.
  const [block, setBlock] = useState<string | null>(null);

  const close = () => {
    setQuery("");
    setCreating(false);
    setBlock(null);
    onClose();
  };

  const name = workout.name || "this workout";
  const inIt = servedIn(state, workout);
  // Only what this plan's equipment can do.
  const all = doableHere(state, everyExercise(state));
  const typed = query.trim();
  const kind = kindOf(workout);
  // A few to start from: what this kind of workout doesn't train yet. The
  // warm-up and cool-down take anything, so they get none.
  const suggested = part ? [] : suggestFor(all, kind, workout, inIt, state.hidden);

  const chosenBlock = blocks.find((b) => b.id === block);

  const add = (id: string) => {
    setState((s) => addExerciseToWorkout(s, workout.id, id, undefined, part));
    close();
  };

  return (
    <Sheet visible={visible} title={part === "start" ? "Add to Start" : part === "finish" ? "Add to Finish" : `Add to ${name}`} onClose={close}>
      {chosenBlock ? (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          <BackRow label="Everything" onPress={() => setBlock(null)} />
          <Text style={{ color: colors.text, fontSize: font.title.fontSize, fontWeight: "700" }}>{chosenBlock.label}</Text>
          {chosenBlock.choose(close)}
        </View>
      ) : creating ? (
        <Create
          initialName={typed}
          workoutName={name}
          fallback={from ?? KIND_MAIN[kind]}
          onCreate={(exercise) => {
            setState((s) => createExerciseInWorkout(s, workout.id, exercise, undefined, part));
            close();
          }}
          onBack={() => setCreating(false)}
        />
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
          onPick={add}
          onCreate={(typedName, from) => {
            setQuery(typedName);
            setFrom(from ?? null);
            setCreating(true);
          }}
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
 * The whole library to swap from, the same browser as Add: search, then the
 * body by area. `note` says anything that narrows it — away from a full
 * gym, only what is there. Back returns to the list it came from.
 */
export function SwapBrowser({
  exercises,
  inIt,
  note,
  onPick,
  onBack,
}: {
  exercises: Exercise[];
  inIt: Set<string>;
  note?: string;
  onPick: (id: string) => void;
  onBack: () => void;
}) {
  return (
    <View style={{ gap: space.xs, paddingTop: space.s }}>
      <BackRow label="Similar exercises" onPress={onBack} />
      {note ? <Text style={{ color: colors.text, ...font.body, paddingTop: space.s }}>{note}</Text> : null}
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

/**
 * The library, the same wherever you meet it — adding to a workout, or the
 * Library tab: a search over everything, then cardio and mobility, then the
 * six movement groups. Tap a group and you see only its exercises. Never one
 * long list to scroll. Only what a tap on an exercise does differs: `add`
 * puts it in the workout (a + says so), `edit` opens it to change it
 * everywhere (an arrow says so). Create your own is at the foot of both.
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
  onCreate,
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
  /** With what was typed in the search, if anything, and the area it was made from. None: no Create. */
  onCreate?: (name: string, area?: Pattern) => void;
  /** Stretches and mobility moves, found by the same search; a tap opens one. */
  moves?: { id: string; name: string }[];
  onMove?: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | undefined>();
  const [filtering, setFiltering] = useState(false);
  const [picker, setPicker] = useState<"movement" | "area" | "muscle" | "equipment" | null>(null);
  const [areas, setAreas] = useState<BodyArea[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [equipment, setEquipment] = useState<(Gear | "none")[]>([]);
  const typed = query.trim();
  const opened = GROUPS.find((g) => g.id === category);
  const narrowed = areas.length > 0 || muscles.length > 0 || equipment.length > 0;
  const filterCount = Number(!!category) + Number(areas.length > 0) + Number(muscles.length > 0) + Number(equipment.length > 0);
  const list = filterExercises(exercises, { category, areas, muscles, equipment }, typed);
  const scope = exercises.filter((e) => !category || categoriesOf(e).includes(category));
  const availableAreas = new Set(scope.flatMap(bodyAreasOf));
  const availableMuscles = new Set(scope.flatMap(musclesOf));
  const muscleOptions = (Object.keys(MUSCLE_LABEL) as Muscle[]).filter((m) =>
    (availableMuscles.has(m) || muscles.includes(m)) &&
    (!areas.length || areas.some((area) => BODY_AREA_MUSCLES[area].includes(m))));
  const availableGear = new Set(filterExercises(exercises, { category, areas, muscles }).flatMap((e) => needsOf(e).length ? needsOf(e) : ["none" as const]));
  const toggle = <T,>(values: T[], value: T): T[] => values.includes(value) ? values.filter((x) => x !== value) : [...values, value];
  const clearFilters = () => { setCategory(undefined); setAreas([]); setMuscles([]); setEquipment([]); };
  const changeAreas = (next: BodyArea[]) => {
    setAreas(next);
    setMuscles((selected) => selected.filter((m) => !next.length || next.some((area) => BODY_AREA_MUSCLES[area].includes(m))));
  };
  const pickerTitle = picker === "movement" ? "Movement" : picker === "area" ? "Body area" : picker === "muscle" ? "Muscle" : "Equipment";
  const pickerOptions: { id: string; label: string; selected: boolean; choose: () => void }[] = picker === "movement"
    ? [
      { id: "any", label: "All movements", selected: !category, choose: () => { setCategory(undefined); setPicker(null); } },
      ...GROUPS.map((g) => ({ id: g.id, label: CATEGORY_LABEL[g.id], selected: category === g.id,
        choose: () => { setCategory(g.id); setPicker(null); } })),
    ] : picker === "area"
    ? [
      { id: "any", label: "All body areas", selected: !areas.length, choose: () => changeAreas([]) },
      ...(Object.keys(BODY_AREA_LABEL) as BodyArea[]).filter((a) => availableAreas.has(a) || areas.includes(a)).map((a) => ({
        id: a, label: BODY_AREA_LABEL[a], selected: areas.includes(a), choose: () => changeAreas(toggle(areas, a)),
      })),
    ] : picker === "muscle"
    ? [
      { id: "any", label: "All muscles", selected: !muscles.length, choose: () => setMuscles([]) },
      ...muscleOptions.map((m) => ({ id: m, label: MUSCLE_LABEL[m], selected: muscles.includes(m), choose: () => setMuscles(toggle(muscles, m)) })),
    ] : [
      { id: "any", label: "All equipment", selected: !equipment.length, choose: () => setEquipment([]) },
      ...(["none", ...Object.keys(GEAR_NAME)] as (Gear | "none")[]).filter((g) => availableGear.has(g) || equipment.includes(g)).map((g) => ({
        id: g, label: g === "none" ? "No equipment" : GEAR_NAME[g], selected: equipment.includes(g), choose: () => setEquipment(toggle(equipment, g)),
      })),
    ];
  const words = typed.toLowerCase().split(/\s+/).filter(Boolean);
  const foundMoves = typed && !category && !narrowed && onMove
    ? moves.filter((m) => words.every((w) => m.name.toLowerCase().includes(w))) : [];
  const showingList = !!category || !!typed || narrowed;

  return (
    <View style={{ gap: space.l, paddingTop: space.s }}>
      {opened ? (
        <>
          <BackRow label="All movements" onPress={() => setCategory(undefined)} />
          <Text style={{ color: colors.text, ...font.title }}>{CATEGORY_LABEL[opened.id]}</Text>
        </>
      ) : mode === "edit" ? (
        <Text style={{ color: colors.muted, ...font.small }}>
          Edit an exercise’s name, current weight, weight increment or saved note. Changes apply in every workout.
        </Text>
      ) : null}

      <View style={{ flexDirection: "row", alignItems: "center", gap: space.m, minHeight: 54,
        paddingHorizontal: space.l, borderRadius: radii.pill, borderWidth: 1.5,
        borderColor: colors.line, backgroundColor: colors.bg }}>
        <Icon name="search" size={18} color={colors.muted} />
        <TextInput value={query} onChangeText={setQuery}
          placeholder={category ? `Search ${CATEGORY_LABEL[category].toLowerCase()}` : "Search exercises"}
          placeholderTextColor={colors.muted} accessibilityLabel="Search exercises"
          autoCorrect={false} autoCapitalize="none" clearButtonMode="while-editing" returnKeyType="search"
          style={{ flex: 1, minHeight: 54, color: colors.text, ...font.body }} />
      </View>

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.m }}>
        <Text style={{ color: colors.muted, ...font.small }}>{`${list.length} ${list.length === 1 ? "exercise" : "exercises"}`}</Text>
        <LinkButton label={filtering ? "Hide filters" : filterCount ? `Filters (${filterCount})` : "Filters"}
          onPress={() => setFiltering(!filtering)} />
      </View>
      {filtering ? (
        <View style={{ gap: space.s }}>
          <OpenRow dropdown title="Movement" detail={category ? CATEGORY_LABEL[category] : "All movements"} onPress={() => setPicker("movement")} />
          <OpenRow dropdown title="Body area" detail={areas.length ? areas.map((a) => BODY_AREA_LABEL[a]).join(", ") : "All body areas"} onPress={() => setPicker("area")} />
          <OpenRow dropdown title="Muscle" detail={muscles.length ? muscles.map((m) => MUSCLE_LABEL[m]).join(", ") : "All muscles"} onPress={() => setPicker("muscle")} />
          <OpenRow dropdown title="Equipment" detail={equipment.length ? equipment.map((g) => g === "none" ? "No equipment" : GEAR_NAME[g]).join(", ") : "All equipment"} onPress={() => setPicker("equipment")} />
        </View>
      ) : narrowed ? (
        <Text style={{ color: colors.muted, ...font.small }}>
          {[...areas.map((a) => BODY_AREA_LABEL[a]), ...muscles.map((m) => MUSCLE_LABEL[m]), ...equipment.map((g) => g === "none" ? "No equipment" : GEAR_NAME[g])].join(" · ")}
        </Text>
      ) : null}
      {filterCount ? <LinkButton label="Clear filters" onPress={clearFilters} /> : null}
      <Sheet visible={picker !== null} title={pickerTitle} closeLabel="Done" onClose={() => setPicker(null)} scrollKey={picker ?? "closed"}>
        <View style={{ gap: space.s }}>
          {pickerOptions.map((option) => (
            <ChoiceRow key={option.id} label={option.label} selected={option.selected} selectionMode={picker === "movement" ? "single" : "multiple"} onPress={option.choose} />
          ))}
        </View>
      </Sheet>

      {showingList ? (
        <>
          {list.length === 0 && foundMoves.length === 0 ? (
            <Text style={{ color: colors.muted, ...font.body }}>No exercises match{narrowed ? " these filters" : " your search"}.</Text>
          ) : opened && !typed && !narrowed ? (
            // Headings describe the movement, independent of workout-slot patterns.
            [...new Set(list.map((e) => movementsOf(e)[0]))].map((movement) => (
              <View key={movement} style={{ gap: space.s }}>
                <SectionLabel>{MOVEMENT_LABEL[movement]}</SectionLabel>
                <Rows list={list.filter((e) => movementsOf(e)[0] === movement)} mode={mode} inIt={inIt} onPick={onPick} />
              </View>
            ))
          ) : <Rows list={list} mode={mode} inIt={inIt} onPick={onPick} />}
          {foundMoves.length ? <MoveRows list={foundMoves} onPick={onMove!} /> : null}
          {onCreate && (!typed || (list.length === 0 && foundMoves.length === 0 && !hasName(exercises, typed))) ? (
            <CreateButton label={typed ? `Create “${typed}”` : "Create your own"} onPress={() => onCreate(typed, opened?.fallback)} />
          ) : null}
        </>
      ) : (
        <>
          {suggested.length > 0 ? (
            <View style={{ gap: space.s }}>
              <SectionLabel>{suggestedLabel ?? "Suggested"}</SectionLabel>
              <Rows list={suggested} mode={mode} inIt={inIt} onPick={onPick} />
            </View>
          ) : null}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.m }}>
            {GROUPS.map((g) => (
              <Tile key={g.id} label={CATEGORY_LABEL[g.id]} family={colourFamily(g.id)}
                detail={`${exercises.filter((e) => categoriesOf(e).includes(g.id)).length} exercises`}
                onPress={() => setCategory(g.id)} />
            ))}
          </View>
          {blocks.length > 0 ? (
            <View style={{ gap: space.s }}>
              <SectionLabel>Cardio and mobility</SectionLabel>
              {blocks.map((b) => <ChoiceRow key={b.id} family={b.family} label={b.label} detail={b.detail}
                action="forward" onPress={() => onBlock(b.id)} />)}
            </View>
          ) : null}
          {onCreate ? <CreateButton label="Create your own" onPress={() => onCreate("")} /> : null}
        </>
      )}
    </View>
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
          detail={[...(needsOf(e).length ? needsOf(e).map((g) => GEAR_NAME[g]) : ["No equipment"]), ...musclesOf(e).map((m) => MUSCLE_LABEL[m])].join(" · ")}
          taken={mode !== "edit" && inIt.has(e.id)}
          action={mode === "add" ? "plus" : mode === "swap" ? "swap" : "forward"}
          accessibilityLabel={mode !== "edit" && inIt.has(e.id) ? undefined : mode === "add" ? `Add ${e.name}` : mode === "swap" ? `Use ${e.name} instead` : e.name}
          onPress={() => onPick(e.id)}
        />
      ))}
    </View>
  );
}

/** Make your own: a dashed button, the same as the workout editor's + Add. */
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

/** What you lift it with: its weight step, and whether it is one per hand. */
const GEAR: {
  label: string;
  equipment: Gear[];
  increment: number;
  perHand?: boolean;
  bodyweight?: boolean;
  holds?: boolean;
}[] = [
  { label: "Barbell", equipment: ["barbell"], increment: 2.5 },
  { label: "Dumbbells", equipment: ["dumbbells"], increment: 2.5, perHand: true },
  { label: "Kettlebell", equipment: ["kettlebell"], increment: 4 },
  { label: "Machine", equipment: ["machine"], increment: 5 },
  { label: "Cable", equipment: ["cable"], increment: 2.5 },
  // Nothing to add to your own bodyweight in the gym, so it gets longer
  // holds instead of kilograms — see `holds` in exercises.ts.
  { label: "Bodyweight", equipment: [], increment: 1, bodyweight: true, holds: true },
];

/** The gear a name already gives away: "DB fly", "Cable kickback". */
const gearIn = (name: string): number | null => {
  const n = ` ${name.toLowerCase()} `;
  if (/\b(dumbbells?|db)\b/.test(n)) return 1;
  if (/\b(kettlebells?|kb)\b/.test(n)) return 2;
  if (/\bmachine\b|\bsmith\b/.test(n)) return 3;
  if (/\bcable\b/.test(n)) return 4;
  if (/\b(barbell|bb)\b/.test(n)) return 0;
  return null;
};

/** Not sure what you lift: plain weight steps, no gear assumed. */
const NOT_SURE_GEAR = { equipment: [] as Gear[], increment: 2.5, perHand: undefined, bodyweight: undefined, holds: undefined };

/** What a workout of each kind mostly trains: a new exercise's last guess. */
const KIND_MAIN: Partial<Record<WorkoutKind, Pattern>> = {
  push: "horizontal_push",
  pull: "horizontal_pull",
  legs: "squat",
  full: "squat",
  bodyweight: "horizontal_push",
};

/**
 * What a name gives away about what it works: "DB fly" a chest fly, "Leg
 * curl" hamstrings. The first that matches; the more particular first, so
 * a split squat is a lunge and a leg curl is not biceps.
 */
const WORDS: [RegExp, Pattern][] = [
  [/\b(hanging |lying )?leg raises?\b|\bknee raises?\b/, "abs"],
  [/\b(carr(y|ies)|suitcase|farmer.?s? walk)\b/, "carry"],
  [/\bface pulls?\b/, "horizontal_pull"],
  [/\b(split squat|lunges?|step-?ups?)\b/, "lunge"],
  [/\bleg extensions?\b|\bquads?\b|\bsissy\b/, "quads"],
  [/\b(leg|hamstring|nordic) curls?\b|\bhamstrings?\b|\bnordics?\b/, "hamstrings"],
  [/\bcalf|calves\b/, "calves"],
  [/\b(deadlifts?|rdl|hip thrusts?|good mornings?|swings?|glute bridges?|hinge)\b/, "hinge"],
  [/\b(squats?|leg press)\b/, "squat"],
  [/\b(flyes?|flys?|pec deck|crossover)\b/, "chest_iso"],
  [/\b(lateral|front|rear delt|y) raises?\b|\braises?\b|\bface pulls?\b/, "shoulders"],
  [/\b(overhead|shoulder|military|arnold) press\b|\bohp\b|\bpike\b/, "vertical_push"],
  [/\b(triceps?|pushdowns?|skull ?crushers?|kickbacks?|dips?)\b/, "triceps"],
  [/\b(bench|chest press|push-?ups?|floor press)\b/, "horizontal_push"],
  [/\bcurls?\b|\bbiceps?\b/, "biceps"],
  [/\b(pull-?ups?|chin-?ups?|pulldowns?|lat)\b/, "vertical_pull"],
  [/\brows?\b/, "horizontal_pull"],
  [/\b(planks?|crunch(es)?|sit-?ups?|abs?|core|dead ?bugs?|leg raises?|rollouts?|pallof)\b/, "abs"],
];
const worksIn = (name: string): Pattern[] => {
  const n = ` ${name.toLowerCase()} `;
  const hit = WORDS.find(([words]) => words.test(n));
  return hit ? [hit[1]] : [];
};

/** Why a question is asked, or that it is already answered by a guess. */
function Why({ children }: { children: string }) {
  return <Text style={{ color: colors.muted, ...font.small, fontStyle: "italic" }}>{children}</Text>;
}

/** What it works, in gym words, by family — the slot's movement underneath. */
const WORKS: { family: Family; options: { pattern: Pattern; label: string }[] }[] = [
  {
    family: "push",
    options: [
      { pattern: "horizontal_push", label: "Chest press" },
      { pattern: "chest_iso", label: "Chest fly" },
      { pattern: "vertical_push", label: "Shoulder press" },
      { pattern: "shoulders", label: "Raises" },
      { pattern: "triceps", label: "Triceps" },
    ],
  },
  {
    family: "pull",
    options: [
      { pattern: "horizontal_pull", label: "Row" },
      { pattern: "vertical_pull", label: "Pull-up or pulldown" },
      { pattern: "biceps", label: "Biceps" },
    ],
  },
  {
    family: "legs",
    options: [
      { pattern: "squat", label: "Squat" },
      { pattern: "hinge", label: "Hinge" },
      { pattern: "lunge", label: "Lunge" },
      { pattern: "quads", label: "Quads" },
      { pattern: "hamstrings", label: "Hamstrings" },
      { pattern: "calves", label: "Calves" },
    ],
  },
  { family: "core", options: [{ pattern: "abs", label: "Core" }, { pattern: "carry", label: "Carry" }] },
];

/** Make your own: a name, what you lift, what it works. */
export function Create({
  initialName,
  workoutName,
  fallback,
  onCreate,
  onBack,
}: {
  initialName: string;
  workoutName: string;
  /** What it works when neither the name nor you say: where it was made from. */
  fallback?: Pattern;
  onCreate: (exercise: Exercise) => void;
  onBack: () => void;
}) {
  // Only the name is needed. Both questions start on Klay's guess — from
  // the name, else from where you were — and "Not sure" keeps the guess, or
  // a safe default when there is none. A guess follows the name as you type
  // until you choose for yourself. All of it can be changed in the Library.
  const [name, setName] = useState(initialName);
  const [gear, setGear] = useState<number | null>(() => gearIn(initialName));
  const [gearChosen, setGearChosen] = useState(false);
  const [patterns, setPatterns] = useState<Pattern[]>(() => worksIn(initialName));
  const [worksChosen, setWorksChosen] = useState(false);
  const trimmed = name.trim();
  const ready = !!trimmed;
  const guessedGear = !gearChosen && gear !== null;
  const guessedWorks = !worksChosen && patterns.length > 0;
  const submit = () => {
    if (!ready) return;
    const g = gear === null ? NOT_SURE_GEAR : GEAR[gear];
    const works: Pattern[] = patterns.length ? patterns : [fallback ?? "horizontal_push"];
    onCreate({
      // Prefixed so a custom exercise can never collide with a built-in id.
      id: newId("custom"),
      name: trimmed,
      patterns: works,
      equipment: g.equipment,
      increment: g.increment,
      perHand: g.perHand,
      bodyweight: g.bodyweight,
      holds: g.holds,
    });
  };

  return (
    <View style={{ gap: space.xxl, paddingTop: space.s }}>
      <TextInput
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (!gearChosen) setGear(gearIn(text));
          if (!worksChosen) setPatterns(worksIn(text));
        }}
        placeholder="Exercise name"
        placeholderTextColor={colors.faint}
        accessibilityLabel="Exercise name"
        autoFocus={!initialName}
        returnKeyType="done"
        style={{
          minHeight: 56,
          paddingHorizontal: space.l,
          borderRadius: radii.pill,
          backgroundColor: colors.surface,
          color: colors.text,
          fontSize: font.heading.fontSize,
          fontWeight: "600",
        }}
      />

      <View style={{ gap: space.m }}>
        <View style={{ gap: space.xxs }}>
          <SectionLabel>What do you lift?</SectionLabel>
          <Why>{guessedGear ? "Guessed from the name. Change it if it's wrong." : "So Klay knows how much to add each time."}</Why>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s }}>
          {GEAR.map((g, i) => (
            <Chip key={g.label} label={g.label} on={gear === i} onPress={() => { setGear(i); setGearChosen(true); }} />
          ))}
          <Chip label="Not sure" on={gear === null} onPress={() => { setGear(null); setGearChosen(true); }} />
        </View>
      </View>

      <View style={{ gap: space.m }}>
        <View style={{ gap: space.xxs }}>
          <SectionLabel>What does it work?</SectionLabel>
          <Why>{guessedWorks ? "Guessed from the name. Change it if it's wrong." : "So it's listed in the right place, and Swap offers sensible ones. Pick one or more."}</Why>
        </View>
        <View style={{ gap: space.l }}>
          {WORKS.map(({ family, options }) => (
            <View key={family} style={{ flexDirection: "row", alignItems: "flex-start", gap: space.m }}>
              <View style={{ height: 44, justifyContent: "center" }}>
                <Mark family={family} size={16} />
              </View>
              <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", gap: space.s }}>
                {options.map((o) => (
                  <Chip
                    key={o.pattern}
                    label={o.label}
                    on={patterns.includes(o.pattern)}
                    onPress={() => {
                      setWorksChosen(true);
                      setPatterns((current) => current.includes(o.pattern) ? current.filter((p) => p !== o.pattern) : [...current, o.pattern]);
                    }}
                  />
                ))}
              </View>
            </View>
          ))}
          <View style={{ paddingLeft: space.xxl, flexDirection: "row" }}>
            <Chip label="Not sure" on={patterns.length === 0} onPress={() => { setPatterns([]); setWorksChosen(true); }} />
          </View>
        </View>
      </View>

      <View style={{ gap: space.xs }}>
        <Button kind="primary" size="large" label={`Add to ${workoutName}`} disabled={!ready} onPress={submit} />
        <TextButton label="Back to the list" onPress={onBack} />
      </View>
    </View>
  );
}
