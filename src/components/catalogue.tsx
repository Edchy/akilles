import { useEffect, useState } from "react";
import { ChoiceRow, ConfirmRemove, LinkButton, UndoLine } from "@/components/buttons";
import { Pressable, View } from "react-native";
import { Text, TextInput } from "@/components/text";

import { FormatBadge } from "@/components/combo-badge";
import { hasIllustration, Illustration } from "@/components/illustration";
import { chainFor } from "@/data/chains";
import { LibraryBrowser, MoveChoices } from "@/components/add-exercise";
import { Icon } from "@/components/icon";
import { NoteField, NoteLine } from "@/components/note";
import { RoutineSheet, holdLabel } from "@/components/routine";
import { Swipe, swipedRecently } from "@/components/swipe";
import { OpenRow, SHEET_SWAP_MS, SectionLabel, Sheet } from "@/components/sheet";
import { WeightField } from "@/components/weight-field";
import { cardGround, CLAY_LOOK, pictureList, cardOf, colors, fonts, inkOver, radii, font, space, stroke, touch, dimmed, flat, TEMPO, iconSize } from "@/constants/theme";
import { kitSummary } from "@/components/place";
import { useMoveSearch } from "@/components/move-search";
import { exerciseDetails } from "@/data/exercise-details";
import type { Difficulty } from "@/data/difficulty";
import { filterByDifficulty } from "@/lib/find-exercise";
import { ExerciseDetails } from "@/components/exercise-details";
import { unitNow, unitSpoken } from "@/lib/units";
import { fullName } from "@/lib/exercise-name";
import { Guide } from "@/components/guide";
import {
  METRICS,
  CARDIO,
  AWAY_CARDIO,
  cardioById,
  cardioPool,
  courseLabel,
  mobilityPool,
  onTheClock,
  routineUse,
  ROUTINE_MOVES,
  distinctMoves,
  stretchById,
  type MobilityRoutine,
} from "@/data/conditioning";
import {
  byId, comboMoves, type Exercise,
  type Pattern,
} from "@/data/exercises";
import { newId } from "@/data/split";
import {
  addExercise,
  atGym,
  doableHere,
  kitAt,
  canRemove,
  canRemoveConditioning,
  cardioTarget,
  catalogue,
  hiddenExercises,
  createRoutine,
  editExercise,
  hiddenConditioningList,
  isCustom,
  isCustomConditioning,
  placedOn, noteFor,
  removeConditioning,
  removeExercise,
  restoreConditioning,
  routineMinutes,
  useSession,
  putBack,
  type SessionState,
} from "@/store/session";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Your exercises, grouped the way you train them: push, pull, legs, core —
 * then the cardio machines and mobility routines. Rendered inside the Plan
 * tab's "Exercises" segment — see `plan.tsx`.
 *
 * The page is just the groups. Each opens a sheet listing what is in it;
 * each exercise opens its own sheet on top, with room for what you can
 * change. Built-ins you are not using are the library, offered by Add.
 */
export function Catalogue() {
  const { state } = useSession();
  // "All moves" open, and the stretch it opens on, if any.
  const [moves, setMoves] = useState<{ start: string | null } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [demo, setDemo] = useState<string | null>(null);
  // Every exercise the app knows, and any you made, that the plan in use
  // can do with its equipment: at a full gym, all of them. Which ones the
  // app picks for your workouts is separate.
  const gym = atGym(state);
  const all = doableHere(state, [...catalogue(state), ...hiddenExercises(state)]);

  // The same library as adding to a workout, so it looks and works the same;
  // here a tap opens a thing to change it everywhere.
  return (
    <View style={{ gap: gym ? 0 : space.m }}>
      {gym ? null : (
        <Text style={{ color: colors.muted, ...font.caption }}>
          {`Only what you can do with ${kitSummary(kitAt(state))}.`}
        </Text>
      )}
      <LibraryBrowser
        mode="edit"
        exercises={all}
        moves={[...ROUTINE_MOVES, ...(gym ? CARDIO : AWAY_CARDIO)]}
        // A stretch found by the search opens in All moves.
        onMove={(id) => cardioById(id) ? setDemo(id) : setMoves({ start: id })}
        blocks={[
          { id: "cardio", label: "Cardio", family: "cardio", list: difficulty => <CardioList difficulty={difficulty} /> },
          // The same two as when adding to a workout: every move under Mobility, the routines behind their chip.
          { id: "mobility", label: "Mobility", family: "mobility", list: difficulty => <MoveChoices difficulty={difficulty} onPick={(id) => setMoves({ start: id })} /> },
        ]}
        routines={<MobilityList onAllMoves={() => setMoves({ start: null })} />}
        onPick={setEditing}
      />
      {demo ? (
        <Sheet visible title={fullName(cardioById(demo)!.name)} closeLabel="Done" onClose={() => setDemo(null)} background={pictureList()}>
          <View style={{ gap: space.m }}>
            <Guide id={demo} cue={cardioById(demo)?.cue} onWhite />
            <LibraryDetails key={demo} id={demo} />
          </View>
        </Sheet>
      ) : null}
      <ExerciseSheet exercise={all.find((e) => e.id === editing)} onClose={() => setEditing(null)} />
      <MovesSheet visible={!!moves} start={moves?.start ?? null} onClose={() => setMoves(null)} />
    </View>
  );
}

/**
 * Open the same guide as during training. Settings are a separate page
 * inside this sheet, so learning an exercise never starts with a form.
 */
function ExerciseSheet({
  exercise,
  onClose,
}: {
  exercise: Exercise | undefined;
  onClose: () => void;
}) {
  const { state } = useSession();
  const [editing, setEditing] = useState(false);
  const [member, setMember] = useState<string | null>(null);
  useEffect(() => {
    setEditing(false);
    setMember(null);
  }, [exercise?.id]);
  const ladder = exercise && chainFor(exercise.id);
  const format = ladder ? "ladder" : exercise?.combo ? "combo" : undefined;
  const level = ladder && placedOn(state, ladder);
  const parts = ladder
    ? ladder.steps.map(step => ({ id: step.exerciseId, hint: step.why }))
    : comboMoves(exercise).map(move => ({ id: move.id, hint: move.setup }));
  const shown = member ? byId(member) : exercise;
  const note = shown ? noteFor(state, shown.id) : "";
  const overview = member ? undefined : format;
  const title = fullName(shown?.name ?? "Exercise");

  return (
    <Sheet
      visible={!!exercise}
      title={editing ? "Edit exercise" : overview && ladder ? `${title} ladder` : title}
      closeLabel="Done"
      onClose={onClose}
      onBack={editing ? () => setEditing(false) : member ? () => setMember(null) : undefined}
      background={overview && !editing ? cardGround(overview) : pictureList()}
      scrollKey={`${exercise?.id}/${member ?? "overview"}/${editing ? "edit" : "guide"}`}
    >
      {shown ? editing ? (
        <ExerciseEditor key={shown.id} exercise={shown} onRemoved={onClose} />
      ) : (
        <View style={{ gap: space.m }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
            <View style={{ flex: 1 }}>
              {overview ? <FormatBadge format={overview} count={parts.length} /> : null}
              {note ? <NoteLine text={note} onPress={() => setEditing(true)} /> : null}
            </View>
            <LinkButton label="Edit exercise" onPress={() => setEditing(true)} />
          </View>
          {overview ? (
            <>
              <Text style={{ color: colors.text, ...font.body }}>
                {ladder ? "Train one level at a time. Tap a level to see how to do it." : "Do these moves in order without resting between them. Together they count as one set."}
              </Text>
              {parts.map(({ id, hint }, index) => {
                const name = fullName(byId(id)?.name ?? id);
                const current = level === index;
                return (
                  <Pressable key={id} accessibilityRole="button"
                    accessibilityLabel={`${ladder ? "Level" : "Move"} ${index + 1}, ${name}${current ? ", your level" : ""}`}
                    onPress={() => setMember(id)}
                    style={({ pressed }) => ({
                      flexDirection: "row", alignItems: "center", gap: space.s, paddingVertical: space.s,
                      borderTopWidth: stroke.hair, borderColor: colors.line, opacity: pressed ? dimmed.pressed : 1,
                    })}>
                    {hasIllustration(id) && <Illustration id={id} compact style={{ width: touch.row, height: touch.row, borderRadius: radii.corner }} />}
                    <View style={{ flex: 1, gap: space.xs }}>
                      <Text ui style={{ color: colors.muted, ...font.caption }}>{ladder ? `Level ${index + 1}${current ? " · Your level" : ""}` : `Move ${index + 1}`}</Text>
                      <Text style={{ ...font.body, fontFamily: fonts.strong, color: colors.text }}>{name}</Text>
                      {hint ? <Text style={{ color: colors.muted, ...font.caption }}>{hint}</Text> : null}
                    </View>
                    <Icon name="forward" size={iconSize.s} color={colors.text} />
                  </Pressable>
                );
              })}
            </>
          ) : <Guide key={shown.id} id={shown.id} cue={shown.cue} onWhite />}
          <LibraryDetails key={`details:${shown.id}`} id={shown.id} exercise={shown} />
        </View>
      ) : null}
    </Sheet>
  );
}

function LibraryDetails({ id, exercise }: { id: string; exercise?: Exercise }) {
  const [details, setDetails] = useState(false);
  return (
    <View style={{ gap: space.s }}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={details}
        onPress={() => setDetails((open) => !open)}
        style={({ pressed }) => ({
          minHeight: touch.min,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: space.s,
          opacity: pressed ? dimmed.pressedText : 1,
        })}
      >
        <Text ui style={{ color: colors.muted, ...font.caption, fontFamily: fonts.strong }}>Exercise details</Text>
        <Icon name={details ? "minus" : "plus"} size={iconSize.m} color={colors.muted} />
      </Pressable>
      {details ? <ExerciseDetails data={exerciseDetails(id, exercise)} /> : null}
    </View>
  );
}

function ExerciseEditor({ exercise, onRemoved }: { exercise: Exercise; onRemoved: () => void }) {
  const { state, setState } = useSession();
  const [name, setName] = useState(exercise.name);
  const [weightStep, setWeightStep] = useState(String(exercise.increment || 2.5));
  // Back from numbered steps, the field shows the step the weight goes by again.
  useEffect(() => setWeightStep(String(exercise.increment || 2.5)), [exercise.steps]); // eslint-disable-line react-hooks/exhaustive-deps
  const parsedStep = Number(weightStep.trim().replace(",", "."));
  const validStep = /^\d*([.,]\d*)?$/.test(weightStep.trim()) &&
    Number.isFinite(parsedStep) && parsedStep > 0;
  const removable = canRemove(state, exercise.id);
  const mine = isCustom(state, exercise.id);

  return (
    <View style={{ gap: space.xl, paddingTop: space.m }}>
      <TextInput
        value={name}
        onChangeText={(text) => {
          setName(text);
          // A blank name is ignored by the store, so clearing to retype is safe.
          setState((s) => editExercise(s, exercise.id, { name: text }));
        }}
        onBlur={() => setName((n) => (n.trim() ? n : exercise.name))}
        returnKeyType="done"
        placeholder="Name"
        placeholderTextColor={colors.faint}
        style={{
          minHeight: touch.row,
          paddingHorizontal: space.m,
          borderRadius: radii.corner,
          backgroundColor: colors.surface,
          color: colors.text,
          ...font.heading,
          fontFamily: fonts.strong,
        }}
      />

      <WeightField exerciseId={exercise.id} />

      {/* A hold steps a second at a time and a timed hold not at all:
          there is no weight step to choose. */}
      {exercise.unloaded || exercise.holds || exercise.timed || exercise.steps ? null : (
        <View style={{ gap: space.s }}>
          <SectionLabel>How much to add each time</SectionLabel>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
            <TextInput
              value={weightStep}
              onChangeText={(text) => {
                setWeightStep(text);
                const normalized = text.trim().replace(",", ".");
                const step = Number(normalized);
                if (/^\d*(\.\d*)?$/.test(normalized) && Number.isFinite(step) && step > 0) {
                  setState((s) => editExercise(s, exercise.id, { increment: step }));
                }
              }}
              onBlur={() => setWeightStep(String(exercise.increment || 2.5))}
              keyboardType="decimal-pad"
              selectTextOnFocus
              accessibilityLabel={`How much to add each time, in ${unitSpoken()}`}
              selectionColor={colors.text}
              style={{
                flex: 1,
                minHeight: touch.row,
                paddingHorizontal: space.m,
                borderRadius: radii.corner,
                backgroundColor: colors.surface,
                color: colors.text,
                ...font.heading,
                fontFamily: fonts.strong,
              }}
            />
            <Text style={{ color: colors.muted, ...font.body }}>{unitNow()}</Text>
          </View>
          <Text style={{ color: validStep ? colors.muted : colors.bend, ...font.caption }}>
            {validStep
              ? `How much the weight goes up when you're ready, and what − and + change it by${exercise.perHand ? ", per hand" : ""}. Saves by itself.`
              : "Enter a number greater than 0. Your previous step is kept until then."}
          </Text>
        </View>
      )}

      <View style={{ gap: space.s }}>
        <SectionLabel>Note</SectionLabel>
        <NoteField id={exercise.id} hint="Remember machine settings or technique for next time. This note stays with the exercise in every workout." />
      </View>

      {/* Only one you made can be deleted: the app's own exercises are the
          library itself. To stop using one, swap it in the workout. */}
      {mine ? (
        <View>
          <ConfirmRemove
            label="Delete exercise"
            confirmLabel={`Delete ${fullName(exercise.name)}`}
            warning={`${fullName(exercise.name)} will be deleted for good. Workouts that use it get another exercise of the same kind instead.`}
            // The last exercise of a type cannot go: a slot of that type
            // would have nothing to prescribe.
            disabled={!removable}
            reason="The last of its kind stays, so a workout always has one to use."
            onConfirm={() => {
              setState((s) => removeExercise(s, exercise.id));
              onRemoved();
            }}
          />
        </View>
      ) : null}
    </View>
  );
}


/** The full cardio library, including built-ins hidden by older versions. */
/** The Library's Cardio tab: every machine and run; tap one to see its target and notes. */
function CardioList({ difficulty }: { difficulty: Difficulty | null }) {
  const { state } = useSession();
  const [editing, setEditing] = useState<string | null>(null);
  const machines = filterByDifficulty(cardioPool(), difficulty);
  if (!machines.length) return <Text style={{ color: colors.muted, ...font.body }}>No matching exercises.</Text>;

  return (
    <>
      <View style={{ gap: space.s }}>
        {machines.map((c) => (
          <ChoiceRow
            key={c.id}
            family="cardio"
            action="forward"
            label={c.name}
            detail={cardioTarget(state, c.id).course !== undefined
              ? `${courseLabel(c, cardioTarget(state, c.id).course!)} · log your time`
              : `${cardioTarget(state, c.id).minutes} min · ${onTheClock(c) ? "just a timer" : "log your distance"}`}
            onPress={() => setEditing(c.id)}
          />
        ))}
      </View>

      <Sheet
        visible={!!editing && machines.some((c) => c.id === editing)}
        title="Cardio exercise"
        closeLabel="Done"
        onClose={() => setEditing(null)}
      >
        {editing ? <MachineEditor id={editing} onRemoved={() => setEditing(null)} /> : null}
      </Sheet>
    </>
  );
}

/** Shared cardio settings and notes, wherever this exercise appears. */
function MachineEditor({ id, onRemoved }: { id: string; onRemoved: () => void }) {
  const { state } = useSession();
  const exercise = cardioById(id);
  if (!exercise) return null;
  return (
    <View style={{ gap: space.l, paddingTop: space.m }}>
      <Text style={{ color: colors.text, ...font.title, fontFamily: fonts.text }}>{exercise.name}</Text>
      <LibraryDetails id={id} />
      <View style={{ gap: space.s }}>
        <SectionLabel>Usual target</SectionLabel>
        <Text style={{ color: colors.text, ...font.heading }}>{cardioTarget(state, id).course !== undefined ? courseLabel(exercise, cardioTarget(state, id).course!) : `${cardioTarget(state, id).minutes} min`}</Text>
      </View>
      <Text style={{ color: colors.muted, ...font.body }}>
        Change this target in a workout that uses it, on Plan. It applies wherever {exercise.name} is used. Each distance or time target keeps its own records.
      </Text>
      <View style={{ gap: space.s }}>
        <SectionLabel>Note</SectionLabel>
        <NoteField id={id} kind="cardio" hint={`Remember settings for next time. Saved for ${exercise.name} in every workout.`} />
      </View>
      {isCustomConditioning(state, id) ? <RemoveConditioning id={id} name={exercise.name} onRemoved={onRemoved} /> : null}
    </View>
  );
}

/**
 * Mobility, on Exercises: the one place a routine is made and changed, and
 * it looks and works the way Plan does for workouts, so there is one way to
 * edit a list in the app. Each routine is a card in mobility's colour: its
 * name, how many moves, how long, and when it is best done. A tap opens it
 * (`RoutineSheet`); swiped left it is removed, with Undo under the list;
 * "Add a routine" is where the list ends. Under them, Klay's own routines
 * that are not in your list, a tap from coming in, and every move one by one.
 *
 * (Until 18 December 2026: a paragraph of explanation, cards with a strip of
 * small pictures and four lines of text, a "New routine" link opening a form
 * in a box in a sheet, and removed routines in a red dashed box.)
 */
function MobilityList({ onAllMoves }: { onAllMoves: () => void }) {
  const { state, setState } = useSession();
  const [editing, setEditing] = useState<{ id: string; naming: boolean } | null>(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState<{ text: string; before?: SessionState; after?: SessionState } | null>(null);
  const routines = mobilityPool(state.hiddenConditioning);

  const remove = (m: MobilityRoutine) => {
    if (!canRemoveConditioning(state, m.id)) return setNotice({ text: "The last routine stays, so there is always one to choose." });
    const after = removeConditioning(state, m.id);
    setNotice({ text: `${m.name || "Routine"} ${isCustomConditioning(state, m.id) ? "deleted" : "removed"}.`, before: state, after });
    setState(() => after);
  };
  const create = (fromId: string) => {
    const id = newId("m");
    const taken = new Set(routines.map((m) => m.name));
    let name = "My routine";
    for (let n = 2; taken.has(name); n++) name = `My routine ${n}`;
    setAdding(false);
    setNotice(null);
    setState((s) => createRoutine(s, id, name, "end", fromId));
    // iOS will not show a sheet over one that is still leaving.
    setTimeout(() => setEditing({ id, naming: true }), SHEET_SWAP_MS);
  };

  return (
    <>
      <View style={{ gap: space.l }}>
        <Text style={{ color: colors.muted, ...font.body }}>
          Add, edit or remove your routines. A workout starts or ends with one.
        </Text>
        <View style={{ gap: ROUTINE_GAP }}>
          {routines.map((m) => (
            <RoutineCard
              key={m.id}
              routine={m}
              mine={isCustomConditioning(state, m.id)}
              onPress={() => setEditing({ id: m.id, naming: false })}
              onRemove={() => remove(m)}
            />
          ))}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add a routine"
            onPress={() => setAdding(true)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: space.s,
              minHeight: touch.row,
              borderRadius: radii.corner,
              borderCurve: "continuous",
              backgroundColor: TEMPO.ink,
              opacity: pressed ? dimmed.pressed : 1,
            })}
          >
            <Icon name="plus" size={iconSize.m} color={TEMPO.onInk} />
            <Text ui style={{ color: TEMPO.onInk, ...font.body, fontFamily: fonts.strong }}>Add a routine</Text>
          </Pressable>
        </View>
        {notice && (!notice.after || state === notice.after) ? (
          notice.before ? (
            <UndoLine text={notice.text} onUndo={() => { setState((s) => (s === notice.after ? putBack(notice.before!) : s)); setNotice(null); }} />
          ) : (
            <Text accessibilityLiveRegion="polite" variant="body" style={{ color: colors.text }}>{notice.text}</Text>
          )
        ) : null}

        <RemovedList kind="mobility" />

        <View style={{ gap: space.s, marginTop: space.m }}>
          <SectionLabel>Moves</SectionLabel>
          <OpenRow
            title="All moves"
            detail={`${distinctMoves(ROUTINE_MOVES).length} routine moves, and how to do each`}
            onPress={onAllMoves}
          />
        </View>
      </View>

      <RoutineSheet routineId={editing?.id ?? null} naming={editing?.naming} onClose={() => setEditing(null)} />

      {/* A new routine starts as a copy of one you have, the way a workout
          can be copied in Plan: one tap, and it opens to be named. */}
      <Sheet visible={adding} title="New routine" onClose={() => setAdding(false)}>
        <View style={{ gap: space.s, paddingTop: space.m }}>
          <SectionLabel>Start from which routine?</SectionLabel>
          <View style={{ gap: space.s }}>
            {routines.map((m) => (
              <ChoiceRow
                key={m.id}
                family="mobility"
                label={m.name || "Untitled"}
                detail={routineAbout(m)}
                action="copy"
                accessibilityLabel={`Start from ${m.name}`}
                onPress={() => create(m.id)}
              />
            ))}
          </View>
          <Text style={{ color: colors.muted, ...font.caption }}>
            Yours starts as a copy. Name it, then add, remove and reorder its moves.
          </Text>
        </View>
      </Sheet>
    </>
  );
}

/** Between routines: the same as between Plan's workouts. */
const ROUTINE_GAP = 10;

/** "6 moves · about 5 min · before lifting". */
const routineAbout = (m: MobilityRoutine): string =>
  `${plural(m.moves.length, "move", "moves")} · about ${routineMinutes(m)} min · ${routineUse(m) === "warmup" ? "before lifting" : "after lifting"}`;

/**
 * Every stretch and mobility move one by one, searchable: how it's done, how
 * long, and which routines it is in. Opened from Mobility's "All moves", or
 * straight on a move the Library's search found.
 */
function MovesSheet({ visible, start, onClose }: {
  visible: boolean;
  /** A move to open straight away. */
  start: string | null;
  onClose: () => void;
}) {
  const { state } = useSession();
  const [move, setMove] = useState<string | null>(null);
  const search = useMoveSearch();
  useEffect(() => {
    if (visible) setMove(start);
  }, [visible, start]);
  const routines = mobilityPool(state.hiddenConditioning);
  const close = () => {
    setMove(null);
    search.clear();
    onClose();
  };
  const shown = move ? stretchById(move) : undefined;
  const inRoutines = (id: string) => routines.filter((r) => r.moves.some((m) => m.stretch === id));

  return (
    <Sheet visible={visible} title="All moves" closeLabel="Done" onClose={close}>
      {shown ? (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          <LinkButton kind="back" label="All moves" onPress={() => setMove(null)} />
          <Text style={{ color: colors.text, ...font.title, fontFamily: fonts.strong }}>{shown.name}</Text>
          <Text ui style={{ color: colors.muted, ...font.caption }}>{holdLabel(shown)}</Text>
          {visible ? <Guide key={shown.id} id={shown.id} cue={shown.cue} /> : null}
          <LibraryDetails key={`details:${shown.id}`} id={shown.id} />
          <Text ui style={{ color: colors.muted, ...font.caption }}>
            {inRoutines(shown.id).length > 0
              ? `In ${inRoutines(shown.id).map((r) => r.name).join(", ")}.`
              : "Not in any routine yet. Open a routine to add it."}
          </Text>
        </View>
      ) : (
        <View style={{ gap: space.m, paddingTop: space.s }}>
          {search.controls}
          <View style={{ gap: space.s }}>
            {search.moves.map((m) => (
              <OpenRow key={m.id} title={m.name} detail={holdLabel(m)} onPress={() => setMove(m.id)} />
            ))}
          </View>
        </View>
      )}
    </Sheet>
  );
}

/**
 * A routine on Exercises, the way Plan shows a workout (see `WorkoutRow`): a
 * card in its family's colour, the name in the display face, one line about
 * it, and the arrow that says it opens. Swiped left, it is removed.
 */
function RoutineCard({
  routine,
  mine,
  onPress,
  onRemove,
}: {
  routine: MobilityRoutine;
  /** One you made, which is deleted for good; Klay's own is only removed from your list. */
  mine: boolean;
  onPress: () => void;
  onRemove: () => void;
}) {
  const fill = cardOf("mobility");
  const name = routine.name || "Untitled";
  const verb = mine ? "Delete" : "Remove";
  return (
    <Swipe radius={radii.corner} actions={[{ label: verb, onPress: onRemove, destructive: true }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${routineAbout(routine)}`}
        accessibilityHint={`Opens the routine. Swipe left to ${verb.toLowerCase()} it.`}
        accessibilityActions={[{ name: "remove", label: verb }]}
        onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === "remove") onRemove(); }}
        onPress={() => { if (!swipedRecently()) onPress(); }}
        unstable_pressDelay={90}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: space.m,
          minHeight: touch.button,
          paddingHorizontal: space.l,
          paddingVertical: space.m,
          borderRadius: radii.corner,
          borderCurve: "continuous",
          backgroundColor: fill.bg,
          ...flat(false, pressed),
          overflow: "hidden",
        })}
      >
        <View style={{ flex: 1, gap: space.xs }}>
          <Text style={{ color: fill.ink, fontFamily: fonts.display, ...font.title }}>{name}</Text>
          <Text style={{ color: fill.ink, ...font.caption }}>{routineAbout(routine)}</Text>
        </View>
        <Icon name="open" size={iconSize.s} color={fill.ink} />
      </Pressable>
    </Swipe>
  );
}

/** Two taps to delete a cardio exercise of your own; the last of its kind stays. */
function RemoveConditioning({
  id,
  name,
  onRemoved,
}: {
  id: string;
  name: string;
  onRemoved: () => void;
}) {
  const { state, setState } = useSession();
  return (
    <ConfirmRemove
      label="Delete"
      confirmLabel={`Delete ${name}`}
      warning={`${name} will be deleted for good. Workouts that use it get Klay's usual cardio instead.`}
      disabled={!canRemoveConditioning(state, id)}
      reason="The last one stays, so there is always one to choose."
      onConfirm={() => {
        setState((s) => removeConditioning(s, id));
        onRemoved();
      }}
    />
  );
}

/**
 * Klay's own routines that aren't in your list (ones you removed, and ones
 * a new phone starts without), under your own: each a tap from coming in.
 * Only there when there are some.
 */
function RemovedList({ kind }: { kind: "cardio" | "mobility" }) {
  const { state, setState } = useSession();
  const removed = hiddenConditioningList(state).filter((row) => row.kind === kind);
  if (removed.length === 0) return null;
  return (
    <View style={{ gap: space.s, marginTop: space.m }}>
      <SectionLabel>More from Klay</SectionLabel>
      <View style={{ gap: space.s }}>
        {removed.map((row) => (
          <ChoiceRow
            key={row.id}
            label={fullName(row.name)}
            action="plus"
            accessibilityLabel={`Add ${fullName(row.name)}`}
            onPress={() => setState((s) => restoreConditioning(s, row.id))}
          />
        ))}
      </View>
    </View>
  );
}
