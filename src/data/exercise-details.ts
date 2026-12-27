import { libraryPrimary, moveEquipment } from "@/data/library-expansion";
import { activitiesOf, extendedById, timedFamily, type Activity } from "@/data/activities";
import { CARDIO, cardioById, routineDrills, stretchById } from "@/data/conditioning";
import { conditioningAreas } from "@/data/conditioning-areas";
import {
  BODY_AREA_LABEL,
  BODY_AREA_MUSCLES,
  MUSCLE_LABEL,
  MUSCLE_ALIASES,
  MOVEMENT_LABEL,
  movementsOf,
  musclesOf,
  type Muscle,
  type BodyArea,
} from "@/data/exercise-tags";
import { byId, categoriesOf, comboMoves, comboMembership, type Exercise } from "@/data/exercises";
import { chainFor, levelsNote } from "@/data/chains";
import { difficultyOf } from "@/data/difficulty";
import { fullName } from "@/lib/exercise-name";
import { familiesOf, FAMILY_LABEL, type Family } from "@/data/families";
import { needsOf } from "@/data/kit";
import { GEAR_NAME } from "@/lib/gear-names";

// Editorial labels for discovery only. No ranking is inferred from muscle order.
type Classification = {
  primary?: Muscle[];
  mechanics?: "Compound" | "Isolation";
  execution?: "Bilateral" | "Unilateral" | "Alternating";
};
const classifications: Record<string, Classification> = {};
function tag(ids: string, values: Classification) {
  for (const id of ids.trim().split(/\s+/)) classifications[id] = { ...classifications[id], ...values };
}
tag(
  "bench db_bench db_floor_press kb_floor_press incline_bench incline_db_press machine_chest decline_bench smith_bench smith_incline_press incline_machine_press push_up wall_push_up knee_push_up incline_push_up decline_push_up deficit_push_up",
  { primary: ["chest"], mechanics: "Compound", execution: "Bilateral" },
);
tag("ohp db_shoulder machine_shoulder arnold_press smith_shoulder_press double_kb_press pike_push_up", {
  primary: ["shoulders"],
  mechanics: "Compound",
  execution: "Bilateral",
});
tag("pullup chinup lat_pulldown close_grip_pulldown machine_pulldown pullup_negative chest_to_bar", {
  primary: ["lats"],
  mechanics: "Compound",
  execution: "Bilateral",
});
tag(
  "bb_row db_row kb_row machine_row cable_row chest_supported_row tbar_row inverted_row suspension_row db_bent_over_row",
  { primary: ["upper_back", "lats"], mechanics: "Compound" },
);
tag(
  "back_squat front_squat goblet_squat kb_goblet_squat bw_squat hack_squat leg_press smith_squat db_front_squat double_kb_front_squat",
  { primary: ["quads", "glutes"], mechanics: "Compound", execution: "Bilateral" },
);
tag(
  "bulgarian bw_bulgarian split_squat bw_split_squat pistol_squat assisted_pistol balance_pistol single_leg_rdl kb_single_leg_rdl single_leg_glute_bridge",
  { mechanics: "Compound", execution: "Unilateral" },
);
tag("deadlift sumo_deadlift trap_bar_deadlift rdl db_rdl kb_rdl good_morning kb_deadlift", {
  mechanics: "Compound",
  execution: "Bilateral",
});
tag(
  "biceps_triple db_curl kb_curl bb_curl hammer_curl cable_curl spider_curl preacher_curl ez_bar_curl incline_db_curl concentration_curl db_preacher_curl machine_curl cable_hammer_curl pushdown overhead_ext skullcrusher kickback rope_pushdown cable_overhead_ext leg_ext single_leg_ext leg_curl seated_leg_curl calf_raise seated_calf single_leg_calf_raise leg_press_calf hip_abduction hip_adduction cable_kickback lateral_raise cable_lateral_raise cable_front_raise front_raise machine_lateral_raise db_fly incline_db_fly pec_deck cable_fly cable_crossover rear_delt_fly cable_rear_delt_fly cable_reverse_fly",
  { mechanics: "Isolation" },
);
tag("db_squat_press_combo", { primary: ["quads", "shoulders"], mechanics: "Compound" });
tag("biceps_triple", { primary: ["biceps"] });
tag("single_leg_ext single_leg_calf_raise concentration_curl db_row kb_row", { execution: "Unilateral" });
tag("walking_lunge bird_dog dead_bug", { execution: "Alternating" });

// Reviewed strength targets. Keep general mobility maps unranked.
tag("dips straight_bar_dip", { primary: ["chest", "triceps"] });
tag("close_grip_bench bench_dip seated_dip support_hold", { primary: ["triceps"] });
tag(
  `kb_press tripod_knees_elbows tripod_headstand wall_walk wall_handstand handstand crow_prep one_foot_crow
   crow rear_delt_fly face_pull cable_reverse_fly upright_row cable_rear_delt_fly`,
  { primary: ["shoulders"] },
);
tag("tuck_lsit one_leg_lsit lsit hanging_leg_raise lying_leg_raise captains_chair", { primary: ["abs", "hip_flexors"] });
tag("reverse_tabletop single_leg_glute_bridge", { primary: ["glutes"] });
tag("block_bridge full_bridge superman", { primary: ["glutes", "lower_back"] });
tag("scap_pullup", { primary: ["upper_back"] });
tag("tuck_front_lever adv_tuck_front_lever one_leg_front_lever front_lever", { primary: ["lats", "abs"] });
tag("muscle_up negative_muscle_up", { primary: ["lats", "triceps"] });
tag("db_pullover", { primary: ["lats", "chest"] });
tag("deadlift sumo_deadlift kb_deadlift rdl good_morning back_ext db_rdl kb_rdl kb_swing cable_pull_through single_leg_rdl kb_single_leg_rdl", { primary: ["hamstrings", "glutes"] });
tag(
  `trap_bar_deadlift bulgarian walking_lunge step_up reverse_lunge split_squat assisted_pistol
   rolling_pistol balance_pistol pistol_squat bw_bulgarian bw_split_squat box_jump broad_jump jump_squat
   sit_to_stand supported_squat`,
  { primary: ["quads", "glutes"] },
);
tag("hammer_curl cable_hammer_curl", { primary: ["biceps"] });
tag("reverse_curl", { primary: ["forearms"] });
tag("med_ball_slam", { primary: ["abs", "lats"] });
tag("farmer_carry dead_hang", { primary: ["forearms"] });
tag("suitcase_carry kb_suitcase_carry", { primary: ["forearms", "obliques"] });
tag("russian_twist pallof_press woodchop", { primary: ["obliques"] });
tag("twisting_knee_raise dead_bug", { primary: ["abs", "obliques"] });
tag("bird_dog", { primary: ["abs", "glutes"] });
tag("ball_hamstring_curl", { primary: ["hamstrings"] });
tag("turkish_get_up", { primary: ["shoulders", "abs"] });
tag("kb_high_pull", { primary: ["glutes", "upper_back"] });

tag(
  `dips straight_bar_dip close_grip_bench seated_dip bench_dip kb_press negative_muscle_up muscle_up
   walking_lunge step_up reverse_lunge rolling_pistol sit_to_stand supported_squat box_jump broad_jump
   jump_squat med_ball_slam upright_row kb_high_pull kb_swing turkish_get_up band_row band_bent_row
   band_press band_chest_press band_squat band_deadlift bw_reverse_lunge bw_forward_lunge bw_walking_lunge
   bw_side_lunge cossack_squat bw_step_up lateral_step_up step_down bw_single_rdl diamond_push_up
   wide_push_up archer_push_up release_push_up kneeling_diamond incline_diamond kb_clean kb_clean_press
   kb_push_press kb_half_press kb_floor_single kb_swing_single kb_sumodead kb_suitcase_deadlift
   kb_rack_squat kb_reverse_lunge kb_side_lunge kb_split_squat kb_gorilla_row landmine_press
   landmine_kneeling landmine_squat landmine_row landmine_rdl cable_chest_press cable_one_row
   cable_pulldown_one db_sumo db_squeeze machine_single_press`,
  { mechanics: "Compound" },
);
tag(
  `straight_arm_pulldown db_pullover shoulder_triple reverse_curl cable_reverse_fly db_shrug bb_shrug
   side_lying_leg_raise nordic_curl band_fly band_curl band_reverse_curl band_pushdown
   band_overhead_extension band_lateral_raise band_front_raise band_shrug band_reverse_fly band_abduction
   band_kickback band_calf_raise cable_bayesian cable_reverse_curl cable_triceps_one cable_hip_abduction
   cable_hip_adduction db_pullover_floor db_zottman db_cross_hammer db_skullcrusher db_reverse_fly_incline
   cable_shrug cable_pullover_rope`,
  { mechanics: "Isolation" },
);
tag(
  `kb_press kb_high_pull kickback cable_kickback cable_front_raise cable_lateral_raise cable_reverse_fly
   db_preacher_curl side_lying_leg_raise turkish_get_up side_plank step_up rolling_pistol shoulder_triple
   suitcase_carry kb_suitcase_carry`,
  { execution: "Unilateral" },
);
tag("kb_gorilla_row bw_walking_lunge", { execution: "Alternating" });
tag(
  `dips close_grip_bench straight_bar_dip bench_dip seated_dip cable_fly cable_crossover pec_deck db_fly
   incline_db_fly bb_row cable_row chest_supported_row machine_row tbar_row inverted_row suspension_row
   db_bent_over_row straight_arm_pulldown db_pullover hip_thrust kb_hip_thrust glute_bridge
   cable_pull_through nordic_curl leg_ext leg_curl seated_leg_curl hip_abduction hip_adduction lateral_raise
   rear_delt_fly machine_lateral_raise face_pull front_raise upright_row cable_rear_delt_fly db_shrug
   bb_shrug kb_curl bb_curl cable_curl spider_curl preacher_curl ez_bar_curl machine_curl cable_hammer_curl
   reverse_curl pushdown overhead_ext skullcrusher rope_pushdown cable_overhead_ext calf_raise seated_calf
   leg_press_calf box_jump broad_jump jump_squat med_ball_slam sit_to_stand supported_squat
   ball_hamstring_curl farmer_carry band_row band_bent_row band_chest_press band_fly band_press band_curl
   band_reverse_curl band_pushdown band_overhead_extension band_shrug band_reverse_fly band_squat
   band_deadlift band_good_morning band_bridge band_calf_raise diamond_push_up wide_push_up release_push_up
   kneeling_diamond incline_diamond landmine_squat landmine_rdl db_squeeze db_skullcrusher
   db_squat_press_combo`,
  { execution: "Bilateral" },
);

tag("band_good_morning bw_good_morning hip_thrust kb_hip_thrust bw_hip_thrust db_thrust face_pull cable_pull_through ball_hamstring_curl", { mechanics: "Compound" });
tag("band_clam clamshell fire_hydrant donkey_kick", { mechanics: "Isolation" });
tag(
  `reverse_lunge band_clam band_abduction band_kickback bw_reverse_lunge bw_forward_lunge bw_side_lunge
   bw_step_up lateral_step_up step_down bw_single_rdl donkey_kick fire_hydrant clamshell side_crunch
   kb_clean kb_clean_press kb_push_press kb_half_press kb_floor_single kb_swing_single kb_suitcase_deadlift
   kb_rack_squat kb_reverse_lunge kb_side_lunge kb_split_squat kb_windmill landmine_press landmine_kneeling
   landmine_row cable_one_row cable_pulldown_one cable_bayesian cable_triceps_one cable_hip_abduction
   cable_hip_adduction db_cross_hammer machine_single_press`,
  { execution: "Unilateral" },
);
tag(
  `scap_pullup negative_muscle_up muscle_up back_ext kb_swing db_curl hammer_curl incline_db_curl dead_hang
   hanging_leg_raise cable_crunch hollow_hold plank crunch machine_crunch decline_situp ab_wheel
   lying_leg_raise captains_chair superman band_lateral_raise band_front_raise bw_good_morning frog_pump
   bw_hip_thrust reverse_crunch v_up kb_sumodead kb_halo cable_chest_press cable_reverse_curl db_sumo
   db_thrust db_pullover_floor db_zottman db_reverse_fly_incline cable_shrug cable_pullover_rope`,
  { execution: "Bilateral" },
);

// Everyday supports belong in the setup and search even when they don't
// restrict which workouts can be offered at home.
const supports: Record<string, string[]> = {
  wall_push_up: ["Wall"], wall_walk: ["Wall"], wall_handstand: ["Wall"],
  support_hold: ["Two blocks or stable chairs"], tuck_lsit: ["Two blocks or stable chairs"],
  one_leg_lsit: ["Two blocks or stable chairs"], lsit: ["Two blocks or stable chairs"],
  block_bridge: ["Yoga blocks", "Wall"], assisted_pistol: ["Stable support"],
  supported_squat: ["Stable chair"], sit_to_stand: ["Stable chair"],
  bw_bulgarian: ["Bench or stable step"], bulgarian: ["Bench or stable step"],
  bench_dip: ["Stable bench"], single_leg_calf_raise: ["Step", "Stable support"],
  incline_diamond: ["Fixed counter"], bw_hip_thrust: ["Stable bench"],
  step_up: ["Stable step"], bw_step_up: ["Stable step"], lateral_step_up: ["Stable step"],
  step_down: ["Stable step", "Rail"], band_abduction: ["Stable support"], band_kickback: ["Stable support"],
  cossack_squat: ["Stable support"], tree_pose: ["Wall"], warrior_three: ["Stable support"],
  hip_airplane: ["Stable support"], quad_stand: ["Wall"], tandem_walk: ["Wall or counter"],
  sideways_walk: ["Counter"], single_leg_stand: ["Counter"],
  box_jump: ["Jump box"], trap_bar_deadlift: ["Trap bar"], balance_pistol: ["Balance trainer"],
  dips: ["Parallel bars"], captains_chair: ["Captain’s chair"], preacher_curl: ["Preacher bench"],
  nordic_curl: ["Ankle anchor"], back_ext: ["Back extension bench"], decline_situp: ["Decline bench"],
};

const equipment: Record<string, string[]> = {
  wall_sit: ["Wall"],
  ankle_circles: ["Chair"],
  shoulder_rolls: ["Chair"],
  chest_opener: ["Stick or bar"],
  leg_swing: ["Wall or rail"],
  side_kick_swing: ["Wall or rail"],
  box_stretch: ["Box"],
  skipping: ["Skipping rope"],
  couch: ["Couch or bench"],
  calf_wall: ["Wall"],
  lat_wall: ["Wall"],
  ball_shoulder: ["Ball", "Wall"],
  band_pull_apart: ["Resistance band"],
  band_external_rotation: ["Resistance band", "Band anchor"],
  wall_slide: ["Wall"],
  ankle_rock: ["Wall"],
  goblet_hold: ["Dumbbell or kettlebell"],
};

export function exerciseDetails(id: string, lift?: Exercise) {
  const cardio = lift ? undefined : cardioById(id);
  const move = lift ? undefined : (stretchById(id) ?? routineDrills.get(id));
  const ladder = lift && chainFor(id);
  const member = lift && !ladder && (levelsNote(id) ?? comboMembership(id));
  const categories = lift ? categoriesOf(lift) : [];
  const families: Family[] = lift ? familiesOf(lift) : cardio ? ["cardio"] : move ? [timedFamily(id)] : [];
  const activities = activitiesOf(
    id,
    lift ? "Strength" : cardio ? "Cardio" : "Mobility",
    lift?.timed,
    categories.includes("core"),
  );
  const muscles = lift ? musclesOf(lift) : (extendedById.get(id)?.muscles ?? conditioningAreas[id] ?? []);
  const areas = (Object.keys(BODY_AREA_LABEL) as BodyArea[]).filter((a) =>
    BODY_AREA_MUSCLES[a].some((m) => muscles.includes(m)),
  );
  const tags = lift ? classifications[id] : undefined;
  const difficulty = difficultyOf(id);
  const primary = lift && muscles.length === 1 ? muscles : muscles.filter((m) => tags?.primary?.includes(m) ?? (libraryPrimary.get(id) === m));
  const supporting = primary.length ? muscles.filter((m) => !primary.includes(m)) : [];
  const required = lift
    ? needsOf(lift).map((g) => GEAR_NAME[g])
    : (equipment[id] ?? moveEquipment[id] ?? (cardio && CARDIO.includes(cardio) ? [cardio.name] : []));
  const gear = [...new Set([...required, ...(supports[id] ?? [])])];
  const rows: [string, string[]][] =
    !lift && !move && !cardio
      ? []
      : [
          ["Family", families.map((family) => FAMILY_LABEL[family])],
          ["Levels", ladder?.steps.map(s => fullName(byId(s.exerciseId)?.name ?? s.exerciseId)) ?? []],
          ["Combo", comboMoves(lift).map(m => fullName(m.name))],
          ["Also in", member ? [member] : []],
          ["Activity", activities.filter((a) => !families.some((f) => FAMILY_LABEL[f] === a))],
          ["Movement", lift ? movementsOf(lift).map((m) => MOVEMENT_LABEL[m]) : []],
          ["Body area", areas.map((a) => BODY_AREA_LABEL[a])],
          ["Equipment", gear.length ? gear : cardio && !conditioningAreas[id] ? [] : ["No equipment"]],
          ["Mechanics", tags?.mechanics ? [tags.mechanics] : []],
          ["Execution", tags?.execution ? [tags.execution] : move?.perSide ? ["Each side"] : []],
          ["Difficulty", difficulty ? [difficulty] : []],
        ];
  return { families, muscles, primary, supporting, activities, rows: rows.filter(([, values]) => values.length) };
}

export function detailTags(id: string, lift?: Exercise) {
  const { rows, muscles } = exerciseDetails(id, lift);
  return [
    ...new Set([
      ...rows.filter(([label]) => !["Levels", "Combo", "Also in"].includes(label)).flatMap(([, values]) => values),
      ...(lift ? categoriesOf(lift) : []),
      ...muscles.flatMap((m) => [MUSCLE_LABEL[m], m.replaceAll("_", " "), ...(MUSCLE_ALIASES[m] ?? [])]),
      ...(lift?.bodyweight ? ["Bodyweight"] : []),
    ]),
  ];
}

export function matchesMove(move: { id: string; name: string; aliases?: string[] }, query: string, activity?: Activity | null) {
  if (activity && !activitiesOf(move.id, cardioById(move.id) ? "Cardio" : "Mobility").includes(activity))
    return false;
  if (!query.trim()) return true;
  const normalize = (value: string) => value.toLowerCase().replace(/[-–/]/g, " ");
  const text = normalize([move.name, ...(move.aliases ?? []), ...detailTags(move.id)].join(" "));
  return normalize(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}
