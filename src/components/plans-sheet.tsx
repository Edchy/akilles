import { fullName } from "@/lib/exercise-name";
import { dayName } from "@/lib/day-name";
import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";

import { KitChooser, kitName, WeightChips } from "@/components/place";
import { ChoiceRow, ConfirmRemove, UndoLine } from "@/components/buttons";
import { Icon } from "@/components/icon";
import { BigButton, OpenRow, SectionLabel, Sheet, TextButton } from "@/components/sheet";
import { Swipe, swipedRecently } from "@/components/swipe";
import { Text, TextInput } from "@/components/text";
import { CLAY_LOOK, colors, fonts, radii, font, space, dimmed } from "@/constants/theme";
import { byId } from "@/data/exercises";
import type { Kit } from "@/data/kit";
import { PLAN_ABOUT, PLAN_IDS, PLAN_NAME, type PlanId } from "@/data/plans";
import { newId } from "@/data/split";
import { TEST_MODE_OFFERED } from "@/store/test-mode";
import {
  canRestore,
  deleteLoop,
  equipmentChanges,
  kitOfLoop,
  plansOf,
  addPlanFrom,
  renameLoop,
  restoreChanges,
  restoreLoop,
  setLoopKit,
  switchLoop,
  useSession,
  type PlanStart,
  type SessionState,
} from "@/store/session";

/**
 * What the sheet shows: the list, one plan, naming a new one, renaming one,
 * or what one is trained with.
 */
type Step =
  | { at: "list" }
  | { at: "plan"; id: string }
  /** A new plan: what there is to train with, and the plan that makes, before it exists. */
  | { at: "new" }
  | { at: "rename"; id: string }
  | { at: "kit"; id: string }
  | { at: "restore"; id: string }
  /** Kettlebell Flow's equipment: only which bells. `use` switches to it after. */
  | { at: "bells"; id: string; use?: boolean };

const isBuiltIn = (id: string): id is PlanId => (PLAN_IDS as string[]).includes(id);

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

/** "Three workouts", "One workout", "No workouts yet". */
const countLine = (n: number) =>
  n === 0 ? "No workouts yet" : `${n === 1 ? "One" : n} workout${n === 1 ? "" : "s"}`;

/**
 * Said first, plainly, whenever a workout is running: it is why switching
 * plan, or changing what the plan in use has, has to wait — and the way back
 * to it, since the tab it was started from is called Workout while it runs.
 */
function InProgress({ what, onGo }: { what: string; onGo: () => void }) {
  return (
    <View style={{ gap: space.m, padding: space.l, borderRadius: radii.row, borderCurve: "continuous", backgroundColor: colors.surface }}>
      <View style={{ gap: space.xs }}>
        <Text style={{ color: colors.text, ...font.body, fontWeight: "600" }}>
          A workout is under way.
        </Text>
        <Text style={{ color: colors.text, ...font.body }}>
          {`Finish it, or end it, and then you can ${what}.`}
        </Text>
      </View>
      <BigButton label="Go to the workout" onPress={onGo} />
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
    <View style={{ gap: space.m, padding: space.l, borderRadius: radii.row, borderCurve: "continuous", backgroundColor: colors.surface }}>
      <SectionLabel>What changes in your workouts</SectionLabel>
      {workouts.map((w) => (
        <View key={w} style={{ gap: space.xs }}>
          <Text style={{ color: colors.text, fontFamily: fonts.display, fontSize: font.heading.fontSize }}>{w}</Text>
          {changes
            .filter((c) => c.workout === w)
            .map((c) => (
              <View key={c.from}>
                <Text style={{ color: colors.text, ...font.body }}>
                  {`${name(c.from)} → ${c.to ? name(c.to) : "left out"}`}
                </Text>
                {c.why ? <Text style={{ color: colors.muted, ...font.small }}>{c.why}</Text> : null}
              </View>
            ))}
        </View>
      ))}
    </View>
  );
}

/**
 * One plan in the list. The one you are on is ink, with "In use" and a tick,
 * so it is found at a glance; the others are cream clay.
 */
function PlanCard({ name, detail, inUse, onPress }: { name: string; detail: string; inUse?: boolean; onPress: () => void }) {
  const ink = inUse ? colors.ink : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}${inUse ? ", the plan you are on" : ""}. ${detail}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: space.m,
        minHeight: 96,
        paddingHorizontal: space.xl,
        paddingVertical: space.l,
        borderRadius: radii.card,
        borderCurve: "continuous",
        backgroundColor: inUse ? colors.text : CLAY_LOOK.well,
        boxShadow: pressed ? CLAY_LOOK.dent : inUse ? CLAY_LOOK.puff : CLAY_LOOK.bump,
        opacity: pressed ? dimmed.pressed : 1,
      })}
    >
      <View style={{ flex: 1, gap: space.xs }}>
        {inUse ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
            <Icon name="check" size={14} color={ink} />
            <Text ui style={{ color: ink, fontSize: font.caption.fontSize, fontWeight: "700" }}>In use</Text>
          </View>
        ) : null}
        <Text style={{ color: ink, fontFamily: fonts.display, ...font.title }}>{name}</Text>
        <Text ui style={{ color: ink, opacity: inUse ? 0.85 : 1, ...font.small }}>{detail}</Text>
      </View>
      <Icon name="open" size={15} color={ink} />
    </Pressable>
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
  // Delete plan is asking "sure?": its own two answers are the only ways on.
  const [deleting, setDeleting] = useState(false);
  const plans = plansOf(state);
  const training = !!state.active;
  const go = (next: Step) => {
    setUndo(null);
    setDeleting(false);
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
      // What the new plan starts as. It is added and, unless a workout is
      // under way, used at once: the plan you were on waits as it was.
      const current = plans.find((p) => p.inUse);
      const make = (start: PlanStart) => {
        const id = newId("plan");
        setState((s) => {
          const added = addPlanFrom(s, id, start);
          return added === s || s.active ? added : switchLoop(added, id);
        });
        if (training) go({ at: "plan", id });
        else close();
      };
      const starts: { start: PlanStart; label: string; detail: string }[] = [
        ...(current && current.workouts.length > 0 ? [{ start: "copy" as const, label: `A copy of ${current.name}`, detail: "The same workouts, with your swaps. Change the copy; this one stays as it is." }] : []),
        // Not the other size of push, pull, legs: the one picked in the first
        // run is the one you have (said 17 December 2026). A copy is how it is tried bigger or smaller.
        { start: "home", label: "Home", detail: "Two full-body workouts that take turns. No equipment needed." },
        // The owner's own: only where test mode is offered (Expo Go, the Mac), not in the published web app.
        ...(TEST_MODE_OFFERED ? [{ start: "home_bell" as const, label: "Home with Kettlebell Flow", detail: "Kettlebell Flow and a bodyweight day. Only you see this one." }] : []),
        { start: "empty", label: "Empty", detail: "Nothing in it. Add your own workouts." },
      ];
      return (
        <View style={{ gap: space.l, paddingTop: space.s }}>
          <Text style={{ color: colors.text, ...font.lead }}>
            What should it start as? Your weights and history are the same in every plan.
          </Text>
          <View style={{ gap: space.s }}>
            {starts.map((c) => (
              <ChoiceRow key={c.start} label={c.label} detail={c.detail} action="forward" onPress={() => make(c.start)} />
            ))}
          </View>
          <TextButton label="Cancel" onPress={() => go({ at: "list" })} />
        </View>
      );
    }

    if (step.at === "rename") {
      const save = () => {
        if (!name.trim()) return;
        setState((s) => renameLoop(s, step.id, name));
        go({ at: "plan", id: step.id });
      };
      return (
        <View style={{ gap: space.xl, paddingTop: space.s }}>
          <Text style={{ color: colors.text, ...font.lead }}>A new name for this plan.</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            autoFocus
            accessibilityLabel="Plan name"
            selectionColor={colors.text}
            returnKeyType="done"
            onSubmitEditing={save}
            style={{
              minHeight: 52,
              paddingHorizontal: space.l,
              borderRadius: radii.row,
              backgroundColor: colors.surface,
              color: colors.text,
              fontSize: font.lead.fontSize,
            }}
          />
          <BigButton label="Save" disabled={!name.trim()} onPress={save} />
          <TextButton label="Cancel" onPress={() => go({ at: "plan", id: step.id })} />
        </View>
      );
    }

    if (step.at === "kit") {
      const inUse = plans.find((p) => p.id === step.id)?.inUse;
      const save = () => {
        setState((s) => setLoopKit(s, step.id, kit));
        go({ at: "plan", id: step.id });
      };
      return (
        <View style={{ gap: space.xl, paddingTop: space.s }}>
          {inUse && training ? <InProgress onGo={toWorkout} what="change what this plan has" /> : null}
          <Text style={{ color: colors.text, ...font.lead }}>
            What will you train with? Klay picks exercises you can do with it, and the Library shows only those.
          </Text>
          <KitChooser kit={kit} onChange={setKit} />
          <Changes planId={step.id} kit={kit} />
          <BigButton label="Save" disabled={inUse && training} onPress={save} />
          <TextButton label="Cancel" onPress={() => go({ at: "plan", id: step.id })} />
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
        <View style={{ gap: space.xl, paddingTop: space.s }}>
          {blocked ? <InProgress onGo={toWorkout} what={step.use ? "switch plan" : "change what this plan has"} /> : null}
          <Text style={{ color: colors.text, ...font.heading, fontWeight: "700" }}>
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
          <BigButton
            label={step.use ? "Use this plan" : "Save"}
            disabled={blocked}
            onPress={() => {
              const kit = bellKit(bells, pairs);
              if (step.use) {
                setState((s) => switchLoop(setLoopKit(s, plan.id, kit), plan.id));
                close();
              } else {
                setState((s) => setLoopKit(s, plan.id, kit));
                go({ at: "plan", id: plan.id });
              }
            }}
          />
          <TextButton label="Back" onPress={() => go({ at: "plan", id: plan.id })} />
        </View>
      );
    }

    if (step.at === "restore") {
      const plan = plans.find((p) => p.id === step.id);
      if (!plan) return null;
      const blocked = plan.inUse && training;
      const changes = restoreChanges(state, plan.id);
      return (
        <View style={{ gap: space.xl, paddingTop: space.s }}>
          {blocked ? <InProgress onGo={toWorkout} what="restore this plan" /> : null}
          <Text style={{ color: colors.text, ...font.heading, fontWeight: "700" }}>
            Restore {plan.name} to how Klay made it?
          </Text>
          <Text style={{ color: colors.text, ...font.body }}>
            Your changes to its workouts go. Your weights, your history and its equipment stay
            {plan.id === "ppl" ? ", and so does everything it has grown" : ""}.
          </Text>
          {changes.length > 0 ? (
            <View style={{ gap: space.m, padding: space.l, borderRadius: radii.row, borderCurve: "continuous", backgroundColor: colors.surface }}>
              <SectionLabel>What changes</SectionLabel>
              {changes.map((c, i) => (
                <View key={i} style={{ gap: space.xxs }}>
                  <Text style={{ color: colors.text, fontFamily: fonts.display, fontSize: font.heading.fontSize }}>{c.workout}</Text>
                  <Text style={{ color: colors.text, ...font.body }}>{fullName(c.what)}</Text>
                </View>
              ))}
            </View>
          ) : null}
          <BigButton
            label="Restore plan"
            disabled={blocked}
            onPress={() => {
              setState((s) => restoreLoop(s, plan.id));
              go({ at: "plan", id: plan.id });
            }}
          />
          <TextButton label="Cancel" onPress={() => go({ at: "plan", id: plan.id })} />
        </View>
      );
    }

    if (step.at === "plan") {
      const plan = plans.find((p) => p.id === step.id);
      if (!plan) return null;
      return (
        <View style={{ gap: space.xl, paddingTop: space.s }}>
          {!plan.inUse && training ? <InProgress onGo={toWorkout} what="switch plan" /> : null}
          <Text style={{ color: colors.text, fontFamily: fonts.display, fontSize: font.title.fontSize }}>{plan.name}</Text>
          <Text style={{ color: colors.text, ...font.lead }}>
            {plan.inUse
              ? "The plan you are on. Its workouts are the ones on Today and Plan."
              : plan.workouts.length === 0
                ? "Nothing in it yet. Use it, then add its workouts on Plan."
                : "Use it and its workouts take over on Today and Plan, where it left off. The plan you are on waits exactly as it is. Your weights and history stay the same in every plan."}
          </Text>
          {plan.inUse ? null : (
            <BigButton
              label="Use this plan"
              disabled={training}
              onPress={() => {
                // A kettlebell plan still set to a full gym has not been told your bells.
                if (bellsOnly(plan.id) && !kitOfLoop(state, plan.id)) {
                  setBells([]);
                  setPairs([]);
                  go({ at: "bells", id: plan.id, use: true });
                  return;
                }
                setState((s) => switchLoop(s, plan.id));
                close();
              }}
            />
          )}
          <OpenRow
            title="Equipment"
            detail={equipmentLine(kitOfLoop(state, plan.id), plan.id)}
            onPress={() => {
              const kit = kitOfLoop(state, plan.id);
              if (bellsOnly(plan.id)) {
                setBells(kit?.weights?.kettlebell ?? []);
                setPairs(kit?.pairs ?? []);
                go({ at: "bells", id: plan.id });
                return;
              }
              setKit(kit);
              go({ at: "kit", id: plan.id });
            }}
          />
          <OpenRow
            title="Rename"
            onPress={() => {
              setName(plan.name);
              go({ at: "rename", id: plan.id });
            }}
          />
          {canRestore(state, plan.id) ? (
            <OpenRow
              title="Restore to original"
              detail="Undo your changes to its workouts. Your weights stay."
              onPress={() => go({ at: "restore", id: plan.id })}
            />
          ) : null}
          {plan.inUse ? null : (
            <ConfirmRemove
              key={plan.id}
              label="Delete plan"
              onAsking={setDeleting}
              warning={
                plan.workouts.length === 0
                  ? "This plan goes for good."
                  : "This plan and its workouts go for good. What you lifted in them stays in your history."
              }
              onConfirm={() => {
                setState((s) => deleteLoop(s, plan.id));
                go({ at: "list" });
              }}
            />
          )}
          {/* Not beside Delete and Keep it: three ways out of one question read as a muddle. */}
          {deleting ? null : <TextButton label="Back" onPress={() => go({ at: "list" })} />}
        </View>
      );
    }

    const current = plans.find((p) => p.inUse);
    const others = plans.filter((p) => !p.inUse);
    const about = (p: (typeof plans)[number]) =>
      `${isBuiltIn(p.id) && p.name === PLAN_NAME[p.id] ? PLAN_ABOUT[p.id] : `${countLine(p.workouts.length)}.`} ${equipmentLine(kitOfLoop(state, p.id), p.id)}.`;
    return (
      <View style={{ gap: space.m, paddingTop: space.s }}>
        {training ? <InProgress onGo={toWorkout} what="switch plan" /> : null}
        {current ? (
          <>
            <SectionLabel>The plan you are on</SectionLabel>
            <PlanCard name={current.name} detail={about(current)} inUse onPress={() => go({ at: "plan", id: current.id })} />
          </>
        ) : null}
        {others.length > 0 ? (
          <>
            <View style={{ height: 12 }} />
            <SectionLabel>Your other plans</SectionLabel>
            {others.map((p) => (
              <Swipe
                key={p.id}
                radius={radii.card}
                actions={[
                  {
                    label: "Delete",
                    destructive: true,
                    onPress: () => {
                      const before = state;
                      setState((s) => deleteLoop(s, p.id));
                      setUndo({ name: p.name, before });
                    },
                  },
                ]}
              >
                {/* A swipe that ends on the card is not a tap on it. */}
                <PlanCard name={p.name} detail={about(p)} onPress={() => { if (!swipedRecently()) go({ at: "plan", id: p.id }); }} />
              </Swipe>
            ))}
          </>
        ) : null}
        {undo ? (
          <UndoLine
            text={`${undo.name} deleted.`}
            onUndo={() => {
              const back = undo.before;
              setState(() => back);
              setUndo(null);
            }}
          />
        ) : others.length > 0 ? (
          <Text style={{ color: colors.muted, ...font.small }}>Swipe a plan to the left to delete it.</Text>
        ) : null}
        <View style={{ height: 8 }} />
        {/* Not a plan: an outline with a +, so it never reads as one. */}
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Another plan, without losing this one"
          onPress={() => go({ at: "new" })}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: space.m,
            minHeight: 64,
            borderRadius: radii.card,
            borderCurve: "continuous",
            borderWidth: 2,
            borderStyle: "dashed",
            borderColor: colors.muted,
            opacity: pressed ? dimmed.pressedText : 1,
          })}
        >
          <Icon name="plus" size={18} color={colors.text} />
          <Text ui style={{ color: colors.text, fontSize: font.body.fontSize, fontWeight: "700" }}>New plan</Text>
        </Pressable>
      </View>
    );
  })();

  return (
    <Sheet visible={visible} title="Your plans" closeLabel="Done" onClose={close}>
      {body}
    </Sheet>
  );
}
