import type { Exercise } from "@/data/exercises";

/**
 * Explicit relationships for discovery and first-use estimates. IDs, not editable
 * names, identify a movement. These are product heuristics, not validated strength
 * conversions. Separate variants always retain their own training records.
 *
 * Same variant: changing equipment. Same group: related movement, weaker evidence.
 * Machines deliberately have variants of their own: stack numbers are not a
 * transferable measure of free-weight strength.
 */
const GROUPS: Record<string, Record<string, string[]>> = {
  chest_press: {
    flat: ["bench", "db_bench"], incline: ["incline_bench", "incline_db_press"],
    floor: ["db_floor_press", "kb_floor_press"], decline: ["decline_bench"],
    close_grip: ["close_grip_bench"], smith_flat: ["smith_bench"],
    smith_incline: ["smith_incline_press"], machine_flat: ["machine_chest"],
    machine_incline: ["incline_machine_press"],
  },
  overhead_press: {
    standing: ["ohp"], dumbbell: ["db_shoulder", "kb_press", "double_kb_press"],
    arnold: ["arnold_press"], machine: ["machine_shoulder"], smith: ["smith_shoulder_press"],
  },
  chest_fly: { dumbbell: ["db_fly"], incline: ["incline_db_fly"], cable: ["cable_fly"], crossover: ["cable_crossover"], machine: ["pec_deck"] },
  row: {
    bent_over: ["bb_row", "db_bent_over_row"], supported_single_arm: ["db_row", "kb_row"],
    cable: ["cable_row"], chest_supported: ["chest_supported_row"], machine: ["machine_row"], tbar: ["tbar_row"],
  },
  pulldown: { cable: ["lat_pulldown"], close_grip: ["close_grip_pulldown"], machine: ["machine_pulldown"] },
  squat: {
    goblet: ["goblet_squat", "kb_goblet_squat"], back: ["back_squat"], front_barbell: ["front_squat"],
    front_pair: ["db_front_squat", "double_kb_front_squat"], smith: ["smith_squat"], hack: ["hack_squat"], leg_press: ["leg_press"],
  },
  deadlift: {
    floor: ["deadlift", "kb_deadlift"], romanian: ["rdl", "db_rdl", "kb_rdl"],
    sumo: ["sumo_deadlift"], trap_bar: ["trap_bar_deadlift"],
    single_leg_pair: ["single_leg_rdl"], single_leg_one_arm: ["kb_single_leg_rdl"],
  },
  hip_extension: { thrust: ["hip_thrust"], bridge: ["glute_bridge"], cable: ["cable_pull_through"], back_extension: ["back_ext"] },
  split_squat: { split: ["split_squat"], elevated: ["bulgarian"], walking: ["walking_lunge"], reverse: ["reverse_lunge"], step: ["step_up"] },
  knee_extension: { both: ["leg_ext"], single: ["single_leg_ext"] },
  knee_flexion: { lying: ["leg_curl"], seated: ["seated_leg_curl"], nordic: ["nordic_curl"], ball: ["ball_hamstring_curl"] },
  shoulder_raise: { lateral: ["lateral_raise"], cable: ["cable_lateral_raise"], machine: ["machine_lateral_raise"], front: ["front_raise", "cable_front_raise"] },
  rear_delt: { dumbbell: ["rear_delt_fly"], cable: ["cable_rear_delt_fly", "cable_reverse_fly"], face_pull: ["face_pull"] },
  shrug: { standing: ["db_shrug", "bb_shrug"] },
  curl: {
    standing: ["db_curl", "bb_curl", "ez_bar_curl"], kettlebell: ["kb_curl"], hammer: ["hammer_curl"],
    cable: ["cable_curl"], rope: ["cable_hammer_curl"], preacher: ["preacher_curl", "db_preacher_curl"],
    incline: ["incline_db_curl"], spider: ["spider_curl"], concentration: ["concentration_curl"],
    machine: ["machine_curl"], reverse: ["reverse_curl"],
  },
  triceps: {
    pushdown: ["pushdown"], rope: ["rope_pushdown"], overhead: ["overhead_ext"],
    overhead_cable: ["cable_overhead_ext"], lying: ["skullcrusher"], kickback: ["kickback"], machine: ["seated_dip"],
  },
  calf_raise: { standing: ["calf_raise"], seated: ["seated_calf"], leg_press: ["leg_press_calf"], single_leg: ["single_leg_calf_raise"] },
  carry: { suitcase: ["suitcase_carry", "kb_suitcase_carry"], farmer: ["farmer_carry"] },
};

const RELATIONS = new Map<string, { group: string; variant: string; order: number }>();
for (const [group, variants] of Object.entries(GROUPS)) {
  for (const [variant, ids] of Object.entries(variants)) {
    for (const id of ids) RELATIONS.set(id, { group, variant, order: RELATIONS.size });
  }
}

export const relationshipOf = (a: Pick<Exercise, "id">, b: Pick<Exercise, "id">): "same" | "related" | undefined => {
  const left = RELATIONS.get(a.id);
  const right = RELATIONS.get(b.id);
  if (!left || !right || left.group !== right.group) return undefined;
  return left.variant === right.variant ? "same" : "related";
};

/** Exported for inventory checks; no strength is stored at group level. */
export const relatedExerciseIds = (): string[] => [...RELATIONS.keys()];

/** Keeps equipment alternatives adjacent without another selection screen. */
export const relatedExerciseOrder = (ex: Pick<Exercise, "id">): number =>
  RELATIONS.get(ex.id)?.order ?? Number.MAX_SAFE_INTEGER;
