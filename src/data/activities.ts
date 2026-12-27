import { libraryActivities, libraryMoves } from "@/data/library-expansion";
import type { Muscle } from "@/data/exercise-tags";
import type { Stretch } from "@/data/conditioning";
import type { Guide } from "@/data/guides";

export const ACTIVITIES = ["Strength", "Yoga", "Stretching", "Mobility", "Cardio", "Calisthenics", "Balance", "Core", "Isometric", "Plyometric", "Functional"] as const;
export type Activity = typeof ACTIVITIES[number];

export type RoutineEntry = Stretch & { activities: Activity[]; muscles: Muscle[]; guide: Guide };
const aliases: Record<string, string[]> = {
  march_in_place: ["standing march", "standing marching", "march on the spot"],
  warrior_one: ["warrior 1"], warrior_two: ["warrior 2"], warrior_three: ["warrior 3"],
  malasana: ["malasana", "yoga squat"], open_book: ["side-lying thoracic rotation"],
  triangle_pose: ["trikonasana"], run_in_place: ["jogging in place", "jog on the spot"],
  butt_kicks: ["heel flicks"], burpee: ["burpees"], wrist_circles: ["wrist rotation"],
  heel_touches: ["heel reaches"], bridge_march: ["marching glute bridge"],
};
function entry(id: string, name: string, activities: Activity[], muscles: Muscle[],
  steps: [string, string, string], avoid: string, perSide = false, seconds = 30): RoutineEntry {
  return { id, name, aliases: aliases[id], activities, muscles, seconds, perSide, cue: steps[1], guide: { steps, avoid } };
}

// User-selected timed movements. No changes to the strength progression or automatic routines.
export const EXTENDED: RoutineEntry[] = [
  ...libraryMoves,
  entry("tree_pose", "Tree pose", ["Yoga","Balance","Isometric"], ["glutes","calves","abs"],
    ["Stand beside a wall. Shift your weight onto one foot.", "Rest the other heel against your ankle, toes on the floor, or place the sole against your inner calf.", "Bring your palms together and steady your gaze."], "Pressing your foot into the side of your knee.", true),
  entry("mountain_pose", "Mountain pose", ["Yoga","Balance"], ["quads","abs"],
    ["Stand with feet parallel and arms relaxed.", "Spread your weight across both feet and reach up through the crown of your head.", "Keep your ribs over your hips as you breathe."], "Locking your knees or pushing your hips forward."),
  entry("chair_pose", "Chair pose", ["Yoga","Isometric","Strength"], ["quads","glutes","shoulders"],
    ["Stand with feet hip-width apart.", "Sit your hips back as you bend your knees and reach your arms forward.", "Feel your thighs work while your heels stay down. Rise a little if you lose balance."], "Letting your knees drift together."),
  entry("warrior_two", "Warrior II", ["Yoga","Isometric","Balance"], ["glutes","quads","adductors","shoulders"],
    ["Take a wide stance. Turn the front foot out and angle the back toes in slightly.", "Bend your front knee in line with your toes. Keep the back leg long.", "Reach your arms apart at shoulder height and look over the front hand."], "Leaning the torso over the front thigh.", true),
  entry("sphinx_pose", "Sphinx pose", ["Yoga","Stretching"], ["abs","lower_back"],
    ["Lie face down with legs long and forearms parallel.", "Set your elbows under or slightly ahead of your shoulders and lift your chest gently.", "Keep your hips down. Reach your chest forward and pause at a gentle stretch across your belly."], "Pushing higher if your lower back pinches."),
  entry("boat_bent", "Bent-knee boat pose", ["Yoga","Balance","Core","Isometric"], ["abs","hip_flexors"],
    ["Sit tall, knees bent, hands behind your thighs.", "Lean back slightly and lift your feet until you balance on your sitting bones.", "Keep your chest lifted. Leave toes down for support if needed."], "Rounding your back to lift your feet higher.", false, 15),
  entry("tandem_walk", "Heel-to-toe walk", ["Balance"], ["glutes","calves"],
    ["Stand beside a clear stretch of wall or a counter.", "Place one heel just ahead of the other foot’s toes and transfer your weight.", "Alternate feet slowly, using the support as needed."], "Rushing the next step before you feel steady."),
  entry("single_leg_stand", "Single-leg stand", ["Balance","Isometric"], ["glutes","calves"],
    ["Stand facing a sturdy counter, hands within reach.", "Shift onto one leg and lift the other foot just off the floor.", "Feel the heel and both sides of your forefoot stay grounded. Use the counter to keep your hips level."], "Holding your breath or locking the standing knee.", true),
  entry("sideways_walk", "Sideways walk", ["Balance"], ["glutes","adductors"],
    ["Stand near a counter with knees soft.", "Step sideways, then bring the trailing foot in slowly.", "Feel the side of your hip work as you step. Keep your toes forward and change direction for the second side."], "Crossing the feet or swinging the hips.", true),
  entry("quad_stand", "Standing quad stretch", ["Stretching","Balance"], ["quads","hip_flexors"],
    ["Steady yourself against a wall and bend one knee.", "Hold your ankle behind you. Ease your heel toward your seat until you feel the front of your thigh stretch.", "Keep your thighs close and your hips facing forward."], "Arching your back to bring the heel closer.", true),
  entry("triceps_stretch", "Overhead triceps stretch", ["Stretching"], ["triceps","lats"],
    ["Reach one arm up and bend the elbow.", "Let your hand settle behind your head and lightly support the elbow with your other hand.", "Stay tall and breathe slowly. Feel a gentle pull down the back of your upper arm."], "Pulling hard on the elbow or pushing your head forward.", true),
  entry("butterfly_stretch", "Butterfly stretch", ["Stretching","Yoga"], ["adductors"],
    ["Sit with the soles of your feet together.", "Hold your ankles and let your knees open under their own weight.", "Tip forward a little from the hips. Pause when you feel a gentle pull in your inner thighs."], "Bouncing or pressing down on your knees."),
  entry("march_in_place", "March in place", ["Cardio","Balance"], ["hip_flexors","quads","calves"],
    ["Stand tall with space around you.", "Lift one knee and swing the opposite arm forward.", "Alternate sides at a steady walking rhythm."], "Leaning back to lift the knees higher."),
  entry("high_knees", "High knees", ["Cardio","Calisthenics"], ["hip_flexors","calves","abs"],
    ["Start jogging gently in place.", "Drive alternate knees up while pumping the opposite arm.", "Land lightly under your hips. March to reduce impact."], "Reaching the feet out ahead of your body."),
  entry("shadow_boxing", "Shadow boxing", ["Cardio"], ["shoulders","triceps","obliques"],
    ["Stagger your feet, soften the knees and bring your hands up.", "Punch straight ahead, then draw the fist back to your cheek under control.", "Alternate arms, letting the hips and back foot turn with the punch."], "Snapping the elbow into full lockout."),
  entry("step_jacks", "Step jacks", ["Cardio","Calisthenics"], ["glutes","shoulders","calves"],
    ["Start with feet together, arms down.", "Step one foot out as both arms sweep up.", "Bring the foot back as the arms lower. Alternate sides."], "Forcing the arms beyond a comfortable reach."),
  entry("mountain_climbers", "Mountain climbers", ["Cardio","Calisthenics","Core"], ["abs","hip_flexors","shoulders"],
    ["Start in a high plank with hands beneath shoulders.", "Bring one knee toward your chest while keeping your hips level.", "Step back and switch legs. Build speed only while steady."], "Letting your hips bounce or your lower back sag."),
  entry("bear_hover", "Bear hold", ["Isometric","Core","Calisthenics"], ["abs","quads","shoulders"],
    ["Start on all fours, knees below hips and toes tucked.", "Press the floor away and float both knees just above the ground.", "Feel your thighs and belly working as you take steady breaths. Lower your knees to reset if your back sags."], "Lifting the hips into a pike.", false, 15),
  entry("shoulder_taps", "Plank shoulder taps", ["Core","Balance","Calisthenics"], ["abs","obliques","shoulders"],
    ["Start in a high plank with feet a little wider than your hips.", "Lift one hand and tap your opposite shoulder without turning your hips.", "Set your hand down quietly. Pause to steady your hips before changing sides."], "Shifting all your weight from side to side."),
  entry("heel_taps", "Supine heel taps", ["Core"], ["abs","hip_flexors"],
    ["Lie on your back, head resting on the floor. Stack knees over hips with shins parallel to the floor.", "Slowly lower one heel toward the floor while keeping your trunk still.", "Bring the knee back over the hip and switch legs. Shorten the reach if your back starts to arch."], "Arching your lower back to reach the floor."),
  entry("wall_sit", "Wall sit", ["Strength","Isometric","Calisthenics"], ["quads","glutes"],
    ["Rest your back against a wall and walk your feet forward.", "Slide down to a comfortable squat with feet flat and knees tracking over toes.", "Keep your back supported and breathe steadily."], "Sliding so low you cannot hold the position steadily."),
  entry("line_hops", "Side-to-side line hops", ["Plyometric","Cardio"], ["calves","quads"],
    ["Stand beside an imaginary line on a clear, level surface.", "Hop sideways over the line with both feet and land softly on bent knees.", "Hop back, keeping the jumps small and controlled."], "Landing on stiff legs or chasing speed.", false, 15),
  entry("skater_bound", "Skater bounds", ["Plyometric","Balance","Cardio"], ["glutes","quads","calves"],
    ["Stand on one leg with a soft knee and hips back.", "Bound a short distance sideways and land softly on the opposite foot.", "Feel the outside of your hip steady the landing. Balance for a beat before bounding back."], "Letting the landing knee collapse inward.", false, 15),
  entry("pogo_hops", "Pogo hops", ["Plyometric","Cardio"], ["calves","quads"],
    ["Stand tall with feet hip-width apart and knees soft.", "Make small springy jumps from both ankles, staying in place.", "Land quietly and rebound only as high as you can control."], "Locking your knees or reaching for height.", false, 15),

  // Yoga and balance. The side is the front leg in a stance and the
  // supporting leg in a single-leg balance.
  entry("warrior_one", "Warrior I", ["Yoga","Balance","Isometric"], ["quads","glutes","calves","hip_flexors","shoulders"],
    ["Step one foot back on its own track and angle the back toes out.", "Ground the back heel, bend the front knee over the foot and reach up.", "Face your chest forward and breathe with your ribs over your hips."], "Forcing your hips square at the expense of the back knee.", true),
  entry("warrior_three", "Warrior III", ["Yoga","Balance","Isometric","Core"], ["glutes","hamstrings","calves","abs"],
    ["Stand near a stable support and shift onto one foot with a soft knee.", "Tip forward from the hip as the free leg reaches straight back.", "Keep both hip points facing down. Reach your arms forward or keep them by your sides."], "Opening the raised hip to gain height.", true, 15),
  entry("triangle_pose", "Triangle pose", ["Yoga","Stretching","Balance"], ["adductors","hamstrings","obliques","quads"],
    ["Stand wide with one foot turned out and the other turned slightly in. Spread your arms.", "Reach over the turned-out foot, then rest that hand lightly on your shin.", "Turn your chest open and reach the other hand up. Look where your neck feels comfortable."], "Pressing on the knee or locking it straight.", true),
  entry("reverse_warrior", "Reverse warrior", ["Yoga","Stretching","Balance"], ["quads","glutes","obliques","lats"],
    ["Start in Warrior II with a bent front knee, straight back leg and arms wide.", "Turn your front palm up and reach it overhead toward the back foot.", "Keep the front knee bent and rest your other hand lightly on your back thigh. Breathe into your open side."], "Leaning heavily on your back hand.", true),
  entry("goddess_pose", "Goddess pose", ["Yoga","Isometric","Strength"], ["quads","glutes","adductors","shoulders"],
    ["Take a wide stance with both feet angled outward.", "Bend both knees toward the toes and lower your hips with your chest tall.", "Lift your elbows to shoulder height with forearms upright. Stay at a depth you can hold."], "Letting your knees drift inward."),
  entry("malasana", "Garland pose", ["Yoga","Mobility","Stretching"], ["adductors","glutes","calves"],
    ["Stand just outside hip width with toes turned slightly outward.", "Sink into a comfortable squat, keeping your feet grounded and chest lifted.", "Bring your palms together and rest your upper arms inside your knees. Breathe slowly."], "Using your elbows to pry the knees apart."),
  entry("happy_baby", "Happy baby pose", ["Yoga","Stretching"], ["adductors","glutes","lower_back"],
    ["Lie on your back and draw your bent knees toward your chest.", "Open your knees alongside your ribs and bring your ankles over your knees.", "Hold behind the thighs or around the outside of each foot. Let the back of your pelvis stay heavy."], "Pulling until your head or tailbone lifts."),
  entry("puppy_pose", "Extended puppy pose", ["Yoga","Stretching","Mobility"], ["lats","shoulders","chest","upper_back"],
    ["Begin on hands and knees with your hips above your knees.", "Walk your hands forward and ease your chest down without moving your hips back.", "Reach through your fingertips and let your forehead rest on the floor or a folded towel."], "Forcing the shoulders down or letting the low back sag."),
  entry("seated_fold", "Seated forward fold", ["Yoga","Stretching"], ["hamstrings","calves","lower_back"],
    ["Sit tall with both legs out in front and your knees slightly soft.", "Hinge from the hips and reach along your legs as your chest moves forward.", "Rest your hands where they reach. Stay at a gentle pull in your hamstrings as you breathe."], "Pulling on your toes to force a deeper fold."),
  entry("wide_fold", "Wide-legged forward fold", ["Yoga","Stretching"], ["hamstrings","adductors","glutes"],
    ["Take a wide stance with feet roughly parallel and hands on hips.", "Tip forward from your hips, keeping your spine long and knees soft.", "Rest your hands on a stable support or the floor. Come up slowly."], "Shifting all your weight onto your toes."),
  entry("hip_airplane", "Hip airplane", ["Balance","Mobility"], ["glutes","adductors","hamstrings","obliques"],
    ["Rest a hand on a sturdy support. Soften the standing knee and tip forward as the other leg reaches straight back.", "Slowly turn your pelvis and ribs together, lifting the free hip a little. Keep reaching back through the heel.", "Turn back toward the standing leg. Feel that hip steady you while your foot stays planted."], "Twisting the standing knee as your hips turn.", true, 15),

  // Joint mobility and stretches.
  entry("kneeling_hip", "Half-kneeling hip flexor stretch", ["Stretching","Mobility"], ["hip_flexors","quads"],
    ["Kneel on one knee with the other foot flat in front and both knees bent.", "Tuck your pelvis slightly and squeeze the glute on the kneeling side.", "Move your hips forward a little and hold when you feel the front of the back hip stretch."], "Arching your low back to move farther.", true),
  entry("hip_rocks", "Half-kneeling hip flexor rocks", ["Mobility","Stretching"], ["hip_flexors","glutes","quads"],
    ["Start in a half-kneeling stance with your front foot flat and chest upright.", "Gently tuck your pelvis and glide your hips forward and back over the front foot.", "Pause at a gentle pull in the front of the back hip. Glide back until that hip is above the kneeling knee."], "Bouncing at the end of the stretch.", true),
  entry("open_book", "Open book stretch", ["Mobility","Stretching"], ["upper_back","chest","obliques","shoulders"],
    ["Lie on your side with bent knees stacked and both arms reaching in front of your chest.", "Sweep your top arm open as your ribs turn. Keep your knees together.", "Follow your hand with your eyes if comfortable, then bring your palms together again."], "Lifting the top knee to make the hand reach the floor.", true),
  entry("ankle_circles", "Seated ankle circles", ["Mobility"], ["calves"],
    ["Sit upright on a sturdy chair and lift one foot clear of the floor.", "Trace a slow circle with your toes while keeping the knee still.", "Reverse the circles halfway through, staying within a comfortable range."], "Moving the whole leg from the hip.", true),
  entry("wrist_circles", "Wrist circles", ["Mobility"], ["forearms"],
    ["Bend your elbows and make loose fists in front of your chest.", "Circle both wrists smoothly while holding the forearms still.", "Change direction halfway through and keep your grip relaxed."], "Clenching your fists tightly or forcing the range."),
  entry("shoulder_rolls", "Seated shoulder rolls", ["Mobility"], ["upper_back","shoulders"],
    ["Sit tall with feet flat and arms relaxed by your sides.", "Lift your shoulders as you breathe in. Roll them back and let them settle as you breathe out.", "Keep your head still and reverse the circles halfway through."], "Jutting your chin forward as the shoulders rise."),

  // Short bodyweight intervals.
  entry("run_in_place", "Running in place", ["Cardio","Calisthenics"], ["calves","quads","hip_flexors"],
    ["Stand tall with a little space around you and elbows loosely bent.", "Jog on the spot, swinging the opposite arm with each knee lift.", "Keep your steps light and land underneath your hips."], "Reaching forward with your feet on landing."),
  entry("butt_kicks", "Butt kicks", ["Cardio","Calisthenics"], ["hamstrings","calves","quads"],
    ["Start with a light jog on the spot and relax your shoulders.", "Alternate bending each knee to bring your heel toward your seat.", "Keep the thighs pointing down and land softly under your hips."], "Arching your back to get the heels higher."),
  entry("seal_jacks", "Seal jacks", ["Cardio","Calisthenics","Plyometric"], ["calves","glutes","chest","shoulders"],
    ["Stand with feet together and arms spread at shoulder height.", "Hop your feet apart as you bring your hands together in front of your chest.", "Hop back to the start as your arms open. Land with soft knees."], "Swinging your arms behind your shoulders.", false, 15),
  entry("star_jump", "Star jumps", ["Plyometric","Cardio"], ["quads","glutes","calves","shoulders"],
    ["Stand with your feet close together and bend your knees into a shallow squat.", "Jump and spread your arms and legs into a star in the air.", "Bring your feet back under you and absorb the landing with your hips and knees. Reset before repeating."], "Landing on stiff legs.", false, 15),
  entry("burpee", "Burpee with push-up", ["Calisthenics","Cardio","Plyometric"], ["quads","glutes","chest","triceps","abs","calves"],
    ["Squat down, plant your hands and step or hop back to a high plank.", "Complete a controlled push-up, then bring your feet forward under your hips.", "Jump with your arms overhead. Land softly and reset. Slow down if you lose the plank position."], "Letting your hips drop on the push-up.", false, 15),
  entry("inchworm", "Inchworm", ["Calisthenics","Mobility","Core"], ["hamstrings","shoulders","abs"],
    ["From standing, fold at the hips and bend your knees enough to reach the floor.", "Walk your hands out to a high plank with wrists under shoulders.", "Pause and feel your abs steady you. Walk your hands back toward your feet and stand."], "Walking the hands so far forward that the back sags."),
  entry("bear_crawl", "Bear crawl", ["Calisthenics","Core","Cardio"], ["shoulders","quads","abs","obliques"],
    ["On hands and knees, tuck your toes and hover your knees just above the floor.", "Take a small step with one hand and the opposite foot together.", "Set each hand down quietly. Alternate sides while keeping your hips level."], "Letting your hips rise above your shoulders.", false, 15),
  entry("crab_walk", "Crab walk", ["Calisthenics","Core","Cardio"], ["glutes","triceps","shoulders","abs"],
    ["Sit with knees bent, feet flat and hands behind you with fingers toward your feet.", "Lift your hips and move one hand and the opposite foot together.", "Take short alternating steps forward, keeping your chest open and hips off the floor."], "Taking long steps that strain the wrists or shoulders.", false, 15),
  entry("plank_jacks", "Plank jacks", ["Core","Cardio","Calisthenics"], ["abs","obliques","shoulders","glutes","calves"],
    ["Start in a high plank with feet together and hands beneath your shoulders.", "Hop both feet apart and back together while keeping your hips level.", "Land lightly each time and keep pushing the floor away."], "Letting the lower back dip as the feet move.", false, 15),
  entry("reverse_plank", "Reverse plank", ["Core","Isometric","Calisthenics"], ["glutes","hamstrings","shoulders","abs"],
    ["Sit with your legs straight and palms behind your hips, fingers pointing toward your feet.", "Press through your palms and heels to lift your hips in line with your shoulders and ankles.", "Keep your neck long and breathe steadily, then lower your hips with control."], "Dropping your head back or arching your lower back.", false, 15),
  entry("flutter_kicks", "Flutter kicks", ["Core","Calisthenics"], ["abs","hip_flexors"],
    ["Lie on your back with your hands beside or under your hips and legs extended.", "Brace your middle and alternate small up-and-down kicks with nearly straight legs.", "Keep the low back supported. Raise the legs a little if it starts to lift."], "Using large swings that rock your pelvis.", false, 15),
  entry("bicycle_crunch", "Bicycle crunch", ["Core","Calisthenics"], ["abs","obliques","hip_flexors"],
    ["Lie on your back, knees raised over hips and fingertips resting behind your head.", "Breathe out and turn your ribs to bring one shoulder toward the opposite knee as the other leg extends.", "Switch slowly and keep your low back against the floor."], "Pulling your head forward with your hands."),
  entry("heel_touches", "Alternating heel touches", ["Core","Calisthenics"], ["obliques","abs"],
    ["Lie on your back with knees bent, feet flat and hands by your sides.", "Lift your shoulder blades slightly and reach sideways toward the heel on that side.", "Return through the middle and reach toward your other heel. Keep your neck relaxed."], "Swinging your arms to generate momentum."),
  entry("bridge_march", "Glute bridge march", ["Core","Balance","Calisthenics"], ["glutes","hamstrings","abs","obliques"],
    ["Lie on your back with knees bent. Press through both feet to raise your hips.", "Feel the glute of the planted leg hold your hips level as you lift the opposite knee.", "Set the foot back down gently and repeat on the other side without lowering your hips."], "Letting your pelvis tip toward the lifted leg."),
];

export const extendedById = new Map(EXTENDED.map(e => [e.id, e]));

// Timed routines can mix families. Use the first applicable activity so
// a balance pose that also trains the core keeps its mobility label.
export function timedFamily(id: string): "mobility" | "cardio" | "core" {
  for (const tag of extendedById.get(id)?.activities ?? []) {
    if (tag === "Core") return "core";
    if (tag === "Cardio") return "cardio";
    if (tag === "Yoga" || tag === "Mobility" || tag === "Stretching") return "mobility";
  }
  return "mobility";
}
const additional: Partial<Record<Activity, string[]>> = {
  Stretching: [
    "couch","worlds_greatest","figure_four","seated_hamstring","standing_hip_flexor","forward_fold",
    "calf_wall","supine_twist","knees_to_chest","childs_pose","chest_opener","lat_wall","cross_body",
    "thread_needle","downward_dog","low_lunge","pigeon","cobra","hamstring_bounce","box_stretch",
    "ankle_rock","frog","seated_twist"
  ],
  Mobility: ["sphinx_pose","quad_stand","triceps_stretch","butterfly_stretch"],
  Yoga: ["back_bend","cat_cow","childs_pose","downward_dog","pigeon","cobra","low_lunge","thread_needle","seated_twist","supine_twist","crow_prep","one_foot_crow","block_bridge","crow","reverse_tabletop","full_bridge"],
  Balance: ["knee_circles","front_kick_swing","side_kick_swing","tripod_knees_elbows","assisted_pistol","rolling_pistol","crow","crow_prep","one_foot_crow","handstand","tripod_headstand","single_leg_rdl","kb_single_leg_rdl","bird_dog","pistol_squat","balance_pistol","single_leg_calf_raise"],
  Core: ["alligator_crawl","dead_bug","bird_dog","turkish_get_up","suitcase_carry","kb_suitcase_carry","front_lever","tuck_front_lever","adv_tuck_front_lever","one_leg_front_lever"],
  Calisthenics: ["alligator_crawl","cobra_pushup","back_bend","scapular_pushup","bw_split_squat","bw_bulgarian","assisted_pistol","rolling_pistol","balance_pistol","tripod_knees_elbows","front_lever","adv_tuck_front_lever","tuck_front_lever","one_leg_front_lever","pullup","chinup","dips","push_up","pike_push_up","handstand","wall_handstand","wall_walk","tripod_headstand","crow","crow_prep","one_foot_crow","straight_bar_dip","chest_to_bar","muscle_up","negative_muscle_up","dead_hang","scap_pullup","pullup_negative","inverted_row","plank","side_plank","hollow_hold","hanging_leg_raise","lsit","one_leg_lsit","tuck_lsit","pistol_squat","bw_squat","bodyweight_squat","knee_push_up","wall_push_up","incline_push_up","decline_push_up","deficit_push_up","support_hold","jumping_jacks"],
  Plyometric: ["jumping_jacks","box_jump","broad_jump","jump_squat","med_ball_slam","skipping"],
  Isometric: ["goblet_hold"],
};

export function activitiesOf(id: string, kind: "Strength" | "Mobility" | "Cardio", timed=false, core=false): Activity[] {
  const extra = extendedById.get(id);
  const tags = new Set<Activity>(extra?.activities ?? libraryActivities.get(id) ?? [kind]);
  if (timed && !id.endsWith("_carry")) tags.add("Isometric");
  if (core && !["dead_hang","med_ball_slam","support_hold"].includes(id)) tags.add("Core");
  for (const tag of ACTIVITIES) if (additional[tag]?.includes(id)) tags.add(tag);
  return [...tags];
}
