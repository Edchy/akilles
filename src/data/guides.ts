import { libraryGuides } from "@/data/library-expansion";
import { extendedById } from "@/data/activities";
import { baseId } from "@/data/chains";
import { MOBILITY_GUIDES } from "@/data/mobility-guides";
import { REVIEWED_GUIDES } from "@/data/reviewed-guides";

/**
 * How to do each movement well: a few steps, how to own it, and the one
 * mistake to watch for.
 *
 * Written to be read in the gym, between sets — short lines, plain words, the
 * cues a good coach would actually say. Keyed by exercise, machine or pose id.
 * Anything without an entry (an exercise you added yourself) falls back to its
 * own one-line cue, if it has one.
 */

export type Guide = {
  /** In order. Three is the aim; never more than four. */
  steps: string[];
  /** A documented technique mistake; do not claim a frequency ranking. */
  avoid: string;
  /** Lifts only: the position to hold, or the part to slow down — see `OWN`. */
  own?: string;
  /** Short action headings, in the same order as the steps. */
  stepTitles?: string[];
  /** Technique and mistake references. Pause cues remain our coaching policy. */
  sources?: { title: string; url: string }[];
  /** Original publisher's demonstration when no reviewed in-app visual exists. */
  demonstration?: { title: string; url: string };
  reviewedOn?: string;
  /** Exercise-specific pause wording for holds progression. */
  hold?: string;
};

const g = (steps: string[], avoid: string): Guide => ({ steps, avoid });

// ---- lifts ----

const LIFTS: Record<string, Guide> = {
  // Written for Home on 17 December 2026; no outside reference checked yet.
  superman: g(
    [
      "Lie face down, arms long in front of you, legs straight, eyes on the floor.",
      "Squeeze your glutes and lift your chest, arms and legs a little way off the floor, all together.",
      "Hold a moment, then lower slowly. Keep your neck long; look at the floor the whole time.",
    ],
    "Throwing the head back and lifting as high as possible. Lift a little, with the neck in line.",
  ),
  bench: g(
    [
      "Set the safeties or use a spotter. Eyes under the bar, feet flat, shoulder blades back.",
      "Lower slowly to the lower chest, elbows about 45° from your sides.",
      "Touch gently. Press up and slightly back over the shoulders.",
    ],
    "Bouncing the bar off your chest. Leave the ego aside and take weight off if you lose control.",
  ),
  incline_bench: g(
    [
      "Bench at 30–45°. Shoulder blades back, feet planted.",
      "Lower slowly to the upper chest, just below the collarbone.",
      "Touch lightly and press back over your shoulders.",
    ],
    "An incline so steep it turns into a shoulder press.",
  ),
  machine_chest: g(
    [
      "Set the seat so the handles line up with mid-chest.",
      "Shoulder blades against the pad, press out smoothly.",
      "Control the return until you feel the stretch.",
    ],
    "Shoulders rolling forward off the pad at the end of each rep.",
  ),
  incline_db_press: g(
    [
      "Bench at 30–45°, dumbbells at the upper chest.",
      "Press up and slightly in, palms forward or a little turned in.",
      "Lower slowly to a stretch, elbows under the wrists.",
    ],
    "Rushing the lowering half — that's where the work is.",
  ),
  dips: g(
    [
      "Lock out on the bars, shoulders down away from the ears.",
      "Lean slightly forward and lower until the upper arms are level.",
      "Push back up to straight arms.",
    ],
    "Sinking so deep the shoulders roll forward and ache.",
  ),
  decline_bench: g(
    [
      "Legs hooked in, shoulder blades pinched back and down.",
      "Lower slowly to the lower chest with your elbows about 45° from your sides.",
      "Touch gently and press back over the shoulders.",
    ],
    "Letting the bar drift toward the neck on the way down.",
  ),
  close_grip_bench: g(
    [
      "Hands about shoulder width, elbows tucked close to the sides.",
      "Lower under control toward the lower chest, wrists above elbows.",
      "Press smoothly and feel your triceps straighten your arms.",
    ],
    "A grip so narrow the wrists bend back and ache.",
  ),
  smith_bench: g(
    [
      "Set the stops and position the bench so the bar clears your neck and lowers to the chest.",
      "Shoulder blades back and down, then twist the bar off the hooks.",
      "Lower slowly, touch lightly, then press straight up.",
    ],
    "Lying too far up the bench, so the bar comes down toward the neck.",
  ),
  smith_incline_press: g(
    [
      "Bench at about 30°, set so the bar lands on the upper chest.",
      "Shoulder blades back, twist the bar off the hooks.",
      "Touch just under the collarbone, then press straight up.",
    ],
    "Elbows flaring straight out to the sides at the bottom.",
  ),
  incline_machine_press: g(
    [
      "Seat so the handles start level with the upper chest.",
      "Shoulder blades against the pad, press up and out.",
      "Lower slowly until you feel the stretch.",
    ],
    "Letting the weights touch down and rest between reps.",
  ),
  cable_fly: g(
    [
      "Pulleys low, bench on an incline between them.",
      "Keep a slight bend in your elbows. Open slowly until you feel a gentle stretch across your chest.",
      "Sweep the handles together over your upper chest and pause before opening again.",
    ],
    "Turning it into a press by bending the elbows more as you go.",
  ),
  cable_crossover: g(
    [
      "Pulleys high, step forward into a split stance.",
      "Soft elbows, sweep the hands down and together in front of the hips.",
      "Let them open slowly back to a stretch.",
    ],
    "Heavy weight pulling you off balance — go lighter and feel the chest.",
  ),
  pec_deck: g(
    [
      "Adjust the seat so your upper arms are near shoulder height. Keep your back against the pad.",
      "Rest your forearms against the pads or take the handles. Bring your upper arms together.",
      "Feel your chest squeeze, then open slowly to a comfortable stretch.",
    ],
    "Pushing with the hands instead of hugging with the arms.",
  ),
  db_fly: g(
    [
      "Lie back with the dumbbells over the chest, palms facing.",
      "Keep your elbows soft and open slowly until you feel a gentle stretch across your chest.",
      "Sweep them back up and together, as if hugging a barrel.",
    ],
    "Chasing a bigger stretch by dropping the weights until your shoulders strain.",
  ),
  incline_db_fly: g(
    [
      "Bench at about 30°, dumbbells over the upper chest, palms facing.",
      "Soft elbows, open out wide to a stretch.",
      "Sweep them back up and together over the chest.",
    ],
    "Bending the elbows more as it gets heavy, until it's a press.",
  ),
  ohp: g(
    [
      "Bar on the front of the shoulders, grip just outside them.",
      "Squeeze glutes and brace, then press straight up past the face.",
      "As the bar clears your head, bring it over midfoot. Lower to your shoulders under control.",
    ],
    "Leaning back and turning it into a standing incline press.",
  ),
  pike_push_up: g(
    [
      "Hands and feet on the floor, hips high, so your body makes an upside-down V.",
      "Bend your elbows and lower slowly, aiming the crown of your head just ahead of your hands.",
      "Press up before your head touches down. Keep your hips high.",
    ],
    "Letting the hips drop until it turns into an ordinary push-up.",
  ),
  kb_press: g(
    [
      "Clean the bell to the shoulder, resting on the back of the forearm.",
      "Squeeze the glutes and press straight up, biceps by the ear.",
      "Lower under control back to the rack. Switch arms.",
    ],
    "Leaning away from the bell to get it up.",
  ),
  machine_shoulder: g(
    [
      "Seat so the handles start around shoulder height.",
      "Back flat on the pad, press up to straight arms.",
      "Lower slowly back to the start.",
    ],
    "Shrugging the shoulders up to the ears as you press.",
  ),
  arnold_press: g(
    [
      "Sit tall, dumbbells at the shoulders, palms facing you.",
      "Press up, turning the palms forward as you go.",
      "Reverse the turn slowly. Use a weight you can lower without leaning back.",
    ],
    "Rushing the turn and letting the dumbbells swing.",
  ),
  smith_shoulder_press: g(
    [
      "Seat under the bar so it comes down just in front of the face.",
      "Back flat on the pad, twist it off the hooks and press to straight arms.",
      "Lower to chin height under control.",
    ],
    "Sitting so far back that the bar comes down on your face.",
  ),
  chinup: g(
    [
      "Hang from an underhand grip, shoulder width.",
      "Start from stillness. Pull your elbows down toward your ribs until your chin clears the bar.",
      "Lower slowly all the way to straight arms.",
    ],
    "Kicking the legs to get the last reps.",
  ),
  close_grip_pulldown: g(
    [
      "Close-grip handle on the pulldown, thighs under the pad.",
      "Lean back slightly. Draw your elbows down and feel your lats work as the handle nears your chest.",
      "Let it rise until the arms are straight and the lats stretch.",
    ],
    "Leaning so far back that it turns into a row.",
  ),
  machine_pulldown: g(
    [
      "Seat so the handles are just in reach, thighs under the pad.",
      "Pull the elbows down toward the ribs.",
      "Let the handles rise until the arms are straight.",
    ],
    "Cutting the top short — let the arms straighten every rep.",
  ),
  straight_arm_pulldown: g(
    [
      "High pulley, bar or rope, hinge slightly forward.",
      "Keep your elbows soft and fixed as you sweep the attachment toward your thighs.",
      "Let it rise to head height under control.",
    ],
    "Bending the elbows and turning it into a pushdown.",
  ),
  bb_row: g(
    [
      "Hinge until the torso is about 45°, back flat, knees soft.",
      "Keep your torso still as you draw the bar to your lower ribs. Pause and feel your upper back work.",
      "Lower slowly until your arms are straight. Reduce the load if you need to heave it up.",
    ],
    "The torso rising with every rep until it becomes a shrug.",
  ),
  chest_supported_row: g(
    [
      "Set your chest on the pad and reach for the handles. On an incline bench, use dumbbells.",
      "Pull your elbows toward your ribs without lifting your chest.",
      "Lower slowly until your arms are long again.",
    ],
    "Lifting the chest off the pad to cheat the weight up.",
  ),
  machine_row: g(
    [
      "Seat so the handles line up with the lower chest.",
      "Chest on the pad, pull the elbows back.",
      "Return until the arms are straight.",
    ],
    "Shrugging instead of pulling back with the elbows.",
  ),
  db_floor_press: g(
    [
      "Lie on the floor, knees up, feet flat, a dumbbell in each hand over your chest.",
      "Lower slowly until your upper arms touch down gently, elbows slightly out.",
      "Pause on the floor, then press up without bouncing.",
    ],
    "Dropping the elbows onto the floor with a bump.",
  ),
  kb_floor_press: g(
    [
      "Lie on your back with knees bent and feet flat. Hold a bell in each hand over your chest.",
      "Rest the bells against your forearms, wrists straight. Lower slowly until your upper arms touch down.",
      "Pause and press up. For the one-bell variation shown, work each side separately.",
    ],
    "Letting the wrist bend back under the bell.",
  ),
  db_pullover: g(
    [
      "Lie on a bench. Hold one fixed dumbbell securely in both hands over your chest.",
      "Keep your elbows softly bent. Lower slowly behind your head, stopping before your ribs flare.",
      "Draw the weight back over your chest in the same arc.",
    ],
    "Bending the elbows to make it a triceps lift.",
  ),
  kb_row: g(
    [
      "Support one hand and knee on a stable bench. Keep your back flat and the other foot planted.",
      "Pull the bell toward the hip, elbow close.",
      "Lower slowly without turning your chest. Repeat on the other side.",
    ],
    "Twisting the torso open to heave the weight.",
  ),
  kb_rdl: g(
    [
      "Stand tall, the bell in both hands in front of your thighs, knees soft.",
      "Push your hips back and let the bell slide down your legs, back flat.",
      "Stop at a big stretch behind your thighs, then stand up by pushing the hips forward.",
    ],
    "Rounding the back to reach the bell lower.",
  ),
  kb_curl: g(
    [
      "Stand tall, holding the bell by the sides of its handle, arms straight.",
      "Curl it up toward your chest. Only your forearms move.",
      "Lower all the way to straight arms.",
    ],
    "Swinging it up with the hips.",
  ),
  db_row: g(
    [
      "Hand and knee on a bench, back flat.",
      "Pull the dumbbell toward the hip, elbow close.",
      "Lower to a straight arm and a stretch.",
    ],
    "Twisting the torso open to heave the weight.",
  ),
  tbar_row: g(
    [
      "Secure the bar in its pivot. Straddle it and hinge forward with a steady back.",
      "Pull the handle to the lower chest, elbows back.",
      "Lower smoothly to straight arms without standing up.",
    ],
    "Jerking it up with the hips and lower back.",
  ),
  inverted_row: g(
    [
      "Hang under a bar at waist height, body straight, heels down.",
      "Pull the chest to the bar, elbows back.",
      "Lower to straight arms.",
    ],
    "Hips sagging, so the chest never reaches the bar.",
  ),
  back_squat: g(
    [
      "Bar on the upper back, feet shoulder width, toes slightly out.",
      "Brace, then sit between your heels with your knees tracking your toes.",
      "Stop at a depth you can control. Keep your whole foot planted and drive up without bouncing.",
    ],
    "Knees caving in on the way up.",
  ),
  front_squat: g(
    [
      "Bar across the front of the shoulders, elbows high.",
      "Lower smoothly between your heels, chest tall and feet planted.",
      "Stand up keeping the elbows up the whole way.",
    ],
    "Elbows dropping, so the bar rolls forward.",
  ),
  hack_squat: g(
    [
      "Back flat on the pad, feet shoulder width mid-platform.",
      "Bend your knees slowly. Stop while your heels and back stay firmly supported.",
      "Press up without locking the knees hard.",
    ],
    "Adding weight until you can only move the sled a few inches. Choose a load you control.",
  ),
  leg_press: g(
    [
      "Feet shoulder width in the middle of the platform.",
      "Lower slowly until just before your hips start to curl off the pad.",
      "Press away without snapping the knees straight.",
    ],
    "Going so deep the hips curl off the seat.",
  ),
  smith_squat: g(
    [
      "Bar on the upper back, feet a little in front of it.",
      "Twist it off the hooks, brace and sit down, knees tracking the toes.",
      "Pause at a comfortable depth, then stand through your whole foot.",
    ],
    "Dropping quickly and rebounding out of the bottom.",
  ),
  rdl: g(
    [
      "Stand tall with the bar, knees soft.",
      "Soften the knees and send your hips back. Keep the bar close and your back steady.",
      "Feel the stretch behind your thighs. Stop before your back rounds, then stand tall.",
    ],
    "Turning it into a squat by bending the knees more.",
  ),
  good_morning: g(
    [
      "Start light. Rest the bar across your upper back, knees soft.",
      "Brace and hinge slowly. Stop when you feel your hamstrings stretch and your back is still steady.",
      "Drive the hips forward to stand.",
    ],
    "Going heavy before the hinge is solid — this one is for feel.",
  ),
  hip_thrust: g(
    [
      "Upper back on a bench, bar padded over the hips.",
      "Feet flat, shins vertical at the top.",
      "Lift until shoulders, hips and knees line up. Feel your glutes squeeze, then lower slowly.",
    ],
    "Arching the lower back instead of finishing with the glutes.",
  ),
  back_ext: g(
    [
      "Pad just below the hips, ankles locked in.",
      "Lower with a flat back to a hamstring stretch.",
      "Rise until the body is straight — no further.",
    ],
    "Swinging up past straight into a big back arch.",
  ),
  nordic_curl: g(
    [
      "Kneel on padding with ankles secured. Keep your hands ready in front of you.",
      "Lower slowly from the knees, keeping a straight line from knees to head.",
      "Use your hands to catch and assist the return. Shorten the range if you lose control.",
    ],
    "Bending at the hips — keep knees to head in one line.",
  ),
  sumo_deadlift: g(
    [
      "Wide stance, toes out, shins against the bar.",
      "Grip inside the knees, chest up, knees pushed out.",
      "Push through both feet and stand tall. Hinge back and bend your knees to set the bar down quietly.",
    ],
    "Hips shooting up first, so it becomes a stiff-legged pull.",
  ),
  trap_bar_deadlift: g(
    [
      "Stand in the middle of the bar, hands on the handles.",
      "Hips back and down, chest up, back flat.",
      "Push the floor away and stand tall. Lower smoothly, let the plates settle and reset.",
    ],
    "Yanking it off the floor before the back is set.",
  ),
  cable_pull_through: g(
    [
      "Low pulley, rope between the legs, face away and step out.",
      "Push the hips back, the rope following between the thighs, back flat.",
      "Drive the hips forward to stand and squeeze the glutes.",
    ],
    "Squatting down instead of pushing the hips back.",
  ),
  single_leg_rdl: g(
    [
      "A dumbbell in each hand, standing on one leg, knee soft.",
      "Hinge forward as the free leg reaches back, hips square.",
      "When you feel the hamstring stretch, press through the planted foot to stand. Repeat on the other side.",
    ],
    "The hip opening toward the ceiling — keep both hips facing the floor.",
  ),
  kb_single_leg_rdl: g(
    [
      "One kettlebell, in the hand opposite the leg you stand on. Knee soft.",
      "Hinge forward as the free leg reaches back, the bell lowering straight down beside the standing foot.",
      "Stretch, then drive the hip through to stand. Do all the reps, then the other side.",
    ],
    "The hip opening toward the ceiling — keep both hips facing the floor.",
  ),
  kb_suitcase_carry: g(
    [
      "One kettlebell in one hand, by your side. Stand tall.",
      "March with high knees, each thigh up level with the hip. A few steps forward, then a few back, for a minute. Don't lean toward the bell.",
      "Set it down under control, then a minute with the other hand. Both sides make one set.",
    ],
    "Leaning back or toward the bell as the knee comes up. Take a lighter bell if you can't stay straight.",
  ),
  bulgarian: g(
    [
      "Rest your back foot on a stable bench. Plant your front foot where you can balance.",
      "Lower slowly with your front knee tracking your toes.",
      "Push through your whole front foot to stand. Repeat on the other side.",
    ],
    "Losing your front heel or wobbling. Shorten the range or put down the weights.",
  ),
  walking_lunge: g(
    [
      "Step forward with your feet on separate tracks, dumbbells at your sides.",
      "Lower smoothly until the back knee is near the floor.",
      "Push through your front foot into the next step. Alternate legs.",
    ],
    "Rushing from step to step before you have your balance.",
  ),
  step_up: g(
    [
      "Choose a stable step low enough to control. Place your whole foot on it.",
      "Stand up through that foot, not pushing off the back one.",
      "Lower slowly on the same leg, touch down lightly and repeat. Switch legs.",
    ],
    "Bouncing off the floor foot to get up.",
  ),
  reverse_lunge: g(
    [
      "Dumbbells at your sides, feet hip width.",
      "Step back and lower until the back knee nearly touches.",
      "Press through the front foot to stand, then repeat on the other side.",
    ],
    "Stepping back so short that the front heel lifts.",
  ),
  single_leg_ext: g(
    [
      "Knee in line with the machine's pivot. One leg on the pad.",
      "Straighten the leg and squeeze for a moment.",
      "Lower slowly. Do all your reps, then the other leg.",
    ],
    "Kicking the weight up and letting it drop.",
  ),
  leg_ext: g(
    [
      "Knees in line with the machine's pivot.",
      "Straighten your knees smoothly. Pause and feel your quads tighten.",
      "Lower slowly without letting the stack slam.",
    ],
    "Kicking the weight up and letting it drop.",
  ),
  hip_abduction: g(
    [
      "Sit back, pads on the outside of the knees.",
      "Open your knees slowly until you feel the sides of your hips working. Keep your pelvis still.",
      "Let them come back together slowly.",
    ],
    "Letting the weights slam together between reps.",
  ),
  hip_adduction: g(
    [
      "Sit back, pads on the inside of the knees, legs open.",
      "Squeeze the knees together.",
      "Open slowly back to a comfortable stretch.",
    ],
    "Setting it wider than is comfortable — the stretch should never be sharp.",
  ),
  cable_kickback: g(
    [
      "Ankle strap on a low pulley, hands on the frame.",
      "Hinge slightly and press the leg back from your hip. Stop before your lower back arches.",
      "Feel the glute tighten, then return slowly. Repeat on the other side.",
    ],
    "Arching the lower back to get the leg higher.",
  ),
  lateral_raise: g(
    [
      "Dumbbells at your sides, slight lean forward.",
      "Lift out to the sides with soft elbows. Stop near shoulder height and feel the sides of your shoulders work.",
      "Lower slowly — slower than you raised.",
    ],
    "Swinging or shrugging. Use lighter dumbbells if your body has to start the lift.",
  ),
  rear_delt_fly: g(
    [
      "Hinge forward with a steady back or lie chest down on an incline bench. Let your arms hang.",
      "Keep a soft bend in both elbows and sweep your arms wide. Feel the backs of your shoulders work.",
      "Lower slowly without rocking your torso.",
    ],
    "Shrugging or bending the elbows to turn the fly into a row.",
  ),
  cable_lateral_raise: g(
    [
      "Low pulley, stand side-on, handle in the far hand.",
      "Raise the arm out to the side to shoulder height, elbow soft.",
      "Lower slowly back across the body.",
    ],
    "Leaning away from the stack to swing it up.",
  ),
  machine_lateral_raise: g(
    [
      "Seat so the shoulders line up with the machine's pivot.",
      "Pads on the outside of the arms, raise to shoulder height.",
      "Lower slowly — slower than you raised.",
    ],
    "Shrugging the shoulders up to lift the pads.",
  ),
  front_raise: g(
    [
      "Dumbbells in front of the thighs, palms down.",
      "Raise to shoulder height, elbows soft.",
      "Lower slowly.",
    ],
    "Leaning back and swinging the weight up.",
  ),
  upright_row: g(
    [
      "Bar in front of the thighs, hands about shoulder width.",
      "Lead with your elbows, lifting only through a comfortable range below shoulder height.",
      "Lower under control to straight arms.",
    ],
    "Forcing the bar toward your chin. Stop if your shoulders pinch.",
  ),
  cable_rear_delt_fly: g(
    [
      "Two pulleys at shoulder height, cables crossed, a handle in each hand.",
      "Arms long, sweep them out and back into a T.",
      "Return slowly, crossing in front.",
    ],
    "Shrugging up toward the ears as you pull.",
  ),
  db_shrug: g(
    [
      "Dumbbells at your sides, stand tall.",
      "Lift your shoulders straight up. Pause and feel the muscles above your shoulder blades work.",
      "Lower slowly with your arms long.",
    ],
    "Rolling the shoulders in circles — straight up, straight down.",
  ),
  bb_shrug: g(
    [
      "Bar in front of the thighs, grip just outside the legs.",
      "Shrug straight up toward the ears, arms long.",
      "Lower all the way to a stretch.",
    ],
    "Bending the elbows to help — the arms are just hooks.",
  ),
  bb_curl: g(
    [
      "Shoulder-width grip, elbows at your sides.",
      "Curl without rocking. Feel your biceps tighten as the bar rises.",
      "Lower slowly to straight arms. Use less weight if the next rep needs a swing.",
    ],
    "Rocking the hips to get it moving.",
  ),
  cable_curl: g(
    [
      "Stand close to a low pulley, elbows pinned.",
      "Curl up to the shoulders.",
      "Lower slowly against the pull of the cable.",
    ],
    "Leaning back to help the weight up.",
  ),
  spider_curl: g(
    [
      "Chest on an incline bench, arms hanging straight down.",
      "Curl up without moving the upper arms.",
      "Lower slowly until your arms hang freely. Keep your chest on the pad.",
    ],
    "Cutting the bottom half short.",
  ),
  preacher_curl: g(
    [
      "Armpits snug to the top of the pad, upper arms flat on it.",
      "Curl the bar toward your shoulders, keeping your upper arms supported.",
      "Lower slowly until the arms are almost straight.",
    ],
    "Letting the bar drop into the bottom — lower it, don't fall into it.",
  ),
  ez_bar_curl: g(
    [
      "Grip the angled part of the bar, elbows at your sides.",
      "Curl up without moving the elbows.",
      "Lower slowly to straight arms.",
    ],
    "Leaning back to get the bar moving.",
  ),
  concentration_curl: g(
    [
      "Sit, elbow braced against the inside of the thigh.",
      "Curl the dumbbell up toward the shoulder.",
      "Lower slowly to a straight arm, then switch.",
    ],
    "Lifting the elbow off the thigh to swing it up.",
  ),
  machine_curl: g(
    [
      "Seat so the elbows line up with the machine's pivot.",
      "Upper arms flat on the pad, curl up to the shoulders.",
      "Lower slowly to straight arms.",
    ],
    "Lifting the elbows off the pad to finish the rep.",
  ),
  cable_hammer_curl: g(
    [
      "Rope on a low pulley, palms facing in, elbows at your sides.",
      "Curl up toward the shoulders.",
      "Lower slowly against the pull of the cable.",
    ],
    "Elbows drifting forward as the set gets hard.",
  ),
  reverse_curl: g(
    [
      "Overhand grip, shoulder width, elbows at your sides.",
      "Curl the bar without swinging. Keep your wrists straight and feel your forearms work.",
      "Lower slowly to straight arms.",
    ],
    "Letting the wrists bend back as the forearms tire.",
  ),
  overhead_ext: g(
    [
      "Sit tall. Hold one fixed dumbbell securely in both hands overhead, elbows pointing up.",
      "Bend the elbows slowly to lower the weight behind your head, keeping your ribs down.",
      "Feel the triceps straighten your arms without moving your upper arms.",
    ],
    "Elbows flaring wide open.",
  ),
  skullcrusher: g(
    [
      "Lie back, arms straight up over the shoulders.",
      "Bend your elbows slowly, stopping with the bar clear of your forehead.",
      "Press back up with your triceps. Use less weight if the bar wobbles.",
    ],
    "Letting the upper arms swing and turning it into a press.",
  ),
  kickback: g(
    [
      "Brace a hand on a stable bench and hinge forward. Hold your upper arm alongside your torso.",
      "Straighten the elbow smoothly and feel the back of your arm tighten.",
      "Bend slowly to 90° without swinging. Repeat on the other side.",
    ],
    "The upper arm dropping as you tire.",
  ),
  cable_overhead_ext: g(
    [
      "Rope on a pulley behind you, face away, one foot forward.",
      "Elbows up by the head, straighten the arms overhead.",
      "Bend your elbows slowly until you feel a comfortable stretch in the triceps.",
    ],
    "Elbows drifting apart and down — keep them by the head.",
  ),
  seated_dip: g(
    [
      "Seat so the handles sit at your sides, just below the chest.",
      "Push down until the arms are straight.",
      "Let the handles rise slowly until the elbows reach 90°.",
    ],
    "Letting the shoulders roll forward as the handles come up.",
  ),
  bench_dip: g(
    [
      "Place your hands on a stable bench behind you. Keep your hips close. Bend your knees for support or walk your heels out for a harder variation.",
      "Bend your elbows slowly, stopping before your shoulders roll forward or feel strained.",
      "Press up smoothly. Stop if you feel pinching at the front of the shoulder.",
    ],
    "Sinking too deep — the front of the shoulders takes the strain.",
  ),
  calf_raise: g(
    [
      "Balls of the feet on the edge, heels hanging.",
      "Rise as high as you can, pause.",
      "Lower slowly into a full stretch.",
    ],
    "Bouncing at the bottom — pause instead.",
  ),
  seated_calf: g(
    [
      "Pad on the thighs, balls of the feet on the plate.",
      "Lift your heels. Pause and feel your calves tighten.",
      "Lower slowly to a comfortable stretch and let the movement settle before the next rep.",
    ],
    "Short, fast reps that never reach the stretch.",
  ),
  leg_press_calf: g(
    [
      "Keep the balls of your feet securely on the platform and knees soft but still.",
      "Push through the toes as far as you can.",
      "Lower the heels slowly. Pause in the stretch without bouncing.",
    ],
    "Bending the knees to help.",
  ),
  single_leg_calf_raise: g(
    [
      "One foot on a step, heel hanging, a hand on something for balance.",
      "Rise as high as you can on that foot.",
      "Lower slowly into a full stretch. Switch.",
    ],
    "Bending the knee to help push up.",
  ),
  box_jump: g(
    [
      "Choose a stable, low box. Stand close enough to land fully on top and swing your arms back.",
      "Jump up and land quietly on both feet. Bend your knees and hips to absorb the landing.",
      "Stand up, then step down — don't jump down.",
    ],
    "A box so high you land in a deep squat.",
  ),
  broad_jump: g(
    [
      "Feet hip width, swing the arms back as you dip.",
      "Drive forward with both legs. Choose a distance you can land steadily.",
      "Land softly, knees bent, and stick it.",
    ],
    "Landing stiff-legged.",
  ),
  jump_squat: g(
    [
      "Squat to a quarter or half depth.",
      "Jump powerfully from both feet.",
      "Land quietly with soft knees and hips. Find your balance before jumping again.",
    ],
    "Chaining reps so fast they lose height.",
  ),
  med_ball_slam: g(
    [
      "Use a non-bouncing slam ball on a clear floor. Reach overhead without arching your back.",
      "Drive the ball down in front of your feet, bending at the hips and knees.",
      "Let it settle. Squat to pick it up and reset.",
    ],
    "Throwing with the arms only — the whole body drives it down.",
  ),
  dead_hang: g(
    [
      "Grip a bar a little wider than your shoulders.",
      "Let your feet leave the floor and hang, arms straight.",
      "Breathe slowly. Step down before your grip gives.",
    ],
    "Dropping off the bar at the end instead of stepping down.",
  ),
  hanging_leg_raise: g(
    [
      "Hang from a bar, shoulders engaged.",
      "Start still. Raise your legs and curl your pelvis up. Bend your knees if needed.",
      "Lower slowly until you are still again before the next rep.",
    ],
    "Swinging to get the legs up.",
  ),
  rotation_machine: g(
    [
      "Sit with the hips fixed and the chest against the pad.",
      "Rotate from the midsection to one side.",
      "Return slowly, then switch.",
    ],
    "Throwing the weight with momentum.",
  ),
  cable_crunch: g(
    [
      "Kneel below a high pulley, rope beside the head.",
      "Breathe out and draw your ribs toward your pelvis. Feel your abs shorten.",
      "Return slowly, hips still.",
    ],
    "Sitting back on the heels and pulling with the arms.",
  ),
  ab_machine: g(
    [
      "Sit tall, chest against the support, and hold the handles.",
      "Keep the chest supported as you turn the seat and knees together through a comfortable range.",
      "Return slowly and switch sides.",
    ],
    "Twisting beyond where it feels good.",
  ),
  hollow_hold: g(
    ["Lie on your back and press the lower back against the floor.", "Lift your shoulders and legs slightly. Reach toward your feet or extend your arms overhead for more challenge.", "Breathe while holding. Bend the knees if the lower back lifts."],
    "Arching the lower back as the legs lower.",
  ),
  crunch: g(
    [
      "Lie on your back, knees bent, hands by the head.",
      "Breathe out and curl your ribs toward your hips until your shoulder blades lift.",
      "Lower slowly, keeping your neck relaxed.",
    ],
    "Pulling on the head with the hands.",
  ),
  machine_crunch: g(
    [
      "Seat so the pads sit on the chest or shoulders, feet hooked in.",
      "Curl the ribs down toward the hips.",
      "Return slowly without letting the stack rest.",
    ],
    "Pulling with the arms instead of crunching.",
  ),
  decline_situp: g(
    [
      "Feet hooked in on a decline bench, arms across the chest.",
      "Curl up until the chest is over the knees.",
      "Lower slowly, back rounding down to the bench.",
    ],
    "Yanking up with momentum and dropping back down.",
  ),
  ab_wheel: g(
    [
      "Kneel, wheel under the shoulders, glutes tight.",
      "Roll out slowly as far as you can keep the back flat.",
      "Press the wheel into the floor and draw it back as your shoulders and hips move together.",
    ],
    "The lower back sagging at the far end — stop before it does.",
  ),
  lying_leg_raise: g(
    [
      "Lie flat, hands under the hips, legs straight.",
      "Raise the legs to vertical, lower back pressed down.",
      "Lower slowly, stopping before your lower back lifts. Bend your knees to shorten the lever.",
    ],
    "The lower back arching off the floor as the legs come down.",
  ),
  captains_chair: g(
    [
      "Back against the pad, forearms on the rests, legs hanging.",
      "Raise the knees toward the chest, curling the pelvis up.",
      "Lower slowly without swinging.",
    ],
    "Only lifting the knees — curl the pelvis up too.",
  ),
  russian_twist: g(
    [
      "Sit with knees bent, feet supported. Lean back slightly and clasp your hands in front of you.",
      "Turn your ribs and hands together to one side. Feel the side of your waist work.",
      "Turn smoothly through the middle to the other side. Keep your hips still.",
    ],
    "Moving only the arms — turn the ribs, not just the hands.",
  ),
  pallof_press: g(
    [
      "Stand side-on to a cable at chest height, handle at the chest.",
      "Press straight out at chest height. Feel your trunk resist the sideways pull.",
      "Pause, bring your hands back slowly and repeat facing the other way.",
    ],
    "Twisting toward the stack — the job is not to turn.",
  ),
  woodchop: g(
    [
      "Pulley high, stand side-on, both hands on the handle.",
      "Draw the handle down and across as you turn your chest and hips together. Let your back foot pivot.",
      "Return slowly along the same path. Switch sides.",
    ],
    "Pulling with the arms — they stay long, the trunk turns.",
  ),
};

// ---- cardio ----

const CARDIO: Record<string, Guide> = {
  jumping_jacks: g(
    [
      "Stand with feet together and arms at your sides.",
      "Jump your feet apart as you sweep both arms overhead.",
      "Jump back together as you lower your arms. Land quietly with soft knees on both jumps.",
    ],
    "Landing with stiff knees.",
  ),
  skipping: g(
    [
      "Hold the handles at your hips, elbows in by your sides.",
      "Turn the rope with your wrists, not your arms.",
      "Hop just high enough for the rope to pass. Stay light on the balls of your feet and find a steady rhythm.",
    ],
    "Jumping high and landing on the heels.",
  ),
};

// ---- mobility ----

/** One per stretch in `STRETCHES`, by its id. */
// Every stretch and mobility move, checked against sources: see mobility-guides.ts.
const MOBILITY: Record<string, Guide> = {
  ...MOBILITY_GUIDES,
  back_bend: {
    ...REVIEWED_GUIDES.full_bridge,
    steps: [
      "Use this only if you already practise a full bridge and have warmed up. Otherwise use a glute bridge with shoulders down.",
      ...REVIEWED_GUIDES.full_bridge.steps,
    ],
    stepTitles: ["Choose your range", ...REVIEWED_GUIDES.full_bridge.stepTitles!],
  },
  alligator_crawl: {
    steps: [
      "Start in a high plank with space ahead. Brace your middle and bend your elbows as far as you can control.",
      "Reach your right hand forward as your left knee moves out toward your left elbow.",
      "Switch sides in small, quiet steps. Keep your hips level and breathe as you crawl.",
    ],
    avoid: "Dropping your belly or twisting to reach farther. Raise your chest or rest if you lose control.",
    sources: [{ title: "Women's Health · Alligator crawl", url: "https://www.womenshealthmag.com/uk/fitness/strength-training/a70168589/alligator-crawl-exercise-benefits/" }],
  },
  cobra_pushup: {
    steps: [
      "From a plank, lower your chest and hips together to the floor. Use your knees for support if needed.",
      "With hands under shoulders, lift your chest gently. Keep your hips down and elbows soft.",
      "Lower your chest again. Brace, tuck your toes and press back to plank as one piece.",
    ],
    avoid: "Forcing the arch or letting the hips sag on the press. Stop if your lower back hurts.",
    sources: [{ title: "ACE · Cobra phase", url: "https://www.acefitness.org/resources/everyone/exercise-library/16/cobra/" }],
  },
};

// ---- owning it ----

/**
 * What owning each lift looks like: the position to hold for a second, or the
 * part to slow down. The app's standard for a rep that counts — lowered under
 * control, held where it is hardest, no swing and no bounce — made concrete
 * for the movement. Shown in its guide, and on the lift screen between sets.
 */
const OWN: Record<string, string> = {
  superman: "Pause at the top, glutes tight, eyes on the floor.",
  bench: "Pause with the bar on your chest. No bounce.",
  db_floor_press: "Rest your upper arms on the floor for a second.",
  kb_floor_press: "Rest your upper arms on the floor for a second.",
  db_pullover: "Pause in the stretch behind your head.",
  kb_row: "Hold the bell at your hip for a second.",
  kb_rdl: "Pause in the stretch, back flat.",
  kb_curl: "Hold at the top for a second, elbows still.",
  incline_bench: "Pause on the upper chest. No bounce.",
  machine_chest: "Pause in the stretch before each press.",
  incline_db_press: "Pause for a second in the stretch at the bottom.",
  dips: "Pause at a comfortable depth with your shoulders steady.",
  decline_bench: "Pause on the lower chest. No bounce.",
  close_grip_bench: "Pause on the chest, elbows tucked. No bounce.",
  smith_bench: "Pause with the bar on your chest. No bounce.",
  smith_incline_press: "Pause on the upper chest. No bounce.",
  incline_machine_press: "Pause in the stretch before each press.",
  cable_fly: "Hold the hands together at the top for a second.",
  cable_crossover: "Hold the hands together at the bottom for a second.",
  pec_deck: "Hold the hands together for a second.",
  db_fly: "Pause for a second in the stretch at the bottom.",
  incline_db_fly: "Pause for a second in the stretch at the bottom.",
  ohp: "Hold the lockout overhead for a second, ribs down.",
  kb_press: "Pause in the rack, then press. No dip from the legs.",
  pike_push_up: "Pause with your head just off the floor.",
  machine_shoulder: "Pause at the bottom without resting the stack.",
  arnold_press: "Pause at the bottom, palms facing you.",
  smith_shoulder_press: "Pause at the bottom without resting the bar.",
  chinup: "Hold your chin over the bar for a second.",
  close_grip_pulldown: "Hold the handle at your upper chest for a second.",
  machine_pulldown: "Hold the handles at your shoulders for a second.",
  straight_arm_pulldown: "Hold the bar at your thighs for a second.",
  bb_row: "Hold the bar at your stomach for a second. Torso still.",
  chest_supported_row: "Hold the squeeze at the top for a second.",
  machine_row: "Hold the squeeze at the top for a second.",
  db_row: "Hold the dumbbell at your hip for a second.",
  tbar_row: "Hold the handle at your chest for a second. Torso still.",
  inverted_row: "Hold your chest at the bar for a second.",
  back_squat: "Pause at the bottom, staying tight. Then stand.",
  front_squat: "Pause at the bottom, elbows high. Then stand.",
  hack_squat: "Pause at the bottom. No bounce out of it.",
  leg_press: "Pause at the bottom. No bounce out of it.",
  smith_squat: "Pause at the bottom, staying tight. Then stand.",
  rdl: "Pause in the stretch, back flat.",
  good_morning: "Pause in the stretch, back flat.",
  hip_thrust: "Hold the top for a second, glutes squeezed.",
  back_ext: "Hold the top for a second, body in a line.",
  nordic_curl: "Lower as slowly as you can. That is the rep.",
  sumo_deadlift: "Stand tall for a second, then lower it under control.",
  trap_bar_deadlift: "Stand tall for a second, then lower it under control.",
  cable_pull_through: "Hold the top for a second, glutes squeezed.",
  single_leg_rdl: "Pause in the stretch, hips square.",
  kb_single_leg_rdl: "Pause in the stretch, hips square.",
  bulgarian: "Pause at the bottom, front heel down.",
  walking_lunge: "Pause with the back knee just off the floor.",
  step_up: "Stand tall on the box for a second. No push from the back foot.",
  reverse_lunge: "Pause with the back knee just off the floor.",
  leg_ext: "Hold the legs straight for a second.",
  single_leg_ext: "Hold the leg straight for a second.",
  hip_abduction: "Hold the knees wide for a second.",
  hip_adduction: "Hold the knees together for a second.",
  cable_kickback: "Hold the leg back for a second, glute squeezed.",
  lateral_raise: "Hold at shoulder height for a second.",
  rear_delt_fly: "Hold the arms out wide for a second.",
  cable_lateral_raise: "Hold at shoulder height for a second.",
  machine_lateral_raise: "Hold at shoulder height for a second.",
  front_raise: "Hold at shoulder height for a second.",
  upright_row: "Hold at chest height for a second, elbows high.",
  cable_rear_delt_fly: "Hold the arms out wide for a second.",
  db_shrug: "Hold the top for a second, shoulders by the ears.",
  bb_shrug: "Hold the top for a second, shoulders by the ears.",
  bb_curl: "Hold at the top for a second, elbows still.",
  hammer_curl: "Hold at the top for a second, elbows still.",
  cable_curl: "Hold at the top for a second, elbows still.",
  spider_curl: "Hold at the top for a second.",
  preacher_curl: "Lower slowly and pause just short of straight.",
  ez_bar_curl: "Hold at the top for a second, elbows still.",
  incline_db_curl: "Pause in the stretch at the bottom.",
  concentration_curl: "Hold at the top for a second.",
  db_preacher_curl: "Lower slowly and pause just short of straight.",
  machine_curl: "Hold at the top for a second.",
  cable_hammer_curl: "Hold at the top for a second, elbows still.",
  reverse_curl: "Hold at the top for a second, wrists straight.",
  overhead_ext: "Pause in the stretch behind your head.",
  skullcrusher: "Lower slowly and pause just above your forehead.",
  kickback: "Hold the arm straight for a second.",
  cable_overhead_ext: "Pause in the stretch behind your head.",
  seated_dip: "Hold the lockout for a second.",
  bench_dip: "Pause at a comfortable depth with your shoulders steady.",
  calf_raise: "Pause in the stretch at the bottom. Hold the top.",
  seated_calf: "Pause in the stretch at the bottom. Hold the top.",
  leg_press_calf: "Pause in the stretch at the bottom. Hold the top.",
  single_leg_calf_raise: "Pause in the stretch at the bottom. Hold the top.",
  box_jump: "Stick every landing for a second before stepping down.",
  broad_jump: "Stick every landing for a second.",
  jump_squat: "Land soft and stick it before the next one.",
  med_ball_slam: "Stand tall and reset before every slam.",
  dead_hang: "Hang still and breathe. Step down before your grip gives.",
  kb_suitcase_carry: "Knee up to the hip, a beat at the top. Set the bell down before you start to lean.",
  hanging_leg_raise: "Hold the legs up for a second. No swing.",
  rotation_machine: "Pause at the end of each turn.",
  cable_crunch: "Hold the crunch for a second.",
  ab_machine: "Pause at the end of each turn.",
  hollow_hold: "Keep the lower back down. Breathe.",
  crunch: "Hold the crunch for a second.",
  machine_crunch: "Hold the crunch for a second.",
  decline_situp: "Lower slowly. No dropping back to the bench.",
  ab_wheel: "Pause at the far end, back flat.",
  lying_leg_raise: "Hold the heels just off the floor for a second.",
  captains_chair: "Hold the knees up for a second. No swing.",
  russian_twist: "Pause at the end of each turn.",
  pallof_press: "Hold the arms out for a second, chest square.",
  woodchop: "Pause at the end of each turn.",
};

/** The standard itself, for a movement with no line of its own. */
const OWN_ANY = "Pause a second where it's hardest, and take two seconds on the way down.";

/**
 * Where a holds lift is held, with `{s}` for how long: "2 seconds". Once its
 * hold is above nothing, this replaces the line above — the hold IS how the
 * lift gets harder, so the line says exactly how long.
 */
const HOLD: Record<string, string> = {
  push_up: "Pause for {s} with your chest just off the floor.",
  bw_squat: "Pause for {s} at the bottom, chest up, heels down.",
  pike_push_up: "Pause for {s} with your head just off the floor.",
  bw_split_squat: "Pause for {s} with the back knee just off the floor.",
  inverted_row: "Hold your chest at the bar for {s}.",
  superman: "Hold at the top for {s}, eyes on the floor.",
  nordic_curl: "Pause halfway down for {s}, hips straight.",
  bench_dip: "Pause at a comfortable depth for {s}.",
  hanging_leg_raise: "Hold the legs up for {s}. No swing.",
  ab_wheel: "Hold at the far end for {s}, back flat.",
  lying_leg_raise: "Hold the heels just off the floor for {s}.",
  captains_chair: "Hold the knees up for {s}. No swing.",
};

/** A holds lift of your own: the hold, wherever its hardest point is. */
const HOLD_ANY = "Hold where it's hardest for {s}.";

/**
 * How to own this movement, for the lift screen between sets. A holds lift
 * given a hold of `seconds` says where to hold and for how long.
 */
export const ownCue = (id: string, seconds = 0): string =>
  seconds > 0
    ? (REVIEWED_GUIDES[id]?.hold ?? HOLD[id] ?? HOLD_ANY).replace("{s}", seconds === 1 ? "1 second" : `${seconds} seconds`)
    : (REVIEWED_GUIDES[id]?.own ?? libraryGuides.get(id)?.own ?? OWN[id] ?? OWN_ANY);

const GUIDES: Record<string, Guide> = { ...LIFTS, ...CARDIO, ...MOBILITY };

/** The guide for an exercise, machine or pose, if one has been written. */
export const guideFor = (named: string, id = baseId(named)): Guide | undefined =>
  REVIEWED_GUIDES[id] ?? libraryGuides.get(id) ?? extendedById.get(id)?.guide ?? (GUIDES[id] && OWN[id] ? { ...GUIDES[id], own: OWN[id] } : GUIDES[id]);
