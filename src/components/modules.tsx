import { GearIcon, toolOf, type Pictured } from "@/components/gear-icon";
import { fullName, moveName } from "@/lib/exercise-name";
import { dayName } from "@/lib/day-name";
import { EXAMPLES } from "@/lib/plan-advice";
import { READY_ABOUT, READY_NAME } from "@/data/ready-plans";
import { ExercisePreview } from "@/components/exercise-preview";
import { useEffect, useState, type ReactNode } from "react";
import { Button, ChoiceRow, ConfirmRemove, ROW_GEAR, UndoLine } from "@/components/buttons";
import { Pressable, View } from "react-native";
import { Text, TextInput } from "@/components/text";
import { router } from "expo-router";

import { CardioChoices, CardioTarget } from "@/components/cardio-target";
import { AddExerciseSheet, AnyExerciseRow, SwapBrowser, tabOf, type AddBlock } from "@/components/add-exercise";
import { onlyAStep } from "@/data/chains";
import { ShortList } from "@/components/short-list";
import { Count, Setting, Step } from "@/components/controls";
import { DragList, type Drag } from "@/components/drag-list";
import { useDraft } from "@/components/draft-scope";
import { Icon } from "@/components/icon";
import { Mark } from "@/components/mark";
import { WholeText } from "@/components/fit-text";
import { Illustration } from "@/components/illustration";
import { Swipe, swipedRecently } from "@/components/swipe";
import { useTourTarget } from "@/components/tour";
import {
  BigButton,
  OpenRow,
  SectionLabel,
  Sheet,
  TextButton,
} from "@/components/sheet";
import { NoteField } from "@/components/note";
import { WeightField } from "@/components/weight-field";
import { CLAY_LOOK, cardOf, clayCardOf, colors, fonts, inkOver, lookNow, PICTURE_WHITE, pictureList, radii, font, space, dimmed, stroke } from "@/constants/theme";
import {
  cardioPool,
  mobilityPool,
  routineUse,
} from "@/data/conditioning";
import { byId, isPattern } from "@/data/exercises";
import { familyOf, type Family } from "@/data/families";
import { KIND_NAME, KIND_ORDER, KIND_SUBTITLE, type WorkoutKind } from "@/data/kinds";
import {
  REP_STEP,
  rangeScheme,
  repLabel,
  repRange,
  setsFor,
  type Entry,
  type EntryPart,
  type Workout,
} from "@/data/split";
import { ownRange, repBounds, schemeOf } from "@/lib/progression";
import {
  SETS_RANGE,
  canStartOver,
  placeNow,
  startOver,
  type Ready,
  deleteWorkout,
  cardioAmount,
  cardioPlan,
  chooseCardio,
  restoreConditioning,
  chosen,
  addExtra,
  arrangePart,
  chooseRoutine,
  partContents,
  routinePlan,
  type CardioWhere,
  type Placed,
  type RoutineWhere,
  planWorkouts,
  poolFor,
  removeEntry,
  renameWorkout,
  orderPlan,
  pauseWorkout,
  resumeWorkout,
  routineMinutes,
  levelOf,
  setCardio,
  balanceNotes,
  everyExercise,
  swapInPlan,
  hiddenExercises,
  takenElsewhere,
  upNext,
  updateEntry,
  useSession,
  workoutFamily,
  type SessionState,
} from "@/store/session";

/** Screen-reader stand-ins for dragging: step a row up or down one place. */
const moveActions = (drag: Drag) => ({
  accessibilityActions: [
    ...(drag.index > 0 ? [{ name: "moveUp", label: "Move up" }] : []),
    ...(drag.index < drag.count - 1 ? [{ name: "moveDown", label: "Move down" }] : []),
  ],
  onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => {
    if (e.nativeEvent.actionName === "moveUp") drag.moveBy(-1);
    if (e.nativeEvent.actionName === "moveDown") drag.moveBy(1);
  },
});

/**
 * Your workouts, in the order you do them: one list, done in turn, top to
 * bottom and round again. A tap opens a workout. What changes the list is
 * always in sight, with no mode to turn on and no gesture to learn: a
 * handle to drag a workout by, "Add a workout" where the list ends, and
 * "Start over" once something has changed. Removing a workout is inside the
 * workout, at its foot. (Until 17 December 2026 all of this was behind an
 * Edit button on Plan, which did nothing else.) (Until 16 December 2026 a workout was held to drag and swiped
 * left to pause or delete, and a tip had to say so.)
 *
 * A card swiped left shows Pause and Delete, as it did until 16 December
 * 2026; both are at the foot of the workout's own page too. A paused
 * workout leaves the turn and stays where it is in the list, grey, kept
 * exactly as it was; swiped left it shows Resume and Delete. (Pausing was
 * gone from 16 to 17 December 2026; brought back because sitting a day out
 * for a while is not the same as wanting another plan. Until then paused
 * ones moved under a "Paused" line with a Put back button.)
 *
 * Rendered inside Plan — see `plan.tsx`, which freezes its scroll while a
 * row is dragged.
 */
export function Modules({ onDragChange }: { onDragChange: (dragging: boolean) => void }) {
  const { state, setState } = useSession();
  const [notice, setNotice] = useState<Notice | null>(null);
  const next = upNext(state)?.id;
  const addTour = useTourTarget("plan-add");
  const pausedIds = new Set(state.removedWorkouts.map((r) => r.workout.id));
  const training = state.active?.workoutId;
  // One list, every workout where it stands; a paused one stays in place.
  const items: PlanItem[] = planWorkouts(state).map((w) => ({ workout: w, paused: pausedIds.has(w.id) }));

  /** Change something, say what happened, and offer to put it back. */
  const change = (after: SessionState, text: string) => {
    if (after === state) return;
    setNotice({ text, before: state, after });
    setState(after);
  };
  const title = (w: Workout) => dayName(w.name) || "Untitled";
  const resume = (w: Workout) => change(resumeWorkout(state, w.id), `${title(w)} is back in turn.`);
  const pause = (w: Workout) => {
    if (training === w.id) return setNotice({ text: "You're training it right now. Finish it first." });
    if (state.workouts.length === 1) return setNotice({ text: "A plan needs one workout in turn. Add another first, or resume one." });
    change(pauseWorkout(state, w.id), `${title(w)} paused.`);
  };
  const remove = (w: Workout, isPaused: boolean) => {
    if (training === w.id) return setNotice({ text: "You're training it right now. Finish it first." });
    if (!isPaused && state.workouts.length === 1) return setNotice({ text: "A plan needs one workout. Add another first, then delete this one." });
    change(deleteWorkout(state, w.id), `${title(w)} deleted.`);
  };
  const open = (w: Workout) => {
    if (swipedRecently()) return;
    // A paused one has no page while it sits out.
    if (pausedIds.has(w.id)) return setNotice({ text: `${title(w)} is paused. Swipe it left to resume it.` });
    router.push({ pathname: "/plan-editor", params: { id: w.id } });
  };

  const drop = (from: number, to: number) => {
    const order = [...items];
    const [moved] = order.splice(from, 1);
    order.splice(to, 0, moved);
    const after = orderPlan(state, order.map((i) => i.workout.id));
    if (after === state) return;
    setNotice(null);
    setState(after);
  };

  return (
    <View style={{ gap: space.l }}>
      {state.workouts.length === 0 ? (
        <Text style={{ color: colors.text, ...font.lead }}>No workouts here yet.</Text>
      ) : null}
      <View style={{ gap: TURN_GAP }}>
        <DragList
          data={items}
          keyOf={(i) => i.workout.id}
          gap={TURN_GAP}
          onDragChange={onDragChange}
          onMove={drop}
          renderItem={(item, drag) => (
            <WorkoutRow
              workout={item.workout}
              paused={item.paused}
              onPause={() => (item.paused ? resume(item.workout) : pause(item.workout))}
              onRemove={() => remove(item.workout, item.paused)}
              isNext={item.workout.id === next}
              first={item.workout.id === items[0]?.workout.id}
              drag={drag}
              onOpen={() => open(item.workout)}
            />
          )}
        />
        {/* Where the list ends. */}
        {
          <Pressable
            ref={addTour}
            accessibilityRole="button"
            accessibilityLabel="Add a workout"
            onPress={() => router.push("/new-workout")}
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
            <Text ui style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>Add a workout</Text>
          </Pressable>
        }
      </View>

      {notice && (!notice.after || state === notice.after) ? (
        notice.before ? (
          <UndoLine text={notice.text} onUndo={() => { setState((s) => (s === notice.after ? notice.before! : s)); setNotice(null); }} />
        ) : (
          <Text accessibilityLiveRegion="polite" variant="body" style={{ color: colors.text }}>
            {notice.text}
          </Text>
        )
      ) : null}
    </View>
  );
}

/** A row of Plan's one list: a workout, in turn or paused. */
type PlanItem = { workout: Workout; paused: boolean };

/** Between workouts. */
const TURN_GAP = 10;

/** A line under the list saying what just happened, with Undo when it can be undone. */
type Notice = { text: string; before?: SessionState; after?: SessionState };

/** The floating button's size: a thumb's width, and the room Plan leaves for it. */
export const NEW_SIZE = 60;

/**
 * New workout: a round ink button that floats above the bottom bar on Plan,
 * so it is in reach wherever the list is scrolled to.
 */
export function NewWorkoutButton({ bottom }: { bottom: number }) {
  return <AddButton bottom={bottom} label="New workout" onPress={() => router.push("/new-workout")} />;
}

/**
 * A screen's one way to add — a workout to the plan, an exercise to
 * Exercises: a round + over the corner, above the bar. Adding inside one
 * part of a list (an exercise to a workout) is the dashed "+ Add" row at
 * the foot of that part instead.
 */
export function AddButton({ bottom, label, onPress }: { bottom: number; label: string; onPress: () => void }) {
  return (
    <View style={{ position: "absolute", right: 22, bottom }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => ({
          width: NEW_SIZE,
          height: NEW_SIZE,
          borderRadius: NEW_SIZE / 2,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.text,
          opacity: pressed ? dimmed.pressed : 1,
        })}
      >
        <Icon name="plus" size={24} color={colors.white} />
      </Pressable>
    </View>
  );
}

/** The existing templates and copy choices, shared by the creation page. */
export function NewWorkoutOptions({ onKind, onCopy }: { onKind: (kind: WorkoutKind) => void; onCopy: (fromId: string) => void }) {
  const { state } = useSession();
  const [copying, setCopying] = useState(false);
  const sources = planWorkouts(state);
  const row = (key: string, label: string, detail: string, onPress: () => void, mark?: Family) => (
    <Pressable key={key} accessibilityRole="button" accessibilityLabel={`${label}. ${detail}`} onPress={onPress}
      style={({ pressed }) => ({ minHeight: 60, flexDirection: "row", alignItems: "center", gap: space.l, paddingHorizontal: space.l, paddingVertical: space.m, borderRadius: radii.row, borderCurve: "continuous", backgroundColor: colors.surface, opacity: pressed ? dimmed.pressedText : 1 })}>
      <View style={{ width: 20, alignItems: "center" }}>{mark ? <Mark family={mark} size={18} /> : <Icon name="plus" size={16} color={colors.muted} />}</View>
      <View style={{ flex: 1, gap: space.xxs }}>
        <Text style={{ color: colors.text, fontSize: font.lead.fontSize }}>{label}</Text>
        <Text style={{ color: colors.muted, fontSize: font.small.fontSize, fontStyle: "italic" }}>{detail}</Text>
      </View>
    </Pressable>
  );

  return (
    <View style={{ gap: space.m, paddingTop: space.m }}>
      <SectionLabel>{copying ? "Copy which workout?" : "What kind of workout?"}</SectionLabel>
      {copying
        ? sources.map((w) => row(w.id, dayName(w.name) || "Untitled", `${w.exercises.length} exercise${w.exercises.length === 1 ? "" : "s"}`, () => onCopy(w.id), workoutFamily(state, w)))
        : KIND_ORDER.map((kind) => row(kind, kind === "free" ? "Build your own" : KIND_NAME[kind], KIND_SUBTITLE[kind], () => onKind(kind), KIND_MARK[kind]))}
      {!copying && sources.length > 0 ? (
        <Button icon="copy" label="Copy a workout" onPress={() => setCopying(true)} />
      ) : null}
      {copying ? <TextButton label="Back" onPress={() => setCopying(false)} /> : null}
    </View>
  );
}

/** Category shapes identify templates; the plus is reserved for building from scratch. */
const KIND_MARK: Record<WorkoutKind, Family | undefined> = {
  push: "push",
  pull: "pull",
  legs: "legs",
  full: "full",
  bodyweight: "full",
  free: undefined,
};

/**
 * What the Plan calls the workout the Next up tab shows: the one you are
 * doing, else the one up next — whichever day you get to it.
 */
const nextWord = (state: SessionState): string =>
  state.active ? "Now" : "Next";

/**
 * One workout in the list, the way Today shows it: its name and what it
 * trains, on its colour, so the plan reads as the run of colours you will
 * train through. The one up next says so, in words, at its end. A tap opens
 * it. While the list is edited it has a handle to drag it by and a button
 * that removes it.
 */
function WorkoutRow({
  workout,
  paused,
  onPause,
  onRemove,
  isNext,
  first,
  drag,
  onOpen,
}: {
  workout: Workout;
  paused: boolean;
  /** Pause it, or put a paused one back in turn. */
  onPause: () => void;
  onRemove: () => void;
  isNext: boolean;
  /** The top one: what Plan's tour points at when it talks about a workout. */
  first: boolean;
  drag: Drag;
  onOpen: () => void;
}) {
  const { state } = useSession();
  const tourRef = useTourTarget("plan-card", first);
  const family = workoutFamily(state, workout);
  const count = workout.exercises.length;
  const name = dayName(workout.name) || "Untitled";
  // Active: the day's colour at full strength. Paused: grey, stepped back.
  // The one up today (next, or under way) says so in a word at its end, and
  // alone wears its colour in Calm. No second ring of ink round it: with
  // the card's own outline it read as a mistake. Every card is the same height.
  const now = isNext && !paused;
  const calm = lookNow() === "calm";
  const fill = now && calm ? clayCardOf(family) : cardOf(family);
  const ink = paused ? colors.text : fill.ink;
  const about = [paused ? "Paused" : "", workout.subtitle, `${count} exercise${count === 1 ? "" : "s"}`].filter(Boolean).join(" · ");
  return (
    <Swipe
      radius={radii.card}
      disabled={drag.active}
      actions={[
        { label: paused ? "Resume" : "Pause", onPress: onPause },
        { label: "Delete", onPress: onRemove, destructive: true },
      ]}
    >
    <View
      ref={first ? tourRef : undefined}
      accessibilityActions={[{ name: "pause", label: paused ? "Resume" : "Pause" }, { name: "delete", label: "Delete" }]}
      onAccessibilityAction={(e) => (e.nativeEvent.actionName === "pause" ? onPause() : e.nativeEvent.actionName === "delete" ? onRemove() : undefined)}
      style={{
        flexDirection: "row",
        alignItems: "stretch",
        minHeight: 84,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: paused ? colors.surface : fill.bg,
        ...(calm
          ? { borderWidth: 1.5, borderColor: drag.active ? colors.text : "transparent", boxShadow: paused ? undefined : CLAY_LOOK.bump }
          : { borderWidth: stroke.ink, borderColor: CLAY_LOOK.ink, boxShadow: inkOver(drag.active, false) }),
        overflow: "hidden",
      }}
    >
      {
        // Pressed, the card lifts and follows the finger.
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Move ${name}`}
          accessibilityHint="Hold and drag up or down."
          {...moveActions(drag)}
          onPressIn={drag.start}
          onPressOut={drag.cancel}
          style={{ width: EDIT_SLOT, alignItems: "center", justifyContent: "center" }}
        >
          <View style={{ opacity: paused ? dimmed.disabled : 1 }}>
            <Icon name="grip" size={20} color={ink} />
          </View>
        </Pressable>
      }
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={paused ? `${name}, paused` : now ? `${nextWord(state)}: ${name}, ${about}` : `${name}, ${about}`}
        accessibilityHint={paused ? "Swipe left to resume or delete it." : "Opens the workout. Swipe left to pause or delete it."}
        onPress={onOpen}
        // Wait a moment before showing the press: a touch that becomes a
        // scroll never flashes the row.
        unstable_pressDelay={90}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: space.l,
          paddingRight: space.xl,
          paddingVertical: space.l,
          opacity: pressed && !drag.active ? dimmed.pressed : 1,
        })}
      >
        <View style={{ flex: 1, gap: space.xxs, opacity: paused ? dimmed.disabled : 1 }}>
          <Text style={{ color: ink, fontFamily: fonts.display, ...font.title }}>{name}</Text>
          <Text style={{ color: paused ? colors.muted : ink, fontSize: font.small.fontSize }}>{about}</Text>
        </View>
        {now ? (
          <Text ui style={{ color: ink, fontSize: font.small.fontSize, fontWeight: "800" }}>{nextWord(state)}</Text>
        ) : paused ? null : (
          <Icon name="open" size={15} color={ink} />
        )}
      </Pressable>
    </View>
    </Swipe>
  );
}
/** The width a card gives its handle. */
const EDIT_SLOT = 48;
/** The ring round the minus that removes a workout. */
const REMOVE_DISC = 30;

/** A block of conditioning in a workout: cardio at one end, or a routine at one. */
type BlockName = "start" | "main" | "finish";

/**
 * A workout, opened from Plan: the whole of it on one screen, in the order
 * you will do it — the cardio and warm-up that open it, the lifts, the cardio
 * and stretch that finish it — threaded on one line like the list inside a
 * workout. Every action is in sight: tap any part to swap, change or remove
 * it; drag a lift by its handle to move it; add an exercise where the lifts
 * end. A part the workout has none of is a quiet "Add" in its place.
 */
export function WorkoutSheet({
  workout,
  embedded = false,
  naming,
  onClose,
}: {
  workout: Workout | undefined;
  embedded?: boolean;
  naming: boolean;
  onClose: () => void;
}) {
  const { state, setState } = useSession();
  const [slot, setSlot] = useState<string | null>(null);
  // The cardio or routine opened, and the block it is in.
  const [block, setBlock] = useState<{ placed: Placed; part: BlockName } | null>(null);
  // Which part of the workout Add exercise is adding to, if open.
  const [adding, setAdding] = useState<EntryPart | "main" | null>(null);
  const [dragging, setDragging] = useState(false);
  const draft = useDraft();
  // A row just swiped away, held so it can be put back, said under its block.
  const [removed, setRemoved] = useState<{ text: string; part: BlockName; before: SessionState; after: SessionState } | null>(null);
  const remove = (name: BlockName, what: string, change: (s: SessionState) => SessionState) => {
    const after = change(state);
    setRemoved({ text: `${what} removed.`, part: name, before: state, after });
    setState(() => after);
  };

  const close = () => {
    setSlot(null);
    setBlock(null);
    setAdding(null);
    onClose();
  };

  // Paused or removed here: closed on the next draw, not in the same tap.
  // The editor works on a copy (see `DraftScope`) and Done saves the copy as
  // it was drawn, so closing at once would save it from before the change.
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!gone) return;
    setGone(false);
    close();
  });

  if (!workout) return <Sheet visible={false} title="" onClose={close} />;

  const entry = workout.exercises.find((e) => e.id === slot);

  // One block: everything in it — exercises, cardio, routines — in the order
  // it runs, held and dragged among themselves. Tap to change, swipe left to
  // remove, as anywhere.
  const part = (name: BlockName) => {
    const list = partContents(state, workout, name);
    const undo = removed && removed.part === name && state === removed.after ? removed : null;
    return (
      <>
      {list.length ? (
      <DragList
        data={list}
        keyOf={(p) => p.id}
        gap={8}
        onDragChange={setDragging}
        onMove={(from, to) => {
          const ids = list.map((p) => p.id);
          const [moved] = ids.splice(from, 1);
          ids.splice(to, 0, moved);
          setState((s) => arrangePart(s, workout.id, name, ids));
        }}
        renderItem={(p, drag) => {
          if ("entry" in p) {
            const e = p.entry;
            return (
              <LiftRow
                workoutId={workout.id}
                entry={e}
                drag={drag}
                onOpen={() => embedded ? router.push({ pathname: "/plan-editor/exercise", params: { id: workout.id, slot: e.id } }) : setSlot(e.id)}
                onRemove={() => remove(name, byId(chosen(state, workout.id, e))?.name ?? "Exercise", (s) => removeEntry(s, workout.id, e.id))}
              />
            );
          }
          if ("cardio" in p) {
            const plan = cardioPlan(state, workout, p.cardio)!;
            return (
              <Row
                family="cardio"
                gear="cardio"
                title={plan.machine.name}
                detail={cardioAmount(plan)}
                drag={drag}
                onPress={() => setBlock({ placed: p, part: name })}
                onRemove={() => remove(name, plan.machine.name, (s) => setCardio(s, workout.id, p.cardio, null))}
              />
            );
          }
          const routine = routinePlan(state, workout, p.routine)!;
          return (
            <Row
              family="mobility"
              gear="stretch"
              title={routine.name}
              detail={`${plural(routine.moves.length, "move", "moves")} · ${routineMinutes(routine)} min`}
              drag={drag}
              onPress={() => setBlock({ placed: p, part: name })}
              onRemove={() => remove(name, routine.name, (s) => chooseRoutine(s, workout.id, p.routine, null))}
            />
          );
        }}
      />
    ) : null}
      {undo ? (
        <UndoLine text={undo.text} onUndo={() => { setState((s) => (s === undo.after ? undo.before : s)); setRemoved(null); }} />
      ) : null}
      </>
    );
  };

  // One "Add" at the foot of each block, and one sheet behind it: exercises,
  // and at its top, cardio and mobility. Adding always adds — what is there
  // stays — so a block can hold as many of each as you like.
  const blocksFor = (name: BlockName): AddBlock[] => [
    {
      id: "cardio",
      label: "Cardio",
      detail: "A machine, or a run",
      family: "cardio",
      choose: (done) => (
        <CardioChoices
          options={cardioPool()}
          current=""
          onPick={(id) => {
            setState((s) => addExtra(restoreConditioning(s, id), workout.id, name, { cardio: { machine: id } }));
            done();
          }}
        />
      ),
    },
    {
      id: "routine",
      label: "Mobility",
      detail: name === "start" ? "To get moving" : "Stretches and moves",
      family: "mobility",
      choose: (done) => (
        <View style={{ gap: space.s }}>
          {routinesFor(state, name === "start" ? "warmup" : "end").map((m) => (
            <ChoiceRow
              key={m.id}
              family="mobility"
              label={m.name}
              detail={`${routineMinutes(m)} min`}
              onPress={() => {
                setState((s) => addExtra(s, workout.id, name, { routine: m.id }));
                done();
              }}
            />
          ))}
        </View>
      ),
    },
  ];
  const addButton = (part: EntryPart | "main") => (
    <AddRow accessibilityLabel={`Add to ${BLOCK_NAME[part]}`} onPress={() => setAdding(part)} />
  );

  return (
    <Sheet embedded={embedded} visible full title={draft?.isNew ? "New workout" : "Edit workout"} closeLabel="Done" scrollEnabled={!dragging} onClose={close}
      page={entry ? <SlotSheet key={entry.id} embedded workoutId={workout.id} entry={entry} onClose={() => setSlot(null)} /> : undefined}
    >
      <View style={{ gap: space.xxl, paddingTop: space.xs }}>
        {/* The name, and what it trains, ready to type in: no Rename step. */}
        <View style={{ gap: space.m }}>
          <Field
            value={workout.name}
            // Klay's own days are said "Push day": that is what you start typing from.
            onFocus={() => setState((s) => (dayName(workout.name) === workout.name ? s : renameWorkout(s, workout.id, { name: dayName(workout.name) })))}
            placeholder="Name"
            size="large"
            autoFocus={naming || !!draft?.isNew}
            onChange={(name) => setState((s) => renameWorkout(s, workout.id, { name }))}
          />
          <Field
            value={workout.subtitle}
            placeholder="What it trains (optional)"
            onChange={(subtitle) => setState((s) => renameWorkout(s, workout.id, { subtitle }))}
          />
        </View>

        {/* Three blocks, in the order you do them, named by where they sit
            and not by what goes in them: anything can go anywhere. Every row:
            tap to change, swipe left to remove; exercises also hold to move. */}
        <Part label={BLOCK_NAME.start}>
          {part("start")}
          {addButton("start")}
        </Part>

        <Part label={BLOCK_NAME.main}>
          {part("main")}
          {addButton("main")}
          {balanceNotes(state, workout).map((note) => (
            <Text key={note} style={{ color: colors.text, ...font.small, fontStyle: "italic" }}>{note}</Text>
          ))}
        </Part>

        <Part label={BLOCK_NAME.finish}>
          {part("finish")}
          {addButton("finish")}
        </Part>

        {/* Pausing and deleting the workout itself: its own part at the foot,
            set well apart from the exercises. Both are a swipe on Plan too. */}
        {draft?.isNew ? null : (
          <View style={{ marginTop: space.xxl, paddingTop: space.xl, gap: space.l, borderTopWidth: stroke.hair, borderTopColor: colors.line }}>
            <View style={{ gap: space.xs }}>
              <SectionLabel>This workout</SectionLabel>
              <Text style={{ color: colors.muted, ...font.small }}>
                {state.active?.workoutId === workout.id
                  ? "You're training it right now. Finish it first."
                  : state.workouts.length <= 1
                    ? "A plan needs one workout in turn. Add another first."
                    : "Paused, it sits out of the turn, kept as it is, until you resume it."}
              </Text>
            </View>
            <Button
              label="Pause this workout"
              disabled={state.active?.workoutId === workout.id || state.workouts.length <= 1}
              onPress={() => {
                setState((s) => pauseWorkout(s, workout.id));
                setGone(true);
              }}
            />
          <ConfirmRemove
            label="Delete this workout"
            confirmLabel={`Delete ${dayName(workout.name) || "workout"}`}
            warning="It leaves your plan. Your weights and history stay, and Start plan over, in Settings, brings Klay's own workouts back."
            disabled={state.active?.workoutId === workout.id || state.workouts.length <= 1}
            reason={state.active?.workoutId === workout.id ? "You're training it right now. Finish it first." : "A plan needs one workout. Add another first."}
            onConfirm={() => {
              setState((s) => deleteWorkout(s, workout.id));
              setGone(true);
            }}
          />
          </View>
        )}
      </View>

      {/* Adding and conditioning keep their own editors. Lifts use the page above. */}
      <AddExerciseSheet
        workout={workout}
        part={adding === "main" ? undefined : (adding ?? undefined)}
        blocks={adding ? blocksFor(adding) : []}
        visible={adding !== null}
        onClose={() => setAdding(null)}
      />
      <CardioSheet
        workout={workout}
        where={block && "cardio" in block.placed ? block.placed.cardio : null}
        onClose={() => setBlock(null)}
      />
      <MobilitySheet
        workout={block && "routine" in block.placed ? workout : undefined}
        where={block && "routine" in block.placed ? block.placed.routine : "end"}
        use={block?.part === "start" ? "warmup" : "end"}
        onClose={() => setBlock(null)}
      />
    </Sheet>
  );
}

/**
 * The three blocks of a workout, by where they sit. Usually cardio to get
 * warm, then the lifts, then something to finish on — but that is yours to
 * decide, so the names don't say it.
 */
const BLOCK_NAME: Record<EntryPart | "main", string> = { start: "Start", main: "Main", finish: "Finish" };

/**
 * "+ Add" where a list you edit ends: a dashed row the list's own width. A
 * workout's blocks, and a routine's moves.
 */
export function AddRow({ label = "Add", accessibilityLabel, onPress }: { label?: string; accessibilityLabel?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: space.s,
        minHeight: 52,
        borderRadius: radii.card,
        borderCurve: "continuous",
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: colors.muted,
        opacity: pressed ? dimmed.pressedText : 1,
      })}
    >
      <Icon name="plus" size={16} color={colors.text} />
      <Text ui style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>{label}</Text>
    </Pressable>
  );
}

/** One part of a workout: its name, small, and what is in it. */
export function Part({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: space.s }}>
      <SectionLabel>{label}</SectionLabel>
      {children}
    </View>
  );
}

/**
 * One thing in a workout. Tap to change it (the › says so), swipe left to
 * remove it — as a workout swipes in Plan. `drag` makes it one you hold and
 * move, and shows the ≡ that says so.
 */
export function Row({
  family,
  gear,
  picture,
  title,
  detail,
  onPress,
  onRemove,
  drag,
  a11y,
}: {
  /** A stretch's id: its clay picture, small, in a window of the pictures' white, in place of the symbol. */
  picture?: string;
  /** Its type: the row is that colour, so a workout reads at a glance as mostly legs, say. */
  family: Family;
  /** A lift's tool, as the symbol the row starts with, in place of the family's shape: the row's colour says the family already. */
  gear?: Pictured | null;
  title: string;
  detail?: string;
  onPress: () => void;
  onRemove: () => void;
  drag?: Drag;
  a11y?: object;
}) {
  const lifted = !!drag?.active;
  const fill = cardOf(family);
  const ink = fill.ink;
  return (
    <Swipe actions={[{ label: "Remove", onPress: onRemove, destructive: true }]} disabled={lifted} radius={radii.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityActions={[{ name: "remove", label: "Remove" }]}
        onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === "remove") onRemove(); }}
        {...a11y}
        onPress={() => { if (!swipedRecently()) onPress(); }}
        onLongPress={drag?.start}
        onPressOut={drag?.cancel}
        delayLongPress={250}
        unstable_pressDelay={90}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: space.m,
          minHeight: 64,
          paddingLeft: drag ? space.m : space.l,
          paddingRight: space.l,
          paddingVertical: space.m,
          borderRadius: radii.card,
          borderCurve: "continuous",
          backgroundColor: fill.bg,
          ...(lookNow() === "calm"
            ? { borderWidth: 1.5, borderColor: lifted ? colors.text : "transparent", boxShadow: CLAY_LOOK.bump, opacity: pressed && !lifted ? dimmed.pressedText : 1 }
            : { borderWidth: stroke.ink, borderColor: CLAY_LOOK.ink, boxShadow: inkOver(lifted, pressed && !lifted) }),
          overflow: "hidden",
        })}
      >
        {drag ? <Icon name="grip" size={16} color={ink} /> : null}
        {picture ? (
          <View aria-hidden style={{ width: ROW_WINDOW, height: ROW_WINDOW, alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: radii.small, borderCurve: "continuous", backgroundColor: PICTURE_WHITE }}>
            <Illustration id={picture} compact style={{ width: ROW_WINDOW, height: ROW_WINDOW }} />
          </View>
        ) : (
          <View style={{ width: ROW_GEAR, alignItems: "center" }}>{gear ? <GearIcon gear={gear} size={ROW_GEAR} color={ink} /> : <Mark family={family} size={16} color={ink} />}</View>
        )}
        <View style={{ flex: 1, gap: space.xxs }}>
          {/* An exercise's name is never cut: it comes down a little, then wraps. */}
          <WholeText least={0.85} style={{ color: ink, fontSize: font.lead.fontSize }}>{title}</WholeText>
          {detail ? <Text ui style={{ color: ink, opacity: 0.85, fontSize: font.small.fontSize }}>{detail}</Text> : null}
        </View>
        <Icon name="open" size={14} color={ink} />
      </Pressable>
    </Swipe>
  );
}

/** The white window a row's picture sits in: inside the row's own height, so every row stays as tall as one without. */
const ROW_WINDOW = 40;

/** An exercise in a workout: what fills the slot, and its sets and reps. Hold to move it. */
function LiftRow({
  workoutId,
  entry,
  drag,
  onOpen,
  onRemove,
}: {
  workoutId: string;
  entry: Entry;
  drag: Drag;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const { state } = useSession();
  const exercise = byId(chosen(state, workoutId, entry));
  const family = familyOf(exercise);
  // A ladder says where you are on it: "Level 2 of 4 · Scapular pull-up".
  const level = exercise ? levelOf(state, exercise.id) : undefined;
  return (
    <Row
      family={family}
      gear={exercise ? toolOf(exercise.id) : null}
      title={exercise ? moveName(exercise.name) : "—"}
      detail={level ? `Level ${level.at} of ${level.of} · ${fullName(level.name)}` : `${setsFor(entry)} × ${repLabel(schemeOf(exercise, entry.scheme))}${exercise?.sides ? " each side" : ""}`}
      onPress={onOpen}
      onRemove={onRemove}
      drag={drag}
      a11y={{
        accessibilityHint: "Opens the exercise to swap or change it. Swipe left to remove it.",
        accessibilityActions: [{ name: "remove", label: "Remove" }, ...moveActions(drag).accessibilityActions],
        onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => {
          if (e.nativeEvent.actionName === "remove") onRemove();
          else moveActions(drag).onAccessibilityAction(e);
        },
      }}
    />
  );
}

/** A quiet + link at the foot of a list: Add exercise, Add cardio. */

/**
 * One cardio block, opened: which machine, and how long — a set distance
 * you time, or a set time you measure the distance of. Like everything in a
 * workout's editor, it changes this workout and nothing else.
 */
function CardioSheet({
  workout,
  where,
  onClose,
}: {
  workout: Workout;
  where: CardioWhere | null;
  onClose: () => void;
}) {
  const { state, setState } = useSession();
  const [choosing, setChoosing] = useState(false);
  const plan = where ? cardioPlan(state, workout, where) : null;
  if (!where) return <Sheet visible={false} title="" onClose={onClose} />;
  if (!plan) return <Sheet visible title="Add cardio" onClose={onClose}>
    <CardioChoices options={cardioPool()} current="" onPick={(id) => setState((s) => setCardio(restoreConditioning(s, id), workout.id, where, { machine: id }))} />
  </Sheet>;
  const close = () => { setChoosing(false); onClose(); };
  const target = plan.course !== undefined ? { course: plan.course } : { minutes: plan.minutes };

  return (
    <Sheet visible title={choosing ? "Choose cardio" : "Cardio"} closeLabel="Done"
      onBack={choosing ? () => setChoosing(false) : undefined} onClose={close}>
      {choosing ? (
        <View style={{ gap: space.m, paddingTop: space.m }}>
          <CardioChoices options={cardioPool()} current={plan.machine.id} onPick={(id) => {
            setState((s) => chooseCardio(restoreConditioning(s, id), workout.id, where, id));
            setChoosing(false);
          }} />
        </View>
      ) : (
        <View style={{ gap: space.xxl, paddingTop: space.m }}>
          <OpenRow title={plan.machine.name} detail="Swap for another" onPress={() => setChoosing(true)} />
          <CardioTarget
            exercise={plan.machine}
            target={target}
            onChange={(length) => setState((s) => setCardio(s, workout.id, where, { machine: plan.machine.id, ...length }))}
          />
          <Text style={{ color: colors.muted, ...font.body }}>
            Changes here are for {dayName(workout.name) || "this workout"} only.
          </Text>
          <BigButton label="Remove from this workout" quiet onPress={() => { setState((s) => setCardio(s, workout.id, where, null)); close(); }} />
        </View>
      )}
    </Sheet>
  );
}

/**
 * The mobility a workout opens with, or the stretches it ends on, opened. A
 * workout only picks a collection, or takes it out; what is inside one
 * are changed in the Library, where it says every workout it reaches. One
 * place to change a thing, so you always know what you are changing.
 */
function MobilitySheet({
  workout,
  where,
  use,
  onClose,
}: {
  workout: Workout | undefined;
  where: RoutineWhere;
  /** Which routines to offer first: ones to get moving, or to finish on. */
  use: "warmup" | "end";
  onClose: () => void;
}) {
  const { state, setState } = useSession();
  if (!workout) return <Sheet visible={false} title="" onClose={onClose} />;
  const routine = routinePlan(state, workout, where);
  const pick = (id: string) => {
    setState((s) => chooseRoutine(s, workout.id, where, id));
    onClose();
  };

  return (
    <Sheet visible title="Mobility" closeLabel="Done" onClose={onClose}>
      <View style={{ gap: space.xxl, paddingTop: space.m }}>
        <View style={{ gap: space.s }}>
          {routinesFor(state, use).map((m) => (
            <Choice
              key={m.id}
              label={m.name}
              detail={`${plural(m.moves.length, "move", "moves")} · about ${routineMinutes(m)} min`}
              active={m.id === routine?.id}
              onPress={() => pick(m.id)}
            />
          ))}
        </View>
        <Text style={{ color: colors.muted, ...font.body }}>
          To change the moves in a routine, open it in the Library, under Mobility.
        </Text>
        {routine ? (
          <BigButton
            label="Remove from this workout"
            quiet
            onPress={() => {
              setState((s) => chooseRoutine(s, workout.id, where, null));
              onClose();
            }}
          />
        ) : null}
      </View>
    </Sheet>
  );
}

/**
 * Every routine, the ones best at this end of a workout first — mobility
 * before lifting, stretching after — though any can go either end.
 */
const routinesFor = (state: SessionState, use: "warmup" | "end") => {
  const all = mobilityPool(state.hiddenConditioning);
  return [...all.filter((m) => routineUse(m) === use), ...all.filter((m) => routineUse(m) !== use)];
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;


/**
 * One lift's settings. Swap replaces the body with a focused chooser;
 * Cancel returns without changing anything, and a pick returns to the new
 * exercise's settings. Every settings change saves immediately.
 */
export function SlotSheet({
  workoutId,
  embedded = false,
  entry,
  replacements = false,
  onClose,
}: {
  workoutId: string;
  embedded?: boolean;
  entry: Entry | undefined;
  replacements?: boolean;
  onClose: () => void;
}) {
  const { state, setState } = useSession();
  const [choosing, setChoosing] = useState(false);
  // "Any exercise": the whole library, not only this kind.
  const [anywhere, setAnywhere] = useState(false);
  // A replacement looked at before it is picked: see `ExercisePreview`.
  const [peek, setPeek] = useState<string | null>(null);

  const close = () => {
    setChoosing(false);
    setAnywhere(false);
    setPeek(null);
    onClose();
  };

  if (!entry) return <Sheet embedded={embedded} visible={false} title="" onClose={close} />;

  const options = poolFor(state, workoutId, entry);
  // Swap reaches the whole library: the same movement, not yet in your catalogue.
  const library = hiddenExercises(state).filter((e) => !e.restricted && isPattern(e, entry.pattern));
  const taken = takenElsewhere(state, workoutId, entry);
  const exerciseId = chosen(state, workoutId, entry);
  // Speed work takes its reps and weight from elsewhere; there is no range to pick.
  const fixedRange = entry.scheme === "speed" || !!entry.derive;
  const sets = setsFor(entry);
  const exercise = byId(exerciseId);
  // A lift with a range of its own — 10 to 14 for a small muscle — climbs it
  // in any slot, and the buttons stay inside it. See `schemeOf`.
  const reps = repRange(schemeOf(exercise, entry.scheme));
  const bounds = repBounds(exercise);
  const own = ownRange(exercise);
  const range = (min: number, max: number) => update({ scheme: rangeScheme(min, max, bounds) });
  const update = (patch: Parameters<typeof updateEntry>[3]) =>
    setState((s) => updateEntry(s, workoutId, entry.id, patch));

  const preview = (id: string) => router.push({ pathname: "/plan-editor/guide", params: { id } });

  if (choosing || replacements) {
    const cancel = () => {
      setAnywhere(false);
      setPeek(null);
      if (replacements) onClose();
      else setChoosing(false);
    };
    const pick = (id: string) => {
      setState((s) => swapInPlan(s, workoutId, entry.id, id));
      cancel();
    };
    const looking = peek ? (
      <ExercisePreview id={peek} verb="Swap to this" taken={taken.has(peek)} onBack={() => setPeek(null)} onPick={() => pick(peek)} />
    ) : undefined;
    if (anywhere) {
      return (
        <Sheet embedded={embedded} visible onBack={() => setAnywhere(false)} scrollKey="anywhere" title={`Replace ${exercise ? fullName(exercise.name) : "exercise"}`} onClose={cancel} over={looking} background={peek ? PICTURE_WHITE : pictureList()}>
          <SwapBrowser
            exercises={everyExercise(state).filter((e) => e.id !== exerciseId)}
            inIt={taken}
            start={tabOf(exercise)}
            onPick={setPeek}
          />
        </Sheet>
      );
    }
    return (
      <Sheet embedded={embedded} visible onBack={cancel} scrollKey="replacements" title={`Replace ${exercise ? fullName(exercise.name) : "exercise"}`} onClose={cancel} over={looking} background={peek ? PICTURE_WHITE : pictureList()}>
        <View style={{ gap: space.s, paddingTop: space.m }}>
          <Text style={{ color: colors.muted, ...font.small, marginBottom: space.m }}>
            Choose a replacement for future sessions of this workout.
          </Text>
          <ShortList
            // A ladder's in-between steps are reached through its goal.
            ids={[...options, ...library.map((e) => e.id)].filter((id) => id !== exerciseId && !onlyAStep(id))}
            render={(id) => (
              <Choice
                key={id}
                label={moveName(byId(id)!.name)}
                gear={toolOf(id)}
                spoken={fullName(byId(id)!.name)}
                picture={id}
                active={false}
                used={taken.has(id)}
                onPress={() => setPeek(id)}
              />
            )}
          />
          <View style={{ marginTop: space.m }}>
            <AnyExerciseRow onPress={() => setAnywhere(true)} />
          </View>
        </View>
      </Sheet>
    );
  }

  return (
    <Sheet embedded={embedded} visible onBack={close} scrollKey="settings" title={exercise ? fullName(exercise.name) : "Exercise"} closeLabel="Done" onClose={close}>
      <View style={{ gap: space.xxxl, paddingTop: space.m }}>
        <View style={{ flexDirection: "row", gap: space.m }}>
          <Action icon="swap" label="Swap exercise" onPress={() => embedded ? router.push({ pathname: "/plan-editor/replacements", params: { id: workoutId, slot: entry.id } }) : setChoosing(true)} />
          <Action icon="info" label="How to do it" onPress={() => preview(exerciseId)} />
        </View>

        {entry.derive ? null : <WeightField key={exerciseId} exerciseId={exerciseId} />}

        <View style={{ gap: space.m }}>
          <SectionLabel>Sets and reps</SectionLabel>
          <View
            style={{
              borderRadius: radii.card,
              borderCurve: "continuous",
              backgroundColor: colors.surface,
              paddingHorizontal: space.l,
              paddingVertical: space.s,
            }}
          >
            <Setting label="Sets">
              <Step
                icon="minus"
                label="Fewer sets"
                disabled={sets <= SETS_RANGE.min}
                onPress={() => update({ sets: sets - 1 })}
              />
              <Count value={sets} />
              <Step
                icon="plus"
                label="More sets"
                disabled={sets >= SETS_RANGE.max}
                onPress={() => update({ sets: sets + 1 })}
              />
            </Setting>

            {fixedRange ? (
              <Setting label="Reps" last>
                <Text style={{ color: colors.faint, fontSize: font.small.fontSize }}>
                  {repLabel(entry.scheme)}, fast
                </Text>
              </Setting>
            ) : (
              // The ladder climbs from the bottom of the range to the top, then
              // adds weight. Rep ranges share the exercise's latest weight.
              <>
                <Setting label="Fewest reps">
                  <Step
                    icon="minus"
                    label="Lower the bottom of the rep range"
                    disabled={reps.min <= bounds.min}
                    onPress={() => range(reps.min - REP_STEP, reps.max)}
                  />
                  <Count value={reps.min} />
                  <Step
                    icon="plus"
                    label="Raise the bottom of the rep range"
                    disabled={reps.min >= reps.max}
                    onPress={() => range(reps.min + REP_STEP, reps.max)}
                  />
                </Setting>
                <Setting label="Most reps" last>
                  <Step
                    icon="minus"
                    label="Lower the top of the rep range"
                    disabled={reps.max <= reps.min}
                    onPress={() => range(reps.min, reps.max - REP_STEP)}
                  />
                  <Count value={reps.max} />
                  <Step
                    icon="plus"
                    label="Raise the top of the rep range"
                    disabled={reps.max >= bounds.max}
                    onPress={() => range(reps.min, reps.max + REP_STEP)}
                  />
                </Setting>
              </>
            )}
          </View>
          {fixedRange ? null : (
            <Text style={{ color: colors.faint, ...font.caption }}>
              You aim for the lower number first and add reps each time. At the top number, the
              weight goes up and you start low again.
              {own ? ` This one does its best work at ${own.min} to ${own.max} reps, so it stays there.` : ""}
            </Text>
          )}
        </View>

        {/* The exercise's own note: the one the Library edits and the
            workout shows under the name. */}
        <View style={{ gap: space.m }}>
          <SectionLabel>Note</SectionLabel>
          <NoteField key={exerciseId} id={exerciseId} hint="Remember machine settings or technique for next time. Saved for this exercise in every workout." />
        </View>
        <ConfirmRemove
          key={entry.id}
          label="Remove from this workout"
          confirmLabel={`Remove ${exercise ? fullName(exercise.name) : "exercise"}`}
          warning="It leaves this workout only. It stays in the Library and in your history."
          onConfirm={() => {
            setState((s) => removeEntry(s, workoutId, entry.id));
            close();
          }}
        />
      </View>
    </Sheet>
  );
}

/** The two related actions for a lift; removal stays below its settings. */
function Action({ icon, label, onPress }: { icon: "swap" | "info"; label: string; onPress: () => void }) {
  return <Button icon={icon} label={label} kind="secondary" flex={1} onPress={onPress} />;
}


/**
 * One of a list to pick from: an exercise for a slot, a machine, a routine.
 * Drawn by the shared `ChoiceRow`: the picked one says Now, one in use is faded.
 */
function Choice({
  label,
  detail,
  active,
  used = false,
  picture,
  gear,
  spoken,
  onPress,
  onPreview,
}: {
  label: string;
  gear?: Pictured | null;
  spoken?: string;
  detail?: string;
  /** An exercise's id, for its picture at the start of the row. */
  picture?: string;
  active: boolean;
  /** Taken by another slot in the same workout, so not offered. */
  used?: boolean;
  onPress: () => void;
  /** Preview independently, including exercises already used elsewhere. */
  onPreview?: () => void;
}) {
  const choice = (
    <View style={{ flex: onPreview ? 1 : undefined }}>
      <ChoiceRow
        label={label}
        detail={detail}
        picture={picture}
        gear={gear}
        spoken={spoken}
        action={picture ? "forward" : undefined}
        current={active}
        taken={used}
        onPress={() => {
          if (!active) onPress();
        }}
      />
    </View>
  );
  if (!onPreview) return choice;
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
      {choice}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`How to do ${label}`}
        onPress={onPreview}
        style={({ pressed }) => ({
          width: 44,
          height: 44,
          borderRadius: radii.pill,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.raised,
          opacity: pressed ? dimmed.pressed : 1,
        })}
      >
        <Icon name="info" size={22} color={colors.text} />
      </Pressable>
    </View>
  );
}

/** A name typed straight in: a workout's, a routine's. */
export function Field({
  value,
  placeholder,
  size,
  autoFocus,
  onChange,
  onSubmit,
  onFocus,
}: {
  onFocus?: () => void;
  value: string;
  placeholder: string;
  /** The workout's name: the heading of its sheet, set at heading size. */
  size?: "large";
  autoFocus?: boolean;
  onChange: (text: string) => void;
  onSubmit?: () => void;
}) {
  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      onFocus={onFocus}
      placeholder={placeholder}
      placeholderTextColor={colors.faint}
      autoFocus={autoFocus}
      // Opened to be named — a new workout or a copy — the name starts
      // selected, so typing replaces "Push 2" rather than adding to it.
      selectTextOnFocus={autoFocus}
      returnKeyType="done"
      style={{
        minHeight: size ? 64 : 52,
        paddingHorizontal: space.l,
        borderRadius: radii.row,
        backgroundColor: colors.surface,
        color: colors.text,
        fontSize: size ? font.title.fontSize : font.small.fontSize,
        fontWeight: size ? "700" : "600",
      }}
    />
  );
}
