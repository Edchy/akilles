import { selectedButton } from "@/lib/a11y";
import { GEAR_WORDS, gearWord, toolOf, type GearWord } from "@/components/gear-icon";
import { fullName, moveName } from "@/lib/exercise-name";
import { dayName } from "@/lib/day-name";
import { ExercisePreview } from "@/components/exercise-preview";
import { useState, type ReactNode } from "react";
import { AddRow, Button, Chip, ChoiceRow } from "@/components/buttons";
import { Pressable, ScrollView, View } from "react-native";

import { Icon } from "@/components/icon";
import { Mark } from "@/components/mark";
import { SectionLabel, Sheet } from "@/components/sheet";
import { Text, TextInput } from "@/components/text";
import { appearance, cardAccent, TEMPO, CLAY_LOOK, CLAY_TONE, colors, pictureList, radii, font, space, dimmed, inkOver, stroke, flat, iconSize, fonts, touch } from "@/constants/theme";
import { ACTIVITIES, activitiesOf, extendedById, type Activity } from "@/data/activities";
import { cardioById, distinctMoves } from "@/data/conditioning";
import { matchesMove } from "@/data/exercise-details";
import { categoriesOf, type Exercise } from "@/data/exercises";
import { familiesOf, familyOf, FAMILY_LABEL, LIFT_FAMILIES, type Family, type LiftFamily } from "@/data/families";
import { newId, PART_NAME, type EntryPart, type Workout } from "@/data/split";
import { FormatMark } from "@/components/combo-badge";
import { cardFormat, type CardFormat, filterExercises, hasName } from "@/lib/find-exercise";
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
      background={pictureList()}
      over={peek ? <ExercisePreview id={peek} verb="Add this" taken={inIt.has(peek)} onBack={() => setPeek(null)} onPick={() => add(peek)} /> : undefined}
    >
      <LibraryBrowser
        key={visible ? "open" : "shut"}
        mode="add"
        exercises={all}
        // Cardio and mobility are tabs like the others: their list is what
        // you pick from, and a pick adds it and closes the sheet.
        blocks={blocks.map((b) => ({ id: b.id, label: b.label, family: b.family, list: b.choose(close) }))}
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
  first,
  placeholder = "Search: name, muscle or equipment",
}: {
  /** Shown in place of the A to Z list, while nothing is typed and no tab is on: a swap's similar exercises. */
  first?: ReactNode;
  placeholder?: string;
  mode: Mode;
  exercises: Exercise[];
  /** Tabs after the four, each with its own list: cardio, mobility. */
  blocks?: { id: string; label: string; family: Family; list: ReactNode }[];
  /** The tab it opens on: one of the four, or a block's id. */
  start?: LibraryTab | string;
  inIt?: Set<string>;
  onPick: (id: string) => void;
  /** Stretches and mobility moves, found by the same search; a tap opens one. */
  moves?: { id: string; name: string }[];
  onMove?: (id: string) => void;
}) {
  const [format, setFormat] = useState<CardFormat | null>(null);
  const [activity, setActivity] = useState<Activity | null>(null);
  const [query, setQuery] = useState("");
  // No tab on until you tap one, unless a workout or a swap names its own:
  // on Exercises you see everything first, A to Z. A tab
  // narrows the list to one; tapped again, it lets go. (It opened on Push
  // until 18 December 2026, which read as a filter someone had left on.)
  const [tab, setTab] = useState<string | null>(start ?? null);
  // One kind of gear, or any: narrows whatever the list shows, a search too.
  const [gear, setGear] = useState<GearWord | null>(null);
  const typed = query.trim();
  // Level exercises can also be chosen directly, without a progression.

  // Only the gear there is here: away from a gym, no Barbell to tap.
  const gears = GEAR_WORDS.filter((g) => exercises.some((e) => gearWord(toolOf(e.id)) === g));
  const scoped = format ? exercises.filter(e => cardFormat(e) === format) : activity ? exercises.filter(e => activitiesOf(e.id, "Strength", e.timed, categoriesOf(e).includes("core")).includes(activity)) : exercises;
  const offered = gear ? scoped.filter((e) => gearWord(toolOf(e.id)) === gear) : scoped;
  const block = typed ? undefined : blocks.find((b) => b.id === tab);
  const selectedFamily = TABS.find((t) => t.value === tab)?.value;
  const list = typed
    ? filterExercises(offered, {}, typed)
    : filterExercises(offered.filter((e) => selectedFamily && familiesOf(e).includes(selectedFamily)), {});
  // With no tab on: every exercise in one list, A to Z by the name its row
  // shows, so one you know by name is found by eye. (Under Push, Pull, Legs
  // and Core headings for an afternoon on 18 December 2026.)
  const everything = !typed && tab === null && (!first || gear)
    ? [...offered].sort((x, y) => moveName(x.name).localeCompare(moveName(y.name)) || fullName(x.name).localeCompare(fullName(y.name)))
    : [];
  const foundMoves = !format && onMove && !gear && !block && (typed || tab === null)
    ? distinctMoves(moves.filter(m => matchesMove(m, typed, activity)), typed ? list : everything)
    : [];

  const row = TABS.length + blocks.length === 4 ? 4 : 3;
  return (
    <View style={{ gap: space.m, paddingTop: space.s }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, minHeight: touch.row,
        paddingHorizontal: space.m, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.surface }}>
        <Icon name="search" size={iconSize.m} color={colors.muted} />
        {/* A set height and no line height: with one, iOS sets typed text
            low in the field (as it was until 21 December 2026). */}
        <TextInput value={query} onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={colors.muted} accessibilityLabel="Search exercises"
          autoCorrect={false} autoCapitalize="none" clearButtonMode="while-editing" returnKeyType="search"
          style={{ flex: 1, height: touch.row, paddingVertical: 0, color: colors.text, ...font.body }} />
      </View>

      {mode === "edit" ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.s }}>
          <Chip label="All" radio on={!activity && !format && !tab && !gear}
            onPress={() => { setActivity(null); setFormat(null); setTab(null); setGear(null); }} />
          {(["ladder", "combo"] as const).map(f => {
            const on = format === f;
            const tone = cardAccent(f);
            const ink = appearance === "black" ? colors.bg : TEMPO.ink;
            const color = on ? tone : ink;
            return (
              <Pressable key={f} accessibilityRole="button" {...selectedButton(on)}
                onPress={() => {
                  setQuery(""); setTab(null); setGear(null); setActivity(null);
                  setFormat(on ? null : f);
                }}
                style={({ pressed }) => ({
                  flexDirection: "row", alignItems: "center", gap: space.s, minHeight: touch.min,
                  paddingHorizontal: space.m, borderRadius: radii.corner, borderCurve: "continuous",
                  backgroundColor: on ? ink : tone, opacity: pressed ? dimmed.pressed : 1,
                })}>
                <FormatMark format={f} color={color} />
                <Text style={{ ...font.caption, fontFamily: fonts.strong, color }}>{f === "ladder" ? "Ladder" : "Combo"}</Text>
              </Pressable>
            );
          })}
          {ACTIVITIES.map(a => (
            <Chip key={a} label={a} radio on={activity === a}
              onPress={() => { setFormat(null); setActivity(a); setTab(null); setGear(null); }} />
          ))}
        </ScrollView>
      ) : null}
      {/* Six equal buttons, each with its shape: Push, Pull, Legs, Core,
          then Cardio and Mobility, each a tab with its own list. The tab in use is
          filled with its family's colour; while a search is typed none is,
          since the search looks through them all. */}
      {/* Four (a swap: no cardio or mobility) sit in one row; six, three to a row. Never one left over on a row of its own. */}
      {activity || format ? null : <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s }}>
        {TABS.map((t) => (
          <FamilyButton key={t.value} label={t.label} family={t.value} role="tab" row={row} on={!typed && t.value === tab}
            onPress={() => { setQuery(""); setTab(!typed && t.value === tab ? null : t.value); }} />
        ))}
        {blocks.map((b) => (
          <FamilyButton key={b.id} label={b.label} family={b.family} role="tab" row={row} on={!typed && b.id === tab}
            onPress={() => { setQuery(""); setTab(!typed && b.id === tab ? null : b.id); }} />
        ))}
      </View>}
      {/* The gear: any, or one kind — a second, quieter row under the tabs. */}
      {activity || format || block || gears.length < 2 ? null : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s }} accessibilityRole="radiogroup" accessibilityLabel="Equipment">
          {gears.map((g) => (
            <Chip key={g} radio label={g} on={gear === g} onPress={() => setGear(gear === g ? null : g)} />
          ))}
        </View>
      )}
      {typed ? (
        <Text style={{ color: colors.muted, ...font.caption }}>
          {gear
            ? `${list.length + foundMoves.length} found, ${gear.toLowerCase()} only`
            : `${list.length + foundMoves.length} found in ${format ? format + "s" : activity ?? "all exercises"}`}
        </Text>
      ) : null}

      {block ? block.list : first && !typed && tab === null ? first : everything.length ? (
        <Rows list={everything} mode={mode} inIt={inIt} onPick={onPick} />
      ) : list.length === 0 && foundMoves.length === 0 ? (
        <Text style={{ color: colors.muted, ...font.body }}>{typed ? `Nothing called “${typed}”.` : "No matching exercises."}</Text>
      ) : (
        <Rows list={list} mode={mode} inIt={inIt} onPick={onPick} />
      )}
      {foundMoves.length ? <MoveRows list={foundMoves} onPick={onMove!} /> : null}

      {block || format ? null : !typed || (list.length === 0 && foundMoves.length === 0 && !hasName(exercises, typed)) ? <AskForIt typed={typed} /> : null}
    </View>
  );
}

/**
 * One of the library's six buttons, all one size: its family's shape and its
 * name. A tab in use is filled with the family's colour; the rest are plain.
 */
function FamilyButton({ label, family, on = false, role = "button", row = 3, onPress }: {
  label: string;
  family: Family;
  /** How many share a row. */
  row?: number;
  on?: boolean;
  role?: "tab" | "button";
  onPress: () => void;
}) {
  const tone = CLAY_TONE[family];
  const ink = on ? tone.ink : colors.text;
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      aria-selected={role === "tab" ? on : undefined}
      onPress={onPress}
      style={({ pressed }) => ({
        flexBasis: row === 4 ? "21%" : "30%",
        flexGrow: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: row === 4 ? space.xs : space.s,
        minHeight: FAMILY_BUTTON,
        paddingHorizontal: row === 4 ? space.xs : space.s,
        borderRadius: radii.corner,
        borderCurve: "continuous",
        backgroundColor: on ? tone.card : colors.surface,
        ...(on && appearance !== "original" && { borderWidth: stroke.outline, borderColor: ink }),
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
function MoveRows({ list, onPick }: { list: { id: string; name: string }[]; onPick: (id: string) => void }) {
  return (
    <View style={{ gap: space.s }}>
      {list.map((m) => (
        <ChoiceRow key={m.id} family={cardioById(m.id) ? "cardio" : "mobility"} label={fullName(m.name)} detail={extendedById.get(m.id)?.activities[0] ?? (cardioById(m.id) ? "Cardio" : "Mobility")} action="forward" onPress={() => onPick(m.id)} />
      ))}
    </View>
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

