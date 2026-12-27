import type { Activity, RoutineEntry } from "./activities";
import type { Exercise, Pattern } from "./exercises";
import type { Gear } from "./kit";
import type { Muscle } from "./exercise-tags";
import type { Guide } from "./guides";

// Optional library entries. Only type imports here: exercises, guides and kit
// all consume this data. No external service is needed to read a guide.
export const libraryLifts: Exercise[] = [];
export const libraryMoves: RoutineEntry[] = [];
export const libraryGuides = new Map<string, Guide>();
export const libraryNeeds: Record<string, Gear[]> = {};
export const libraryPrimary = new Map<string, Muscle>();
export const libraryActivities = new Map<string, Activity[]>();
export const moveEquipment: Record<string, string[]> = {};

type Instructions = [setup: string, action: string, finish: string, avoid: string];
type Options = Pick<Exercise, "sides" | "perHand" | "movements" | "aliases">;
function lift(id: string, name: string, pattern: Pattern, equipment: Gear[], muscles: Muscle[],
  [setup, action, finish, avoid, own]: [...Instructions, own: string], options: Options = {}) {
  const band = equipment.includes("resistance_band");
  const bodyweight = !equipment.length;
  const increment = equipment.includes("kettlebell") ? 4 : equipment.includes("machine") ? 5 : 2.5;
  const load = band ? { unloaded: true, increment: 0 }
    : bodyweight ? { bodyweight: true, holds: true, increment: 1 }
    : { increment, startWeight: increment };
  libraryLifts.push({ id, name, patterns: [pattern], autoSelect: false, muscles, cue: action, ...load, ...options });
  libraryNeeds[id] = equipment;
  libraryPrimary.set(id, id.includes("diamond") ? "triceps" : muscles[0]);
  if (bodyweight) libraryActivities.set(id, ["Strength", "Calisthenics"]);
  const check = band ? "Check the band for damage and secure it. " : "";
  libraryGuides.set(id, { steps: [check + setup, action, finish], avoid, own });
}

function move(id: string, name: string, activities: Activity[], muscles: Muscle[], seconds: number,
  perSide: boolean, [setup, action, finish, avoid]: Instructions, aliases: string[] = [], equipment: string[] = []) {
  libraryMoves.push({ id, name, activities, muscles, seconds, perSide, aliases, cue: action,
    guide: { steps: [setup, action, finish], avoid } });
  libraryPrimary.set(id, muscles[0]);
  if (equipment.length) moveEquipment[id] = equipment;
}


// Band
lift("band_row", "Standing band row", "horizontal_pull", ["resistance_band", "band_anchor"], ["upper_back", "lats", "biceps"],
  ["Face a secure chest-high anchor with arms extended.", "Draw both elbows alongside your ribs and feel your shoulder blades come together.", "Reach forward slowly. Ease the tension if you have to lean back.", "Leaning back to finish.", "Finish with both elbows beside your body and collarbones wide."], {aliases: ["resistance band row"]});
lift("band_bent_row", "Band bent-over row", "horizontal_pull", ["resistance_band"], ["lats", "upper_back", "biceps"],
  ["Stand on the middle of a long band and hinge forward.", "Row the ends toward your waist.", "Lower slowly, keeping your back long and your torso still.", "Rounding your back.", "Keep your chest at the same angle as the band tightens."], {aliases: ["bent over resistance band row"]});
lift("band_chest_press", "Band chest press", "horizontal_push", ["resistance_band", "band_anchor"], ["chest", "triceps", "shoulders"],
  ["Face away from a chest-high anchor. Stagger your feet, palms down on the loop.", "Press straight out from your chest, wrists in line with forearms.", "Feel your chest work as you resist the band on the way back.", "Flaring elbows straight out.", "Keep your knuckles in line with your forearms."], {aliases: ["anchored band press"]});
lift("band_fly", "Standing band chest fly", "chest_iso", ["resistance_band", "band_anchor"], ["chest", "shoulders"],
  ["Stand ahead of a secure chest-high anchor, arms open and elbows soft.", "Sweep your hands together in front of your chest.", "Open slowly to a gentle chest stretch. Keep your arms from moving behind your torso.", "Turning the fly into a press.", "Maintain the same small elbow bend from start to finish."], {aliases: ["resistance band fly"]});
lift("band_press", "Band shoulder press", "vertical_push", ["resistance_band"], ["shoulders", "triceps"],
  ["Pin the band under both feet and hold the ends at shoulder height.", "Press upward with your ribs down.", "Lower slowly to shoulder height. Try a lighter band if your back arches.", "Arching your back.", "Finish with your hands stacked over your shoulders."], {aliases: ["band overhead press"]});
lift("band_curl", "Band biceps curl", "biceps", ["resistance_band"], ["biceps", "forearms"],
  ["Stand on a long band, palms forward.", "Curl your hands toward your shoulders with elbows tucked.", "Feel your biceps work as you slowly straighten your arms.", "Swinging your torso.", "Keep the palms facing up through the return."], {aliases: ["band curl"]});
lift("band_reverse_curl", "Band reverse curl", "biceps", ["resistance_band"], ["forearms", "biceps"],
  ["Stand on the band with palms facing your thighs.", "Curl with knuckles leading and wrists straight.", "Uncurl slowly with your elbows still. Keep tension through your forearms.", "Bending the wrists.", "Keep your knuckles level with your forearms."], {aliases: ["overhand band curl"]});
lift("band_pushdown", "Band triceps pushdown", "triceps", ["resistance_band", "band_anchor"], ["triceps"],
  ["Face a secure high anchor and tuck your elbows into your sides.", "Straighten your arms toward your thighs and feel your triceps tighten.", "Bend your elbows slowly, keeping upper arms still.", "Dropping your shoulders to push down.", "Pause with the arms straight and your elbows touching your sides."], {aliases: ["band pressdown"]});
lift("band_overhead_extension", "Band overhead triceps extension", "triceps", ["resistance_band", "band_anchor"], ["triceps"],
  ["Face away from a secure low anchor, elbows up and hands behind your head.", "Extend your elbows so your hands rise overhead.", "Let your hands return behind your head slowly, keeping tension on the band.", "Letting the elbows spread wide.", "Keep the upper arms pointing upward as the elbows straighten."], {aliases: ["overhead band extension"]});
lift("band_lateral_raise", "Band lateral raise", "shoulders", ["resistance_band"], ["shoulders"],
  ["Stand on the band, hands by your sides.", "Raise your arms out to shoulder height with elbows slightly bent.", "Lower slowly. Use a lighter band if you need momentum.", "Rocking to start the lift.", "Lead with the elbows and keep your neck relaxed."], {aliases: ["band side raise"]});
lift("band_front_raise", "Band front raise", "shoulders", ["resistance_band"], ["shoulders"],
  ["Stand on the band and hold both ends in front of your thighs.", "Lift straight ahead to shoulder height.", "Lower slowly without leaning back or letting the band snap you down.", "Leaning backward.", "Stop at shoulder height with the trunk still."], {aliases: ["resistance band front raise"]});
lift("band_shrug", "Band shrug", "horizontal_pull", ["resistance_band"], ["upper_back", "forearms"],
  ["Stand on a band holding its ends by your sides.", "Raise both shoulders straight toward your ears. Pause and feel your upper back tighten.", "Let them settle down slowly.", "Rolling the shoulders.", "Lift both shoulders evenly and let the arms hang long."], {movements: ["shrug"], aliases: ["resistance band shrugs"]});
lift("band_reverse_fly", "Band bent-over reverse fly", "horizontal_pull", ["resistance_band"], ["shoulders", "upper_back"],
  ["Stand on the band and hinge, arms hanging down.", "Spread your arms out wide with a small elbow bend.", "Lower your hands slowly, keeping tension at the backs of your shoulders.", "Straightening your torso during the lift.", "Move both hands through matching arcs."], {movements: ["rear_delt_fly"], aliases: ["band bent over lateral raise"]});
lift("band_squat", "Resistance band squat", "squat", ["resistance_band"], ["quads", "glutes"],
  ["Stand on a long band and hold its ends at your shoulders.", "Lower slowly with knees in line with toes and both feet flat.", "Stand through both feet without bouncing out of the bottom.", "Letting your knees collapse inward.", "Keep tension even on both sides of the band."], {aliases: ["banded squat"]});
lift("band_deadlift", "Resistance band deadlift", "hinge", ["resistance_band"], ["glutes", "hamstrings", "lower_back"],
  ["Pin the band under both feet. Hinge back and grip the ends with straight arms.", "Push the floor away and stand tall.", "Send your hips back and bend your knees to lower under control.", "Pulling with a rounded back.", "Finish tall with the band close to your legs."], {aliases: ["banded deadlift"]});
lift("band_good_morning", "Band good morning", "hinge", ["resistance_band"], ["hamstrings", "glutes", "lower_back"],
  ["Stand on a loop and hold the top at your chest, clear of your neck.", "Hinge back with soft knees until you feel your hamstrings stretch.", "Press through your feet and squeeze your glutes to stand tall.", "Bending through your spine.", "Keep the distance between ribs and pelvis steady."], {aliases: ["band hip hinge"]});
lift("band_bridge", "Banded glute bridge", "hinge", ["resistance_band"], ["glutes", "hamstrings"],
  ["Lie on your back with a mini band above bent knees and feet planted.", "Press your knees gently out and squeeze your glutes to lift your hips.", "Lower your pelvis slowly.", "Arching your back at the top.", "Keep both knees over the middle of your feet at the top."], {movements: ["hip_extension"], aliases: ["mini band bridge"]});
lift("band_clam", "Banded clamshell", "hamstrings", ["resistance_band"], ["glutes"],
  ["Lie on one side with a loop above bent knees and heels together.", "Open the top knee with heels together. Feel the side of your top hip work.", "Close the knees slowly.", "Rolling your pelvis backward.", "Stop opening the knee just before the pelvis begins to turn."], {sides: true, movements: ["hip_abduction"], aliases: ["band clam"]});
lift("band_lateral_walk", "Lateral band walk", "lunge", ["resistance_band"], ["glutes", "quads"],
  ["Place a loop above the knees and sit into a shallow squat.", "Step sideways, keeping feet parallel.", "Bring the trailing foot in slowly. Keep the band taut and count steps each way.", "Dragging the trailing foot.", "Keep the hips at one height from step to step."], {sides: true, movements: ["hip_abduction"], aliases: ["mini band side steps"]});
lift("band_abduction", "Standing band hip abduction", "hamstrings", ["resistance_band"], ["glutes"],
  ["Loop a band around your ankles and hold a support.", "Move one leg sideways with toes forward.", "Slowly bring the leg in, keeping tension at the side of your hip.", "Leaning away from the working leg.", "Pause with your belt line level."], {sides: true, movements: ["hip_abduction"], aliases: ["mini band leg raise"]});
lift("band_kickback", "Standing band glute kickback", "hinge", ["resistance_band"], ["glutes", "hamstrings"],
  ["Hold a support with a loop above your ankles.", "Squeeze your glute to bring one leg a short way behind you.", "Lower until your toes touch down softly, hips facing forward.", "Arching the low back.", "Finish the kick with both hip bones facing forward."], {sides: true, movements: ["hip_extension"], aliases: ["band hip extension"]});
lift("band_calf_raise", "Band calf raise", "calves", ["resistance_band"], ["calves"],
  ["Stand with the band under both forefeet and ends at your shoulders.", "Rise onto the balls of your feet.", "Pause at the top. Lower both heels slowly without bouncing into the next rep.", "Rolling onto the outer feet.", "Balance evenly across the balls of both feet."], {aliases: ["resisted heel raise"]});
lift("band_pallof", "Band Pallof press", "abs", ["resistance_band", "band_anchor"], ["obliques", "abs"],
  ["Stand sideways to a secure chest-high anchor, hands at your sternum.", "Press straight ahead while resisting the pull to turn.", "Pause and feel your trunk resist the pull. Return slowly to your chest.", "Twisting toward the anchor.", "Hold the hands at full reach with your sternum facing forward."], {sides: true, movements: ["anti_rotation"], aliases: ["band anti rotation press"]});
lift("band_chop", "High-to-low band woodchop", "abs", ["resistance_band", "band_anchor"], ["obliques", "abs", "shoulders"],
  ["Stand sideways to a secure high anchor and grip the band with both hands.", "Pivot your feet as you turn your hips and chest, drawing the band toward your far hip.", "Unwind slowly, resisting the pull of the band.", "Twisting over a planted knee.", "Let the back foot pivot with the turn."], {sides: true, movements: ["rotation"], aliases: ["band woodchop high to low"]});
lift("band_lift", "Low-to-high band woodchop", "abs", ["resistance_band", "band_anchor"], ["obliques", "abs", "shoulders"],
  ["Stand sideways to a secure low anchor, hands near the closer hip.", "Pivot your feet and turn your chest as you lift diagonally toward the far shoulder.", "Slowly reverse the path.", "Throwing your arms past your shoulder.", "Finish over the far hip without leaning backward."], {sides: true, movements: ["rotation"], aliases: ["band woodchop low to high"]});

// Bodyweight
lift("bw_reverse_lunge", "Bodyweight reverse lunge", "lunge", [], ["quads", "glutes", "hamstrings"],
  ["Stand tall with feet hip-width apart.", "Keep one foot planted. Step the other back and lower your rear knee slowly.", "Press through the front foot to stand.", "Stepping back into a narrow, wobbly stance.", "Stay balanced at the bottom with the whole front foot down."], {sides: true, aliases: ["bodyweight step back lunge"]});
lift("bw_forward_lunge", "Bodyweight forward lunge", "lunge", [], ["quads", "glutes"],
  ["Start standing with room ahead.", "Step forward and bend both knees, keeping the lead heel down.", "Settle your weight before pushing off the front foot to step back.", "Landing with a stiff knee.", "Keep the front knee tracking in the direction of your toes."], {sides: true, aliases: ["forward lunge"]});
lift("bw_walking_lunge", "Bodyweight walking lunge", "lunge", [], ["glutes", "quads"],
  ["Stand at the start of a clear path.", "Take a steady step forward and lower your back knee under control.", "Stand through the leading leg and stride forward with the other foot.", "Rushing past a wobbly landing.", "Get steady at the top of each stride."], {sides: true, aliases: ["walking lunges without weights"]});
lift("bw_side_lunge", "Bodyweight lateral lunge", "lunge", [], ["adductors", "glutes", "quads"],
  ["Stand with feet together.", "Step wide and sit back over the stepping leg, keeping the other leg long.", "Feel the inside of the long leg stretch. Push through the bent leg to return.", "Lifting the bent leg’s heel.", "Feel the stepping foot take the load before you push back."], {sides: true, aliases: ["side lunge"]});
lift("cossack_squat", "Cossack squat", "squat", [], ["adductors", "glutes", "quads"],
  ["Take a wide stance near a support.", "Shift low over one heel, turning the opposite toes upward as that leg straightens.", "Press smoothly back to center. Keep the depth you can control on both sides.", "Forcing depth as the supporting heel rises.", "Stay tall over the bent leg at your lowest comfortable point."], {sides: true, aliases: ["cossack lunge"]});
lift("bw_step_up", "Bodyweight step-up", "lunge", [], ["quads", "glutes"],
  ["Place one whole foot on a low stable step.", "Press through the foot on the step to stand tall. Keep the trailing foot light.", "Step down slowly with the trailing leg first.", "Springing off the lower foot.", "Balance at the top before stepping down."], {sides: true, aliases: ["stair step up"]});
lift("lateral_step_up", "Lateral step-up", "lunge", [], ["glutes", "quads"],
  ["Stand beside a low step with your nearer foot on top.", "Drive through that foot to rise sideways.", "Lower until the outside foot touches down quietly.", "Dropping one hip.", "Finish with both hips level above the step."], {sides: true, aliases: ["side step up"]});
lift("step_down", "Forward step-down", "quads", [], ["quads", "glutes"],
  ["Stand on a low step near a rail with one foot free.", "Bend your standing knee and reach the free heel toward the floor ahead.", "Tap down quietly and stand through the leg on the step.", "Pushing off the tapping foot.", "Touch the heel down as quietly as possible."], {sides: true, aliases: ["heel tap step down"]});
lift("bw_single_rdl", "Bodyweight single-leg Romanian deadlift", "hinge", [], ["hamstrings", "glutes", "abs"],
  ["Stand on one leg with a soft knee.", "Hinge slowly, reaching the free leg back until you feel a stretch behind the standing thigh.", "Push through the standing foot to come upright.", "Opening the raised hip toward the ceiling.", "Keep both hip bones facing down at the end of the hinge."], {sides: true, aliases: ["single leg hip hinge"]});
lift("bw_good_morning", "Bodyweight good morning", "hinge", [], ["hamstrings", "glutes", "lower_back"],
  ["Stand tall with hands across your chest.", "Push your hips back with soft knees until you feel your hamstrings stretch.", "Drive your hips forward to stand.", "Rounding your shoulders and back.", "Stop at the stretch with a long spine."], {aliases: ["unloaded hip hinge"]});
lift("frog_pump", "Frog pump", "hinge", [], ["glutes", "hamstrings"],
  ["Lie back with soles together and knees comfortably apart.", "Press the outer edges of your feet down. Squeeze your glutes to lift your hips.", "Lower slowly until your pelvis touches down.", "Forcing the knees toward the floor.", "Keep the soles together at the top."], {movements: ["hip_extension"], aliases: ["butterfly bridge"]});
lift("bw_hip_thrust", "Bodyweight hip thrust", "hinge", [], ["glutes", "hamstrings"],
  ["Rest your upper back against a stable low sofa with feet flat.", "Drive through both feet and squeeze your glutes until torso and thighs line up.", "Lower slowly with your chin slightly tucked.", "Pushing through your neck.", "Finish with the ribs down and shins close to vertical."], {movements: ["hip_extension"], aliases: ["unweighted hip thrust"]});
lift("donkey_kick", "Donkey kick", "hinge", [], ["glutes", "hamstrings"],
  ["Start on hands and knees.", "Lift one bent leg behind you with the heel toward the ceiling.", "Stop before your back arches. Bring the knee slowly back under your hip.", "Arching your back to lift higher.", "Keep the bend in your working knee unchanged."], {sides: true, movements: ["hip_extension"], aliases: ["quadruped hip extension"]});
lift("fire_hydrant", "Fire hydrant", "hamstrings", [], ["glutes", "abs"],
  ["Set hands under shoulders and knees under hips.", "Lift one bent knee out to the side. Stop before your hips begin to roll.", "Lower while keeping weight even through the hands.", "Twisting your trunk.", "Stay square to the floor as the knee rises."], {sides: true, movements: ["hip_abduction"], aliases: ["quadruped hip abduction"]});
lift("clamshell", "Side-lying clamshell", "hamstrings", [], ["glutes"],
  ["Lie on one side with knees bent and heels together.", "Raise the top knee with heels together. Feel the side of your hip work.", "Lower with control.", "Rolling backward.", "Keep one hip stacked directly above the other."], {sides: true, movements: ["hip_abduction"], aliases: ["clam shell"]});
lift("diamond_push_up", "Diamond push-up", "horizontal_push", [], ["chest", "triceps", "shoulders"],
  ["Make a small diamond with thumbs and index fingers under your chest.", "Bend your elbows close to your sides and lower as one unit.", "Pause just above your hands, then press back up as one unit.", "Letting the hips sag.", "Pause with your chest just above your hands."], {aliases: ["triangle push up"]});
lift("wide_push_up", "Wide-grip push-up", "horizontal_push", [], ["chest", "shoulders", "triceps"],
  ["Set hands slightly wider than shoulders in a high plank.", "Lower your chest slowly between your hands, elbows angled back.", "Press up with shoulders and hips rising together.", "Spreading the hands so far you lose control.", "Lower the chest and hips together."], {aliases: ["wide push up"]});
lift("archer_push_up", "Archer push-up", "horizontal_push", [], ["chest", "triceps", "shoulders", "abs"],
  ["Take a wide high plank with hands slightly turned out.", "Shift toward one hand as its elbow bends and the other arm lengthens.", "Push through the bent arm to return to center. Shorten the shift if you lose control.", "Locking the straight arm under strain.", "Control the shift toward each hand equally."], {sides: true, aliases: ["side to side push up"]});
lift("release_push_up", "Hand-release push-up", "horizontal_push", [], ["chest", "triceps", "abs"],
  ["Start in a plank, hands under shoulders.", "Lower to the floor and briefly lift your palms.", "Plant your palms, brace your abs and press your chest and hips up together.", "Peeling the chest up before the hips.", "Brace your trunk before the hands leave the floor."], {aliases: ["hand release press up"]});
lift("kneeling_diamond", "Kneeling diamond push-up", "horizontal_push", [], ["chest", "triceps", "shoulders"],
  ["Kneel with thumbs and index fingers forming a diamond under your chest. Keep hips in line with your torso.", "Lower your chest between your thumbs with elbows tucked.", "Press back up from the knees.", "Folding at the hips.", "Keep a straight line from knees to shoulders."], {aliases: ["knee diamond push up"]});
lift("incline_diamond", "Incline diamond push-up", "horizontal_push", [], ["chest", "triceps", "shoulders"],
  ["Make a small diamond with your hands on a fixed counter. Walk back into a plank.", "Bring your sternum toward your hands, elbows tracking back.", "Push the counter away to straighten your arms.", "Letting the head reach forward.", "Bring your chest to the same point on the counter each time."], {aliases: ["elevated diamond push up"]});
lift("reverse_crunch", "Reverse crunch", "abs", [], ["abs", "hip_flexors"],
  ["Lie face up with knees bent over hips.", "Exhale and use your abs to curl your pelvis toward your ribs until the tailbone lifts.", "Unroll slowly without changing the knee angle.", "Swinging your legs.", "Feel your abs curl your tailbone off the floor."], {aliases: ["reverse abdominal curl"]});
lift("v_up", "V-up", "abs", [], ["abs", "hip_flexors"],
  ["Lie long with arms overhead.", "Raise legs and upper body together, reaching toward your shins.", "Lower both together slowly. Bend your knees slightly if you need momentum to rise.", "Pulling your chin hard to your chest.", "Control the last few inches before your heels touch down."], {aliases: ["jackknife sit up"]});
lift("side_crunch", "Side-lying oblique crunch", "abs", [], ["obliques", "abs"],
  ["Lie on one side with knees bent, lower arm resting ahead and top hand behind your ear.", "Curl your ribs toward your top hip. Feel your side tighten without pushing off the floor.", "Lower your shoulder slowly.", "Pulling on your neck.", "Keep the upper hip stacked as your ribs lift."], {sides: true, movements: ["trunk_flexion"], aliases: ["side crunch"]});
lift("plank_up_down", "Up-down plank", "abs", [], ["abs", "triceps", "shoulders"],
  ["Begin on your forearms with feet a little apart.", "Plant one palm then the other to rise to a high plank.", "Lower one forearm at a time with hips level. Switch the lead arm for the other side.", "Rocking the hips side to side.", "Keep your feet planted and your belt line level."], {sides: true, movements: ["anti_extension"], aliases: ["commando plank"]});

// Kettlebell
lift("kb_clean", "Single-arm KB clean", "hinge", ["kettlebell"], ["glutes", "hamstrings", "upper_back", "forearms"],
  ["Hinge, grip a light bell just ahead of you and hike it back between your thighs.", "Snap your hips forward and draw the elbow close, guiding the hand through the handle.", "Catch softly at the shoulder and guide the bell back into the hinge.", "Flipping the bell over your wrist.", "Meet the bell quietly in the rack with a straight wrist."], {sides: true, movements: ["hinge"], aliases: ["kettlebell clean"]});
lift("kb_clean_press", "KB clean and press", "vertical_push", ["kettlebell"], ["shoulders", "glutes", "triceps", "hamstrings"],
  ["Hinge, grip a light bell in one hand and hike it back between your thighs.", "Extend your hips, guiding the bell close into a soft shoulder rack.", "Press overhead. Lower slowly to the shoulder before hinging to reset.", "Letting the bell crash against the forearm.", "Settle the bell at the shoulder before starting the press."], {sides: true, movements: ["hinge", "vertical_press"], aliases: ["kettlebell clean press"]});
lift("kb_push_press", "Single-arm KB push press", "vertical_push", ["kettlebell"], ["shoulders", "quads", "triceps"],
  ["Hold one bell at your shoulder with a straight wrist.", "Dip slightly at knees and hips, then drive through your legs to press overhead.", "Guide the bell back to the shoulder, softening your knees as it settles.", "Leaning backward under the bell.", "Time the arm drive with the end of the leg drive."], {sides: true, aliases: ["kettlebell push press"]});
lift("kb_half_press", "Half-kneeling KB press", "vertical_push", ["kettlebell"], ["shoulders", "triceps", "abs"],
  ["Kneel on the same side as the racked bell with the opposite foot forward.", "Press vertically, keeping your pelvis level.", "Lower slowly to the same shoulder. Leave your ego aside and go lighter if you lean.", "Flaring your ribs.", "Keep the lower ribs over the pelvis at full reach."], {sides: true, aliases: ["kneeling kettlebell shoulder press"]});
lift("kb_floor_single", "Single-arm KB floor press", "horizontal_push", ["kettlebell"], ["chest", "triceps", "shoulders"],
  ["Lie on your back with knees bent and the bell resting against the outside of your forearm.", "Press straight up over the working shoulder.", "Lower slowly until the upper arm rests on the floor. Pause without bouncing.", "Bending the wrist backward.", "Keep your forearm vertical when the upper arm touches down."], {sides: true, aliases: ["one arm kettlebell chest press"]});
lift("kb_swing_single", "Single-arm KB swing", "hinge", ["kettlebell"], ["glutes", "hamstrings", "forearms", "abs"],
  ["Set a light bell just ahead of you. Hinge, grip it with one hand and hike it high between your thighs.", "Snap your hips straight and let the bell float forward below shoulder height.", "Let the bell fall before hinging again. Keep your shoulder relaxed.", "Twisting the shoulders with the bell.", "Let the hips power the swing and the arm guide it."], {sides: true, movements: ["hinge"], aliases: ["one arm kettlebell swing"]});
lift("kb_sumodead", "KB sumo deadlift", "hinge", ["kettlebell"], ["glutes", "adductors", "quads"],
  ["Take a wide stance with the bell centered between your feet.", "Bend knees outward and hinge to grip, then stand with arms long.", "Lower under control until the bell settles between your feet.", "Letting knees fall inward.", "Drive through both feet with the bell centered."], {aliases: ["wide stance kettlebell deadlift"]});
lift("kb_suitcase_deadlift", "KB suitcase deadlift", "hinge", ["kettlebell"], ["glutes", "hamstrings", "obliques", "forearms"],
  ["Set a bell just outside one foot.", "Bend knees and hips to grasp it and stand without tipping sideways.", "Keep your shoulders level as you set the bell down quietly beside your foot.", "Hiking one shoulder.", "Keep your shoulders level from floor to standing."], {sides: true, movements: ["hinge", "lateral_stability"], aliases: ["offset kettlebell deadlift"]});
lift("kb_rack_squat", "Single-arm KB front squat", "squat", ["kettlebell"], ["quads", "glutes", "obliques"],
  ["Rack one bell against your shoulder, elbow near ribs.", "Sit between your heels with both feet grounded.", "Stand evenly through both feet. Go lighter if the bell pulls you to one side.", "Leaning toward the loaded side.", "Stay centered between both feet under the uneven load."], {sides: true, aliases: ["offset kettlebell squat"]});
lift("kb_reverse_lunge", "KB goblet reverse lunge", "lunge", ["kettlebell"], ["quads", "glutes", "abs"],
  ["Hold one bell by its horns at chest height.", "Keep your front foot planted. Step back and lower your rear knee slowly.", "Press through the whole front foot to return.", "Letting the bell drift away.", "Keep the bell at the same distance from your chest throughout."], {sides: true, aliases: ["kettlebell step back lunge"]});
lift("kb_side_lunge", "KB lateral lunge", "lunge", ["kettlebell"], ["glutes", "adductors", "quads"],
  ["Hold a bell at chest height with both hands.", "Step sideways, sitting back over that foot while the opposite leg lengthens.", "Feel the bent leg take your weight before you push back to center.", "Rolling onto the inside edge of the foot.", "Keep the bent knee pointing in the same direction as the foot."], {sides: true, aliases: ["kettlebell side lunge"]});
lift("kb_split_squat", "KB goblet split squat", "lunge", ["kettlebell"], ["quads", "glutes"],
  ["Hold a bell at your chest in a staggered stance.", "Lower your back knee while keeping the front foot planted.", "Pause at a comfortable depth. Stand without moving either foot.", "Balancing on a narrow line.", "Lower straight down between your feet."], {sides: true, aliases: ["kettlebell stationary lunge"]});
lift("kb_halo", "KB halo", "shoulders", ["kettlebell"], ["shoulders", "upper_back", "abs"],
  ["Hold a light kettlebell upside down by the horns at your chest.", "Guide the bell slowly past one ear, behind your head and around the other ear.", "Return to your chest. Repeat in the other direction.", "Moving your head to dodge the bell.", "Keep the circle close enough to control without brushing your head."], {sides: true, movements: ["shoulder_circle"], aliases: ["kettlebell around the head"]});
lift("kb_windmill", "Low KB windmill", "hinge", ["kettlebell"], ["obliques", "glutes", "hamstrings"],
  ["Hold a light bell low in your left hand. Angle both feet left and raise your right arm.", "Shift your right hip back and slide the bell down the left leg, rotating your chest up.", "Stop while your spine is long. Drive your hips forward to rise, then switch sides.", "Reaching for the floor by rounding your spine.", "Only go as low as you can keep both arms aligned."], {sides: true, movements: ["hinge", "rotation"], aliases: ["low kettlebell windmill"]});
lift("kb_gorilla_row", "KB gorilla row", "horizontal_pull", ["kettlebell"], ["lats", "upper_back", "biceps", "abs"],
  ["Hinge over two bells between your feet in a wide stance.", "Press one handle down while rowing the other toward your hip.", "Lower the bell quietly to the floor before rowing on the other side.", "Rotating the entire torso to lift.", "Keep the resting bell planted during the opposite pull."], {sides: true, perHand: true, aliases: ["alternating kettlebell row"]});

// Strength
lift("landmine_press", "Single-arm landmine press", "vertical_push", ["barbell", "landmine"], ["shoulders", "triceps", "chest"],
  ["Face a secured landmine with the sleeve at one shoulder and opposite foot forward.", "Press up and forward along the bar’s arc.", "Guide the sleeve slowly to your shoulder. Reduce the load if your ribs lift.", "Arching back to finish.", "Reach along the arc without turning your trunk."], {sides: true, aliases: ["standing landmine press"]});
lift("landmine_kneeling", "Half-kneeling landmine press", "vertical_push", ["barbell", "landmine"], ["shoulders", "triceps", "abs"],
  ["Kneel on the pressing side facing a secured landmine.", "Press the sleeve diagonally up from your shoulder.", "Lower slowly with your torso upright and hips still.", "Rotating toward the bar.", "Keep the rear hip stacked over its knee."], {sides: true, aliases: ["kneeling landmine press"]});
lift("landmine_squat", "Landmine squat", "squat", ["barbell", "landmine"], ["quads", "glutes"],
  ["Cup the end of a secured landmine at chest height.", "Lower between your heels, following the arc of the bar.", "Pause without bouncing, then push through both feet to rise.", "Lifting the heels.", "Keep the sleeve against the upper chest."], {aliases: ["landmine front squat"]});
lift("landmine_row", "Single-arm landmine row", "horizontal_pull", ["barbell", "landmine"], ["lats", "upper_back", "biceps"],
  ["Stand beside a secured bar facing away from the pivot and hinge over it.", "Grip just behind the sleeve and pull toward your hip.", "Feel your back working as you lower slowly to a long arm.", "Opening the chest sideways.", "Guide your elbow close to your side as you pull."], {sides: true, aliases: ["one arm landmine row"]});
lift("landmine_rdl", "Landmine Romanian deadlift", "hinge", ["barbell", "landmine"], ["hamstrings", "glutes", "lower_back"],
  ["Face the secured pivot and cup the sleeve in both hands in front of your thighs.", "Push hips back with soft knees and arms long.", "When your hamstrings feel taut, push through your feet to stand.", "Squatting down instead of hinging.", "Stop at the hamstring stretch with a steady spine."], {aliases: ["landmine rdl"]});
lift("cable_chest_press", "Standing cable chest press", "horizontal_push", ["cable"], ["chest", "triceps", "shoulders"],
  ["Take a staggered stance between two chest-height pulleys with handles beside your chest.", "Press forward until arms are nearly straight.", "Bring your hands back slowly, keeping tension across your chest.", "Letting the cables pull you off balance.", "Keep the two handles moving at the same speed."], {aliases: ["standing cable press"]});
lift("cable_one_row", "Single-arm seated cable row", "horizontal_pull", ["cable"], ["lats", "upper_back", "biceps"],
  ["Sit facing a low pulley with one handle and feet braced.", "Draw the elbow toward your hip, keeping shoulders square.", "Let the arm lengthen slowly. Keep your torso still as the handle travels forward.", "Rocking your trunk.", "Finish with the working shoulder level with the other one."], {sides: true, aliases: ["one arm cable row"]});
lift("cable_pulldown_one", "Half-kneeling single-arm cable pulldown", "vertical_pull", ["cable"], ["lats", "biceps", "upper_back"],
  ["Kneel facing a high pulley with the working knee down.", "Draw the handle toward your shoulder, elbow moving to your side.", "Feel the stretch down your side as you slowly reach up.", "Tilting sideways.", "Keep the working elbow moving toward your ribs."], {sides: true, aliases: ["kneeling one arm lat pulldown"]});
lift("cable_bayesian", "Bayesian cable curl", "biceps", ["cable"], ["biceps", "forearms"],
  ["Face away from a low pulley and step ahead so your upper arm sits slightly behind you.", "Curl the handle without moving your elbow forward.", "Uncurl slowly until you feel a comfortable stretch through your biceps.", "Forcing the shoulder back.", "Keep the upper arm slightly behind your torso on the return."], {sides: true, aliases: ["behind the back cable curl"]});
lift("cable_reverse_curl", "Cable reverse curl", "biceps", ["cable"], ["forearms", "biceps"],
  ["Hold a low pulley bar overhand with arms down.", "Curl with elbows close and wrists straight.", "Keep your forearms working as you lower the bar slowly to your thighs.", "Letting wrists fold.", "Lead with the knuckles and keep the bar level."], {aliases: ["overhand cable curl"]});
lift("cable_triceps_one", "Single-arm cable triceps pushdown", "triceps", ["cable"], ["triceps"],
  ["Face a high pulley and tuck one elbow beside your ribs.", "Straighten your arm toward your thigh and feel your triceps tighten.", "Return to a bent elbow under control.", "Swinging the upper arm.", "Straighten only the elbow while keeping your shoulder still."], {sides: true, aliases: ["single arm cable pressdown"]});
lift("cable_hip_abduction", "Cable hip abduction", "hamstrings", ["cable"], ["glutes"],
  ["Stand side-on to a low pulley with a cuff on the far ankle and hold a support.", "Move the far leg out sideways with toes forward.", "Bring the leg in slowly. Stop before the weight stack touches down.", "Leaning toward the machine.", "Point the working toes straight ahead throughout the arc."], {sides: true, movements: ["hip_abduction"], aliases: ["cable side leg raise"]});
lift("cable_hip_adduction", "Cable hip adduction", "hamstrings", ["cable"], ["adductors"],
  ["Stand sideways with a cuff on the near ankle and hold a support.", "Draw that leg inward across the front of the standing leg.", "Resist the cable as the leg moves back out. Feel your inner thigh working.", "Turning the pelvis to gain range.", "Keep the standing leg steady as the cuff crosses in front."], {sides: true, movements: ["hip_adduction"], aliases: ["cable inner thigh pull"]});
lift("cable_low_chop", "Low-to-high cable woodchop", "abs", ["cable"], ["obliques", "abs", "shoulders"],
  ["Stand side-on to a low cable holding the handle near the closer hip.", "Pivot through the feet and turn to lift toward the far shoulder.", "Follow the same diagonal back slowly, resisting the pull.", "Keeping the feet fixed as knees twist.", "Finish balanced over the far foot."], {sides: true, movements: ["rotation"], aliases: ["cable lift"]});
lift("db_sumo", "DB sumo squat", "squat", ["dumbbells"], ["quads", "glutes", "adductors"],
  ["Hold a single dumbbell vertically between your legs with a wide stance.", "Lower between your knees while they track over your toes.", "Stand through both feet without bouncing the weight off the floor.", "Collapsing the knees inward.", "Track both knees over the toes while the dumbbell hangs vertically."], {aliases: ["wide stance dumbbell squat"]});
lift("db_thrust", "DB hip thrust", "hinge", ["dumbbells", "bench"], ["glutes", "hamstrings"],
  ["Brace your upper back against a stable bench and secure a padded dumbbell across your hips.", "Drive through both feet to bring hips in line with shoulders and knees.", "Pause and feel your glutes tighten. Lower slowly, keeping the weight secure.", "Overextending the low back.", "Stop when shoulders, hips and knees form a straight line."], {movements: ["hip_extension"], aliases: ["dumbbell bench hip thrust"]});
lift("db_pullover_floor", "DB floor pullover", "vertical_pull", ["dumbbells"], ["lats", "chest", "triceps"],
  ["Lie on the floor holding one dumbbell securely above your chest in both hands.", "Move the weight slowly overhead with soft elbows and ribs down.", "Stop at a comfortable stretch, before the weight touches down. Pull it back over your chest.", "Arching your back to reach farther.", "Keep the rib cage still as the dumbbell passes overhead."], {aliases: ["floor dumbbell pullover"]});
lift("db_squeeze", "DB squeeze press", "horizontal_push", ["dumbbells", "bench"], ["chest", "triceps"],
  ["Lie on a flat bench and hold two dumbbells together above mid-chest.", "Keep squeezing inward as you lower them slowly toward your chest.", "Press straight up, keeping both weights level and touching.", "Losing contact between the weights.", "Maintain even pressure between the dumbbells throughout the press."], {perHand: true, aliases: ["hex press"]});
lift("db_zottman", "Zottman curl", "biceps", ["dumbbells"], ["biceps", "forearms"],
  ["Stand with a dumbbell in each hand and palms forward.", "Curl up and rotate the palms down at the top.", "Lower slowly with palms down. Turn them forward again at the bottom.", "Turning the wrists mid-lift.", "Rotate at the top with elbows close to your ribs."], {perHand: true, aliases: ["dumbbell zottman curl"]});
lift("db_cross_hammer", "Cross-body hammer curl", "biceps", ["dumbbells"], ["forearms", "biceps"],
  ["Hold a dumbbell by your side with palm inward.", "Curl diagonally toward the opposite shoulder with thumb up.", "Resist the weight on the way down. Go lighter if you need to swing.", "Rotating your trunk.", "Keep the thumb above the little finger as you curl."], {sides: true, aliases: ["pinwheel curl"]});
lift("db_skullcrusher", "DB skull crusher", "triceps", ["dumbbells", "bench"], ["triceps"],
  ["Lie on a bench with light dumbbells above your shoulders, palms facing each other.", "Keep upper arms still. Bend your elbows slowly, lowering the weights beside your head.", "Straighten your elbows and feel your triceps work. Keep both wrists straight.", "Flaring the elbows apart.", "Keep the upper arms still while the forearms move."], {perHand: true, aliases: ["lying dumbbell triceps extension"]});
lift("db_reverse_fly_incline", "Chest-supported DB reverse fly", "horizontal_pull", ["dumbbells", "bench"], ["shoulders", "upper_back"],
  ["Lie chest-down on an incline bench, arms hanging.", "Sweep the dumbbells out to the sides with soft elbows.", "Feel the backs of your shoulders work as you lower the weights slowly.", "Lifting your chest off the pad.", "Keep your chest supported throughout the lift."], {perHand: true, movements: ["rear_delt_fly"], aliases: ["incline dumbbell reverse fly"]});
lift("cable_shrug", "Cable shrug", "horizontal_pull", ["cable"], ["upper_back", "forearms"],
  ["Stand facing a low pulley with a straight bar at thigh height.", "Lift the shoulders toward your ears with straight arms.", "Pause at the top, then lower slowly without rolling the shoulders.", "Rolling your shoulders.", "Keep the arms long as the shoulders rise."], {movements: ["shrug"], aliases: ["low pulley shrug"]});
lift("machine_single_press", "Single-leg leg press", "squat", ["machine"], ["quads", "glutes"],
  ["Sit in a leg press approved for single-leg use with your back supported and one foot centered on its side of the platform.", "Bend the working knee slowly. Stop before your pelvis starts to lift.", "Press through the whole foot, stopping just short of locking the knee.", "Rotating the pelvis away from the pad.", "Keep the working knee aligned with the middle of the foot."], {sides: true, aliases: ["unilateral leg press"]});
lift("cable_pullover_rope", "Kneeling rope cable pullover", "vertical_pull", ["cable"], ["lats", "triceps", "abs"],
  ["Kneel facing a high rope attachment with arms long and torso slightly inclined.", "Sweep the rope toward your thighs with a small fixed elbow bend.", "Resist the cable as your arms rise. Keep your ribs down and feel your lats lengthen.", "Turning the pullover into a triceps pushdown.", "Keep your ribs down as you reach overhead."], {aliases: ["kneeling straight arm pulldown"]});

libraryActivities.set("bw_single_rdl", ["Strength", "Calisthenics", "Balance"]);
libraryActivities.set("kb_windmill", ["Strength", "Core"]);
libraryActivities.set("kb_suitcase_deadlift", ["Strength", "Core"]);

// Mobility
move("shoulder_cars", "Shoulder controlled articular rotations", ["Mobility"], ["shoulders", "upper_back"], 15, true,
  ["Stand tall with one arm by your thigh.", "Trace a slow circle overhead, rotating the arm inward as it travels behind you.", "Reverse slowly. Make the circle smaller if your ribs start to turn.", "Twisting the ribs to gain range."], ["shoulder cars"]);
move("hip_cars", "Quadruped hip circles", ["Mobility"], ["glutes", "hip_flexors", "abs"], 15, true,
  ["Start on all fours, keeping your pelvis level.", "Draw one knee forward, out and around behind you.", "Reverse slowly through the range you can control without shifting your hips.", "Rolling the hips sideways."], ["hip cars"]);
move("wrist_rocks", "Quadruped wrist rocks", ["Mobility"], ["forearms"], 30, false,
  ["Kneel with palms down and fingers pointing forward.", "Shift a little weight forward until you feel a gentle stretch in your forearms.", "Rock back before your palms lift.", "Forcing weight onto painful wrists."]);
move("wrist_flexor_stretch", "Wrist flexor stretch", ["Mobility", "Stretching"], ["forearms"], 15, true,
  ["Reach one arm forward, palm up.", "Use the other hand to ease fingers toward the floor.", "Feel a gentle stretch inside your forearm. Hold still and release slowly.", "Pulling hard on individual fingers."]);
move("wrist_extensor_stretch", "Wrist extensor stretch", ["Mobility", "Stretching"], ["forearms"], 15, true,
  ["Reach one arm forward, palm down.", "Bend the wrist down and gently guide the back of the hand toward you.", "Pause at a mild stretch along the back of your forearm. Ease out slowly.", "Forcing the elbow into lockout."]);
move("adductor_rock", "Adductor rock-back", ["Mobility"], ["adductors", "glutes"], 15, true,
  ["Kneel on all fours and extend one leg sideways with foot flat.", "Rock back slowly toward the bent heel until you feel the inner thigh stretch.", "Return until shoulders are over hands.", "Rounding your low back to go farther."], ["groin rock back"]);
move("t_spine_rotation", "Quadruped thoracic rotation", ["Mobility"], ["upper_back", "obliques"], 15, true,
  ["On all fours place one hand behind your ear.", "Turn that elbow toward the opposite wrist, then up toward the ceiling.", "Turn slowly from the ribs, keeping both hips over the knees.", "Pulling on your neck."], ["t spine rotations"]);
move("wall_pec_stretch", "Doorway chest stretch", ["Mobility", "Stretching"], ["chest", "shoulders"], 15, true,
  ["Bend one elbow just below shoulder height and rest your forearm on a door frame.", "Step gently forward until the chest stretches.", "Breathe into a gentle stretch without bouncing, then step back.", "Driving the front of the shoulder forward."], ["pec stretch"], ["Door frame"]);
move("side_lying_windmill", "Side-lying windmill", ["Mobility"], ["upper_back", "shoulders", "chest"], 15, true,
  ["Lie on one side with knees stacked and arms reaching forward.", "Sweep the top arm overhead in a large arc as your chest opens.", "Follow your hand with your eyes and retrace the arc slowly.", "Letting the top knee lift."], ["arm sweep"]);
move("scap_circles", "Shoulder blade circles", ["Mobility"], ["upper_back", "shoulders"], 30, false,
  ["Stand with arms relaxed at your sides.", "Slide the shoulder blades up, apart, down and together.", "Keep the circles small and smooth as you reverse direction.", "Thrusting the chin forward."], ["scapular circles"]);
move("seated_hip_rotation", "Seated hip external rotation", ["Mobility"], ["glutes", "hip_flexors"], 15, true,
  ["Sit tall on a chair with knees bent and thighs supported.", "Keep one knee still. Lift that foot slightly and move it slowly toward the other ankle.", "Bring the foot back under the knee and set it down gently.", "Tilting sideways."], [], ["Chair"]);
move("heel_sit", "Kneeling ankle stretch", ["Mobility", "Stretching"], ["tibialis_anterior"], 30, false,
  ["Kneel on padding with the tops of your feet down.", "Ease your hips back toward your heels, supporting yourself with your hands if needed.", "Rock forward to release.", "Sitting through knee or ankle discomfort."], ["ankle plantar flexion stretch"]);
move("soleus_stretch", "Bent-knee calf stretch", ["Mobility", "Stretching"], ["calves"], 15, true,
  ["Face a wall in a short split stance with both heels planted.", "Bend your back knee and shift forward slightly.", "Keep toes forward and hold a gentle stretch low in the back calf without bouncing.", "Raising the rear heel."], ["soleus stretch"], ["Wall"]);
move("shin_raise", "Wall tibialis raise", ["Mobility"], ["tibialis_anterior"], 30, false,
  ["Lean your back against a wall with feet slightly forward.", "Lift your toes and forefeet while keeping heels grounded.", "Feel the front of your shins work as you lower your toes quietly.", "Rocking the whole body."], ["toe raises"], ["Wall"]);
move("hip_shift", "Quadruped rock-back", ["Mobility"], ["glutes", "hip_flexors"], 30, false,
  ["Set knees under hips and hands below shoulders.", "Slide your hips toward your heels while keeping your back long.", "Stop before your back rounds. Glide forward slowly.", "Tucking the pelvis under at the end."]);
move("supine_knee_rolls", "Supine knee rolls", ["Mobility"], ["obliques", "lower_back"], 30, false,
  ["Lie face up with knees bent together and feet flat.", "Let both knees roll a little to one side with shoulders down.", "Use your abs to guide the knees back through center and across to the other side.", "Forcing knees to touch the floor."], ["windshield wipers bent knees"]);
move("pelvic_tilt", "Supine pelvic tilt", ["Mobility"], ["abs", "lower_back"], 30, false,
  ["Lie on your back with knees bent and feet flat.", "Exhale and gently tighten your abs to flatten the small of your back.", "Inhale and let the small gap under your back return. Keep your hips on the floor.", "Lifting your hips into a bridge."]);
move("standing_hamstrings", "Standing hamstring stretch", ["Mobility", "Stretching"], ["hamstrings"], 15, true,
  ["Rest one heel on a low step with knee soft.", "Hinge forward over that leg with a long back.", "Hold a gentle stretch behind your thigh without bouncing. Breathe and rise slowly.", "Rounding your back to reach your toes."], [], ["Step"]);
move("prone_swimmer", "Prone shoulder swimmers", ["Mobility"], ["shoulders", "upper_back"], 30, false,
  ["Lie face down, forehead supported, arms overhead.", "Lift hands slightly and sweep them toward your hips, turning palms upward.", "Reverse slowly and keep your forehead down throughout.", "Lifting the head and arching the back."], ["prone snow angels"]);
move("wall_rotation", "Wall thoracic rotation", ["Mobility"], ["upper_back", "obliques"], 15, true,
  ["Stand side-on to a wall with arms reaching forward and near palm on it.", "Sweep the outer arm away and turn your chest with it.", "Stop when your hips start to move. Bring your hands back together slowly.", "Turning the hips with the shoulders."], [], ["Wall"]);

// Yoga
move("eagle_pose", "Eagle pose", ["Yoga", "Isometric", "Balance"], ["glutes", "quads", "shoulders"], 15, true,
  ["Bend knees slightly and cross one thigh over the other, toes touching down if needed.", "Cross the opposite arm over the top and bring forearms toward one another.", "Steady your gaze and breathe. Uncross slowly before switching sides.", "Forcing the foot to wrap."], ["garudasana"]);
move("half_moon", "Half moon pose", ["Yoga", "Isometric", "Balance"], ["glutes", "abs", "hamstrings"], 15, true,
  ["Place one hand on a sturdy block ahead of the same foot.", "Lift the other leg behind and stack your hips sideways, top hand on hip.", "Keep a soft standing knee and steady your gaze. Lower the raised foot slowly.", "Locking the standing knee."], ["ardha chandrasana"], ["Yoga block"]);
move("dancer_pose", "Dancer pose", ["Yoga", "Isometric", "Balance"], ["quads", "glutes", "shoulders"], 15, true,
  ["Stand beside a wall and hold one ankle behind you with the same hand.", "Press the foot gently into the hand as you tip forward.", "Breathe steadily. Stand tall before letting go of the foot.", "Pulling the heel sharply upward."], ["natarajasana"], ["Wall"]);
move("extended_side_angle", "Extended side angle pose", ["Yoga", "Isometric"], ["quads", "adductors", "obliques"], 15, true,
  ["Take a wide stance and bend the front knee over its ankle.", "Rest the near forearm on the front thigh and reach the other arm overhead.", "Feel a stretch along your top side. Press through both feet to rise.", "Collapsing onto the bent knee."], ["utthita parsvakonasana"]);
move("pyramid_pose", "Pyramid pose", ["Yoga", "Isometric", "Stretching"], ["hamstrings", "calves"], 15, true,
  ["Stagger feet with the rear toes turned slightly outward.", "Square your hips forward and fold over the front leg, hands on two blocks.", "Keep the front knee soft. Pause at a gentle hamstring stretch and rise slowly.", "Forcing the front knee straight."], ["parsvottanasana"], ["Yoga blocks"]);
move("staff_pose", "Staff pose", ["Yoga", "Isometric"], ["abs", "upper_back", "hamstrings"], 30, false,
  ["Sit with legs extended and hands alongside hips.", "Press heels forward and lift through the crown of the head.", "Breathe steadily. Soften your knees if your back starts to round.", "Slumping through the low back."], ["dandasana"]);
move("easy_pose", "Easy pose", ["Yoga", "Isometric"], ["glutes", "adductors", "upper_back"], 30, false,
  ["Sit cross-legged on a folded blanket.", "Rest your hands on your thighs and sit tall with relaxed shoulders.", "Breathe easily and change the crossing midway.", "Pushing your knees down."], ["sukhasana"], ["Folded blanket"]);
move("knees_chest", "Wind-relieving pose", ["Yoga", "Isometric"], ["glutes", "lower_back"], 15, true,
  ["Lie on your back with one leg long.", "Draw the other thigh toward your ribs with hands behind it.", "Rest your head on the floor. Breathe easily and release slowly.", "Lifting your head to meet your knee."], ["single knee to chest"]);
move("locust_pose", "Locust pose", ["Yoga", "Isometric"], ["lower_back", "glutes", "upper_back"], 30, false,
  ["Lie face down with arms beside your body.", "Lengthen your legs back as you gently lift the chest and thighs.", "Keep your gaze down and breathe. Lower your chest and thighs slowly.", "Throwing your head back."], ["salabhasana"]);
move("bow_pose", "Bow pose", ["Yoga", "Isometric"], ["quads", "upper_back", "glutes", "shoulders"], 30, false,
  ["Lie face down, bend both knees and hold your ankles if comfortably reachable.", "Press feet back gently to lift the chest.", "Keep breathing. Lower your thighs and chest slowly before releasing the ankles.", "Pulling the knees wide apart."], ["dhanurasana"]);
move("gate_pose", "Gate pose", ["Yoga", "Isometric"], ["obliques", "adductors"], 15, true,
  ["Kneel tall and extend one leg sideways with foot grounded.", "Slide a hand toward the straight leg while the other arm reaches overhead.", "Feel the stretch down your top side, then slowly return upright.", "Rotating the chest toward the floor."], ["parighasana"]);
move("high_lunge_pose", "High crescent lunge", ["Yoga", "Isometric"], ["quads", "hip_flexors", "glutes"], 15, true,
  ["Step one foot back with its heel lifted.", "Bend your front knee and raise arms overhead, hips facing ahead.", "Stay tall and breathe. Step forward with control to release.", "Arching your back under your arms."], ["crescent pose"]);
move("legs_up_wall", "Legs up the wall", ["Yoga", "Isometric", "Stretching"], ["hamstrings", "calves"], 30, false,
  ["Sit sideways beside a clear wall.", "Roll onto your back and guide both legs up the wall.", "Move farther away if needed and roll sideways to come out.", "Forcing the hips flush to the wall."], ["viparita karani"], ["Wall"]);
move("reclined_butterfly", "Reclining bound angle pose", ["Yoga", "Isometric", "Stretching"], ["adductors", "hip_flexors"], 30, false,
  ["Lie back with knees bent and feet together.", "Bring your soles together and let your knees open onto cushions.", "Breathe easily, then guide knees together.", "Pressing thighs down."], ["supta baddha konasana"], ["Cushions"]);
move("three_leg_dog", "Three-legged downward dog", ["Yoga", "Isometric", "Balance"], ["shoulders", "glutes", "hamstrings"], 15, true,
  ["Start in downward-facing dog with hands grounded.", "Reach one heel back and up while keeping both hips level.", "Stop before your hips turn. Lower the foot slowly and reset.", "Rotating the pelvis to gain height."], ["three legged dog"]);

// Cardio
move("shuttle_run", "Shuttle run", ["Cardio"], ["quads", "glutes", "calves"], 30, false,
  ["Mark two points on a clear flat surface.", "Run between them, shortening your stride before each turn.", "Turn with several small steps. Build speed only while you can stop smoothly.", "Pivoting hard on one planted foot."], ["shuttle runs"]);
move("side_shuffle", "Lateral shuffle", ["Cardio"], ["glutes", "quads", "calves"], 30, false,
  ["Stand in a shallow squat with a clear path sideways.", "Push off one foot and take quick sideways steps.", "Slow down before reversing. Keep your feet apart as you push off.", "Crossing your feet."], ["side shuffle"]);
move("speed_steps", "Fast feet", ["Cardio"], ["calves", "quads"], 30, false,
  ["Stand with knees soft and hips slightly back.", "Alternate quick low foot lifts in place.", "Keep the steps quiet. Ease down to a march if your feet start to slap.", "Stomping heavily."], ["quick feet"]);
move("step_touch", "Step touch", ["Cardio"], ["glutes", "calves"], 30, false,
  ["Stand with feet together and arms loose.", "Step sideways and tap the trailing foot beside it.", "Shift smoothly the other way and let your arms swing naturally.", "Crossing the trailing foot."]);
move("grapevine", "Grapevine step", ["Cardio"], ["glutes", "calves", "adductors"], 30, false,
  ["Stand with space on both sides.", "Step sideways, cross the other foot behind and step sideways again.", "Tap the trailing foot and reverse. Start slowly until the pattern feels easy.", "Twisting the supporting knee."], ["carioca step"]);
move("standing_knee_drive", "Standing knee drives", ["Cardio"], ["hip_flexors", "abs", "glutes"], 15, true,
  ["Set one foot back with arms reaching up.", "Drive the back knee forward as you pull both elbows down.", "Tap the same foot back quietly before driving the knee up again.", "Leaning backward at the top."]);
move("heel_digs", "Alternating heel digs", ["Cardio"], ["hamstrings", "calves"], 30, false,
  ["Stand with elbows bent and knees soft.", "Tap one heel forward with toes up.", "Bring the foot back under you and switch sides with a relaxed arm swing.", "Jamming the knee straight."]);
move("low_skater", "Skater steps", ["Cardio"], ["glutes", "quads"], 30, false,
  ["Take a wide step sideways and bend the receiving knee.", "Tap the other foot diagonally behind you.", "Feel the weight settle on the bent leg, then step across without jumping.", "Collapsing the lead knee inward."], ["low impact skaters"]);
move("cross_jacks", "Cross jacks", ["Cardio"], ["calves", "shoulders", "adductors"], 30, false,
  ["Start with feet apart and arms open at shoulder level.", "Hop to cross feet and arms in front.", "Land softly. Hop open and change which arm and leg cross in front.", "Landing with rigid knees."], ["criss cross jumping jacks"]);
move("squat_thrust", "Squat thrust", ["Cardio"], ["quads", "abs", "shoulders"], 30, false,
  ["Squat and place both hands flat on the floor.", "Hop both feet back into a high plank.", "Hop your feet back toward your hands. Settle your heels and stand without jumping.", "Dropping the hips in plank."], ["burpee without push up or jump"]);
move("step_burpee", "Step-back burpee", ["Cardio"], ["quads", "glutes", "abs"], 30, false,
  ["Squat and plant your hands on the floor.", "Step one foot back at a time into plank.", "Walk the feet back in and stand smoothly. Change the leading foot each rep.", "Letting your back sag."], ["low impact burpee"]);
move("punch_jacks", "Punch jacks", ["Cardio"], ["shoulders", "calves", "quads"], 30, false,
  ["Stand with hands in guard.", "Hop your feet apart while punching one arm straight ahead.", "Draw the hand back to guard as you hop together. Land softly and alternate arms.", "Snapping the elbow into lockout."]);
move("toe_taps_step", "Alternating step toe taps", ["Cardio"], ["calves", "hip_flexors", "quads"], 30, false,
  ["Stand facing a low stable step.", "Touch one forefoot lightly to the step.", "Set it down quietly and switch sides. Keep the taps light as you build speed.", "Leaning your weight onto the tapping foot."], ["stair taps"], ["Step"]);
move("lateral_march", "Side-to-side march", ["Cardio"], ["hip_flexors", "glutes", "calves"], 30, false,
  ["Stand upright with room either side.", "March several steps sideways, lifting knees in turn.", "Slow down before changing direction. Keep your feet apart.", "Leaning sideways as you travel."]);
move("standing_cross_crunch", "Standing cross-body knee taps", ["Cardio", "Core"], ["obliques", "hip_flexors", "abs"], 30, false,
  ["Stand tall with fingertips near your temples.", "Raise one knee and rotate the opposite shoulder toward it.", "Lower slowly and feel your side muscles control the turn. Alternate sides.", "Pulling your head down."], ["standing bicycle crunch"]);

// Plyometric
move("tuck_jump", "Tuck jump", ["Plyometric", "Cardio"], ["quads", "glutes", "calves"], 15, false,
  ["Start on a clear flat surface and dip into a shallow squat.", "Jump straight up, drawing knees toward the chest.", "Unfold in time to land quietly with soft knees. Reset between jumps.", "Chasing height when landings become heavy."]);
move("jump_lunge", "Split squat jump", ["Plyometric", "Cardio"], ["quads", "glutes", "calves"], 15, true,
  ["Begin in a short split stance.", "Bend both knees and jump vertically, keeping feet staggered.", "Land in the same stance. Bend both knees to absorb the landing and reset.", "Switching feet in the air."], ["stationary split jump"]);
move("switch_jump", "Alternating jump lunge", ["Plyometric", "Cardio"], ["quads", "glutes", "calves"], 15, false,
  ["Start in a shallow lunge.", "Jump and switch the lead leg in the air.", "Land softly with both knees bent. Find your balance before jumping again.", "Landing with your feet in one narrow line."], ["scissor jumps"]);
move("lateral_box_jump", "Lateral box jump", ["Plyometric", "Cardio"], ["glutes", "quads", "calves"], 15, true,
  ["Stand beside a low stable jump box with a clear top.", "Dip and jump sideways onto it with both feet.", "Land quietly with both feet fully on the box. Get steady, then step down.", "Using a box too high to land securely."], ["side box jump"], ["Jump box"]);
move("line_hops_forward", "Forward and backward line hops", ["Plyometric", "Cardio"], ["calves", "quads"], 15, false,
  ["Stand just behind a floor line with feet close.", "Hop over the line and back with a small two-foot takeoff.", "Keep the hops low and quiet. Pause if you lose the rhythm.", "Jumping farther than you can control."], ["front to back hops"]);
move("single_hop", "Single-leg hop in place", ["Plyometric", "Cardio", "Balance"], ["calves", "glutes", "quads"], 15, true,
  ["Balance on one foot with a soft knee.", "Make a small vertical hop from that leg.", "Land quietly on the same foot. Regain balance before the next hop.", "Knee buckling inward."]);
move("broad_single", "Single-leg broad jump", ["Plyometric", "Cardio", "Balance"], ["glutes", "quads", "calves"], 15, true,
  ["Balance on one leg and send your hips back.", "Swing your arms and jump a short distance forward.", "Land on the same leg with a soft knee. Hold still before trying more distance.", "Going for distance before controlling the landing."], ["one leg broad jump"]);
move("squat_jump_turn", "Quarter-turn squat jump", ["Plyometric", "Cardio"], ["quads", "glutes", "calves"], 15, true,
  ["Stand facing ahead and dip into a shallow squat.", "Jump and turn a quarter turn in the air.", "Land softly on both feet facing the new direction. Get steady before resetting.", "Turning your knees after landing."], ["90 degree jump"]);
move("power_skip", "Power skips", ["Plyometric", "Cardio"], ["glutes", "calves", "hip_flexors"], 15, false,
  ["Stand tall with a clear path ahead.", "Drive one knee and the opposite arm up as you skip off the standing leg.", "Land lightly and alternate legs. Keep your rhythm as you build height.", "Reaching the landing foot far ahead."], ["high skips"]);
move("drop_land", "Drop landing", ["Plyometric", "Cardio"], ["glutes", "quads", "calves"], 15, false,
  ["Stand on a low sturdy step with a clear landing area.", "Step off without jumping up and land on both feet together.", "Bend your hips and knees to land quietly. Hold still before resetting.", "Rebounding immediately."], ["depth drop"], ["Step"]);

// Functional
move("sled_push", "Sled push", ["Functional", "Cardio"], ["quads", "glutes", "calves", "shoulders"], 15, false,
  ["Grip the uprights of a light sled on a clear track.", "Lean forward as a unit and drive with short alternating steps.", "Slow before the end of the lane. Lighten the sled if your back starts to sag.", "Letting your low back sag."], ["prowler push"], ["Push sled"]);
move("sled_drag", "Backward sled drag", ["Functional", "Cardio"], ["quads", "glutes", "calves"], 15, false,
  ["Face a light sled and hold its straps with arms extended.", "Step backward with bent knees and steady tension.", "Watch the path behind you. Slow to a stop while keeping the straps taut.", "Jerking slack straps tight."], ["reverse sled pull"], ["Sled with straps"]);
move("rope_waves", "Alternating battle rope waves", ["Functional", "Cardio"], ["shoulders", "forearms", "abs"], 15, false,
  ["Face the secure rope anchor, taking one end in each hand with knees soft.", "Alternate lifting and lowering your hands to make traveling waves.", "Steady your torso. Make smaller waves if your shoulders creep up.", "Shrugging toward your ears."], ["battle ropes"], ["Battle ropes"]);
move("rope_double", "Double battle rope waves", ["Functional", "Cardio"], ["shoulders", "upper_back", "abs"], 15, false,
  ["Hold both ends of anchored ropes in a shallow squat.", "Lift and lower both hands together to make matching waves.", "Keep your ribs steady. Aim for two waves of the same height and rhythm.", "Rocking the back to move the ropes."], ["double arm waves"], ["Battle ropes"]);
move("rope_slam", "Battle rope slams", ["Functional", "Cardio"], ["shoulders", "abs", "glutes"], 15, false,
  ["Hold anchored ropes with feet apart and hips back.", "Rise through the hips to lift both ends, then drive them down together.", "Bend your knees and hips to absorb the motion. Reset before each slam.", "Rounding the spine on the downswing."], ["double rope slam"], ["Battle ropes"]);
move("bag_carry", "Sandbag bear hug carry", ["Functional", "Cardio"], ["upper_back", "abs", "glutes"], 15, false,
  ["Hug a light sandbag against your chest from a stable raised surface.", "Walk a clear route with short even steps.", "Take small steps to turn and lower the bag gently onto its support.", "Leaning back against the load."], ["sandbag carry"], ["Sandbag"]);
move("bag_shoulder_walk", "Sandbag shoulder carry", ["Functional", "Cardio", "Core"], ["obliques", "upper_back", "glutes"], 15, true,
  ["Set a light bag on one shoulder from a suitable support and steady it with your hands.", "Walk upright, keeping shoulders level.", "Set the bag down with both hands before switching shoulders. Go lighter if you lean.", "Bending sideways under the load."], ["offset sandbag carry"], ["Sandbag"]);
move("plate_walk", "Weight plate pinch carry", ["Functional", "Cardio", "Core"], ["forearms", "shoulders", "abs"], 15, true,
  ["Grip a light smooth plate securely at the rim with one hand, clear of your feet.", "Walk slowly with the arm long and wrist neutral.", "Set the plate down under control before your grip loosens.", "Letting the plate swing toward your legs."], ["plate carry"], ["Weight plate"]);
move("overhead_walk", "Single-arm dumbbell overhead carry", ["Functional", "Cardio", "Core"], ["shoulders", "obliques", "abs"], 15, true,
  ["Stand tall with a light dumbbell overhead, wrist directly above your shoulder.", "Walk slowly with your ribs down and elbow straight.", "Stop before the arm starts drifting. Lower to your shoulder slowly.", "Arching back under the dumbbell."], ["waiter walk"], ["Dumbbell"]);
move("rack_walk", "Kettlebell front rack carry", ["Functional", "Cardio", "Core"], ["abs", "shoulders", "upper_back"], 15, true,
  ["Hold one bell at shoulder height resting against your forearm.", "Walk with the elbow close and wrist straight.", "Come to a full stop before lowering the bell and changing sides.", "Tilting toward the bell."], ["rack carry"], ["Kettlebell"]);
move("rack_march", "Double kettlebell front rack march", ["Functional", "Cardio", "Core"], ["abs", "hip_flexors", "shoulders"], 15, false,
  ["Hold two light bells at your shoulders with elbows tucked.", "March in place, lifting one knee at a time.", "Set each foot down quietly and steady yourself before raising the other knee.", "Leaning back as a knee rises."], ["double rack march"], ["Two kettlebells"]);
move("crawl_side", "Lateral bear crawl", ["Functional", "Calisthenics", "Core"], ["shoulders", "abs", "quads"], 15, true,
  ["From all fours hover both knees just above the floor.", "Move one hand and the opposite foot sideways together.", "Follow with the other pair. Take short, quiet steps with hips low.", "Crossing your hands."], ["side bear crawl"]);
move("crawl_reverse", "Backward bear crawl", ["Functional", "Calisthenics", "Core"], ["abs", "shoulders", "quads"], 15, false,
  ["Start in a low bear position with clear space behind you.", "Step one foot and the opposite hand backward.", "Alternate slowly, keeping your pelvis level and knees close to the floor.", "Lifting your hips high."], ["reverse bear crawl"]);
move("army_crawl", "Low army crawl", ["Functional", "Calisthenics", "Core"], ["shoulders", "upper_back", "abs"], 15, false,
  ["Lie face down supported on forearms and toes.", "Pull forward with one forearm while driving the opposite knee out and forward.", "Alternate slowly with your torso close to the floor. Keep breathing.", "Dragging your chin on the ground."], ["commando crawl"]);
move("crab_reach", "Crab reach", ["Functional", "Calisthenics", "Balance"], ["glutes", "shoulders", "obliques"], 15, true,
  ["Sit with knees bent and palms behind you, fingers angled out.", "Press through both feet and one hand, lifting hips as the other arm reaches overhead.", "Feel your glutes support your hips. Lower slowly back to sitting before repeating.", "Collapsing into the supporting shoulder."], ["tabletop reach"]);
move("sit_through", "Bear sit-through", ["Functional", "Calisthenics", "Core"], ["obliques", "shoulders", "abs"], 15, true,
  ["Start on hands and toes with knees hovering just above the floor.", "Lift one hand and thread the opposite leg under your torso as you turn.", "Turn back slowly, letting the supporting foot pivot. Reset in a low hover.", "Twisting against a planted foot."], ["kick through"]);
move("kneel_to_stand", "Kneeling to standing", ["Functional", "Calisthenics", "Core"], ["quads", "glutes", "abs"], 15, true,
  ["Start tall on both knees on padding near a support.", "Step one foot forward and drive through it to stand.", "Lower one knee at a time onto the pad. Switch the lead foot next interval.", "Dropping onto the knees."], ["half kneeling get up"], ["Stable support"]);
move("floor_rise", "Seated floor get-up", ["Functional", "Calisthenics", "Core"], ["quads", "glutes", "abs"], 15, false,
  ["Sit on the floor beside a fixed support.", "Turn onto your knees, bring one foot forward and use the support to stand.", "Reverse the route slowly to sit. Use the other leg to lead next time.", "Pulling on an unstable chair."], ["floor transfer"], ["Stable support"]);
move("step_over", "Lateral hurdle step-over", ["Functional", "Cardio", "Balance"], ["hip_flexors", "glutes", "calves"], 15, false,
  ["Stand beside a low soft obstacle with room on both sides.", "Lift the near foot across, then bring the trailing foot over.", "Pause until you feel steady, then step back across one foot at a time.", "Swinging your foot around the end."], ["side step overs"], ["Low hurdle"]);
move("wall_ball", "Medicine ball wall throw", ["Functional", "Cardio"], ["quads", "glutes", "shoulders"], 15, false,
  ["Hold a light wall ball at chest level facing a designated target.", "Squat and drive up, sending the ball to the target with both hands.", "Catch at chest level, bending your knees to absorb the ball. Reset if you lose balance.", "Standing directly under the rebound."], ["wall ball squat shot"], ["Wall ball and target"]);
