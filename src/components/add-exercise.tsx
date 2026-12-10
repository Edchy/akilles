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
 * everywhere (an arrow says so). Ask for it — for what is missing — is at the foot of both.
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
  const [category, setCategory] = useState<Category | undefined>();
  const [filtering, setFiltering] = useState(false);
  const [picker, setPicker] = useState<"movement" | "area" | "muscle" | "equipment" | null>(null);
  const [areas, setAreas] = useState<BodyArea[]>([]);
  const [muscles, setMuscles] = useState<Muscle[]>([]);
  const [equipment, setEquipment] = useState<(Gear | "none")[]>([]);
  // Skills: every exercise with levels, gathered — the moves you learn.
  const [skills, setSkills] = useState(false);
  const typed = query.trim();
  const opened = GROUPS.find((g) => g.id === category);
  const narrowed = areas.length > 0 || muscles.length > 0 || equipment.length > 0;
  const filterCount = Number(!!category) + Number(areas.length > 0) + Number(muscles.length > 0) + Number(equipment.length > 0);
  const withLevels = exercises.filter((e) => chainFor(e.id));
  const list = filterExercises(skills ? withLevels : exercises, { category, areas, muscles, equipment }, typed);
  const scope = exercises.filter((e) => !category || categoriesOf(e).includes(category));
  const availableAreas = new Set(scope.flatMap(bodyAreasOf));
  const availableMuscles = new Set(scope.flatMap(musclesOf));
  const muscleOptions = (Object.keys(MUSCLE_LABEL) as Muscle[]).filter((m) =>
    (availableMuscles.has(m) || muscles.includes(m)) &&
    (!areas.length || areas.some((area) => BODY_AREA_MUSCLES[area].includes(m))));
  const availableGear = new Set(filterExercises(exercises, { category, areas, muscles }).flatMap((e) => needsOf(e).length ? needsOf(e) : ["none" as const]));
  const toggle = <T,>(values: T[], value: T): T[] => values.includes(value) ? values.filter((x) => x !== value) : [...values, value];
  const clearFilters = () => { setCategory(undefined); setSkills(false); setAreas([]); setMuscles([]); setEquipment([]); };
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
  const showingList = skills || !!category || !!typed || narrowed;

  return (
    <View style={{ gap: space.l, paddingTop: space.s }}>
      {skills ? (
        <>
          <BackRow label="All movements" onPress={() => setSkills(false)} />
          <Text style={{ color: colors.text, ...font.title }}>Skills</Text>
          <Text style={{ color: colors.muted, ...font.body }}>
            Each has levels, from easiest to hardest. You start on the one you can do, and go up a level when it gets easy.
          </Text>
        </>
      ) : opened ? (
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
          {withLevels.length > 0 ? (
            <ChoiceRow
              label="Skills"
              detail={`${withLevels.length} exercises you learn level by level`}
              action="forward"
              onPress={() => setSkills(true)}
            />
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
          <AskForIt typed="" />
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
          // An exercise with levels says so first: "4 levels", or "Level 2 of Pull-up".
          detail={[...(levelsNote(e.id) ? [levelsNote(e.id)!] : []), ...(needsOf(e).length ? needsOf(e).map((g) => GEAR_NAME[g]) : ["No equipment"]), ...musclesOf(e).map((m) => MUSCLE_LABEL[m])].join(" · ")}
          taken={mode !== "edit" && inIt.has(e.id)}
          action={mode === "add" ? "plus" : mode === "swap" ? "swap" : "forward"}
          accessibilityLabel={mode !== "edit" && inIt.has(e.id) ? undefined : mode === "add" ? `Add ${e.name}` : mode === "swap" ? `Use ${e.name} instead` : e.name}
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
