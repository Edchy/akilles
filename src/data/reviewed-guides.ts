import type { Guide } from "@/data/guides";

/** Original summaries checked against the linked technique and mistake guidance.
 * The date records a source check, not clinical validation or professional sign-off.
 * A deliberate pause is Klay's coaching choice, not a claim that the source
 * prescribes that pause or that one angle maximizes tension for every person.
 */
const nasm = (slug: string, title: string) => ({ title: `NASM · ${title}`, url: `https://www.nasm.org/resource-center/exercise-library/${slug}` });
const mayoWalk = { title: "Mayo Clinic · Walking technique", url: "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/walking/art-20046261" };
const treadmillSafety = { title: "Life Fitness · Treadmill safety", url: "https://support.lifefitness.com/hc/en-us/articles/42814152246039-Life-Fitness-Atmos-Treadmill-How-to-Use-Your-SL-Console-Guided-Tour" };

const reviewed = (steps: string[], avoid: string, sources: NonNullable<Guide["sources"]>, own?: string, stepTitles?: string[], hold?: string): Guide =>
  ({ steps, avoid, sources, demonstration: sources[0], own, stepTitles, hold, reviewedOn: "2026-11-16" });

/** As `reviewed`, for lifts checked on 2026-11-19: the PPLPPL plan's and the easy plan's dips and one-arm row. */
const reviewedPplppl = (steps: string[], avoid: string, sources: NonNullable<Guide["sources"]>, own: string, stepTitles: string[], hold?: string): Guide =>
  ({ ...reviewed(steps, avoid, sources, own, stepTitles, hold), reviewedOn: "2026-11-19" });
/** As `reviewed`, for the handstand and its steps, checked on 2026-11-20. */
const reviewedHandstand = (steps: string[], avoid: string, sources: NonNullable<Guide["sources"]>, own: string, stepTitles: string[], hold?: string): Guide =>
  ({ ...reviewed(steps, avoid, sources, own, stepTitles, hold), reviewedOn: "2026-11-20" });
const aloHeadstand = { title: "Alo Moves · Pose breakdown: headstand", url: "https://blog.alomoves.com/movement/pose-breakdown-headstand-sirsasana" };
const tripodHeadstand = { title: "Sensational Yoga Poses · Tripod headstand", url: "https://sensational-yoga-poses.com/tripod-headstand.html" };
const lifeTimeHandstand = { title: "Life Time · How to do a handstand", url: "https://experiencelife.lifetime.life/article/break-it-down-the-handstand/" };
/** As `reviewed`, for the glute work added with Glutes at home, checked on 2026-12-02. */
const reviewedGlutes = (steps: string[], avoid: string, sources: NonNullable<Guide["sources"]>, own: string, stepTitles: string[], hold?: string): Guide =>
  ({ ...reviewed(steps, avoid, sources, own, stepTitles, hold), reviewedOn: "2026-12-02" });
const aceKettlebells = { title: "ACE · Advanced kettlebell workout", url: "https://www.acefitness.org/resources/pros/expert-articles/5386/advanced-kettlebell-workout-for-increased-strength-and-conditioning/" };

/** As `reviewed`, for the pistol squat and its steps, checked on 2026-12-08. */
const reviewedPistol = (steps: string[], avoid: string, sources: NonNullable<Guide["sources"]>, own: string, stepTitles: string[], hold?: string): Guide =>
  ({ ...reviewed(steps, avoid, sources, own, stepTitles, hold), reviewedOn: "2026-12-08" });
const lifeTimePistol = { title: "Life Time · How to do the single-leg pistol squat", url: "https://experiencelife.lifetime.life/article/break-it-down-the-single-leg-pistol-squat/" };
const repPistol = { title: "REP Fitness · How to do a pistol squat", url: "https://repfitness.com/blogs/training/how-to-do-pistol-squats" };
const caliverseRolling = { title: "Caliverse · Rolling pistol squat", url: "https://www.caliverse.app/exercises/rolling-pistol-squat-1056" };
const aceBosu = { title: "ACE · 7 basic BOSU balance exercises", url: "https://www.acefitness.org/resources/pros/expert-articles/5819/7-basic-bosu-balance-exercises/" };

/** As `reviewed`, for the L-sit, the bridge and their levels, checked on 2026-12-09. */
const reviewedSkill = (steps: string[], avoid: string, sources: NonNullable<Guide["sources"]>, own: string, stepTitles: string[], hold?: string): Guide =>
  ({ ...reviewed(steps, avoid, sources, own, stepTitles, hold), reviewedOn: "2026-12-09" });
const lifeTimeLsit = { title: "Life Time · How to do the L-sit", url: "https://experiencelife.lifetime.life/article/how-to-do-the-l-sit/" };
const sweatTabletop = { title: "Sweat · Reverse table top", url: "https://www.sweat.com/exercises/reverse-table-top" };
const yogaIntlBlocks = { title: "Yoga International · Trouble pressing up into wheel pose? Try this variation", url: "https://yogainternational.com/article/view/wheel-pose-variation/" };
const yogaIntlCrow = { title: "Yoga International · Crow pose step by step", url: "https://yogainternational.com/article/view/crow-pose-step-by-step" };
const pelotonCrow = { title: "Peloton · How to do crow pose", url: "https://www.onepeloton.com/blog/crow-pose" };
const breakingLever = { title: "Breaking Muscle · How to build up to the front lever", url: "https://breakingmuscle.com/fitness/how-to-build-up-to-the-front-lever" };
const antranikHolds = { title: "Antranik · Progression exercises for static holds", url: "https://antranik.org/progression-exercises-for-static-holds/" };
const gymsharkMuscleUp = { title: "Gymshark · How to do a muscle-up", url: "https://www.gymshark.com/blog/article/how-to-do-a-muscle-up" };
const pelotonWheel = { title: "Peloton · How to practice wheel pose", url: "https://www.onepeloton.com/blog/wheel-pose" };

/** As `reviewed`, for the shoulder triple and the three lifts it is made of, checked on 2026-12-19. */
const reviewedCombo = (steps: string[], avoid: string, sources: NonNullable<Guide["sources"]>, own: string, stepTitles: string[]): Guide =>
  ({ ...reviewed(steps, avoid, sources, own, stepTitles), reviewedOn: "2026-12-19" });
const ggrLateral = { title: "Garage Gym Reviews · Lateral raises", url: "https://www.garagegymreviews.com/lateral-raises" };
const athleanCableLateral = { title: "Athlean-X · Cable lateral raises", url: "https://learn.athleanx.com/articles/shoulders-for-men/cable-lateral-raises" };
const wtgFrontRaise = { title: "Weight Training Guide · Cable one-arm front raise", url: "https://weighttraining.guide/exercises/cable-one-arm-front-raise" };
const pureGymFrontRaise = { title: "PureGym · Cable front raise", url: "https://www.puregym.com/exercises/arms-and-shoulders/front-raises/cable-front-raise/" };
const pureGymRearFly = { title: "PureGym · Cable rear delt flyes", url: "https://www.puregym.com/exercises/arms-and-shoulders/rear-delt-exercises/cable-rear-delt-flyes" };
const sweatReverseFly = { title: "Sweat · Single-arm reverse cable fly", url: "https://sweat.com/exercises/single-arm-reverse-cable-fly" };

const preacher = { title: "Weight Training Guide · One-arm preacher curl", url: "https://weighttraining.guide/exercises/one-arm-dumbbell-preacher-curl/" };
const incline = { title: "Weight Training Guide · Incline curl", url: "https://weighttraining.guide/exercises/incline-dumbbell-curl/" };
const hammer = { title: "Weight Training Guide · Hammer curl", url: "https://weighttraining.guide/exercises/dumbbell-hammer-curl/" };
const curlGuide = (steps: string[], avoid: string, sources: Guide["sources"], stepTitles?: string[]): Guide =>
  ({ steps, avoid, sources, stepTitles, own: "Pause at the top and lower each curl slowly.", reviewedOn: "2026-12-23" });

export const REVIEWED_GUIDES: Record<string, Guide> = {
  db_squat_press_combo: {
    steps: [
      "Choose two dumbbells light enough to press. Rack them at your shoulders.",
      "Finish all the front squats first. Lower slowly and stand tall between reps.",
      "Stay standing and complete the shoulder presses with the same weights. Log the lower rep count.",
    ],
    own: "Keep the weights steady at shoulder height between movements.",
    avoid: "Letting your elbows drop in the squat or leaning back to press.",
    reviewedOn: "2026-12-26",
    sources: [
      nasm("dumbbell-front-squat", "Dumbbell front squat"),
      { title: "PureGym · Dumbbell shoulder press", url: "https://www.puregym.com/exercises/arms-and-shoulders/shoulder-press/dumbbell-shoulder-press/" },
    ],
  },
  biceps_triple: curlGuide([
    "Choose dumbbells you can lower slowly on all three moves. Rest one upper arm on the preacher pad and curl. Finish both sides.",
    "Lean back on the incline bench and curl with your arms hanging down. Keep your upper arms still.",
    "Stand and curl with your palms facing in. Finish all three moves before resting. Log the lowest rep count you completed per arm.",
  ], "Choosing a weight you need to swing to finish the last curl.", [preacher, incline, hammer], ["Preacher curl", "Incline curl", "Hammer curl"]),
  db_preacher_curl: curlGuide([
    "Sit at the preacher bench with one dumbbell. Rest your upper arm on the pad, palm facing up.",
    "Curl toward your shoulder without lifting your upper arm.",
    "Lower slowly until your arm is nearly straight. Keep tension at the bottom without bouncing. Finish your reps and switch arms.",
  ], "Letting the weight drop at the bottom.", [preacher]),
  incline_db_curl: curlGuide([
    "Set the bench to 45–60°. Lean back with a dumbbell in each hand and your arms hanging down.",
    "Curl toward your shoulders, turning your palms up. Keep your upper arms still.",
    "Lower slowly with your back against the bench.",
  ], "Sitting up or letting the elbows drift forward.", [incline]),
  hammer_curl: curlGuide([
    "Stand with a dumbbell in each hand, palms facing your thighs.",
    "Keep your elbows by your sides and curl with your thumbs up.",
    "Lower slowly with your thumbs still up. Keep your wrists straight and the weights still between reps.",
  ], "Swinging the torso or bending the wrists.", [hammer]),
  // The shoulder triple, a combo (`Exercise.combo`), and each of its moves:
  // lifts of their own, so each is set up from nothing, not from the move before.
  // The cable is low for the two raises, as the sources set it, and goes up
  // to shoulder height once, before the last move.
  shoulder_triple: reviewedCombo([
    "Set a D-handle low. Stand side-on and lift with the far arm out to shoulder height. Finish both sides.",
    "Keep the handle low. Face away and raise one arm forward to shoulder height. Finish both sides.",
    "Remove the handle and set the cable at shoulder height. Stand side-on, grip the end with the far hand and sweep out wide. Finish both sides, then rest.",
  ], "Swinging or twisting to move the weight. Choose a load you can lower slowly in all three directions.",
  [ggrLateral, wtgFrontRaise, pureGymRearFly],
  "Pause at shoulder height in each one.", ["Side", "Front", "Rear"]),
  cable_lateral_raise: reviewedCombo([
    "Cable at the bottom, D-handle on. Stand side-on to the machine and take the handle in the far hand, across your body. Step away until the cable is taut.",
    "Elbow slightly bent, lift your arm out to the side, leading with the elbow, until it reaches shoulder height.",
    "Lower slowly, keeping tension on the side of your shoulder. Finish your reps, then turn and switch arms.",
  ], "Shrugging the shoulder up toward your ear, or swinging your body to get the weight moving.",
  [ggrLateral, athleanCableLateral],
  "Pause at shoulder height, shoulder down.", ["Stand side-on", "Lift out to the side", "Lower slowly"]),
  cable_front_raise: reviewedCombo([
    "Cable at the bottom, D-handle on. Turn your back to the machine, handle in one hand, and step forward until the cable is taut with your arm by your side.",
    "Elbow slightly bent, lift your arm forward and up to shoulder height.",
    "Lower slowly to your side. Do your reps, then the other arm.",
  ], "Leaning back or twisting to get the handle higher. Reduce the load if you need to rock. Stop if your shoulder hurts.",
  [wtgFrontRaise, pureGymFrontRaise],
  "Pause at shoulder height, body still.", ["Back to the machine", "Lift forward", "Lower slowly"]),
  cable_reverse_fly: reviewedCombo([
    "Cable at shoulder height, with no handle on it. Stand side-on, take a small step away, and hold the end of the cable in the far hand, palm down.",
    "Elbow slightly bent, pull the cable across your chest and out to the side in a wide arc, until your arm points straight out.",
    "Trace the same arc back slowly. Feel the back of your shoulder resist the cable. Finish your reps and switch sides.",
  ], "Letting your torso turn with the arm. If it does, go lighter or hold the machine with your free hand.",
  [pureGymRearFly, sweatReverseFly],
  "Pause with the arm out wide, torso still.", ["Hold the cable's end", "Sweep out wide", "Come back slowly"]),
  support_hold: reviewedSkill([
    "Sit on the floor, legs out in front, with a yoga block or a sturdy chair either side of your hips. Put a hand flat on each.",
    "Arms straight, press down hard through your hands until your hips lift off the floor. Push your shoulders down, away from your ears.",
    "Hold, chest up and hips under your shoulders, breathing. Your heels may stay on the floor.",
  ], "Letting the shoulders shrug up to the ears. Push the floor away until your neck looks long.",
  [lifeTimeLsit],
  "Push the floor away; neck long.", ["Hands beside your hips", "Press up", "Hold"]),
  tuck_lsit: reviewedSkill([
    "Set up as for the support hold: hands on two blocks or chairs beside your hips.",
    "Press up through straight arms, shoulders down, and pull your knees in to your chest until both feet are off the floor.",
    "Hold with your chest up and keep breathing. Lower your feet before your shoulders creep up.",
  ], "Bending the elbows to get the feet up. Arms stay straight; tuck tighter instead.",
  [lifeTimeLsit],
  "Arms straight, knees to the chest.", ["Hands beside your hips", "Press up, knees in", "Hold"]),
  one_leg_lsit: reviewedSkill([
    "Set up as for the support hold: hands on two blocks or chairs beside your hips.",
    "Press up through straight arms, shoulders down. Lift one leg straight out in front, toes pointed; let the other knee bend and rest that foot lightly on the floor.",
    "Hold, then lower down. Next set, the other leg out.",
  ], "Leaning back to get the leg up. Keep your hips under your shoulders and the resting foot light.",
  [lifeTimeLsit],
  "One leg out, the other foot resting.", ["Hands beside your hips", "One leg out", "Hold, then switch"]),
  lsit: reviewedSkill([
    "Sit with your hands on two blocks or chairs beside your hips, legs straight out in front.",
    "Arms straight, press down to lift your hips, and lift both straight legs until they hover level with the floor, toes pointed.",
    "Hold, chest up and shoulders down. Lower your legs with control.",
  ], "Bending the knees as you tire, which turns it back into a tuck. When the knees bend, end the set.",
  [lifeTimeLsit],
  "Legs straight, toes pointed, shoulders down.", ["Hands beside your hips", "Lift both legs", "Hold"]),
  tuck_front_lever: reviewedSkill([
    "Hang from a secure bar with an overhand grip about shoulder width, arms straight.",
    "Pull your shoulder blades down, then pull your knees to your chest and tip back, rounding into a ball, until your back is level with the floor.",
    "Hold, arms straight, pushing the bar down towards your hips. Lower your feet to come out.",
  ], "Bending the arms to help. They stay straight; the pull comes from pressing the bar down.",
  [breakingLever, antranikHolds],
  "Arms straight; press the bar down.", ["Hang", "Knees in, tip back", "Hold"]),
  adv_tuck_front_lever: reviewedSkill([
    "Get into the tuck front lever.",
    "Flatten your back and squeeze your shoulder blades back, then push your knees away until your thighs are at a right angle to your back.",
    "Hold with your back level and flat, then tuck in again to come out.",
  ], "Letting the back round again as you tire. When it rounds, the hold is over.",
  [breakingLever, antranikHolds],
  "Back flat and level.", ["Tuck", "Flatten your back", "Hold"]),
  one_leg_front_lever: reviewedSkill([
    "Get into the advanced tuck front lever.",
    "Straighten one leg until it is in line with your back and hips; keep the other tucked.",
    "Hold, then tuck in to come out. Use the other leg next set.",
  ], "Letting the hips drop below the line. Shoulders, hips and the straight leg stay in one line.",
  [breakingLever, antranikHolds],
  "One line, shoulders to foot.", ["Advanced tuck", "One leg out", "Hold, switch legs"]),
  front_lever: reviewedSkill([
    "Get into the one-leg front lever.",
    "Straighten the other leg to meet it, so your body is straight from shoulders to feet and level with the floor.",
    "Hold, pulling the bar down hard with straight arms. Tuck your knees in to come out.",
  ], "Bending at the hips to make it easier. If the hips bend, go back to one leg.",
  [breakingLever, antranikHolds],
  "Pull the bar down; whole body level.", ["One leg", "Both legs out", "Hold"]),
  chest_to_bar: reviewedSkill([
    "Hang from the bar with an overhand grip a little wider than your shoulders.",
    "Pull your shoulder blades down first, then drive your elbows down and back until your chest touches the bar.",
    "Lower under control all the way to a straight-arm hang, then repeat.",
  ], "Throwing your head back or swinging your legs to reach the bar. Build height with controlled pull-ups first.",
  [gymsharkMuscleUp],
  "Elbows down and back.", ["Hang", "Pull to your chest", "Lower to a full hang"]),
  straight_bar_dip: reviewedSkill([
    "Get on top of the bar with straight arms, hands about shoulder width, the bar at your hips. Use a step or a low bar.",
    "Lean a little forward and bend your elbows, lowering your chest towards the bar, only as low as you can control.",
    "Press back up until your arms are straight, then repeat.",
  ], "Letting the elbows flare out wide. Keep them pointing back.",
  [gymsharkMuscleUp],
  "Lean forward a little; elbows back.", ["On top of the bar", "Dip", "Press up"]),
  negative_muscle_up: reviewedSkill([
    "Use a stable step to start above the bar with straight arms and the bar at your hips.",
    "Take three to five seconds to lower. Bend into a dip, then ease your chest behind the bar as both elbows come underneath.",
    "Keep lowering under control until you hang with straight arms. Step back up and repeat.",
  ], "Dropping through the moment your chest goes under the bar. Slow down there most.",
  [gymsharkMuscleUp],
  "Three to five seconds, all the way down.", ["On top of the bar", "Dip and lower", "To a full hang"]),
  muscle_up: reviewedSkill([
    "Hang from the bar with an overhand grip, about shoulder width.",
    "Pull hard towards your hips, not straight up, and as your chest reaches the bar, lean over it and bring your elbows round on top.",
    "Press up until your arms are straight. Lower under control to a hang.",
  ], "Pulling straight up and getting stuck under the bar. Pull towards your hips and around it.",
  [gymsharkMuscleUp],
  "Pull around the bar, not up it.", ["Hang", "Pull and lean over", "Press out"]),
  crow_prep: reviewedSkill([
    "Put a cushion or folded blanket on the floor in front of you. Squat low, feet close together, knees wide.",
    "Put your hands flat on the floor shoulder-width apart, fingers spread. Bend your elbows and work your knees high onto the backs of your upper arms.",
    "Lean forward until your weight is on your hands, toes still on the floor. Hold, squeezing your knees into your arms, then lean back.",
  ], "Looking down between your hands, which tips you forward. Keep your eyes on the floor just ahead.",
  [pelotonCrow, yogaIntlCrow],
  "Knees squeeze the arms; eyes just ahead.", ["Squat, cushion in front", "Knees on your arms", "Lean forward"]),
  one_foot_crow: reviewedSkill([
    "Set up as for crow prep: a cushion in front, hands down, knees high on the backs of your arms.",
    "Lean forward until one foot feels light, then lift it, heel towards your bottom. Hold.",
    "Put it down, then lift the other. Come down one foot at a time.",
  ], "Jumping both feet up before you can hold one. Lean further instead; the foot comes up when your weight is over your hands.",
  [pelotonCrow, yogaIntlCrow],
  "Lean until a foot floats.", ["Set up", "Lift one foot", "Switch feet"]),
  crow: reviewedSkill([
    "Set up as for crow prep: a cushion in front, hands down, knees high on the backs of your arms.",
    "Lean forward and lift one foot, then the other, heels drawn towards your bottom. Squeeze your knees into your arms and round your back a little.",
    "Hold for a few breaths, eyes just ahead. Come down by shifting back and putting your feet down one at a time.",
  ], "Letting the elbows splay out. Keep them in over your wrists, so your knees have a shelf to rest on.",
  [pelotonCrow, yogaIntlCrow],
  "Eyes just ahead; back a little round.", ["Set up", "Lift both feet", "Come down one foot at a time"]),
  reverse_tabletop: reviewedSkill([
    "Sit on a mat, knees bent and feet flat. Put your hands on the floor behind your hips, a little wider than your shoulders.",
    "Press through your hands and heels to lift your hips until your body is flat from your chest to your knees, like a table.",
    "Feel your glutes squeeze as you hold. Keep breathing and lower slowly.",
  ], "Letting the hips sag. If they drop, lower down and go again.",
  [sweatTabletop],
  "Flat as a table; squeeze your bottom.", ["Hands behind you", "Hips up", "Hold"]),
  block_bridge: reviewedSkill([
    "Put two yoga blocks on their lowest side against a wall, a little wider than your shoulders. Lie on your back with your head near them, knees bent, feet flat.",
    "Reach back and put your palms on the blocks, elbows drawn in. Breathing out, push your hands into the blocks and your feet into the floor to lift your hips.",
    "Hold for a few breaths, the arch spread evenly. To come down, tuck your chin and lower slowly.",
  ], "Pushing on through pain in the neck or lower back. Warm up first, and come down whenever it feels sharp.",
  [yogaIntlBlocks, pelotonWheel],
  "Push through hands and feet; tuck the chin to come down.", ["Blocks against the wall", "Push up", "Hold, then lower"]),
  full_bridge: reviewedSkill([
    "Lie on your back, knees bent, feet flat and hip width apart. Put your palms flat on the floor by your ears, fingers pointing to your feet.",
    "Breathing out, push into your hands and feet and lift your hips, then your head, until your arms are straight.",
    "Hold for a few breaths, neck relaxed and knees in line with your feet. Tuck your chin and lower slowly.",
  ], "Locking the elbows or letting the knees fall out. Keep both soft and in line, and only go as high as your body lets you today.",
  [pelotonWheel],
  "Push into hands and feet; knees over feet.", ["Hands by your ears", "Push up", "Hold, then lower"]),
  assisted_pistol: reviewedPistol([
    "Stand on one leg beside something steady at about hip height: a rack, a post, a door frame or suspension straps. Hold it with one or both hands and lift the other leg out in front.",
    "Sit down on the standing leg, the knee over the toes and the heel flat, only as deep as feels good. Never into pain.",
    "Pull lightly on what you hold to help yourself up. Do all your reps, then the other leg; log the lower count. Use your hands less as you get stronger.",
  ], "Letting the knee cave inward or the heel come up. Keep the knee in line with the foot and the whole foot down; go less deep if you have to.",
  [lifeTimePistol, repPistol],
  "Pause at your lowest point, still holding on, then stand.", ["Hold on", "Sit down on one leg", "Help yourself up"],
  "Pause for {s} at your lowest point."),
  rolling_pistol: reviewedPistol([
    "Stand on one leg on a mat, the other leg out in front. Sit down on the standing leg as far as you can, then let your bottom down to the floor.",
    "Roll back onto your upper back, legs up, chin tucked. Roll straight forward again, and as your foot lands, keep the other leg out in front.",
    "Use the roll's speed to come up onto that one foot and stand. Do all your reps, then the other leg; log the lower count.",
  ], "Rolling so fast that you lose your footing. Let the roll help you up, then steady your knee over your foot.",
  [caliverseRolling, lifeTimePistol],
  "Pause at the bottom on one foot before you stand.", ["Sit down", "Roll back", "Roll up to stand"],
  "Pause for {s} on one foot at the bottom before you stand."),
  balance_pistol: reviewedPistol([
    "Put a half ball (a BOSU) on the floor near something you can grab. Step one foot onto the middle of it and find your balance, the other leg lifted out in front.",
    "Sit down on the standing leg, slowly, only as deep as you stay steady: the knee over the toes, arms out in front for balance.",
    "Stand back up without bouncing. Do all your reps, then the other leg; log the lower count. Step off at once if you wobble.",
  ], "Going for depth before balance. Be steady on the floor first; on the ball, a shallow squat you control beats a deep one you don't.",
  [aceBosu, repPistol],
  "Pause at your lowest steady point, then stand.", ["Find your balance", "Sit down slowly", "Stand up"],
  "Pause for {s} at your lowest steady point."),
  pistol_squat: reviewedPistol([
    "Stand on one leg, the other straight out in front of you, arms forward for balance. Brace your middle.",
    "Sit down on the standing leg as low as you can control, the heel flat and the knee over the toes, the free leg kept off the floor.",
    "Press through the whole foot to stand without bouncing. Do all your reps, then the other leg; log the lower count.",
  ], "Bouncing out of the bottom, the knee caving in, or the heel lifting. Go only as low as you control, and stand up smoothly.",
  [repPistol, lifeTimePistol],
  "Pause at the bottom, the free leg off the floor, then stand.", ["Leg out in front", "Sit all the way down", "Stand up"],
  "Pause for {s} at the bottom."),
  dips: reviewedPplppl([
    "Hold the middle of the grips and lift yourself to straight arms. Shoulders down and back, away from your ears. On the assisted machine, kneel or stand on the pad first.",
    "Lean a little forward and bend your elbows to lower yourself slowly, until your upper arms are about level with the bars.",
    "Push back up to straight arms without arching or rounding your back.",
  ], "Sinking until your shoulders roll forward. Use assistance to control the descent and stop if your shoulders hurt.",
  [{ title: "ACE · Strength equipment: dip bars", url: "https://www.acefitness.org/continuing-education/certified/june-2018/7010/branch-out-with-strength-equipment/" },
   { title: "ACE · Triceps exercises and form", url: "https://www.acefitness.org/resources/everyone/blog/4930/tone-up-your-triceps-with-these-three-exercises/" },
   { title: "ACE · Most effective triceps exercises, and a shoulder caution", url: "https://www.acefitness.org/about-ace/press-room/press-releases/2718/american-council-on-exercise-study-highlights-most-effective-triceps-exercises/" }],
  "Pause at the bottom, upper arms level, shoulders down.", ["Lock out", "Lower slowly", "Push up"]),
  db_row: reviewedPplppl([
    "Put the hand and knee of one side on a bench, hand under the shoulder and knee under the hip. Hold the dumbbell in the other hand, arm long.",
    "Brace your stomach and keep your back flat. Draw your elbow toward your hip and feel the side of your back work.",
    "Lower it slowly to a straight arm without letting your chest turn. Do all your reps, then the other side.",
  ], "Twisting the chest open to heave the weight up. Keep the back flat and the shoulders square to the floor.",
  [{ title: "ACE · Single-arm row", url: "https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/" }],
  "Hold the dumbbell at your hip for a second.", ["Set up on the bench", "Elbow to the hip", "Lower slowly"]),
  double_kb_press: reviewedPplppl([
    "Clean both bells to the rack: they rest on the backs of your forearms, elbows close to your body. Squeeze your glutes, ribs down.",
    "Press both bells straight up, elbows under the bells. Keep your knees still. Finish with straight arms and palms forward.",
    "Pull the bells back down to the rack under control, as if doing a pull-up.",
  ], "Leaning back to get the bells up. Keep the trunk tight and use lighter bells if you have to arch.",
  [aceKettlebells, { title: "StrongFirst · Mastering your press, part II", url: "https://www.strongfirst.com/mastering-your-press-part-ii/" }],
  "Pause in the rack before each press. No dip from the legs.", ["Rack and brace", "Press together", "Pull them down"]),
  double_kb_front_squat: reviewedPplppl([
    "Clean both bells to the rack, elbows under the bells and upper arms close to your body. Feet a little wider than your shoulders.",
    "Lower slowly between your heels with your chest up. Stop at a depth where you can keep both feet flat and the bells steady.",
    "Push through your feet to stand, keeping the bells still in the rack.",
  ], "Sitting back so the chest tips forward and the bells pull you out of the rack. Drop the hips down, not back.",
  [aceKettlebells],
  "Pause at the bottom with your chest up and the bells still.", ["Rack the bells", "Drop between your heels", "Stand tall"]),
  turkish_get_up: reviewedPplppl([
    "Lie on your back with the bell pressed up in one hand, that knee bent. Keep your eyes on the bell.",
    "Roll to the other elbow, then the hand. Lift the hips, sweep the straight leg under you to a kneel, and stand up. The arm stays straight above you.",
    "Pause for balance at each step as you reverse the sequence. Lower the bell under control and repeat on the other side.",
  ], "Letting the arm with the bell drift or bend. Learn the steps with no weight, or a shoe balanced on your fist, first.",
  [{ title: "ACE · Turkish get-up", url: "https://www.acefitness.org/resources/everyone/exercise-library/388/turkish-get-up/" },
   { title: "ACE · Do it better: the Turkish get-up", url: "https://www.acefitness.org/continuing-education/certified/march-2025/8824/the-ace-do-it-better-series-the-turkish-get-up/" }],
  "Pause for a breath at each step, arm straight above you.", ["Press and look", "Up, step by step", "Down the same way"]),
  db_bent_over_row: reviewedPplppl([
    "Hold a dumbbell in each hand. Bend your knees a little and lean forward from the hips until your back is nearly level, back flat.",
    "Pull both dumbbells up toward your hips, elbows close to your sides. Squeeze the shoulder blades together at the top.",
    "Lower them slowly until your arms are straight. Your back stays still the whole time.",
  ], "Standing up and swinging the weights. Keep the back still and flat; use lighter dumbbells if it moves.",
  [{ title: "ACE · Bent-over row", url: "https://www.acefitness.org/resources/everyone/exercise-library/12/bent-over-row/" }],
  "Hold the dumbbells at your hips for a second.", ["Hinge and set", "Pull to the hips", "Lower slowly"]),
  kb_high_pull: reviewedPplppl([
    "Stand over the bell, hinge at the hips and hold it in one hand, back flat.",
    "Hike it back, then drive your hips forward. As the bell floats up, pull the elbow back and up, keeping the bell close to your body.",
    "At chest height, guide the bell back into the next hinge. Set it down under control before switching hands halfway.",
  ], "Pulling with the arm before the hips have finished. The hips send the bell; the arm only guides it.",
  [{ title: "StrongFirst · Taming the arc in kettlebell lifts", url: "https://www.strongfirst.com/taming-the-arc-in-kettlebell-lifts/" }],
  "Feel the bell float after the hip drive. Guide it back without holding it at the top.", ["Hinge and grip", "Hips, then elbow", "Guide it back"]),
  deficit_push_up: reviewedPplppl([
    "Set two flat plates or hex dumbbells just wider than your shoulders. Check they stay put. Plant your palms on the plates or grip the handles.",
    "Keep your body straight. Lower slowly between your hands, letting your chest pass just below them if comfortable.",
    "Press back up without letting your hips sag or rise.",
  ], "Letting the lower back sag or the hips rise. Keep the body in one straight line, all the way down and up.",
  [{ title: "ACE · Push-up", url: "https://www.acefitness.org/resources/everyone/exercise-library/41/push-up/" },
   { title: "REP Fitness · Deficit push-up", url: "https://repfitness.com/blogs/training/dumbbell-chest-exercises" }],
  "Pause at a depth your shoulders can control.", ["Set stable supports", "Lower with control", "Press up straight"],
  "Pause for {s} at a comfortable depth, body straight."),
  twisting_knee_raise: reviewedPplppl([
    "Hang from the bar with straight arms, shoulders gently down.",
    "Bring your knees toward one side. Feel the side of your waist work and keep your legs from swinging.",
    "Lower slowly to straight legs, then raise them to the other side. Each side is one rep.",
  ], "Swinging your legs up with momentum. Move slowly and keep the turn in your stomach.",
  [nasm("reverse-crunch-to-knee-up-with-rotation", "Reverse crunch to knee-up with rotation")],
  "Hold the knees up for a second. No swing.", ["Hang", "Knees up and across", "Lower and switch"],
  "Hold the knees up for {s}. No swing."),

  treadmill: reviewed([
    "Clip the safety tether to your clothing and locate Stop. Begin at a slow walk, using the rails for balance.",
    "Look ahead, relax your shoulders and let your arms swing naturally as you walk or run.",
    "Choose a pace you can control. Slow the belt to a stop before stepping off.",
  ], "A belt moving faster than you can manage. Reduce the speed instead of trying to keep up. Use the rails whenever you need support.",
  [treadmillSafety, mayoWalk, { title: "Life Fitness · Controlling treadmill speed", url: "https://support.lifefitness.com/hc/en-us/articles/42814211779095-Life-Fitness-Atmos-Treadmill-How-to-Set-Up-an-Interval-Workout-on-Your-SL-Console" }], undefined, ["Set up safely", "Move naturally", "Stay in control"]),
  outdoor: reviewed([
    "Choose a clear route and wear shoes suited to walking or running.",
    "Look ahead with your neck and shoulders relaxed. Let your arms move naturally beside you.",
    "Start at an easy pace. Check how your breathing and stride feel before you pick up speed.",
  ], "Looking down continuously and tensing your shoulders. Look ahead and let your shoulders relax.", [mayoWalk], undefined, ["Choose your route", "Stand comfortably", "Find your rhythm"]),
  row: reviewed([
    "Strap your feet in. Start with arms long, shoulders relaxed and shins near vertical; lean forward from the hips.",
    "Push through the legs, then open the hips and draw the handle toward the lower ribs. Keep your wrists straight.",
    "Send the hands forward, hinge from the hips, then bend the knees. Give the return more time than the drive.",
  ], "Bending the knees before the handle has cleared them. Send the hands forward first, then let the seat roll toward the flywheel.",
  [{ title: "Concept2 · Rowing technique", url: "https://www.concept2.com/training/rowing-technique" }], undefined, ["Set your position", "Legs, body, arms", "Arms, body, legs"]),
  ski_erg: reviewed([
    "Stand with feet about shoulder width, knees soft and hands just above eye level. Start with the elbows bent.",
    "Lead with your upper body and trunk as you pull down. Bend at the hips and knees; finish with the handles beside your thighs.",
    "Stand up as the hands travel forward and upward. Return smoothly to your starting position.",
  ], "Pulling only with the arms. Let the trunk and lower body contribute while the arms finish the pull.",
  [{ title: "Concept2 · SkiErg technique", url: "https://www.concept2.com/training/skierg-technique" },
   { title: "Concept2 · Common SkiErg technique faults", url: "https://www.concept2.com/blog/skierg-technique-part-one" }], undefined, ["Start tall", "Use the whole movement", "Recover smoothly"]),
  kb_swing: reviewed([
    "Stand with the bell in front of you. Hinge at the hips, brace your trunk and grip the handle with both hands.",
    "Hike the bell between your legs, then extend the hips to send it forward. Keep the arms long; let the bell float rather than lifting it with the shoulders.",
    "Let the bell fall back and hinge again as it returns between your legs. Keep the movement driven by the hips.",
  ], "Squatting under the bell or raising it with the shoulders. Practise the loaded hip hinge before adding ballistic swings.",
  [{ title: "ACE · Two-handed kettlebell swing and common mistakes", url: "https://www.acefitness.org/continuing-education/certified/january-2025/8788/the-ace-do-it-better-series-the-two-handed-kettlebell-swing/" }],
  "Drive with the hips and let the bell float. Do not hold it at the top.", ["Hinge and brace", "Drive with the hips", "Guide the return"]),
  goblet_squat: reviewed([
    "Hold one dumbbell at your chest with both hands. Stand with feet about hip to shoulder width and brace your trunk.",
    "Bend at the hips and knees, keeping the weight close and the chest lifted. Lower only as far as you can maintain your position.",
    "Pause at the bottom without bouncing. Keep both feet planted as you stand.",
  ], "Letting the knees collapse inward or the weight drift away from the chest. Keep the knees aligned with your feet and the load close.",
  [nasm("goblet-squat", "Goblet squat")], "Lower smoothly. Pause briefly at a depth you can hold without losing your position, then stand."),
  kb_goblet_squat: reviewed([
    "Hold the kettlebell close to your chest with both hands. Set your feet about hip to shoulder width and brace your trunk.",
    "Bend at the hips and knees, keeping your chest lifted and the bell close. Use a depth you can control.",
    "Push through your feet to stand without letting the bell pull you forward.",
  ], "Letting the chest drop and the bell pull away from you. Keep the load close throughout the movement.",
  [nasm("goblet-squat", "Goblet squat")], "Pause briefly at a depth you can own. Keep the bell close and the trunk steady."),
  push_up: reviewed([
    "Place your hands slightly wider than your shoulders. Brace your stomach and glutes so your head, hips and heels stay in line.",
    "Lower your chest slowly, elbows pointing back and slightly out. Let your hips and chest reach the bottom together.",
    "Push the floor away to return. Use an elevated surface if you cannot keep the same body position throughout.",
  ], "Letting the hips sag or rise before the chest. Choose an easier version so you can move your whole body together.",
  [nasm("push-up", "Push-up"), nasm("incline-push-up", "Incline push-up")], "Pause with your chest just off the floor, keeping your whole body firm. Then press."),
  dead_hang: reviewed([
    "Use a secure bar you can reach from a step or bench. Take an overhand grip about shoulder width.",
    "Step off and hang with your arms straight. Draw the shoulder blades gently down so you are not slumped into the shoulders, and keep your trunk steady.",
    "Breathe while you hold. Step back onto the bench before you let go, rather than dropping.",
  ], "Jumping up into the hang or dropping off at the end. Get on and off from the step, under control.",
  [{ title: "Healthline · Dead hang: how to do it", url: "https://www.healthline.com/health/fitness-exercise/dead-hang" }],
  "Hang still, arms straight, and keep breathing. Step down before your grip gives."),
  plank: reviewed([
    "Place your forearms on the floor with elbows under shoulders. Step the feet back about hip width.",
    "Brace your trunk and glutes, keeping your head, hips and heels in one line.",
    "Keep breathing. Finish a few seconds early if you feel your hips sag or your lower back take over.",
  ], "Letting the lower back sag or the hips lift. End the hold when your body position changes.",
  [nasm("plank", "Plank")], "Stay still and keep breathing. A shorter hold with a steady trunk is the goal."),
  side_plank: reviewed([
    "Lie on your side with the supporting elbow under your shoulder. Stack or stagger your feet.",
    "Lift your hips until your body forms a straight line. Feel the underside of your waist working and keep your chest facing forward.",
    "Breathe while holding that line, then lower under control and repeat on the other side.",
  ], "Letting the hips drop or rolling the trunk forward. Keep your hips lifted and your shoulders stacked.",
  [nasm("side-plank", "Side plank")], "Hold the straight line without twisting. Keep breathing."),
  db_rdl: reviewed([
    "Stand with a dumbbell in each hand, knees slightly bent. Brace your trunk and keep the weights near your legs.",
    "Send your hips back slowly, weights close to your legs. Feel your hamstrings stretch and stop before your back rounds.",
    "Bring the hips forward to stand tall. Keep the weights close and avoid leaning backward at the top.",
  ], "Rounding the lower back or letting the weights drift forward. Use a shorter range and lighter weights if needed to keep your position.",
  [nasm("dumbbell-romanian-deadlift", "Dumbbell Romanian deadlift")], "Lower slowly. Pause briefly in a controlled hamstring stretch, then stand without jerking the weights."),
  wall_push_up: reviewed([
    "Face a wall at about arm’s length. Place your palms against it at chest height with fingers pointing up.",
    "Keep your body straight as you bend the elbows beside you and bring your chest toward the wall.",
    "Press away slowly, keeping your hips and shoulders moving together.",
  ], "Bending at the waist instead of moving your straight body toward the wall.",
  [{ title: "NHS · Strength exercises: wall press-up", url: "https://www.nhs.uk/live-well/exercise/strength-exercises/" }],
  "Pause close to the wall, keeping your body straight, then press away.", undefined, "Pause for {s} close to the wall, body straight."),
  incline_push_up: reviewed([
    "Put your hands on a stable bench slightly wider than your shoulders. Walk your feet back until your body is straight.",
    "Lower slowly, elbows pointing back and slightly out. Keep your stomach firm and pause before your chest reaches the bench.",
    "Press away as one piece. A higher surface makes the movement easier.",
  ], "Letting the hips sag or elbows flare wide. Keep the trunk firm and use a higher support if needed.",
  [nasm("incline-push-up", "Incline push-up")], "Pause just above the bench without resting your chest on it.", undefined, "Pause for {s} with your chest just above the bench."),
  knee_push_up: reviewed([
    "Start on hands and knees, then move the knees back until your trunk and thighs form one straight line.",
    "Brace your stomach. Bend the elbows close to your sides or slightly outward as you lower the chest.",
    "Press the floor away without folding at the hips. Keep your head aligned with the spine.",
  ], "Folding at the hips or letting the lower back sag. Move from the knees as one firm unit.",
  [{ title: "ACE · Bent-knee push-up", url: "https://www.acefitness.org/resources/everyone/exercise-library/13/bent-knee-push-up/" }],
  "Pause just off the floor with your trunk and thighs in line.", undefined, "Pause for {s} with your chest just off the floor, hips straight."),
  decline_push_up: reviewed([
    "Place the feet on a stable low bench and hands on the floor slightly wider than shoulder width.",
    "Brace your trunk. Lower the chest toward the floor with elbows pointing back and slightly out.",
    "Press up without letting the hips sag. Return to a floor push-up if the raised feet make your position difficult to control.",
  ], "Letting the lower back sag as the chest drops. Keep your body in line and choose a lower foot support if needed.",
  [nasm("decline-push-up", "Decline push-up")], "Pause just off the floor, keeping the shoulders and hips moving together.", undefined, "Pause for {s} with your chest just off the floor, body straight."),
  sit_to_stand: reviewed([
    "Sit near the front of a stable chair without wheels. Place your feet flat, about hip width apart.",
    "Lean forward a little and push through your feet to stand. Use your hands for support if needed.",
    "Sit down slowly and quietly, feet planted. Use a little hand support if you drop the last few inches.",
  ], "Using a chair that slides or tips. Check that it is stable before you begin.",
  [{ title: "NHS · Strength exercises: sit-to-stand", url: "https://www.nhs.uk/live-well/exercise/strength-exercises/" }],
  "Lower slowly and pause just above the chair before sitting softly. Keep support available if needed.", undefined, "Pause for {s} just above the chair before sitting softly."),
  supported_squat: reviewed([
    "Stand behind a stable chair, hands on its back for balance and feet about hip width apart.",
    "Bend the hips and knees a little, keeping the back steady and knees facing the same direction as the feet.",
    "Press through your feet to stand. Use only a comfortable depth.",
  ], "Letting the knees turn inward. Keep them pointing in line with your feet.",
  [{ title: "NHS · Strength exercises: mini-squats", url: "https://www.nhs.uk/live-well/exercise/strength-exercises/" }],
  "Pause at a comfortable depth while keeping support available.", undefined, "Pause for {s} at a comfortable squat depth, hands on the support."),
  dead_bug: reviewed([
    "Lie on your back with arms pointing up and hips and knees bent to right angles. Gently brace your stomach.",
    "Reach one arm overhead and the opposite leg away, only as far as you can keep your lower back against the floor.",
    "Come back slowly and pause before switching sides. Keep breathing. Each side is one rep.",
  ], "Arching the lower back as you reach. Shorten the reach rather than letting your back lift.",
  [nasm("dead-bug", "Dead bug")], "Pause briefly with the opposite arm and leg extended, lower back still down.", undefined, "Pause for {s} in the extended position without letting your lower back lift."),
  bird_dog: reviewed([
    "Start with hands under shoulders and knees under hips. Brace gently and keep the back still.",
    "Reach one arm forward and the opposite leg back. Keep your hips level as you stretch from fingertips to heel.",
    "Return slowly and change sides. Keep breathing; each side is one repetition.",
  ], "Twisting the trunk or shifting the hips as the limbs move. Reach a little less and keep the pelvis level.",
  [nasm("bird-dog", "Bird dog")], "Pause with the opposite arm and leg reaching long, without moving the trunk.", undefined, "Hold the extended arm and opposite leg for {s}, hips level."),
  db_front_squat: reviewed([
    "Hold one dumbbell at each shoulder with feet about shoulder width and toes slightly out. Brace your trunk.",
    "Bend your hips and knees slowly. Keep both weights steady at your shoulders and pause at a depth you can control.",
    "Push through your feet to stand. Keep the chest lifted and elbows from dropping.",
  ], "Dropping the elbows and letting the weights pull you forward. Keep the load supported at your shoulders.",
  [nasm("dumbbell-front-squat", "Dumbbell front squat")], "Lower smoothly and pause at a stable depth before standing."),
  kb_deadlift: reviewed([
    "Set the bell between your feet. Bend at the hips and knees to grip it with both hands, keeping your back steady.",
    "Brace your trunk and press through your feet to stand tall with the bell hanging below you.",
    "Push your hips back, then bend your knees. Set the bell down quietly and reset before lifting again.",
  ], "Rounding the back or jerking the bell from the floor. Use a lighter bell and set your position before lifting.",
  [nasm("kettlebell-deadlift", "Kettlebell deadlift")], "Stand tall without leaning back, then lower smoothly and reset on the floor."),
  ball_hamstring_curl: reviewed([
    "Lie on your back with heels and lower legs on a stability ball, arms out for balance. Brace your stomach.",
    "Lift your hips until your legs and trunk form a line. Feel your hamstrings pull the ball toward you as you bend your knees.",
    "Roll the ball away slowly without arching the lower back. Lower the hips when you need to reset.",
  ], "Pushing the hips so high that the lower back arches. Keep the trunk steady as the knees bend.",
  [{ title: "ACE · Stability ball hamstring curl", url: "https://www.acefitness.org/resources/everyone/exercise-library/59/stability-ball-hamstring-curl/" }],
  "Briefly hold the curl with your hips supported by the working muscles, then roll out slowly.", undefined, "Hold the curled position for {s}, hips lifted without arching your back."),
  suspension_row: reviewed([
    "Check that the straps are securely anchored. Hold the handles facing the anchor with feet staggered, then lean back with arms long.",
    "Keep your body firm and draw your chest toward the handles. Pause as your shoulder blades come together, wrists straight.",
    "Straighten the arms slowly without letting your shoulders roll forward or your hips sag.",
  ], "Letting the lower back sag during the pull. Keep the trunk braced and use a more upright position if needed.",
  [{ title: "ACE · Suspension back row", url: "https://www.acefitness.org/resources/everyone/exercise-library/84/trx-reg-back-row/" }],
  "Pause at the top with your trunk steady, then control the return.", undefined, "Pause for {s} at the top of the row, body firm."),
  farmer_carry: reviewed([
    "Pick up one dumbbell in each hand and stand upright, arms hanging beside you. Choose a clear walking route.",
    "Take steady steps and keep the weights close to your hips. Use a load you can carry without swaying.",
    "Continue for the target time, then stop walking before lowering the weights under control.",
  ], "Losing the upright back position as you walk. Reduce the load when you cannot keep your trunk steady.",
  [{ title: "ACE · Farmer’s carry", url: "https://www.acefitness.org/resources/everyone/exercise-library/359/farmer-s-carry/" }],
  "Own a steady walk and firm grip. The target is seconds of carrying; no pause is needed in each step."),
  suitcase_carry: reviewed([
    "Hold one dumbbell beside your hip and stand upright. Choose a clear route before you start.",
    "Keep your shoulders level as you walk. Feel the side of your waist resist the pull of the weight.",
    "Walk for the target time, set the weight down under control, then repeat for the same time on the other side. Log the shorter side’s time.",
  ], "Losing the upright back position under the one-sided load. Use a lighter dumbbell if you cannot stay steady.",
  [{ title: "ACE · Suitcase carry", url: "https://www.acefitness.org/resources/everyone/exercise-library/358/suitcase-carry/" }],
  "Keep the trunk steady as you walk. Complete both sides before logging the set; no pause is needed in each step."),
  db_bench: reviewed([
    "Lie on a bench with feet planted and a dumbbell in each hand. Keep your head, shoulders and hips supported; ask for help getting the weights into position if needed.",
    "Breathe in and lower slowly to a comfortable depth near chest level. Keep wrists over elbows and feel your chest stretch.",
    "Exhale and press the weights up. Keep your feet planted and your body supported as you finish the set.",
  ], "Bouncing the weights or bending the wrists backward. Keep the wrists aligned with the forearms and lower smoothly.",
  [{ title: "ACE · Dumbbell chest press", url: "https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/" }],
  "Pause briefly in a lower position you can control, without relaxing the shoulders. Then press smoothly."),
  db_shoulder: reviewed([
    "Stand tall or sit with your back supported, feet flat. Bring a dumbbell to each shoulder, with elbows under wrists and slightly in front of the body.",
    "Brace your trunk and press overhead without leaning back or lifting your ribs.",
    "Lower slowly toward shoulder level. Choose a weight you can bring back down without arching your back.",
  ], "Using weights that make you lose trunk control or force the arms too far out to the sides. Reduce the load and keep the arms slightly forward.",
  [{ title: "PureGym · Seated shoulder press", url: "https://www.puregym.com/exercises/arms-and-shoulders/shoulder-press/seated-shoulder-press/" },
   { title: "PureGym · Dumbbell shoulder press technique", url: "https://www.puregym.com/exercises/arms-and-shoulders/shoulder-press/dumbbell-shoulder-press/" }],
  "Pause briefly at shoulder level with the trunk steady, then press without a bounce."),
  pushdown: reviewed([
    "Face a high cable with a straight-bar handle. Brace your trunk and bring your elbows beside your body, wrists straight.",
    "Breathe out and straighten your elbows. Feel the backs of your arms tighten as you press the bar down.",
    "Let the elbows bend slowly to return. Stop the return before the elbows drift forward.",
  ], "Letting the elbows move forward and the body help move the weight. Keep the upper arms beside you.",
  [{ title: "ACE · Triceps pushdowns", url: "https://www.acefitness.org/resources/everyone/exercise-library/185/triceps-pushdowns/" }],
  "Briefly squeeze the triceps near the bottom without forcing the elbows backward. Return slowly."),
  rope_pushdown: reviewed([
    "Attach a rope to a high cable and face the machine. Brace your trunk with elbows beside you and wrists straight.",
    "Straighten your elbows and bring the rope ends beside your hips. Squeeze your triceps while your torso stays still.",
    "Return slowly by bending the elbows. Keep them beside you rather than letting them drift forward.",
  ], "Moving the elbows and torso to shift a load that is too heavy. Keep the upper arms steady and use a manageable weight.",
  [{ title: "ACE · Triceps pushdowns with bar or rope", url: "https://www.acefitness.org/resources/everyone/exercise-library/185/triceps-pushdowns/" }],
  "Briefly squeeze the triceps with your arms straight, without forcing the elbows back."),
  lat_pulldown: reviewed([
    "Set the thigh pads snugly above your legs. Grip the bar just wider than your shoulders, sit down and plant your feet.",
    "Keep a small, steady backward lean. Draw your elbows down toward your ribs and feel the muscles under your armpits work.",
    "Stop when the bar passes below chin level, then straighten the arms slowly. Keep the torso still.",
  ], "Yanking the bar down with a body swing. Use less weight so the trunk stays steady and the return stays controlled.",
  [{ title: "PureGym · Lat pulldown technique", url: "https://www.puregym.com/exercises/back/lat-exercises/lat-pulldown/" }],
  "Pause briefly with the bar in front of the upper chest, then control the return without swinging."),
  cable_row: reviewed([
    "Sit with knees slightly bent and grip the cable handle. Let the arms reach forward until you feel a mild stretch, keeping your back steady.",
    "Draw the handle toward your waist. Pause as your shoulder blades come together, keeping your chest still.",
    "Return the handle slowly. Keep the movement smooth rather than leaning forward to reach farther.",
  ], "Leaning too far forward at the start. Use only a mild stretch and keep the movement smooth.",
  [{ title: "Mayo Clinic · Seated cable row", url: "https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/seated-row/vid-20084688" }],
  "Pause with the handle near the waist and feel the back working. Return without rocking the torso."),
  face_pull: reviewed([
    "Attach a rope at about eye height. Face the cable, hold both ends and step back to take up the slack.",
    "Pull the rope toward your face, bringing one hand to each side. Feel your upper back work as the elbows travel back.",
    "Straighten the arms slowly to return. Keep the neck relaxed and the movement controlled.",
  ], "Shrugging the shoulders or jerking a weight that is too heavy. Use a load you can move smoothly.",
  [nasm("face-pull", "Face pull")], "Pause briefly with the rope beside your face. Feel the upper back work without shrugging."),
  db_curl: reviewed([
    "Stand tall with a dumbbell in each hand, palms forward and arms beside you. Keep the shoulders relaxed.",
    "Keep your elbows beside you. Curl the weights toward your shoulders and feel your biceps tighten.",
    "Lower slowly until the arms are straight again, without swinging the weights.",
  ], "Swinging the body and moving the shoulders to lift the weights. Reduce the load so the elbows can stay still.",
  [{ title: "PureGym · Dumbbell biceps curl and common mistakes", url: "https://www.puregym.com/exercises/arms-and-shoulders/bicep-curl/dumbbell-bicep-curls/" }],
  "Pause briefly during the curl and feel the biceps working, elbows still. Control the lowering half too."),
  split_squat: reviewed([
    "Hold dumbbells beside you and take a split stance, feet about hip width apart from side to side. Keep the rear heel lifted.",
    "Bend both knees slowly. Keep your torso steady and stop just before the back knee touches down.",
    "Press through your feet to rise without stepping. Finish the repetitions on one side, then switch; log the lower side’s count.",
  ], "Placing the feet on one narrow line like a tightrope. Keep some side-to-side space so you can balance.",
  [{ title: "Lyle McDonald · Split squat technique and common errors", url: "https://bodyrecomposition.com/training/split-squat-technique" }],
  "Pause with the back knee just above the floor and the front foot planted. Stand without bouncing."),
  bw_split_squat: reviewed([
    "Stand with one foot forward and one back, keeping the feet about hip width apart from side to side. Lift the rear heel.",
    "Bend both knees to lower the back knee toward the floor. Keep the trunk steady and stop before the knee touches down.",
    "Stand back up without stepping. Complete both sides and log the lower side’s count.",
  ], "Putting the feet too close together from front to back or side to side. Give yourself room to lower and balance.",
  [{ title: "Lyle McDonald · Split squat technique and common errors", url: "https://bodyrecomposition.com/training/split-squat-technique" }],
  "Pause at a stable depth with the front foot planted, then stand without bouncing.", undefined, "Pause for {s} with the back knee just off the floor."),
  leg_curl: reviewed([
    "Lie face down on the machine with the roller above your heels and hips supported by the pad. Follow the machine’s adjustment labels.",
    "Curl your heels toward your hips. Feel your hamstrings tighten while your hips stay on the pad.",
    "Straighten the knees slowly to return. Control both directions rather than letting the stack pull you back.",
  ], "Moving the hips or jerking the weight to complete the curl. Use a lighter load and keep the hips supported.",
  [nasm("lying-leg-curl", "Lying leg curl")], "Briefly squeeze the back of the thighs in the curled position, then return slowly."),
  seated_leg_curl: reviewed([
    "Sit against the backrest and adjust the machine so the lower roller rests above your heels. Secure the thigh restraint as the machine directs.",
    "Bend the knees to bring the lower legs down and back, keeping your hips steady.",
    "Resist the weight as you straighten your legs. Keep the backs of your thighs working until the stack settles quietly.",
  ], "Using a load that makes the hips shift or the movement jerk. Keep the hips steady and control the return.",
  [nasm("seated-leg-curl", "Seated leg curl")], "Pause briefly in the curled position and feel the hamstrings working."),
  bw_squat: reviewed([
    "Stand with feet a little wider than hip width and toes slightly out. Brace your stomach and keep your feet planted.",
    "Bend the hips and knees together, keeping the knees aligned with the feet. Stop at a depth you can reach without your heels lifting or your trunk collapsing.",
    "Exhale and press through your feet to stand, bringing hips and shoulders up together.",
  ], "Letting the heels lift or the knees collapse inward. Use a depth at which your feet and knees stay steady.",
  [{ title: "ACE · Bodyweight squat", url: "https://www.acefitness.org/resources/everyone/exercise-library/135/bodyweight-squat/" }],
  "Lower smoothly and pause briefly at a stable depth before standing.", undefined, "Pause for {s} at a stable depth, feet planted."),
  pullup: reviewed([
    "Take an overhand grip on a secure bar, hands a little wider than shoulder width. Start with long arms and a steady trunk.",
    "Bring the elbows down as you lift until your chin clears the bar, without throwing your head forward.",
    "Lower slowly all the way to long arms. Use assistance if you need a swing to get back up.",
  ], "Kipping or swinging to get above the bar, then dropping down. Choose assistance and control the full repetition.",
  [nasm("pull-up", "Pull-up")], "Pause briefly above the bar, then lower smoothly without swinging."),
  scap_pullup: reviewed([
    "Hang from a secure bar with an overhand grip about shoulder width, arms straight.",
    "Keeping the elbows straight, pull your shoulders down away from your ears so your body rises a little.",
    "Let your shoulders rise slowly. Feel the space between your ears and shoulders change while your elbows stay straight.",
  ], "Bending the elbows to help. Only the shoulders move; the arms stay long.",
  [{ title: "StrengthLog · Scap pull-up", url: "https://www.strengthlog.com/scap-pull-up" }],
  "Hold the top for a second, shoulders down, before you lower."),
  pullup_negative: reviewed([
    "Use a step or a small jump to get your chin over the bar, hands about shoulder width.",
    "Lower yourself slowly, taking about five seconds to reach straight arms.",
    "Step back up for each rep. End the set when you can no longer slow the last part of the descent.",
  ], "Dropping quickly through the bottom half. Keep the whole way down slow and even.",
  [{ title: "MasterClass · Negative pull-ups", url: "https://www.masterclass.com/articles/negative-pull-ups" }],
  "Take a full five seconds on every lowering, top to bottom."),
  deadlift: reviewed([
    "Stand with the bar over the middle of your feet. Bend the hips and knees to grip just outside the legs, then brace and take up the slack.",
    "Push through your feet and extend the hips and knees to stand, keeping the bar close.",
    "Move the hips back, then bend the knees to set the bar down. Let it settle fully before the next rep.",
  ], "Jerking the bar away from the floor or letting it drift forward. Set your position and keep the bar close.",
  [nasm("barbell-deadlift", "Barbell deadlift")], "Stand tall without leaning backward. Lower under control and let the bar settle before the next lift."),
  glute_bridge: reviewed([
    "Lie on your back with knees bent and feet flat about hip width apart. Brace your stomach gently.",
    "Press through both feet. Squeeze your glutes as your shoulders, hips and knees come into line.",
    "Lower the hips slowly, keeping the movement in your hips rather than arching through the lower back.",
  ], "Lifting so high that the lower back arches. Finish when the body forms a straight line.",
  [nasm("floor-bridge", "Floor bridge")], "Pause at the top and gently squeeze the glutes, keeping the ribs down."),
  elliptical: reviewed([
    "Hold the fixed rails as you step onto the pedals; they may move under your weight.",
    "Pedal forward with an upright trunk and a light grip. Begin with the fixed rails until you feel balanced.",
    "Adjust resistance to keep the movement smooth. Let the legs do the work rather than leaning on the handles.",
  ], "Leaning forward or hanging your weight on the rails. Stay upright and use a light grip for balance.",
  [{ title: "ACE · Using an elliptical machine", url: "https://contentcdn.eacefitness.com/continuingeducation/resources/4a5wy7yz/fss/Chapter5.pdf" }], undefined,
  ["Get on with support", "Find your balance", "Move smoothly"]),
  bike: reviewed([
    "Adjust the saddle and handlebars before riding. With the foot in its riding position, the knee should stay slightly bent at the bottom of the pedal stroke.",
    "Keep your back steady, elbows soft and shoulders relaxed. Let the knees track in line with your feet.",
    "Choose resistance that lets you pedal smoothly. Ease off if your hips start rocking in the saddle.",
  ], "A saddle that is too high or too low. Adjust it rather than forcing the knees to work from an awkward position.",
  [{ title: "HSS · Exercise bike setup and body position", url: "https://www.hss.edu/health-library/move-better/set-up-exercise-bike" }], undefined,
  ["Fit the bike", "Settle your posture", "Pedal smoothly"]),
  assault_bike: reviewed([
    "Adjust the seat so the knee stays slightly bent at the bottom of the pedal stroke. Check that the seat adjustments are secured.",
    "Pedal while pushing and pulling the handles. Keep your trunk steady as the arms and legs work together.",
    "Use a rhythm you can control; faster movement increases the fan resistance. Keep your shoulders relaxed rather than forcing the pace.",
  ], "Using a seat height that leaves the knee locked or overly bent. Adjust the fit before increasing your effort.",
  [{ title: "HSS · Bike fit", url: "https://www.hss.edu/health-library/move-better/set-up-exercise-bike" },
   { title: "Assault Fitness · AssaultBike operation and resistance", url: "https://www.assaultfitness.com/bikes/assault-bike-classic/" }], undefined,
  ["Adjust the seat", "Use arms and legs", "Find a steady rhythm"]),
  stair: reviewed([
    "Find the speed and stop controls before starting. Hold the rails while getting into position.",
    "Step at a pace you control. Keep your grip light enough to feel your legs doing the work.",
    "Keep your weight supported by your legs rather than hanging on your arms. Reduce the speed if you cannot stay upright.",
  ], "Leaning heavily on the handrails. Use them for balance instead of supporting your body weight.",
  [{ title: "StairMaster · Handrail use and stepping resistance", url: "https://corehandf.my.site.com/support/s/article/What-do-I-do-if-my-Stairmaster-8G-stepmill-is-having-resistance-issues" }], undefined,
  ["Find the controls", "Step steadily", "Let the legs work"]),
  tripod_knees_elbows: reviewedHandstand([
    "Kneel. Put your hands down shoulder-width apart and the top of your head in front of them, so head and hands make a triangle. Forearms upright.",
    "Lift your knees off the floor and walk your feet in. Rest one knee, then the other, on the backs of your elbows.",
    "Keep pressing through both hands as you breathe. Lower one foot at a time. Stop if your neck feels strained.",
  ], "Letting the head and neck carry you. Press through your hands so the weight is shared, and keep the neck firm.",
  [aloHeadstand, tripodHeadstand],
  "Hold still and breathe. Come down before you tip.", ["Make the triangle", "Knees on the elbows", "Hold and breathe"]),
  tripod_headstand: reviewedHandstand([
    "Set up as for knees to elbows: head and hands in a triangle, knees resting on the elbows.",
    "When you feel steady, lift the knees off the elbows to hip height, then slowly straighten your legs up.",
    "Keep pressing through both hands and breathe. Bend your knees and retrace the same slow steps to come down.",
  ], "Straightening the legs before you are steady with the knees up. Find the balance first, then extend.",
  [aloHeadstand, tripodHeadstand],
  "Legs still, weight in the hands. Breathe.", ["Knees on the elbows", "Lift slowly", "Come down slowly"]),
  wall_walk: reviewedHandstand([
    "Start in a push-up, your feet touching a wall behind you.",
    "Walk your feet up the wall while you walk your hands back toward it, a little at a time.",
    "Stop as close to the wall as you control, then walk the hands out and the feet down.",
  ], "Starting so far out that your back arches to keep the feet on the wall. Walk in only as far as your body stays straight.",
  [{ title: "StrengthLog · Wall walk", url: "https://www.strengthlog.com/wall-walk/" }, lifeTimeHandstand],
  "Hold at the closest point you control.", ["Push-up at the wall", "Walk up", "Walk back down"],
  "Hold for {s} at the closest point you control."),
  wall_handstand: reviewedHandstand([
    "Walk up the wall as in a wall walk, until your hands are close to it and your chest faces it.",
    "Arms straight, push the floor away. Stay strong through the arms and shoulders, body in one straight line.",
    "Breathe as you hold. Leave enough strength to walk back down slowly.",
  ], "Arching the back to reach the wall with your feet. Keep your body straight; move your hands instead.",
  [lifeTimeHandstand],
  "Push the floor away and breathe.", ["Walk up", "Push the floor away", "Walk down"]),
  handstand: reviewedHandstand([
    "Practise coming down with a spotter first. In a clear space, reach forward and plant your hands shoulder-width apart.",
    "Kick one leg up, then bring the other to it over your hips. Press the fingers into the floor to balance.",
    "To come down, lower the feet the way you came up, or turn out to the side like a cartwheel.",
  ], "Bending the elbows to drop out of it. Keep the arms strong until a foot is on the floor.",
  [lifeTimeHandstand],
  "Fingers do the balancing. Step down any time.", ["Hands down", "Kick up", "Come down safely"]),
  single_leg_glute_bridge: reviewedGlutes([
    "Lie on your back, knees bent, feet flat and hip width apart. Hold one knee to your chest with your hands and slide the other foot in a little.",
    "Breathe out and push through the planted foot. Feel that glute lift your hips while your pelvis stays level.",
    "Breathe in and lower your hips slowly. Do all your reps, then the other side, and log the lower side’s count.",
  ], "Pushing the hips too high, which arches the lower back. Keep the stomach braced and stop before the back arches.",
  [{ title: "ACE · Glute bridge, single-leg progression", url: "https://www.acefitness.org/resources/everyone/exercise-library/145/glute-bridge-single-leg-progression/" }],
  "Pause at the top, stomach braced, hips level.", ["Knee to the chest", "Press up", "Lower slowly"],
  "Pause for {s} at the top, hips level."),
  kb_hip_thrust: reviewedGlutes([
    "Sit on the floor with the bottom of your shoulder blades against the edge of a stable bench. Hold the kettlebell on the crease of your hips with both hands; a folded towel under it is kinder to the hips.",
    "Feet flat, hip width apart, close enough that your shins are upright at the top. Breathe in, brace, and drive through your heels until your body is straight from shoulders to knees.",
    "Lower slowly, keeping the glutes working, chin neutral and shoulders down.",
  ], "Arching your lower back for extra height. Keep your ribs down and lighten the bell if you lose control.",
  [{ title: "Bret Contreras · How to hip thrust", url: "https://bretcontreras.com/how-to-hip-thrust/" },
   { title: "Trainwell · Kettlebell hip thrust", url: "https://www.trainwell.net/exercises/kettlebell-hip-thrust" }],
  "Pause at the top, glutes squeezed, ribs down.", ["Back on the bench", "Drive up", "Lower slowly"]),
  side_lying_leg_raise: reviewedGlutes([
    "Lie on your side, legs straight and stacked, feet flexed. Rest your head on your lower arm and your top hand on your hip. Hips and shoulders stacked straight up.",
    "Breathe out and lift the top leg slowly, knee straight and toes forward. Feel the side of your hip work while your pelvis stays still.",
    "Breathe in and lower it slowly. Do all your reps, then roll over for the other side, and log the lower side’s count.",
  ], "Rolling the top hip back to lift higher. Keep the kneecap facing forward and shorten the lift if your pelvis tilts.",
  [{ title: "ACE · Side-lying hip abduction", url: "https://www.acefitness.org/resources/everyone/exercise-library/38/side-lying-hip-abduction/" }],
  "Pause at the top, toes forward, hips still.", ["Lie on your side", "Lift the top leg", "Lower slowly"],
  "Pause for {s} at the top, toes forward."),
  bw_bulgarian: reviewedGlutes([
    "Stand with your back to a knee-high bench or step, about a stride in front of it. Rest the toes of one foot on it behind you, hands on your hips. Keep your feet apart from side to side, not one straight behind the other.",
    "Lower the back knee slowly, keeping the front knee in line with your foot. Stop at a depth you can control.",
    "Push through the whole front foot to stand up. Do all your reps, then the other side, and log the lower side’s count.",
  ], "Leaning forward so your weight tips onto the front toes, or letting the front knee cave in. Keep your shoulders over your hips and the knee in line with the foot.",
  [{ title: "NASM · Bulgarian split squat", url: "https://www.nasm.org/resource-center/exercise-library/bulgarian-split-squat" },
   { title: "Life Time · How to do the Bulgarian split squat", url: "https://experiencelife.lifetime.life/article/break-it-down-how-to-do-the-bulgarian-split-squat/" }],
  "Pause at the bottom, front foot planted.", ["Foot on the bench", "Lower slowly", "Stand up"],
  "Pause for {s} at a steady depth, front foot flat."),
};
