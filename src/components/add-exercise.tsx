import { selectedButton } from "@/lib/a11y";
import { GEAR_WORDS, gearWord, toolOf, type GearWord } from "@/components/gear-icon";
import { fullName, moveName } from "@/lib/exercise-name";
import { dayName } from "@/lib/day-name";
import { ExercisePreview } from "@/components/exercise-preview";
import { useEffect, useState, type ReactNode } from "react";
import { AddRow, Button, Chip, ChoiceRow } from "@/components/buttons";
import { Pressable, View } from "react-native";

import { Icon } from "@/components/icon";
import { Mark } from "@/components/mark";
import { SectionLabel, Sheet } from "@/components/sheet";
import { Text, TextInput } from "@/components/text";
import { appearance, cardAccent, TEMPO, CLAY_LOOK, CLAY_TONE, colors, filterFill, filterStyle, listGround, pictureList, radii, font, space, dimmed, inkOver, flat, iconSize, fonts, touch } from "@/constants/theme";
import { ACTIVITIES, activitiesOf, extendedById, type Activity } from "@/data/activities";
import { cardioById, distinctMoves, ROUTINE_MOVES, stretchById } from "@/data/conditioning";
import { mobilityArt } from "@/components/clay";
import { hasIllustration } from "@/components/illustration";
import { exerciseDetails, matchesMove } from "@/data/exercise-details";
import { BODY_AREA_LABEL, BODY_AREA_MUSCLES, type BodyArea } from "@/data/exercise-tags";
import type { Difficulty } from "@/data/difficulty";
import { DifficultyChips } from "@/components/move-search";
import { FilterRow } from "@/components/filter-row";
import { categoriesOf, type Exercise } from "@/data/exercises";
import { familiesOf, familyOf, FAMILY_LABEL, LIFT_FAMILIES, type Family, type LiftFamily } from "@/data/families";
import { newId, PART_NAME, type EntryPart, type Workout } from "@/data/split";
import { FormatMark } from "@/components/combo-badge";
import { cardFormat, type CardFormat, filterByDifficulty, filterExercises, hasName } from "@/lib/find-exercise";
import { kindOf, type WorkoutKind } from "@/data/kinds";
import {
  addExerciseToWorkout,
  servedIn,
  createExerciseInWorkout,
  doableHere,
  everyExercise,
  useSession,
} from "@/store/session";

/**
 * Add exercise, made to find one fast: a search over everything, then the
 * workout's own kind of exercise in a list, three tabs from the rest (see
 * `LibraryBrowser`). When the search finds nothing, the last row makes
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
  /** Behind the Routine chip, not a tab. */
  chip?: boolean;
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
  found,
  onFound,
  visible,
  onClose,
}: {
  /** Mobility moves and routines a search can find, and what picking one does. */
  found?: { id: string; name: string; detail?: string }[];
  onFound?: (id: string) => void;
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
  const close = () => {
    setPeek(null);
    onClose();
  };

  const name = dayName(workout.name) || "this workout";
  const inIt = servedIn(state, workout);
  // Only what this plan's equipment can do.
  const all = doableHere(state, everyExercise(state));
  const kind = kindOf(workout);
  // A few to start from: what this kind of workout doesn't train yet. The
  // warm-up and cool-down take anything, so they get none.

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
      title={part ? `Add to ${PART_NAME[part].toLowerCase()}` : `Add to ${name}`}
      onClose={close}
      background={peek ? pictureList() : listGround()}
      over={peek ? <ExercisePreview id={peek} verb="Add this" taken={inIt.has(peek)} onBack={() => setPeek(null)} onPick={() => add(peek)} /> : undefined}
    >
      <LibraryBrowser
        key={visible ? "open" : "shut"}
        mode="add"
        exercises={all}
        // Cardio and mobility are tabs like the others: their list is what
        // you pick from, and a pick adds it and closes the sheet.
        blocks={blocks.filter((b) => !b.chip).map((b) => ({ id: b.id, label: b.label, family: b.family, list: () => b.choose(close) }))}
        routines={blocks.find((b) => b.chip)?.choose(close)}
        // A search finds the stretches and the routines too.
        moves={found}
        onMove={onFound && ((id) => { onFound(id); close(); })}
        start={tabForKind(kind)}
        inIt={inIt}
        onPick={setPeek}
      />
    </Sheet>
  );
}

/** What a tap on an exercise does: add it, open it to edit, or swap it in. */
type Mode = "add" | "edit" | "swap";

/**
 * Swapping an exercise, one page: a real search at the top, over the whole
 * library; under it the four tabs; and, until you type or tap a tab, the
 * exercises most like the one you are on (`similar`). `note` says anything
 * that narrows it: away from a full gym, only what is there.
 *
 * (Until 19 December 2026 the similar ones were a page of their own, with
 * "Any exercise" at the foot: a row drawn like a search field that was a
 * button to a second page, where the search was.)
 */
export function SwapBrowser({
  exercises,
  inIt,
  note,
  similar,
  onPick,
}: {
  exercises: Exercise[];
  inIt: Set<string>;
  note?: string;
  /** The exercises of the same kind, shown first. */
  similar: ReactNode;
  onPick: (id: string) => void;
}) {
  return (
    <View style={{ gap: space.s }}>
      {note ? <Text style={{ color: colors.muted, ...font.caption }}>{note}</Text> : null}
      <LibraryBrowser
        mode="swap"
        exercises={exercises}
        inIt={inIt}
        onPick={onPick}
        placeholder="Search all exercises"
        first={
          <View style={{ gap: space.s }}>
            <SectionLabel>Most like this one</SectionLabel>
            {similar}
          </View>
        }
      />
    </View>
  );
}

/**
 * The four tabs the library is browsed by, each a plain word anyone knows:
 * Legs takes the hip hinges too (a deadlift is a leg day lift), and Core
 * the carries.
 */
export type LibraryTab = LiftFamily;
const TABS = LIFT_FAMILIES.map(value => ({ value, label: FAMILY_LABEL[value] }));

/** The tab an exercise opens on. It can also be found in its other families. */
export const tabOf = (e: Exercise | undefined): LibraryTab | undefined => e && familyOf(e);

/** The tab a workout opens on: its own kind, where it has one. */
const tabForKind = (kind: WorkoutKind): LibraryTab | undefined =>
  kind === "push" || kind === "pull" || kind === "legs" ? kind : undefined;

/**
 * The library, the same wherever you meet it — adding to a workout, swapping,
 * or the Library tab (14 December 2026: four filter chips, movement tiles,
 * Skills and suggestions were too much at once). A search over everything —
 * names, muscles, equipment — and under it four tabs, Push, Pull, Legs and
 * Core, opening on the workout's own kind; then one list, with pictures. A
 * ladder and its steps share the same exercise definitions.
 * Cardio and Mobility are tabs too, listing machines and routines; "ask for
 * it" is a quiet row at the end. Only what
 * a tap on an exercise does differs: `add` puts it in the workout, `swap`
 * swaps it in, `edit` opens it to change it.
 */
export function LibraryBrowser({
  mode,
  exercises,
  blocks = [],
  start,
  inIt = new Set<string>(),
  onPick,
  moves = [],
  onMove,
  routines,
  first,
  placeholder = "Search: name, muscle or equipment",
}: {
  /** Shown in place of the A to Z list, while nothing is typed and no tab is on: a swap's similar exercises. */
  first?: ReactNode;
  placeholder?: string;
  mode: Mode;
  exercises: Exercise[];
  /** Tabs after the four, each with its own list: cardio, mobility. */
  blocks?: { id: string; label: string; family: Family; list: (difficulty: Difficulty | null) => ReactNode }[];
  /** The tab it opens on: one of the four, or a block's id. */
  start?: LibraryTab | string;
  inIt?: Set<string>;
  onPick: (id: string) => void;
  /** Stretches and mobility moves, found by the same search; a tap opens one. */
  moves?: { id: string; name: string; detail?: string }[];
  onMove?: (id: string) => void;
  /** The mobility routines, behind a chip of their own beside Ladder and Combo: the three cards that hold other exercises. */
  routines?: ReactNode;
}) {
  const [format, setFormat] = useState<CardFormat | null>(null);
  const [onRoutines, setOnRoutines] = useState(false);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [query, setQuery] = useState("");
  // No tab on until you tap one, unless a workout or a swap names its own:
  // on Exercises you see everything first, A to Z. A tab
  // narrows the list to one; tapped again, it lets go. (It opened on Push
  // until 18 December 2026, which read as a filter someone had left on.)
  const [tab, setTab] = useState<string | null>(start ?? null);
  // One kind of gear, or any: narrows whatever the list shows, a search too.
  // One part of the body, or any: "something for shoulders", and with the
  // gear, "for shoulders, with a kettlebell" (27 December 2026). What is
  // picked; what is in force is `area` and `gear` below.
  const [picked, setPicked] = useState<{ gear: GearWord | null; area: BodyArea | null }>({ gear: null, area: null });
  const setGear = (gear: GearWord | null) => setPicked((p) => ({ ...p, gear }));
  const setArea = (area: BodyArea | null) => setPicked((p) => ({ ...p, area }));
  const typed = query.trim();
  // Level exercises can also be chosen directly, without a progression.

  const scoped = format ? exercises.filter(e => cardFormat(e) === format) : activity ? exercises.filter(e => activitiesOf(e.id, "Strength", e.timed, categoriesOf(e).includes("core")).includes(activity)) : exercises;
  const block = typed ? undefined : blocks.find((b) => b.id === tab);
  const selectedFamily = typed ? undefined : TABS.find((t) => t.value === tab)?.value;
  // Each filter offers only what the ones before it leave (27 December 2026:
  // with Legs on, Chest and Shoulders were still there to tap, and gave
  // nothing). The tab comes first, then the part of the body, then the gear:
  // under Legs there are thighs, glutes and calves, and under Legs and Calves
  // only the gear a calf exercise uses. A pick that a later tab rules out is
  // let go.
  const inTab = filterByDifficulty(selectedFamily ? scoped.filter((e) => familiesOf(e).includes(selectedFamily)) : scoped, difficulty);
  const areas = (selectedFamily ? TAB_AREAS[selectedFamily] : AREAS).filter((a) => inTab.some((e) => worksArea(e, a)));
  const area = picked.area && areas.includes(picked.area) ? picked.area : null;
  const inArea = area ? inTab.filter((e) => worksArea(e, area)) : inTab;
  // Only the gear there is here: away from a gym, no Barbell to tap.
  const gears = GEAR_WORDS.filter((g) => inArea.some((e) => gearWord(toolOf(e.id)) === g));
  const gear = picked.gear && gears.includes(picked.gear) ? picked.gear : null;
  const offered = gear ? inArea.filter((e) => gearWord(toolOf(e.id)) === gear) : inArea;
  const list = typed ? filterExercises(offered, {}, typed) : selectedFamily ? filterExercises(offered, {}) : [];
  // What is narrowing the list besides a tab: with one on, a swap leaves its similar exercises for the list.
  // Ladder, Combo or an activity narrows it too: with Combo on, a swap went on
  // showing its similar exercises, none of them a combo (until 27 December 2026).
  const narrowed = !!gear || !!area || !!format || !!activity;
  // With no tab on: every exercise in one list, A to Z by the name its row
  // shows, so one you know by name is found by eye. (Under Push, Pull, Legs
  // and Core headings for an afternoon on 18 December 2026.)
  const everything = !typed && tab === null && (!first || narrowed)
    ? [...offered].sort((x, y) => moveName(x.name).localeCompare(moveName(y.name)) || fullName(x.name).localeCompare(fullName(y.name)))
    : [];
  const foundMoves = !format && !onRoutines && onMove && !narrowed && !block && (typed || tab === null)
    ? distinctMoves(filterByDifficulty(moves, difficulty).filter(m => matchesMove(m, typed, activity)), typed ? list : everything)
    : [];
  const searchScope = [difficulty, area && areaWord(area), gear, format ? format + "s" : activity].filter(Boolean).join(" · ");

  // What the list is of: when it changes the rows start again from the top few.
  const shown = [typed, tab, gear, area, format, activity, difficulty].join("/");
  return (
    <View style={{ gap: space.m, paddingTop: space.s }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, minHeight: touch.row,
        paddingHorizontal: space.m, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: filterFill() }}>
        <Icon name="search" size={iconSize.m} color={colors.muted} />
        {/* A set height and no line height: with one, iOS sets typed text
            low in the field (as it was until 21 December 2026). */}
        <TextInput value={query} onChangeText={(q) => { setQuery(q); if (q.trim()) setOnRoutines(false); }}
          placeholder={placeholder}
          placeholderTextColor={colors.muted} accessibilityLabel="Search exercises"
          autoCorrect={false} autoCapitalize="none" clearButtonMode="while-editing" returnKeyType="search"
          style={{ flex: 1, height: touch.row, paddingVertical: 0, color: colors.text, ...font.body }} />
      </View>

      {/* Ladders and combos are a tap away wherever exercises are picked (23 December 2026: only the library had them); All and the activities are the library's alone.
          Each kind of filter is one row that scrolls sideways, out to the screen's edge, so the list starts high (see `FilterRow`). Picked, a filter is solid ink. */}
      <FilterRow>
        {mode === "edit" ? <Chip label="All" radio on={!activity && !format && !tab && !gear && !area && !difficulty && !onRoutines}
          style={{ ...filterStyle(!activity && !format && !tab && !gear && !area && !difficulty && !onRoutines) }}
          onPress={() => { setActivity(null); setFormat(null); setOnRoutines(false); setTab(null); setGear(null); setArea(null); setDifficulty(null); }} /> : null}
        {(["ladder", "combo", ...(routines ? ["routine" as const] : [])] as const).map(f => {
          const on = f === "routine" ? onRoutines : format === f;
          const tone = cardAccent(f === "routine" ? "mobility" : f);
          const dark = appearance === "black";
          // On its colour, dark words; picked, on ink, its colour (in Black the ink is light, so the page's dark).
          const color = on ? (dark ? colors.bg : tone) : dark ? colors.bg : TEMPO.ink;
          return (
            <Pressable key={f} accessibilityRole="button" {...selectedButton(on)}
              onPress={() => {
                setQuery(""); setGear(null); setArea(null); setActivity(null);
                if (f === "routine") setDifficulty(null);
                // Picking from a list goes back to the tab it was on; the library has none to go back to.
                if (mode === "edit") setTab(null);
                setFormat(on || f === "routine" ? null : f);
                setOnRoutines(f === "routine" && !on);
              }}
              style={({ pressed }) => ({
                flexDirection: "row", alignItems: "center", justifyContent: "center", gap: space.s, minHeight: touch.min,
                paddingHorizontal: space.m, borderRadius: radii.corner, borderCurve: "continuous",
                backgroundColor: on ? colors.text : tone, opacity: pressed ? dimmed.pressed : 1,
              })}>
              {f === "routine" ? <Mark family="mobility" size={iconSize.s} color={on ? colors.bg : undefined} /> : <FormatMark format={f} color={color} />}
              <Text style={{ ...font.caption, fontFamily: fonts.strong, color }}>{f === "ladder" ? "Ladder" : f === "combo" ? "Combo" : "Routine"}</Text>
            </Pressable>
          );
        })}
      </FilterRow>
      {/* The activities, the library's alone: a row of their own. */}
      {mode === "edit" ? (
        <FilterRow label="Activity">
          {ACTIVITIES.map(a => (
            <Chip key={a} label={a} radio on={activity === a} style={filterStyle(activity === a)}
              onPress={() => { setFormat(null); setOnRoutines(false); setActivity(activity === a ? null : a); setTab(null); setGear(null); setArea(null); }} />
          ))}
        </FilterRow>
      ) : null}
      {mode === "edit" && !onRoutines ? <DifficultyChips value={difficulty} onChange={setDifficulty} /> : null}
      {/* Six equal buttons, each with its shape: Push, Pull, Legs, Core,
          then Cardio and Mobility, each a tab with its own list. The tab in use is
          filled with its family's colour; while a search is typed none is,
          since the search looks through them all. */}
      {activity || format || onRoutines ? null : <FilterRow>
        {TABS.map((t) => (
          <FamilyButton key={t.value} label={t.label} family={t.value} role="tab" on={!typed && t.value === tab}
            onPress={() => { setQuery(""); setTab(!typed && t.value === tab ? null : t.value); }} />
        ))}
        {blocks.map((b) => (
          <FamilyButton key={b.id} label={b.label} family={b.family} role="tab" on={!typed && b.id === tab}
            onPress={() => { setQuery(""); setTab(!typed && b.id === tab ? null : b.id); }} />
        ))}
      </FilterRow>}
      {/* The part of the body: any, or one. With a tab and the gear it narrows further: Push, Shoulders, Kettlebell. */}
      {activity || format || onRoutines || block || areas.length < 2 ? null : (
        <FilterRow label="Body area">
          {areas.map((a) => (
            <Chip key={a} radio label={areaWord(a)} on={area === a} style={filterStyle(area === a)}
              onPress={() => setArea(area === a ? null : a)} />
          ))}
        </FilterRow>
      )}
      {/* The gear: any, or one kind — a second, quieter row under the tabs. */}
      {activity || format || onRoutines || block || gears.length < 2 ? null : (
        <FilterRow label="Equipment">
          {gears.map((g) => (
            <Chip key={g} radio label={g} on={gear === g} style={filterStyle(gear === g)} onPress={() => setGear(gear === g ? null : g)} />
          ))}
        </FilterRow>
      )}
      {typed ? (
        <Text style={{ color: colors.muted, ...font.caption }}>
          {`${list.length + foundMoves.length} found${searchScope ? " · " + searchScope : " in all exercises"}`}
        </Text>
      ) : null}

      {onRoutines ? routines : block ? block.list(difficulty) : first && !typed && tab === null && !narrowed ? first : everything.length ? (
        <Rows key={shown} list={everything} mode={mode} inIt={inIt} onPick={onPick} />
      ) : list.length === 0 && foundMoves.length === 0 ? (
        <Text style={{ color: colors.muted, ...font.body }}>
          {typed && !searchScope ? `Nothing called “${typed}”.` : "No matching exercises."}
        </Text>
      ) : (
        <Rows key={shown} list={list} mode={mode} inIt={inIt} onPick={onPick} />
      )}
      {foundMoves.length ? <MoveRows list={foundMoves} onPick={onMove!} /> : null}

      {block || format || onRoutines ? null : !typed || (list.length === 0 && foundMoves.length === 0 && !hasName(exercises, typed)) ? <AskForIt typed={typed} /> : null}
    </View>
  );
}

/**
 * One of the library's six buttons, all one size: its family's shape and its
 * name. A tab in use is filled with the family's colour; the rest are plain.
 */
function FamilyButton({ label, family, on = false, role = "button", onPress }: {
  label: string;
  family: Family;
  on?: boolean;
  role?: "tab" | "button";
  onPress: () => void;
}) {
  const tone = CLAY_TONE[family];
  // In use: its family's colour in Original; solid ink in Black and White,
  // where a family has no fill of its own. (Until 27 December 2026 those two
  // drew a line round it that `flat` then took away: nothing showed.)
  const mono = appearance !== "original";
  const ink = on ? (mono ? colors.bg : tone.ink) : colors.text;
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      aria-selected={role === "tab" ? on : undefined}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: space.s,
        minHeight: FAMILY_BUTTON,
        paddingHorizontal: space.m,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: on ? (mono ? colors.text : tone.card) : filterFill(),
        ...flat(false, pressed),
      })}
    >
      <Mark family={family} size={iconSize.s} color={ink} />
      <Text style={{ color: ink, ...font.caption, fontFamily: fonts.strong }}>{label}</Text>
    </Pressable>
  );
}
const FAMILY_BUTTON = touch.min;


/** Stretches and mobility moves found by a search: in mobility’s colour, the name, an arrow. */
function MoveRows({ list, onPick }: { list: { id: string; name: string; detail?: string }[]; onPick: (id: string) => void }) {
  return (
    <View style={{ gap: space.s }}>
      {list.map((m) => (
        <ChoiceRow key={m.id} family={cardioById(m.id) ? "cardio" : "mobility"} picture={moveArt(m.id)} label={fullName(m.name)}
          detail={m.detail ?? (cardioById(m.id) ? "Cardio" : holdWords(m.id) ?? extendedById.get(m.id)?.activities[0] ?? "Mobility")} action="forward" onPress={() => onPick(m.id)} />
      ))}
    </View>
  );
}

/** A stretch's picture, where it has one. */
const moveArt = (id: string) => (!cardioById(id) && hasIllustration(mobilityArt(id)) ? mobilityArt(id) : undefined);
/** How long a move runs: "45 s", "30 s each side". */
const holdWords = (id: string) => {
  const s = stretchById(id);
  return s ? `${s.seconds} s${s.perSide ? " each side" : ""}` : undefined;
};

/**
 * Every mobility move, each one you can add on its own (24 December 2026):
 * its picture, its name, how long it runs. What the Mobility tab lists; the
 * routines that hold several are behind the Routine chip.
 */
export function MoveChoices({ onPick, difficulty = null }: { onPick: (id: string) => void; difficulty?: Difficulty | null }) {
  const moves = distinctMoves(filterByDifficulty(ROUTINE_MOVES, difficulty));
  return moves.length ? <MoveRows list={moves} onPick={onPick} /> : (
    <Text style={{ color: colors.muted, ...font.body }}>No matching exercises.</Text>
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
  //
  // The first screenful at once, the rest a batch a frame: two hundred rows
  // with pictures drawn in one go held a tapped filter for a second before
  // anything changed (27 December 2026).
  const [count, setCount] = useState(FIRST_ROWS);
  useEffect(() => {
    if (count >= list.length) return;
    const next = requestAnimationFrame(() => setCount((n) => n + MORE_ROWS));
    return () => cancelAnimationFrame(next);
  }, [count, list.length]);
  return (
    <View style={{ gap: space.s }}>
      {list.slice(0, count).map((e) => (
        <ChoiceRow
          key={e.id}
          family={familyOf(e)}
          label={moveName(e.name)}
          gear={toolOf(e.id)}
          spoken={fullName(e.name)}
          // An exercise with levels says so first: "4 levels", or "Level 2 of Pull-up".
          taken={mode !== "edit" && inIt.has(e.id)}
          picture={e.id}
          // Adding and swapping both open the exercise to look at first.
          action="forward"
          onPress={() => onPick(e.id)}
        />
      ))}
    </View>
  );
}

/** How many rows are drawn at once: a screenful, then this many more each frame. */
const FIRST_ROWS = 12;
const MORE_ROWS = 24;

/** The parts of the body the library is narrowed by. Core is a tab already. */
const AREAS: BodyArea[] = (Object.keys(BODY_AREA_LABEL) as BodyArea[]).filter((a) => a !== "core");
/**
 * The parts of the body each tab is about. Said here and not read off its
 * exercises: a kettlebell clean is a leg lift that also works the shoulders,
 * and Shoulders under Legs is what nobody is looking for.
 */
const TAB_AREAS: Record<LibraryTab, BodyArea[]> = {
  push: ["chest", "shoulders", "arms"],
  pull: ["back", "arms"],
  legs: ["thighs", "hips", "calves"],
  core: [],
};

/** The word on its chip: what you would say at the gym, where the library's own label is broader ("Lower legs", "Hips"). */
const areaWord = (a: BodyArea) => (a === "calves" ? "Calves" : a === "hips" ? "Glutes" : BODY_AREA_LABEL[a]);
/** What an exercise is mainly for: its primary muscles, or the first it lists. Kept, since it is asked of every exercise on every tap. */
const mainMuscles = new Map<string, readonly string[]>();
const worksArea = (e: Exercise, area: BodyArea) => {
  let main = mainMuscles.get(e.id);
  if (!main) {
    const d = exerciseDetails(e.id, e);
    main = d.primary.length ? d.primary : d.muscles.slice(0, 1);
    mainMuscles.set(e.id, main);
  }
  return BODY_AREA_MUSCLES[area].some((m) => main!.includes(m));
};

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
      <AddRow label={typed ? `Missing “${typed}”? Ask for it` : "Missing something? Ask for it"} onPress={() => { setWhat(typed); setOpen(true); }} />
      <Sheet visible={open} title="Ask for an exercise" onClose={() => setOpen(false)}>
        <View style={{ gap: space.m, paddingTop: space.m }}>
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
            style={{ minHeight: font.body.lineHeight * 4, padding: space.m, borderRadius: radii.corner, backgroundColor: colors.surface, color: colors.text, ...font.body, textAlignVertical: "top" }}
          />
          <Button label="Send" kind="primary" disabled onPress={() => setOpen(false)} />
          <Text style={{ color: colors.muted, ...font.caption, textAlign: "center" }}>Sending isn't working yet.</Text>
        </View>
      </Sheet>
    </>
  );
}

