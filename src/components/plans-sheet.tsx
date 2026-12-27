import { fullName } from "@/lib/exercise-name";
import { dayName } from "@/lib/day-name";
import { useState, type PropsWithChildren } from "react";
import Animated, { FadeInDown, FadeOut, LinearTransition } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { KitChooser, kitName, WeightChips } from "@/components/place";
import { AddRow, ConfirmRemove, UndoLine, Button, LinkButton } from "@/components/buttons";
import { Icon } from "@/components/icon";
import { Lane } from "@/components/lane";
import { OpenRow, SectionLabel, Sheet } from "@/components/sheet";
import { Swipe, swipedRecently } from "@/components/swipe";
import { Text, TextInput } from "@/components/text";
import { cardGround, colors, fonts, kicker, radii, font, space, stroke, dimmed, iconSize, touch } from "@/constants/theme";
import { duration, easeOut } from "@/constants/motion";
import type { Family } from "@/data/families";
import { byId } from "@/data/exercises";
import type { Kit } from "@/data/kit";
import { newId } from "@/data/split";
import {
  canRestore,
  deleteLoop,
  FIRST_LOOP,
  loopInUse,
  equipmentChanges,
  kitOfLoop,
  plansOf,
  newLoop,
  renameLoop,
  restoreChanges,
  restoreLoop,
  setLoopKit,
  switchLoop,
  useSession,
  workoutFamily,
  type SessionState,
} from "@/store/session";

/**
 * What the sheet shows: the list, one plan, naming a new one, renaming one,
 * or what one is trained with.
 */
type Step =
  | { at: "list" }
  /** A new plan: what there is to train with, and the plan that makes, before it exists. */
  | { at: "new" }
  | { at: "kit"; id: string }
  | { at: "restore"; id: string }
  /** Kettlebell Flow's equipment: only which bells. `use` switches to it after. */
  | { at: "bells"; id: string; use?: boolean };

/**
 * Plans that are kettlebells by definition — Kettlebell Flow, and Glutes at
 * home with your own weight beside them: they ask only which bells, never gym.
 */
const BELL_PLANS: string[] = ["kettlebell_flow", "glutes_home"];
const bellsOnly = (id: string) => BELL_PLANS.includes(id);

/** Kettlebell Flow's kit: kettlebells, which ones, and which you have two of. */
const bellKit = (bells: number[], pairs: number[]): Kit => ({
  gear: ["kettlebell"],
  ...(bells.length ? { weights: { kettlebell: bells }, pairs } : {}),
});

/** What a plan is trained with, in a few words — Kettlebell Flow before it is told says so. */
const equipmentLine = (kit: Kit | undefined, id: string) =>
  bellsOnly(id) && !kit ? "Kettlebells: choose which ones you have" : kitName(kit);

/** Delete a plan; from the one in use, back to the plan everyone starts on first. */
const remove = (s: SessionState, id: string): SessionState =>
  deleteLoop(loopInUse(s) === id ? switchLoop(s, FIRST_LOOP) : s, id);

/** "Three workouts", "One workout", "No workouts yet". */
const countLine = (n: number) =>
  n === 0 ? "No workouts yet" : `${["", "One", "Two", "Three", "Four", "Five", "Six", "Seven"][n] ?? n} workout${n === 1 ? "" : "s"}`;

/**
 * Said first, plainly, whenever a workout is running: it is why switching
 * plan, or changing what the plan in use has, has to wait — and the way back
 * to it, since the tab it was started from is called Workout while it runs.
 */
function InProgress({ what, onGo }: { what: string; onGo: () => void }) {
  return (
    <View style={{ gap: space.s, padding: space.m, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.surface }}>
      <View style={{ gap: space.xs }}>
        <Text style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>
          A workout is under way.
        </Text>
        <Text style={{ color: colors.text, ...font.body }}>
          {`Finish it, or end it, and then you can ${what}.`}
        </Text>
      </View>
      <Button kind="primary" label="Go to the workout" onPress={onGo} />
    </View>
  );
}

/**
 * What the equipment on screen would change in the plan's workouts, before
 * it is saved, so nothing is swapped without your seeing it: each workout,
 * then each exercise that gives way and what takes its place.
 */
function Changes({ planId, kit }: { planId: string; kit: Kit | undefined }) {
  const { state } = useSession();
  const changes = equipmentChanges(state, planId, kit);
  if (changes.length === 0) return null;
  const workouts = [...new Set(changes.map((c) => c.workout))];
  const name = (id: string) => fullName(byId(id)?.name ?? id);
  return (
    <View style={{ gap: space.s, padding: space.m, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.surface }}>
      <SectionLabel>What changes in your workouts</SectionLabel>
      {workouts.map((w) => (
        <View key={w} style={{ gap: space.xs }}>
          <Text style={{ color: colors.text, fontFamily: fonts.display, ...font.heading }}>{w}</Text>
          {changes
            .filter((c) => c.workout === w)
            .map((c) => (
              <View key={c.from}>
                <Text style={{ color: colors.text, ...font.body }}>
                  {`${name(c.from)} → ${c.to ? name(c.to) : "left out"}`}
                </Text>
                {c.why ? <Text style={{ color: colors.muted, ...font.caption }}>{c.why}</Text> : null}
              </View>
            ))}
        </View>
      ))}
    </View>
  );
}

/** The lines under one that opens or shuts move to make room, not jump. */
const MAKE_ROOM = LinearTransition.duration(duration.base).easing(easeOut);

/**
 * A plan's name, typed where it stands: its options open and there it is,
 * saved when the keyboard's Done is pressed or the field is left (renaming
 * was a page of its own). Left blank, it goes back to what it was.
 */
function NameField({ name, onSave }: { name: string; onSave: (name: string) => void }) {
  const [text, setText] = useState(name);
  const save = () => {
    const next = text.trim();
    if (next && next !== name) onSave(next);
    else setText(name);
  };
  return (
    <View style={{ gap: space.xs }}>
      <Text ui style={{ color: colors.muted, ...kicker }}>Name</Text>
      <TextInput
        value={text}
        onChangeText={setText}
        accessibilityLabel="Plan name"
        autoCapitalize="words"
        selectionColor={colors.text}
        returnKeyType="done"
        onSubmitEditing={save}
        onBlur={save}
        style={{
          minHeight: touch.row,
          paddingHorizontal: space.m,
          borderRadius: radii.corner,
          borderCurve: "continuous",
          backgroundColor: colors.surface,
          color: colors.text,
          ...font.body,
          fontFamily: fonts.strong,
        }}
      />
    </View>
  );
}

/** How many of a plan's workouts are drawn as stripes; the rest are a number. */
const STRIPES = 5;

/** A mark's size in a plan's line: the tick, the ring, and how tall a stripe stands. */
const MARK = iconSize.l;

/**
 * One plan in the list: a ruled line, not a block (27 December 2026; it was
 * a block of ink for the plan in use and grey ones for the rest, a heading
 * over each group). A tick says which you are on, a ring that another can be
 * picked; the name big; and at the end its workouts as stripes in their own
 * colours, so a plan is known by them. A tap uses the plan; the ⋯ opens
 * its options under it, where it stands (rename, delete).
 */
function PlanLine({ name, detail, families, inUse, blocked, open, onPress, onMore, children }: PropsWithChildren<{
  name: string;
  detail: string;
  /** Each workout's family, in turn. */
  families: Family[];
  inUse: boolean;
  /** A workout is under way: another plan can't be picked yet. */
  blocked: boolean;
  /** Its options are showing under it. */
  open: boolean;
  onPress: () => void;
  onMore: () => void;
}>) {
  const off = blocked && !inUse;
  return (
    <View style={{ backgroundColor: colors.bg, borderTopWidth: stroke.ink, borderTopColor: colors.text }}>
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: touch.button }}>
      <Pressable
        accessibilityRole="button"
        aria-selected={inUse}
        aria-disabled={off}
        accessibilityLabel={`${name}${inUse ? ", the plan you are on" : ""}. ${detail}`}
        accessibilityHint={inUse ? undefined : "Uses this plan."}
        disabled={off}
        onPress={onPress}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          gap: space.m,
          paddingVertical: space.m,
          opacity: off ? dimmed.disabled : pressed ? dimmed.pressed : 1,
        })}
      >
        <View
          style={{
            width: MARK,
            height: MARK,
            borderRadius: radii.pill,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: inUse ? colors.text : undefined,
            borderWidth: inUse ? 0 : stroke.ink,
            borderColor: colors.text,
          }}
        >
          {inUse ? <Icon name="check" size={iconSize.s} color={colors.bg} /> : null}
        </View>
        <View style={{ flex: 1, gap: space.xs }}>
          <Text style={{ color: colors.text, fontFamily: fonts.display, ...font.title, lineHeight: font.title.fontSize }}>{name}</Text>
          <Text ui style={{ color: colors.muted, ...kicker }}>{detail}</Text>
        </View>
        {families.length ? (
          // Never more than a handful, and never squeezed: a long plan's first
          // few and how many more (seven of them pushed the words under the
          // name onto two lines; twenty would have left the name no room).
          <View style={{ flexShrink: 0, flexDirection: "row", alignItems: "center", gap: space.xs, paddingHorizontal: space.xs }}>
            {families.slice(0, STRIPES).map((f, i) => (
              <Lane key={i} color={cardGround(f)} line={colors.text} style={{ width: space.m - space.xs, height: MARK }} />
            ))}
            {families.length > STRIPES ? <Text ui style={{ color: colors.text, ...kicker, marginLeft: space.xs }}>{`+${families.length - STRIPES}`}</Text> : null}
          </View>
        ) : null}
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Options for ${name}`}
        aria-expanded={open}
        onPress={onMore}
        hitSlop={space.xs}
        style={({ pressed }) => ({ width: touch.min, height: touch.min, alignItems: "flex-end", justifyContent: "center", opacity: pressed ? dimmed.pressed : 1 })}
      >
        <Icon name={open ? "close" : "more"} size={iconSize.l} color={colors.text} />
      </Pressable>
    </View>
    {/* Its options, under its own name, the other plans still in view (they were a page of their own). */}
    {open ? (
      <Animated.View entering={FadeInDown.duration(duration.base).easing(easeOut)} exiting={FadeOut.duration(duration.press)} style={{ gap: space.m, paddingBottom: space.m }}>
        {children}
      </Animated.View>
    ) : null}
    </View>
  );
}

/**
 * Your plans, from the name at the top of Plan: which one you are on, and
 * the others waiting. Pick one to use it, say what it is trained with,
 * rename it or delete it; add a new one, as a copy of yours, one of Klay's
 * or empty. A plan you leave waits exactly as it was, so a new one is the
 * way to try something without losing what you have. (From 16 to 17
 * December 2026 there was no list: Gym and Home, and three gym sizes.)
 */
export function PlansSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { state, setState } = useSession();
  const [step, setStep] = useState<Step>({ at: "list" });
  const [name, setName] = useState("");
  const [kit, setKit] = useState<Kit | undefined>(undefined);
  const [bells, setBells] = useState<number[]>([]);
  const [pairs, setPairs] = useState<number[]>([]);
  // A plan swiped away, held so it can be put back with Undo.
  const [undo, setUndo] = useState<{ name: string; before: SessionState } | null>(null);
  // The plan whose options are showing under it.
  const [open, setOpen] = useState<string | null>(null);
  const plans = plansOf(state);
  const training = !!state.active;
  const go = (next: Step) => {
    setUndo(null);
    setOpen(null);
    setStep(next);
  };
  const close = () => {
    go({ at: "list" });
    onClose();
  };
  const router = useRouter();
  const toWorkout = () => {
    close();
    router.push("/workout");
  };

  const body = (() => {
    if (step.at === "new") {
      // A new plan is a name and nothing else: it starts empty, and its
      // workouts are added on Plan, where you land. It is used at once
      // unless a workout is under way; the plan you were on waits as it was.
      // (Until 27 December 2026 this asked what it should start as: a copy,
      // Home, Empty, and for a while Simple or Advanced.)
      const make = () => {
        const id = newId("plan");
        setState((s) => {
          const added = newLoop(s, id, name);
          return added === s || s.active ? added : switchLoop(added, id);
        });
        if (training) go({ at: "list" });
        else close();
      };
      // The name first, big, on a line of ink, as a plan's name stands in
      // the list; then what plans are for, in two short lines.
      const point = (lead: string, rest: string) => (
        <Text style={{ color: colors.text, ...font.body }}>
          <Text style={{ fontFamily: fonts.strong }}>{lead}</Text>
          {` ${rest}`}
        </Text>
      );
      return (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          <TextInput
            value={name}
            onChangeText={setName}
            autoFocus
            autoCapitalize="words"
            accessibilityLabel="Plan name"
            placeholder="Name your plan"
            placeholderTextColor={colors.muted}
            selectionColor={colors.text}
            returnKeyType="done"
            onSubmitEditing={() => { if (name.trim()) make(); }}
            style={{
              minHeight: touch.row,
              paddingBottom: space.s,
              borderBottomWidth: stroke.ink,
              borderBottomColor: colors.text,
              color: colors.text,
              ...font.title,
              fontFamily: fonts.strong,
            }}
          />
          <View style={{ gap: space.s }}>
            {point("Several plans, one in use.", "Make one for another place or another goal.")}
            {point("Nothing is lost.", "The plan you leave waits as it was, and your weights and history are the same in every plan.")}
          </View>
          <View style={{ gap: space.s }}>
            <Button kind="primary" size="large" label="Create plan" disabled={!name.trim()} onPress={make} />
            <Text style={{ color: colors.muted, ...font.caption, textAlign: "center" }}>
              It starts empty. You add its workouts next.
            </Text>
          </View>
        </View>
      );
    }

    if (step.at === "kit") {
      const inUse = plans.find((p) => p.id === step.id)?.inUse;
      const save = () => {
        setState((s) => setLoopKit(s, step.id, kit));
        go({ at: "list" });
      };
      return (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          {inUse && training ? <InProgress onGo={toWorkout} what="change what this plan has" /> : null}
          <Text style={{ color: colors.text, ...font.body }}>
            What will you train with? Klay picks exercises you can do with it, and the Library shows only those.
          </Text>
          <KitChooser kit={kit} onChange={setKit} />
          <Changes planId={step.id} kit={kit} />
          <Button kind="primary" label="Save" disabled={inUse && training} onPress={save} />
          <LinkButton kind="quiet" label="Cancel" onPress={() => go({ at: "list" })} />
        </View>
      );
    }

    // Kettlebell Flow is built round your own bells: which ones decides every
    // weight it gives you and every step up, so it asks before it starts.
    if (step.at === "bells") {
      const plan = plans.find((p) => p.id === step.id);
      if (!plan) return null;
      // Changing the bells of the plan in use waits for the workout to end, as any equipment does.
      const blocked = training && (step.use || plan.inUse);
      return (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          {blocked ? <InProgress onGo={toWorkout} what={step.use ? "switch plan" : "change what this plan has"} /> : null}
          <Text style={{ color: colors.text, ...font.heading, fontFamily: fonts.strong }}>
            Which kettlebells do you have?
          </Text>
          <Text style={{ color: colors.text, ...font.body }}>
            Tap each one. Klay only gives you weights you own, and adds reps before each step up to a heavier one.
          </Text>
          <WeightChips
            load="kettlebell"
            chosen={bells}
            onChange={(list) => {
              setBells(list);
              setPairs((p) => p.filter((w) => list.includes(w)));
            }}
            pairs={pairs}
            onPairs={setPairs}
            bare
          />
          <Changes planId={plan.id} kit={bellKit(bells, pairs)} />
          <Button kind="primary"
            label={step.use ? "Use this plan" : "Save"}
            disabled={blocked}
            onPress={() => {
              const kit = bellKit(bells, pairs);
              if (step.use) {
                setState((s) => switchLoop(setLoopKit(s, plan.id, kit), plan.id));
                close();
              } else {
                setState((s) => setLoopKit(s, plan.id, kit));
                go({ at: "list" });
              }
            }}
          />
          <LinkButton kind="quiet" label="Back" onPress={() => go({ at: "list" })} />
        </View>
      );
    }

    if (step.at === "restore") {
      const plan = plans.find((p) => p.id === step.id);
      if (!plan) return null;
      const blocked = plan.inUse && training;
      const changes = restoreChanges(state, plan.id);
      return (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          {blocked ? <InProgress onGo={toWorkout} what="restore this plan" /> : null}
          <Text style={{ color: colors.text, ...font.heading, fontFamily: fonts.strong }}>
            Restore {plan.name} to how Klay made it?
          </Text>
          <Text style={{ color: colors.text, ...font.body }}>
            Your changes to its workouts go. Your weights, your history and its equipment stay
            {plan.id === "ppl" ? ", and so does everything it has grown" : ""}.
          </Text>
          {changes.length > 0 ? (
            <View style={{ gap: space.s, padding: space.m, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.surface }}>
              <SectionLabel>What changes</SectionLabel>
              {changes.map((c, i) => (
                <View key={i} style={{ gap: space.xs }}>
                  <Text style={{ color: colors.text, fontFamily: fonts.display, ...font.heading }}>{c.workout}</Text>
                  <Text style={{ color: colors.text, ...font.body }}>{fullName(c.what)}</Text>
                </View>
              ))}
            </View>
          ) : null}
          <Button kind="primary"
            label="Restore plan"
            disabled={blocked}
            onPress={() => {
              setState((s) => restoreLoop(s, plan.id));
              go({ at: "list" });
            }}
          />
          <LinkButton kind="quiet" label="Cancel" onPress={() => go({ at: "list" })} />
        </View>
      );
    }

    const about = (p: (typeof plans)[number]) =>
      [countLine(p.workouts.length), kitOfLoop(state, p.id) || bellsOnly(p.id) ? equipmentLine(kitOfLoop(state, p.id), p.id) : ""].filter(Boolean).join(" · ");
    // A tap uses the plan and the drawer closes (it opened a page with Use
    // this plan on it: two taps and a read to switch). The one in use just closes.
    const use = (p: (typeof plans)[number]) => {
      if (swipedRecently()) return;
      if (p.inUse) return close();
      // A kettlebell plan still set to a full gym has not been told your bells.
      if (bellsOnly(p.id) && !kitOfLoop(state, p.id)) {
        setBells([]);
        setPairs([]);
        return go({ at: "bells", id: p.id, use: true });
      }
      setState((s) => switchLoop(s, p.id));
      close();
    };
    const line = (p: (typeof plans)[number]) => (
      <PlanLine
        name={p.name}
        detail={about(p)}
        families={p.workouts.map((w) => workoutFamily(state, w))}
        inUse={p.inUse}
        blocked={training}
        onPress={() => use(p)}
        open={open === p.id}
        onMore={() => { setUndo(null); setOpen((o) => (o === p.id ? null : p.id)); }}
      >
        <NameField name={p.name} onSave={(n) => setState((s) => renameLoop(s, p.id, n))} />
        {kitOfLoop(state, p.id) || bellsOnly(p.id) ? (
          <OpenRow
            title="Equipment"
            detail={equipmentLine(kitOfLoop(state, p.id), p.id)}
            onPress={() => {
              const kit = kitOfLoop(state, p.id);
              if (bellsOnly(p.id)) {
                setBells(kit?.weights?.kettlebell ?? []);
                setPairs(kit?.pairs ?? []);
                return go({ at: "bells", id: p.id });
              }
              setKit(kit);
              go({ at: "kit", id: p.id });
            }}
          />
        ) : null}
        {canRestore(state, p.id) ? <Button label="Restore to original" onPress={() => go({ at: "restore", id: p.id })} /> : null}
        {p.id === FIRST_LOOP ? (
          <Text style={{ color: colors.muted, ...font.caption }}>This is the plan Klay starts everyone on. It stays, so it can't be deleted.</Text>
        ) : (
          <ConfirmRemove
            key={p.id}
            label="Delete plan"
            question={`Delete ${p.name}?`}
            confirmLabel="Delete it"
            disabled={p.inUse && training}
            reason="A workout is under way. Finish it first."
            warning={`${p.workouts.length === 0 ? "This plan goes for good." : "This plan and its workouts go for good. What you lifted in them stays in your history."}${p.inUse ? " You go back to Gym Plan One." : ""}`}
            onConfirm={() => { setOpen(null); setState((s) => remove(s, p.id)); }}
          />
        )}
      </PlanLine>
    );
    return (
      <View style={{ gap: space.m, paddingTop: space.s }}>
        {training ? <InProgress onGo={toWorkout} what="switch plan" /> : null}
        {/* One label: a line of ink over each plan, and one to close it. */}
        <View style={{ borderBottomWidth: stroke.ink, borderBottomColor: colors.text }}>
          {plans.map((p) =>
            // Every plan of your own swipes away, the one in use too (you go back to Gym Plan One).
            p.id === FIRST_LOOP ? (
              <Animated.View key={p.id} layout={MAKE_ROOM}>{line(p)}</Animated.View>
            ) : (
              <Animated.View key={p.id} layout={MAKE_ROOM}>
              <Swipe
                ground={colors.bg}
                radius={radii.hair}
                disabled={open === p.id || (p.inUse && training)}
                actions={[
                  {
                    label: "Delete",
                    destructive: true,
                    onPress: () => {
                      const before = state;
                      setState((s) => remove(s, p.id));
                      setUndo({ name: p.name, before });
                    },
                  },
                ]}
              >
                {line(p)}
              </Swipe>
              </Animated.View>
            ),
          )}
        </View>
        {undo ? (
          <UndoLine
            text={`${undo.name} deleted.`}
            onUndo={() => {
              const back = undo.before;
              setState(() => back);
              setUndo(null);
            }}
          />
        ) : plans.length > 1 && !training ? (
          <Text style={{ color: colors.muted, ...font.caption }}>Tap a plan to use it. Swipe one of your own to the left to delete it.</Text>
        ) : null}
      </View>
    );
  })();

  return (
    <Sheet visible={visible} title={step.at === "new" ? "New plan" : "Your plans"}
      // Naming a new plan, the way out is back to the list: the drawer's own back arrow.
      closeLabel="Done" onClose={close} onBack={step.at === "new" ? () => go({ at: "list" }) : undefined}
      // Where the list ends: not a plan, so an outline with a +, by the thumb.
      foot={step.at === "list" ? <AddRow label="New plan" onPress={() => { setName(""); go({ at: "new" }); }} /> : undefined}>
      {body}
    </Sheet>
  );
}
