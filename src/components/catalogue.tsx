import { useEffect, useState } from "react";
import { ChoiceRow, ConfirmRemove, LinkButton, UndoLine } from "@/components/buttons";
import { Pressable, View } from "react-native";
import { Text, TextInput } from "@/components/text";

import { LibraryBrowser } from "@/components/add-exercise";
import { Icon } from "@/components/icon";
import { NoteField, NoteLine } from "@/components/note";
import { RoutineSheet, holdLabel } from "@/components/routine";
import { Swipe, swipedRecently } from "@/components/swipe";
import { OpenRow, SHEET_SWAP_MS, SectionLabel, Sheet } from "@/components/sheet";
import { WeightField } from "@/components/weight-field";
import { CLAY_LOOK, PICTURE_WHITE, cardOf, colors, fonts, inkOver, lookNow, radii, font, space, stroke, touch, dimmed } from "@/constants/theme";
import { kitSummary } from "@/components/place";
import { bodyAreasOf, BODY_AREA_LABEL, musclesOf, MUSCLE_LABEL } from "@/data/exercise-tags";
import { needsOf } from "@/data/kit";
import { GEAR_NAME } from "@/lib/find-exercise";
import { fullName } from "@/lib/exercise-name";
import { guideFor } from "@/data/guides";
import { hasIllustration, Illustration } from "@/components/illustration";
import { Guide, GuideInstructions } from "@/components/guide";
import { GuideVideo } from "@/components/guide-video";
import {
  METRICS,
  cardioById,
  cardioPool,
  courseLabel,
  mobilityPool,
  onTheClock,
  routineUse,
  STRETCHES,
  stretchById,
  type MobilityRoutine,
} from "@/data/conditioning";
import {
  CATEGORY_LABEL, categoriesOf, type Exercise,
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
  noteFor,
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
  // Every exercise the app knows, and any you made, that the plan in use
  // can do with its equipment: at a full gym, all of them. Which ones the
  // app picks for your workouts is separate.
  const gym = atGym(state);
  const all = doableHere(state, [...catalogue(state), ...hiddenExercises(state)]);

  // The same library as adding to a workout, so it looks and works the same;
  // here a tap opens a thing to change it everywhere.
  return (
    <View style={{ gap: gym ? 0 : space.l }}>
      {gym ? null : (
        <Text style={{ color: colors.muted, ...font.small }}>
          {`Only what you can do with ${kitSummary(kitAt(state))}.`}
        </Text>
      )}
      <LibraryBrowser
        mode="edit"
        exercises={all}
        moves={STRETCHES}
        // A stretch found by the search opens in All moves.
        onMove={(id) => setMoves({ start: id })}
        blocks={[
          { id: "cardio", label: "Cardio", family: "cardio", list: <CardioList /> },
          { id: "mobility", label: "Mobility", family: "mobility", list: <MobilityList onAllMoves={() => setMoves({ start: null })} /> },
        ]}
        onPick={setEditing}
      />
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
  const [details, setDetails] = useState(false);
  useEffect(() => {
    setEditing(false);
    setDetails(false);
  }, [exercise?.id]);
  const note = exercise ? noteFor(state, exercise.id) : "";

  return (
    <Sheet
      visible={!!exercise}
      title={editing ? "Edit exercise" : fullName(exercise?.name ?? "Exercise")}
      closeLabel="Done"
      onClose={onClose}
      onBack={editing ? () => setEditing(false) : undefined}
      background={PICTURE_WHITE}
      scrollKey={`${exercise?.id}/${editing ? "edit" : "guide"}`}
    >
      {exercise ? editing ? (
        <ExerciseEditor key={exercise.id} exercise={exercise} onRemoved={onClose} />
      ) : (
        <View style={{ gap: space.l }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.m }}>
            <View style={{ flex: 1 }}>
              {note ? <NoteLine text={note} onPress={() => setEditing(true)} /> : null}
            </View>
            <LinkButton label="Edit exercise" onPress={() => setEditing(true)} />
          </View>
          <Guide id={exercise.id} cue={exercise.cue} onWhite />
          <View style={{ gap: space.s }}>
            <Pressable
              accessibilityRole="button"
              aria-expanded={details}
              onPress={() => setDetails((open) => !open)}
              style={({ pressed }) => ({
                minHeight: touch.link,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: space.m,
                opacity: pressed ? dimmed.pressedText : 1,
              })}
            >
              <Text ui style={{ color: colors.muted, ...font.small, fontWeight: "600" }}>Exercise details</Text>
              <Icon name={details ? "minus" : "plus"} size={18} color={colors.muted} />
            </Pressable>
            {details ? <ExerciseDetails exercise={exercise} /> : null}
          </View>
        </View>
      ) : null}
    </Sheet>
  );
}

function ExerciseDetails({ exercise }: { exercise: Exercise }) {
  return (
    <View style={{ gap: space.m, paddingBottom: space.s }}>
      {[
        ["Movement", categoriesOf(exercise).map((c) => CATEGORY_LABEL[c]).join(", ")],
        ["Body area", bodyAreasOf(exercise).map((a) => BODY_AREA_LABEL[a]).join(", ")],
        ["Muscles", musclesOf(exercise).map((m) => MUSCLE_LABEL[m]).join(", ")],
        ["Equipment", needsOf(exercise).length ? needsOf(exercise).map((g) => GEAR_NAME[g]).join(", ") : "No equipment"],
      ].map(([label, value]) => (
        <View key={label} style={{ flexDirection: "row", alignItems: "baseline", gap: space.l }}>
          <Text ui style={{ flex: 1, color: colors.muted, ...font.caption }}>{label}</Text>
          <Text style={{ flex: 2, color: colors.text, ...font.small, fontWeight: "500" }}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

function ExerciseEditor({ exercise, onRemoved }: { exercise: Exercise; onRemoved: () => void }) {
  const { state, setState } = useSession();
  const [name, setName] = useState(exercise.name);
  const [weightStep, setWeightStep] = useState(String(exercise.increment || 2.5));
  const parsedStep = Number(weightStep.trim().replace(",", "."));
  const validStep = /^\d*([.,]\d*)?$/.test(weightStep.trim()) &&
    Number.isFinite(parsedStep) && parsedStep > 0;
  const removable = canRemove(state, exercise.id);
  const mine = isCustom(state, exercise.id);

  return (
    <View style={{ gap: space.xxxl, paddingTop: space.m }}>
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
          minHeight: 64,
          paddingHorizontal: space.l,
          borderRadius: radii.row,
          backgroundColor: colors.surface,
          color: colors.text,
          fontSize: font.heading.fontSize,
          fontWeight: "700",
        }}
      />

      <WeightField exerciseId={exercise.id} />

      {/* A hold steps a second at a time and a timed hold not at all:
          there is no weight step to choose. */}
      {exercise.unloaded || exercise.holds || exercise.timed ? null : (
        <View style={{ gap: space.m }}>
          <SectionLabel>How much to add each time</SectionLabel>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.m }}>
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
              accessibilityLabel="How much to add each time, in kilograms"
              selectionColor={colors.text}
              style={{
                flex: 1,
                minHeight: 64,
                paddingHorizontal: space.l,
                borderRadius: radii.row,
                backgroundColor: colors.surface,
                color: colors.text,
                fontSize: font.heading.fontSize,
                fontWeight: "700",
              }}
            />
            <Text style={{ color: colors.muted, fontSize: font.body.fontSize }}>kg</Text>
          </View>
          <Text style={{ color: validStep ? colors.muted : colors.bend, ...font.caption }}>
            {validStep
              ? `How much the weight goes up when you're ready, and what − and + change it by${exercise.perHand ? ", per hand" : ""}. Saves by itself.`
              : "Enter a number greater than 0. Your previous step is kept until then."}
          </Text>
        </View>
      )}

      <View style={{ gap: space.m }}>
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
function CardioList() {
  const { state } = useSession();
  const [editing, setEditing] = useState<string | null>(null);
  const machines = cardioPool();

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
    <View style={{ gap: space.xxl, paddingTop: space.m }}>
      <Text style={{ color: colors.text, fontSize: font.title.fontSize, fontWeight: "500" }}>{exercise.name}</Text>
      <View style={{ gap: space.s }}>
        <SectionLabel>Usual target</SectionLabel>
        <Text style={{ color: colors.text, fontSize: font.heading.fontSize }}>{cardioTarget(state, id).course !== undefined ? courseLabel(exercise, cardioTarget(state, id).course!) : `${cardioTarget(state, id).minutes} min`}</Text>
      </View>
      <Text style={{ color: colors.muted, ...font.body }}>
        Change this target in Workouts. It applies wherever {exercise.name} is used. Each distance or time target keeps its own records.
      </Text>
      <View style={{ gap: space.m }}>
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
      <View style={{ gap: space.xl }}>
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
              minHeight: 64,
              borderRadius: radii.card,
              borderCurve: "continuous",
              borderWidth: stroke.ink,
              borderColor: CLAY_LOOK.ink,
              backgroundColor: colors.bg,
              boxShadow: inkOver(false, pressed),
            })}
          >
            <Icon name="plus" size={18} color={colors.text} />
            <Text ui style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>Add a routine</Text>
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

        <View style={{ gap: space.m, marginTop: space.m }}>
          <SectionLabel>Moves</SectionLabel>
          <OpenRow
            title="All moves"
            detail={`${STRETCHES.length} stretches and mobility moves, and how to do each`}
            onPress={onAllMoves}
          />
        </View>
      </View>

      <RoutineSheet routineId={editing?.id ?? null} naming={editing?.naming} onClose={() => setEditing(null)} />

      {/* A new routine starts as a copy of one you have, the way a workout
          can be copied in Plan: one tap, and it opens to be named. */}
      <Sheet visible={adding} title="New routine" onClose={() => setAdding(false)}>
        <View style={{ gap: space.m, paddingTop: space.m }}>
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
          <Text style={{ color: colors.muted, ...font.small }}>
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
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (visible) setMove(start);
  }, [visible, start]);
  const routines = mobilityPool(state.hiddenConditioning);
  const close = () => {
    setMove(null);
    setQuery("");
    onClose();
  };
  const shown = move ? stretchById(move) : undefined;
  const typed = query.trim().toLowerCase();
  const moves = STRETCHES.filter((m) => !typed || m.name.toLowerCase().includes(typed));
  const inRoutines = (id: string) => routines.filter((r) => r.moves.some((m) => m.stretch === id));

  return (
    <Sheet visible={visible} title="All moves" closeLabel="Done" onClose={close}>
      {shown ? (
        <View style={{ gap: space.xl, paddingTop: space.s }}>
          <LinkButton kind="back" label="All moves" onPress={() => setMove(null)} />
          <Text style={{ color: colors.text, fontSize: font.title.fontSize, fontWeight: "700" }}>{shown.name}</Text>
          {hasIllustration(shown.id) ? (
            <Illustration key={`picture:${shown.id}`} id={shown.id} style={{ height: 240, borderRadius: radii.card, borderCurve: "continuous" }} />
          ) : null}
          <Text ui style={{ color: colors.muted, fontSize: font.small.fontSize }}>{holdLabel(shown)}</Text>
          <GuideVideo key={`video:${shown.id}`} id={shown.id} />
          {guideFor(shown.id) ? (
            <GuideInstructions key={`guide:${shown.id}`} id={shown.id} />
          ) : shown.cue ? (
            <Text style={{ color: colors.text, ...font.body }}>{shown.cue}</Text>
          ) : null}
          <Text ui style={{ color: colors.muted, ...font.small }}>
            {inRoutines(shown.id).length > 0
              ? `In ${inRoutines(shown.id).map((r) => r.name).join(", ")}.`
              : "Not in any routine yet. Open a routine to add it."}
          </Text>
        </View>
      ) : (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          <TextInput
            ui
            value={query}
            onChangeText={setQuery}
            placeholder="Search moves"
            placeholderTextColor={colors.faint}
            accessibilityLabel="Search moves"
            autoCorrect={false}
            clearButtonMode="while-editing"
            style={{ minHeight: 50, paddingHorizontal: space.l, borderRadius: radii.row, backgroundColor: colors.surface, color: colors.text, fontSize: font.body.fontSize }}
          />
          <View style={{ gap: space.s }}>
            {moves.map((m) => (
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
  const calm = lookNow() === "calm";
  const name = routine.name || "Untitled";
  const verb = mine ? "Delete" : "Remove";
  return (
    <Swipe radius={radii.card} actions={[{ label: verb, onPress: onRemove, destructive: true }]}>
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
          gap: space.l,
          minHeight: 84,
          paddingHorizontal: space.xl,
          paddingVertical: space.l,
          borderRadius: radii.card,
          borderCurve: "continuous",
          backgroundColor: fill.bg,
          ...(calm
            ? { borderWidth: 1.5, borderColor: "transparent", boxShadow: CLAY_LOOK.bump, opacity: pressed ? dimmed.pressed : 1 }
            : { borderWidth: stroke.ink, borderColor: CLAY_LOOK.ink, boxShadow: inkOver(false, pressed) }),
          overflow: "hidden",
        })}
      >
        <View style={{ flex: 1, gap: space.xxs }}>
          <Text style={{ color: fill.ink, fontFamily: fonts.display, ...font.title }}>{name}</Text>
          <Text style={{ color: fill.ink, fontSize: font.small.fontSize }}>{routineAbout(routine)}</Text>
        </View>
        <Icon name="open" size={15} color={fill.ink} />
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
    <View style={{ gap: space.m, marginTop: space.m }}>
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
