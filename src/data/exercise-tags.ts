import type { Category, Exercise, Pattern } from "@/data/exercises";

/** Discovery vocabulary. These tags never decide workout substitutions or rep ranges. */
export const MOVEMENT_LABEL = {
  hang: "Hang", trunk_extension: "Back extension", shoulder_circle: "Shoulder circle", get_up: "Get-up",
  horizontal_press: "Horizontal press", vertical_press: "Vertical press",
  horizontal_pull: "Horizontal pull", vertical_pull: "Vertical pull",
  squat: "Squat", hinge: "Hip hinge", lunge: "Lunge",
  chest_fly: "Chest fly", shoulder_raise: "Shoulder raise", rear_delt_fly: "Rear delt fly",
  shrug: "Shoulder shrug", upright_row: "Upright row", elbow_flexion: "Elbow flexion", elbow_extension: "Elbow extension",
  knee_extension: "Knee extension", knee_flexion: "Knee flexion", calf_raise: "Calf raise",
  hip_extension: "Hip extension", hip_abduction: "Hip abduction", hip_adduction: "Hip adduction",
  hip_flexion: "Hip flexion", trunk_flexion: "Trunk flexion", rotation: "Rotation",
  anti_rotation: "Resisting rotation", anti_extension: "Resisting back arching",
  lateral_stability: "Side stability", jump: "Jump", throw: "Throw", carry: "Carry",
} as const;
export type Movement = keyof typeof MOVEMENT_LABEL;

export const MUSCLE_LABEL = {
  chest: "Chest", lats: "Lats", upper_back: "Upper back", shoulders: "Delts",
  biceps: "Biceps", triceps: "Triceps", forearms: "Forearms", quads: "Quadriceps",
  hamstrings: "Hamstrings", glutes: "Glutes", adductors: "Inner thighs",
  calves: "Calves", tibialis_anterior: "Tibialis anterior", abs: "Abdominals", obliques: "Obliques", lower_back: "Lower back",
  hip_flexors: "Hip flexors",
} as const;
export type Muscle = keyof typeof MUSCLE_LABEL;

/** Broad regions answer everyday searches; muscles remain a separate layer. */
export const BODY_AREA_LABEL = {
  chest: "Chest", back: "Back", shoulders: "Shoulders", arms: "Arms",
  thighs: "Thighs", hips: "Hips", calves: "Lower legs", core: "Core",
} as const;
export type BodyArea = keyof typeof BODY_AREA_LABEL;

export const BODY_AREA_MUSCLES: Record<BodyArea, readonly Muscle[]> = {
  chest: ["chest"], back: ["lats", "upper_back", "lower_back"],
  shoulders: ["shoulders"], arms: ["biceps", "triceps", "forearms"],
  thighs: ["quads", "hamstrings", "adductors"], hips: ["glutes", "hip_flexors"],
  calves: ["calves", "tibialis_anterior"], core: ["abs", "obliques"],
};

export const MUSCLE_ALIASES: Partial<Record<Muscle, string[]>> = {
  tibialis_anterior: ["shins"], chest: ["pecs", "pectorals"], shoulders: ["delts", "deltoids"],
  quads: ["quads"], hamstrings: ["hams"], abs: ["abs"],
};

export const bodyAreasOf = (ex: Exercise): BodyArea[] => {
  const muscles = musclesOf(ex);
  return (Object.keys(BODY_AREA_LABEL) as BodyArea[])
    .filter((area) => BODY_AREA_MUSCLES[area].some((muscle) => muscles.includes(muscle)));
};


// Conservative family defaults for older and custom entries. Add explicit
// exercise-level tags when a movement differs; never infer anatomy from its name.
const MOVEMENTS: Record<Pattern, Movement[]> = {
  horizontal_push: ["horizontal_press"], vertical_push: ["vertical_press"],
  horizontal_pull: ["horizontal_pull"], vertical_pull: ["vertical_pull"],
  squat: ["squat"], hinge: ["hinge"], lunge: ["lunge"], biceps: ["elbow_flexion"],
  triceps: ["elbow_extension"], shoulders: ["shoulder_raise"], quads: ["knee_extension"],
  hamstrings: ["knee_flexion"], calves: ["calf_raise"], chest_iso: ["chest_fly"],
  abs: ["trunk_flexion"], carry: ["carry"], jump: ["jump"],
};
const MUSCLES: Record<Pattern, Muscle[]> = {
  horizontal_push: ["chest", "triceps", "shoulders"], vertical_push: ["shoulders", "triceps"],
  horizontal_pull: ["upper_back", "lats", "biceps"], vertical_pull: ["lats", "biceps"],
  squat: ["quads", "glutes"], hinge: ["glutes", "hamstrings"], lunge: ["quads", "glutes"],
  biceps: ["biceps"], triceps: ["triceps"], shoulders: ["shoulders"], quads: ["quads"],
  hamstrings: ["hamstrings"], calves: ["calves"], chest_iso: ["chest"],
  abs: ["abs"], carry: ["forearms", "obliques"], jump: ["quads", "glutes", "calves"],
};

type Tags = { movements?: Movement[]; muscles?: Muscle[] };
const SPECIFIC: Record<string, Tags> = {
  dips: { movements: ["vertical_press", "elbow_extension"] },
  shoulder_triple: { movements: ["shoulder_raise", "rear_delt_fly"] },
  hammer_curl: { muscles: ["biceps", "forearms"] },
  cable_hammer_curl: { muscles: ["biceps", "forearms"] },
  reverse_curl: { muscles: ["forearms", "biceps"] },
  twisting_knee_raise: { movements: ["hip_flexion", "rotation"], muscles: ["abs", "obliques", "hip_flexors"] },
  turkish_get_up: { movements: ["get_up"], muscles: ["shoulders", "abs", "obliques", "glutes", "triceps"] },
  kb_high_pull: { movements: ["hinge", "horizontal_pull"], muscles: ["glutes", "hamstrings", "upper_back", "shoulders", "biceps"] },
  deadlift: { muscles: ["glutes", "hamstrings", "quads", "lower_back", "forearms"] },
  sumo_deadlift: { muscles: ["glutes", "hamstrings", "quads", "adductors", "lower_back"] },
  trap_bar_deadlift: { muscles: ["quads", "glutes", "hamstrings", "forearms"] },
  hip_thrust: { movements: ["hip_extension"], muscles: ["glutes"] },
  glute_bridge: { movements: ["hip_extension"], muscles: ["glutes"] },
  single_leg_glute_bridge: { movements: ["hip_extension"], muscles: ["glutes", "hamstrings"] },
  kb_hip_thrust: { movements: ["hip_extension"], muscles: ["glutes"] },
  side_lying_leg_raise: { movements: ["hip_abduction"], muscles: ["glutes"] },
  bw_bulgarian: { movements: ["lunge"] },
  assisted_pistol: { movements: ["squat"], muscles: ["quads", "glutes"] },
  support_hold: { movements: ["anti_extension"], muscles: ["triceps", "shoulders", "abs"] },
  tuck_lsit: { movements: ["hip_flexion"], muscles: ["abs", "hip_flexors", "triceps"] },
  one_leg_lsit: { movements: ["hip_flexion"], muscles: ["abs", "hip_flexors", "triceps"] },
  lsit: { movements: ["hip_flexion"], muscles: ["abs", "hip_flexors", "triceps"] },
  tuck_front_lever: { movements: ["anti_extension"], muscles: ["lats", "abs", "shoulders"] },
  adv_tuck_front_lever: { movements: ["anti_extension"], muscles: ["lats", "abs", "shoulders"] },
  one_leg_front_lever: { movements: ["anti_extension"], muscles: ["lats", "abs", "shoulders"] },
  front_lever: { movements: ["anti_extension"], muscles: ["lats", "abs", "shoulders"] },
  chest_to_bar: { muscles: ["lats", "upper_back", "biceps"] },
  straight_bar_dip: { movements: ["elbow_extension", "vertical_press"], muscles: ["triceps", "chest", "shoulders"] },
  negative_muscle_up: { movements: ["vertical_pull", "vertical_press"], muscles: ["lats", "triceps", "chest"] },
  muscle_up: { movements: ["vertical_pull", "vertical_press"], muscles: ["lats", "triceps", "chest"] },
  crow_prep: { movements: ["anti_extension"], muscles: ["shoulders", "triceps", "abs"] },
  one_foot_crow: { movements: ["anti_extension"], muscles: ["shoulders", "triceps", "abs"] },
  crow: { movements: ["anti_extension"], muscles: ["shoulders", "triceps", "abs"] },
  reverse_tabletop: { movements: ["hip_extension"], muscles: ["glutes", "hamstrings", "shoulders"] },
  block_bridge: { movements: ["hip_extension"], muscles: ["glutes", "lower_back", "shoulders"] },
  full_bridge: { movements: ["hip_extension"], muscles: ["glutes", "lower_back", "shoulders"] },
  rolling_pistol: { movements: ["squat"], muscles: ["quads", "glutes", "abs"] },
  balance_pistol: { movements: ["squat"], muscles: ["quads", "glutes"] },
  pistol_squat: { movements: ["squat"], muscles: ["quads", "glutes"] },
  cable_kickback: { movements: ["hip_extension"], muscles: ["glutes"] },
  hip_abduction: { movements: ["hip_abduction"], muscles: ["glutes"] },
  hip_adduction: { movements: ["hip_adduction"], muscles: ["adductors"] },
  back_ext: { movements: ["hinge"], muscles: ["glutes", "hamstrings", "lower_back"] },
  db_rdl: { movements: ["hinge"] }, kb_rdl: { movements: ["hinge"] },
  single_leg_rdl: { movements: ["hinge"] },
  kb_single_leg_rdl: { movements: ["hinge"] },
  hack_squat: { movements: ["squat"] }, leg_press: { movements: ["squat"] },
  smith_squat: { movements: ["squat"] },
  bulgarian: { movements: ["lunge"] }, walking_lunge: { movements: ["lunge"] },
  step_up: { movements: ["lunge"] }, reverse_lunge: { movements: ["lunge"] },
  split_squat: { movements: ["lunge"] }, bw_split_squat: { movements: ["lunge"] },
  rear_delt_fly: { movements: ["rear_delt_fly"], muscles: ["shoulders", "upper_back"] },
  cable_rear_delt_fly: { movements: ["rear_delt_fly"], muscles: ["shoulders", "upper_back"] },
  cable_reverse_fly: { movements: ["rear_delt_fly"], muscles: ["shoulders", "upper_back"] },
  face_pull: { movements: ["horizontal_pull"], muscles: ["shoulders", "upper_back"] },
  db_shrug: { movements: ["shrug"], muscles: ["upper_back"] },
  bb_shrug: { movements: ["shrug"], muscles: ["upper_back"] },
  upright_row: { movements: ["upright_row"], muscles: ["shoulders", "upper_back"] },
  straight_arm_pulldown: { muscles: ["lats"] }, db_pullover: { muscles: ["lats", "chest"] },
  dead_hang: { movements: ["hang"], muscles: ["forearms", "lats", "shoulders"] },
  scap_pullup: { muscles: ["lats", "upper_back", "shoulders"] },
  pullup_negative: { muscles: ["lats", "biceps", "upper_back"] },
  hanging_leg_raise: { movements: ["hip_flexion"], muscles: ["abs", "hip_flexors"] },
  lying_leg_raise: { movements: ["hip_flexion"], muscles: ["abs", "hip_flexors"] },
  captains_chair: { movements: ["hip_flexion"], muscles: ["abs", "hip_flexors"] },
  plank: { movements: ["anti_extension"] }, hollow_hold: { movements: ["anti_extension"] },
  ab_wheel: { movements: ["anti_extension"] },
  side_plank: { movements: ["lateral_stability"], muscles: ["obliques"] },
  pallof_press: { movements: ["anti_rotation"], muscles: ["abs", "obliques"] },
  woodchop: { movements: ["rotation"], muscles: ["abs", "obliques"] },
  russian_twist: { movements: ["rotation"], muscles: ["abs", "obliques"] },
  ab_machine: { movements: ["rotation"], muscles: ["obliques"] },
  rotation_machine: { movements: ["rotation"], muscles: ["obliques"] },
  med_ball_slam: { movements: ["throw"], muscles: ["lats", "abs", "shoulders"] },
};

export const movementsOf = (ex: Exercise): Movement[] => [...new Set(
  ex.movements ?? SPECIFIC[ex.id]?.movements ?? ex.patterns.flatMap((p) => MOVEMENTS[p]),
)];
export const musclesOf = (ex: Exercise): Muscle[] => [...new Set(
  ex.muscles ?? SPECIFIC[ex.id]?.muscles ?? ex.patterns.flatMap((p) => MUSCLES[p]),
)];

/** The browsing group is distinct from muscles and workout-slot compatibility. */
const CATEGORY_BY_MOVEMENT: Record<Movement, Category> = {
  hang: "pull", trunk_extension: "core", shoulder_circle: "push", get_up: "core",
  horizontal_press: "push", vertical_press: "push", chest_fly: "push",
  shoulder_raise: "push", elbow_extension: "push",
  horizontal_pull: "pull", vertical_pull: "pull", rear_delt_fly: "pull",
  shrug: "pull", upright_row: "pull", elbow_flexion: "pull",
  squat: "legs", lunge: "legs", knee_extension: "legs", knee_flexion: "legs",
  calf_raise: "legs", hip_abduction: "legs", hip_adduction: "legs", jump: "legs",
  hinge: "hinge", hip_extension: "hinge", carry: "carry",
  hip_flexion: "core", trunk_flexion: "core", rotation: "core",
  anti_rotation: "core", anti_extension: "core", lateral_stability: "core", throw: "core",
};

export const discoveryCategories = (ex: Exercise): Category[] =>
  [...new Set(movementsOf(ex).map((m) => CATEGORY_BY_MOVEMENT[m]))];
