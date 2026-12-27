import { useEffect, useState } from "react";
import { View } from "react-native";
import { Text, TextInput } from "@/components/text";

import { Count, Setting, Step } from "@/components/controls";
import { DragList } from "@/components/drag-list";
import { AddRow, Button, ChoiceRow, ConfirmRemove, UndoLine } from "@/components/buttons";
import { mobilityArt } from "@/components/clay";
import { useMoveSearch } from "@/components/move-search";
import { GuideSheet } from "@/components/guide";
import { hasIllustration } from "@/components/illustration";
import { Field, Part, Row } from "@/components/workout-rows";
import { Segments } from "@/components/segments";
import { SectionLabel, Sheet } from "@/components/sheet";
import { cardBand, cardGround, cardLines, colors, font, kicker, listGround, radii, space, stroke, fonts, TEMPO, touch } from "@/constants/theme";
import { FootPrint } from "@/components/card-pattern";
import {
  HOLD_RANGE,
  HOLD_STEP,
  isSingle,
  singleWith,
  toStep,
  MOBILITY,
  mobilityById,
  pictureOf,
  type MobilityMove,
} from "@/data/conditioning";
import { guideFor } from "@/data/guides";
import { dayName } from "@/lib/day-name";
import {
  addHold,
  chooseRoutine,
  type RoutineWhere,
  canRemoveConditioning,
  editRoutine,
  isCustomConditioning,
  isRoutineEdited,
  moveHold,
  nudgeHold,
  putBack,
  removeConditioning,
  removeHold,
  resetRoutine,
  routineMinutes,
  setHoldSides,
  useSession,
  workoutsUsing,
  type SessionState,
} from "@/store/session";

/**
 * How long a move runs: "45 s", "30 s each side". Always a time. Every move
 * is on the clock, so a time is all there is to say or to set; a move done
 * for reps shows them as a pace beside the clock while you do it.
 */
export const holdLabel = (move: Pick<MobilityMove, "seconds" | "perSide">): string =>
  `${move.seconds} s${move.perSide ? " each side" : ""}`;

/** A change to a routine, by its id: made to the shared one, or to a workout's own copy. */
type Change = (state: SessionState, routineId: string) => SessionState;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "Push", "Push and Pull", "Push, Pull and Legs". */
const listed = (names: string[]): string =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/**
 * A routine, opened from Exercises: made the way a workout is in Plan (see
 * `WorkoutSheet`), so there is one way to edit a list in the app. Its name,
 * ready to type in; its moves in the order they run, each a row you tap to
 * change, hold to move and swipe left to remove, with Undo under the list;
 * "Add" where the list ends; and removing the routine itself at the foot,
 * set apart. Every change saves as it is made, and reaches every workout
 * that uses the routine: the line under the name says which.
 */
export function RoutineSheet({
  routineId,
  naming = false,
  onTakeOut,
  scope,
  onClose,
}: {
  /** Opened from a workout: takes it out of that workout. */
  onTakeOut?: () => void;
  /**
   * The workout it was opened from. A single move's time is kept with that
   * workout, as a lift's sets are; `onNow` is told the id the workout holds
   * afterwards. A routine is one thing wherever it is used: changing it
   * here changes it everywhere (26 December 2026: for two days it asked
   * "this workout or everywhere" and made the workout a copy).
   */
  scope?: { workoutId: string; where: RoutineWhere; onNow: (id: string) => void };
  routineId: string | null;
  /** Just made: the name starts selected, to be typed over. */
  naming?: boolean;
  onClose: () => void;
}) {
  const { state, setState } = useSession();
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [dragging, setDragging] = useState(false);
  // What just happened to the list, said under it; with Undo when a move went.
  const [notice, setNotice] = useState<{ text: string; before?: SessionState; after?: SessionState } | null>(null);
  useEffect(() => {
    setOpen(null);
    setAdding(false);
    setNotice(null);
  }, [routineId]);
  const routine = routineId ? mobilityById(routineId) : undefined;
  if (!routine || !routineId) return <Sheet visible={false} title="" onClose={onClose} />;

  // One move on its own has no list to edit: its settings are the whole of it.
  if (isSingle(routineId)) {
    const move = routine.moves[0];
    // Its time and sides are this workout's, as a lift's sets and reps are: the workout keeps them.
    const keep = (id: string) => {
      if (!scope || id === routineId) return;
      setState((s) => chooseRoutine(s, scope.workoutId, scope.where, id));
      scope.onNow(id);
    };
    return (
      <MoveSheet
        move={move}
        last={!onTakeOut}
        removeLabel="Remove from this workout"
        note="Only in this workout."
        onNudge={(d) => keep(singleWith(routineId, { seconds: Math.max(HOLD_RANGE.min, Math.min(HOLD_RANGE.max, toStep(move.seconds) + HOLD_STEP * d)) }))}
        onSides={(perSide) => keep(singleWith(routineId, { perSide }))}
        onRemove={() => onTakeOut?.()}
        onClose={onClose}
      />
    );
  }

  const builtIn = MOBILITY.some((m) => m.id === routineId);
  const mine = isCustomConditioning(state, routineId);
  const last = routine.moves.length <= 1;
  // Each name once: two plans may both have a Pull day.
  const using = workoutsUsing(state, routineId);
  const usedIn = [...new Set(using.map((w) => dayName(w.name) || "Untitled"))];
  // Opened from a workout: only the others are worth naming. Used there and
  // nowhere else, there is nothing to warn of and nothing is said (until 27
  // December 2026 it said "Used in Push" inside Push).
  const elsewhere = scope ? [...new Set(using.filter((w) => w.id !== scope.workoutId).map((w) => dayName(w.name) || "Untitled"))] : null;
  const opened = routine.moves.find((m) => m.id === open);

  const act = (fn: Change, text?: string) => {
    if (!text) return setState((s) => fn(s, routineId));
    const after = fn(state, routineId);
    setNotice({ text, before: state, after });
    setState(() => after);
  };

  const remove = (move: MobilityMove) => {
    setOpen(null);
    if (last) return setNotice({ text: "A routine needs one move. Add another first." });
    act((s, id) => removeHold(s, id, move.id), `${move.name} removed.`);
  };

  return (
    <Sheet visible full title="Edit routine" closeLabel="Done" scrollEnabled={!dragging} onClose={onClose}>
      <View style={{ gap: space.l, paddingTop: space.xs }}>
        {/* The routine's own card, opened up, as a workout's is in Plan (24 December 2026): its colour with the name typed into it, its moves on the darker band. */}
        <View style={{ borderWidth: stroke.ink, borderColor: TEMPO.ink, borderRadius: radii.corner, overflow: "hidden", backgroundColor: cardGround("mobility") }}>
        <FootPrint family="mobility" color={cardLines("mobility")} />
        <View style={{ gap: space.s, paddingHorizontal: space.m, paddingVertical: space.s }}>
          <Field
            onCard
            value={routine.name}
            placeholder="Name"
            size="large"
            autoFocus={naming}
            onChange={(name) => act((s, id) => editRoutine(s, id, { name }))}
          />
          <View style={{ flexDirection: "row", justifyContent: "space-between", paddingTop: space.s, borderTopWidth: stroke.ink, borderColor: TEMPO.ink }}>
            <Text ui style={{ color: TEMPO.ink, ...kicker }}>{plural(routine.moves.length, "move", "moves")}</Text>
            <Text ui style={{ color: TEMPO.ink, ...kicker }}>{`About ${routineMinutes(routine)} min`}</Text>
          </View>
        </View>

        <View style={{ padding: space.m, backgroundColor: cardBand("mobility") }}>
        <Part label="Moves, in order">
          <DragList
            data={routine.moves}
            keyOf={(m) => m.id}
            gap={8}
            onDragChange={setDragging}
            onMove={(from, to) => {
              setNotice(null);
              act((s, id) => moveHold(s, id, from, to));
            }}
            renderItem={(move, drag) => (
              <Row
                family="mobility"
                gear="stretch"
                picture={hasIllustration(mobilityArt(pictureOf(move))) ? mobilityArt(pictureOf(move)) : undefined}
                title={move.name}
                detail={holdLabel(move)}
                drag={drag}
                onPress={() => setOpen(move.id)}
                onRemove={() => remove(move)}
                a11y={{
                  accessibilityLabel: `${move.name}, ${holdLabel(move)}`,
                  accessibilityHint: "Opens the move to change its time. Swipe left to remove it.",
                  accessibilityActions: [
                    { name: "remove", label: "Remove" },
                    ...(drag.index > 0 ? [{ name: "moveUp", label: "Move up" }] : []),
                    ...(drag.index < drag.count - 1 ? [{ name: "moveDown", label: "Move down" }] : []),
                  ],
                  onAccessibilityAction: (e: { nativeEvent: { actionName: string } }) => {
                    if (e.nativeEvent.actionName === "remove") remove(move);
                    if (e.nativeEvent.actionName === "moveUp") drag.moveBy(-1);
                    if (e.nativeEvent.actionName === "moveDown") drag.moveBy(1);
                  },
                }}
              />
            )}
          />
          {notice && (!notice.after || state === notice.after) ? (
            notice.before ? (
              <UndoLine text={notice.text} onUndo={() => { setState((s) => (s === notice.after ? putBack(notice.before!) : s)); setNotice(null); }} />
            ) : (
              <Text accessibilityLiveRegion="polite" variant="body" style={{ color: colors.text }}>{notice.text}</Text>
            )
          ) : null}
          <AddRow accessibilityLabel="Add a move" onPress={() => setAdding(true)} />
        </Part>
        </View>
        </View>

        {elsewhere ? (
          elsewhere.length ? (
            <Text style={{ color: colors.muted, ...font.caption }}>
              {`Also used in ${listed(elsewhere)}. What you change here changes there too.`}
            </Text>
          ) : null
        ) : (
          <Text style={{ color: colors.muted, ...font.caption }}>
            {usedIn.length
              ? `Used in ${listed(usedIn)}. What you change here changes there too.`
              : "Not in a workout yet. Add it to one in Plan."}
          </Text>
        )}
        {onTakeOut ? <Button label="Take it out of this workout" onPress={onTakeOut} /> : null}

        {/* The routine itself: its own part at the foot, set well apart from
            the moves, as a workout's is. */}
        <View style={{ marginTop: space.l, paddingTop: space.l, gap: space.m, borderTopWidth: stroke.hair, borderTopColor: colors.line }}>
          {builtIn && isRoutineEdited(state, routineId) ? (
            <Button
              label="Put this routine back as it was"
              onPress={() => {
                setNotice(null);
                act((s, id) => resetRoutine(s, id));
              }}
            />
          ) : null}
          <ConfirmRemove
            label={mine ? "Delete this routine" : "Remove this routine"}
            confirmLabel={`${mine ? "Delete" : "Remove"} ${routine.name}`}
            warning={
              mine
                ? `${routine.name} will be deleted for good. Workouts that use it get Klay's usual routine instead.`
                : `${routine.name} leaves your routines, and workouts that use it get Klay's usual routine instead. You can add it again any time, under your routines.`
            }
            disabled={!canRemoveConditioning(state, routineId)}
            reason="The last routine stays, so there is always one to choose."
            onConfirm={() => {
              setState((s) => removeConditioning(s, routineId));
              onClose();
            }}
          />
        </View>
      </View>

      <MoveSheet
        move={opened}
        last={last}
        onNudge={(d) => act((s, id) => nudgeHold(s, id, open!, d))}
        onSides={(perSide) => act((s, id) => setHoldSides(s, id, open!, perSide))}
        onRemove={() => opened && remove(opened)}
        onClose={() => setOpen(null)}
      />
      <AddStretch
        visible={adding}
        inRoutine={new Set(routine.moves.flatMap((m) => (m.stretch ? [m.stretch] : [])))}
        onClose={() => setAdding(false)}
        onAdd={(add) => {
          setAdding(false);
          setNotice(null);
          act((s, id) => addHold(s, id, add));
        }}
      />
    </Sheet>
  );
}

/**
 * One move's settings, as a lift's are in a workout (see `SlotSheet`): how
 * to do it, how long it runs, on one side or both, and out. Only a time: a
 * move done for reps runs on the same clock, and its reps follow the time.
 */
function MoveSheet({
  move,
  last,
  removeLabel = "Remove from this routine",
  note,
  onNudge,
  onSides,
  onRemove,
  onClose,
}: {
  removeLabel?: string;
  /** Said under the time: where a change to it reaches. */
  note?: string;
  move: MobilityMove | undefined;
  /** The routine's only move, which stays. */
  last: boolean;
  onNudge: (direction: 1 | -1) => void;
  onSides: (perSide: boolean) => void;
  onRemove: () => void;
  onClose: () => void;
}) {
  const [guide, setGuide] = useState(false);
  if (!move) return <Sheet visible={false} title="" onClose={onClose} />;
  const picture = pictureOf(move);
  const side = move.perSide ? " each side" : "";

  return (
    <Sheet visible title={move.name} closeLabel="Done" onClose={onClose}>
      <View style={{ gap: space.xl, paddingTop: space.m }}>
        {hasIllustration(picture) || guideFor(picture) ? (
          <Button icon="info" label="How to do it" onPress={() => setGuide(true)} />
        ) : move.cue ? (
          <Text style={{ color: colors.text, ...font.body }}>{move.cue}</Text>
        ) : null}

        <View style={{ gap: space.s }}>
          <SectionLabel>How long</SectionLabel>
          <View
            style={{
              borderRadius: radii.corner,
              borderCurve: "continuous",
              backgroundColor: colors.surface,
              paddingHorizontal: space.m,
              paddingVertical: space.s,
            }}
          >
            <Setting label="Time" last>
              <Step icon="minus" label="Shorter" disabled={move.seconds <= HOLD_RANGE.min} onPress={() => onNudge(-1)} />
              <Count value={`${move.seconds} s`} />
              <Step icon="plus" label="Longer" disabled={move.seconds >= HOLD_RANGE.max} onPress={() => onNudge(1)} />
            </Setting>
          </View>
          <Segments
            options={[
              { value: "once", label: "Once" },
              { value: "each", label: "Each side" },
            ]}
            value={move.perSide ? "each" : "once"}
            onChange={(v) => onSides(v === "each")}
          />
          <Text style={{ color: colors.faint, ...font.caption }}>
            {move.perSide
              ? `${move.seconds} seconds on one side, then ${move.seconds} on the other.`
              : `${move.seconds} seconds on the clock.`}
            {move.reps ? " Slow reps for as long as the clock runs." : ""}
            {note ? ` ${note}` : ""}
          </Text>
        </View>

        <View style={{ gap: space.s }}>
          {removeLabel === "Remove from this routine" || !last ? <Button kind="remove" label={removeLabel} disabled={last} onPress={onRemove} /> : null}
          {last && removeLabel === "Remove from this routine" ? (
            <Text ui variant="caption" style={{ color: colors.faint, textAlign: "center" }}>
              A routine needs one move. Add another first.
            </Text>
          ) : null}
        </View>
      </View>
      <GuideSheet visible={guide} id={picture} picture={mobilityArt(picture)} name={move.name} cue={move.cue} onClose={() => setGuide(false)} />
    </Sheet>
  );
}

/**
 * Every stretch and mobility move, one tap to add: the same rows with
 * pictures as adding an exercise to a workout. One the routine has already
 * says so. At the foot, a move of your own: a name, without picture or guide.
 */
function AddStretch({
  visible,
  inRoutine,
  onClose,
  onAdd,
}: {
  visible: boolean;
  /** Stretches the routine already has. */
  inRoutine: Set<string>;
  onClose: () => void;
  onAdd: (add: { stretch: string } | { name: string }) => void;
}) {
  const [name, setName] = useState("");
  const search = useMoveSearch();
  const submit = () => {
    if (!name.trim()) return;
    search.clear();
    onAdd({ name });
    setName("");
  };

  return (
    <Sheet visible={visible} title="Add a move" onClose={() => { search.clear(); onClose(); }} background={listGround()}>
      <View style={{ gap: space.l, paddingTop: space.m }}>
        {search.controls}
        <View style={{ gap: space.s }}>
          {search.moves.map((s) => (
            <ChoiceRow
              key={s.id}
              family="mobility"
              picture={hasIllustration(s.id) ? s.id : undefined}
              label={s.name}
              detail={holdLabel(s)}
              taken={inRoutine.has(s.id)}
              action="plus"
              accessibilityLabel={inRoutine.has(s.id) ? `${s.name}, already in this routine` : `Add ${s.name}`}
              onPress={() => { search.clear(); onAdd({ stretch: s.id }); }}
            />
          ))}
        </View>

        <View style={{ gap: space.s }}>
          <SectionLabel>A move of your own</SectionLabel>
          <TextInput
            value={name}
            onChangeText={setName}
            onSubmitEditing={submit}
            placeholder="Name of the move"
            accessibilityLabel="Name of the move"
            placeholderTextColor={colors.faint}
            returnKeyType="done"
            style={{
              minHeight: touch.row,
              paddingHorizontal: space.m,
              borderRadius: radii.corner,
              backgroundColor: colors.surface,
              color: colors.text,
              ...font.caption,
              fontFamily: fonts.strong,
            }}
          />
          <Text style={{ color: colors.muted, ...font.caption }}>
            Starts at 45 seconds, with no picture or guide.
          </Text>
          <Button label="Add" disabled={!name.trim()} onPress={submit} />
        </View>
      </View>
    </Sheet>
  );
}
