import { activitiesOf, extendedById, timedFamily, type Activity } from "@/data/activities";
import { CARDIO, cardioById, stretchById } from "@/data/conditioning";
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
import { fullName } from "@/lib/exercise-name";
import { familiesOf, FAMILY_LABEL, type Family } from "@/data/families";
import { needsOf } from "@/data/kit";
import { GEAR_NAME } from "@/lib/gear-names";

// Editorial labels for discovery only. No ranking is inferred from muscle order.
type Classification = {
  primary?: Muscle[];
  mechanics?: "Compound" | "Isolation";
  execution?: "Bilateral" | "Unilateral" | "Alternating";
  difficulty?: "Beginner" | "Intermediate" | "Advanced";
};
const classifications: Record<string, Classification> = {};
function tag(ids: string, values: Classification) {
  for (const id of ids.split(" ")) classifications[id] = { ...classifications[id], ...values };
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
tag("biceps_triple", { primary: ["biceps"] });
tag("single_leg_ext single_leg_calf_raise concentration_curl db_row kb_row", { execution: "Unilateral" });
tag("walking_lunge bird_dog dead_bug", { execution: "Alternating" });
tag(
  "db_bench machine_chest machine_shoulder leg_press wall_push_up knee_push_up bw_squat goblet_squat db_curl pushdown leg_ext leg_curl lat_pulldown",
  { difficulty: "Beginner" },
);
tag("bench back_squat deadlift rdl ohp bb_row bulgarian", { difficulty: "Intermediate" });
tag("muscle_up handstand front_lever pistol_squat", { difficulty: "Advanced" });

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
  const move = lift ? undefined : stretchById(id);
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
  const primary = muscles.filter((m) => tags?.primary?.includes(m));
  const supporting = primary.length ? muscles.filter((m) => !primary.includes(m)) : [];
  const gear = lift
    ? needsOf(lift).map((g) => GEAR_NAME[g])
    : (equipment[id] ?? (cardio && CARDIO.includes(cardio) ? [cardio.name] : []));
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
          ["Difficulty", tags?.difficulty ? [tags.difficulty] : []],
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
