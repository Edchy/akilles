import type { Guide } from "@/data/guides";

/**
 * How to do every stretch and mobility move, checked against the linked
 * sources on 2026-11-26 — physio, clinic and yoga references, in plain words.
 * The kung fu class's own moves (the stances, kicks, kick-ups) follow the
 * class; where a general source covers the same position, it is linked.
 *
 * Written for someone who has never been shown: where to put each hand and
 * foot first, then the one thing that makes the stretch work, then how far.
 * A stretch should pull, never hurt: every guide stops short of pain.
 */

const s = (title: string, url: string) => ({ title, url });
const mayo = s("Mayo Clinic · A guide to basic stretches", "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20546848");
const reinold = s("Mike Reinold · The true hip flexor stretch", "https://mikereinold.com/true-hip-flexor-stretch/");
const prehabHip = s("The Prehab Guys · Hip flexor stretch basics", "https://theprehabguys.com/hip-flexor-stretch-basics/");
const pelotonWgs = s("Peloton · World's greatest stretch", "https://www.onepeloton.com/blog/worlds-greatest-stretch");
const sweatWgs = s("Sweat · World's greatest stretch", "https://www.sweat.com/exercises/worlds-greatest-stretch");
const hingeFigure4 = s("Hinge Health · Figure-four stretch", "https://www.hingehealth.com/resources/articles/figure-four/");
const healthlinkPiriformis = s("HealthLink BC · Piriformis stretch", "https://www.healthlinkbc.ca/healthwise/piriformis-stretch");
const supineTwist = s("Rapid Access Clinics · Supine twist", "https://lowbackrac.ca/wp-content/uploads/2024/02/rac_lbp_back_dominant_pain_with_extension_illustrated_-_apr_2013.pdf#page=3");
const aceCatCow = s("ACE · Cat-cow", "https://www.acefitness.org/resources/everyone/exercise-library/15/cat-cow/");
const clevelandCatCow = s("Cleveland Clinic · Cat-cow stretch", "https://health.clevelandclinic.org/cat-cow-stretch");
const uwYoga = s("University of Washington · Yoga poses handout", "https://thewholeu.uw.edu/wp-content/uploads/yoga-handout.pdf");
const passThrough = s("Athlepedia · Pass-throughs", "https://athletics.fandom.com/wiki/Pass-Throughs");
const hingeLat = s("Hinge Health · Lat stretches", "https://www.hingehealth.com/resources/articles/lat-stretches/");
const bentArmLat = s("Torokhtiy · Bent arm wall stretch", "https://torokhtiy.com/blogs/guides/lat-stretches");
const crossBody = s("Fitness Volt · Shoulder stretches", "https://fitnessvolt.com/shoulder-stretches/");
const aceArmCircles = s("ACE · Arm circles", "https://www.acefitness.org/education-and-resources/lifestyle/exercise-library/142/arm-circles/");
const sussexWall = s("University of Sussex · Wall slides", "https://www.sussex.ac.uk/sport/documents/doorway-slides-wall-slides.pdf");
const gentilcoreWall = s("Tony Gentilcore · Forearm wall slides", "https://tonygentilcore.com/2020/06/form-fix-forearm-wall-slides/");
const pabauScap = s("Pabau · Scapular stabilization exercises", "https://pabau.com/blog/scapular-stabilization-exercises/");
const pushUpPlus = s("Physiopedia · Push-up plus", "https://physio-pedia.com/Push_Up_Plus_Exercise");
const physitrackPullApart = s("Physitrack · Band pull-aparts", "https://www.physitrack.com/es/exercise-library/how-to-perform-the-band-pull-aparts");
const roguePullApart = s("Rogue · Band pull-aparts", "https://www.roguefitness.com/es/theindex/movement/how-to-do-band-pull-aparts");
const msdExternal = s("MSD Manuals · Standing resisted shoulder external rotation", "https://www.msdmanuals.com/home/multimedia/video/standing-resisted-shoulder-external-rotation");
const healthlinkExternal = s("HealthLink BC · External rotator strengthening", "https://healthlinkbc.ca/node/7856");
const gmbHorse = s("GMB · Horse stance", "https://gmb.io/horse-stance/");
const monashCossack = s("Monash University · Cossack squat", "https://www.monash.edu/__data/assets/pdf_file/0020/2534141/Cossack-Squat.pdf");
const yogaJournalDog = s("Yoga Journal · Downward-facing dog", "https://www.yogajournal.com/poses/downward-facing-dog/");
const yogaIntlDog = s("Yoga International · Why \"heels down\" isn't for everyone", "https://yogainternational.com/article/view/why-heels-down-in-down-dog-isnt-a-useful-cue-for-everyone/");
const yogaJournalPigeon = s("Yoga Journal · Pigeon pose", "https://www.yogajournal.com/poses/pigeon-pose/");
const yogabodyPigeon = s("Yogabody · Keep your knees safe in pigeon", "https://www.yogabody.com/?p=23414");
const aceYoga = s("ACE · Energize with yoga (cobra)", "https://www.acefitness.org/education-and-resources/lifestyle/blog/7375/energize-with-yoga-yes");
const hingeThread = s("Hinge Health · Thread the needle", "https://www.hingehealth.com/resources/articles/thread-the-needle/");
const hipCars = s("Mobility Guide · Hip CARs", "https://mobility-guide.netlify.app/mobility/cars/hip-cars/");
const nasmWarmup = s("NASM · Dynamic warm-ups for athletes", "https://blog.nasm.org/dynamic-warm-ups-for-athletes-injury-prevention-and-sports-performance-benefits");
const specialOlympicsSwings = s("Special Olympics · Forward and lateral leg swings", "https://resources.specialolympics.org/sports-essentials/sports-and-coaching/warm-up-and-cool-down-videos/dynamic-warm-up-forward-and-lateral-leg-swings");
const cleveland9090 = s("Cleveland Clinic · 90/90 stretch", "https://health.clevelandclinic.org/90-90-stretch/");
const rehabHero9090 = s("Rehab Hero · 90/90 hip switch", "https://rehabhero.ca/exercise/9090-hip-switch");
const physiopediaLunge = s("Physiopedia · Knee-to-wall test", "https://www.physio-pedia.com/Weight-bearing_Lunge_Test");
const nasmGoblet = s("NASM · Goblet squat", "https://www.nasm.org/resource-center/exercise-library/goblet-squat");
const hingeIR = s("Hinge Health · Internal hip rotation", "https://www.hingehealth.com/gb/en/resources/articles/internal-hip-rotation/");
const prehabIR = s("The Prehab Guys · Seated hip rotation drill", "https://library.theprehabguys.com/?p=9661");
const pelotonIR = s("Peloton · Hip internal rotation exercises", "https://www.onepeloton.com/blog/hip-internal-rotation-exercises");
const fitbodFrog = s("Fitbod · Frog stretch", "https://fitbod.me/exercises/frog-stretch");
const kineticFrog = s("Kinetic Revolution · Frog stretch", "https://kinetic-revolution.com/frog-stretch-adductor-groin-flexibility");
const lifetimeTwist = s("Life Time · Break it down: the seated twist", "https://experiencelife.lifetime.life/article/break-it-down-the-seated-twist/");
const illinoisTwist = s("University of Illinois Extension · Seated spinal twist", "https://eat-move-save.extension.illinois.edu/move/exercise/seated-spinal-twist");
const yogauTwist = s("YogaUOnline · Seated spinal twist without cranking the lower back", "https://yogauonline.com/yoga-practice-teaching-tips/yoga-practice-tips/seated-spinal-twist-how-to-rotate-your-thoracic-spine-without-cranking-your-lower-back/");
const strongfirstPry = s("StrongFirst · The goblet squat", "https://www.strongfirst.com/?p=104757");

const checked = (stepTitles: string[], steps: string[], avoid: string, sources?: NonNullable<Guide["sources"]>, reviewedOn = "2026-11-26"): Guide =>
  ({ stepTitles, steps, avoid, ...(sources ? { sources, reviewedOn } : {}) });

export const MOBILITY_GUIDES: Record<string, Guide> = {
  // ---- hips and legs, held ----
  couch: checked(["Set up", "Tuck and squeeze", "Rise slowly"], [
    "Kneel on a pad with your back to a wall. Rest one shin up the wall and plant the other foot flat in front, knee over ankle.",
    "Tuck your tailbone gently and squeeze the glute on the kneeling side. Rest your hands on the front thigh.",
    "Slowly raise your chest. Pause when you feel a stretch down the front of the back thigh. Move the knee away from the wall to ease off.",
  ], "Arching your back to sit taller. Only rise as far as you can keep the tuck.", [reinold, prehabHip, mayo]),
  standing_hip_flexor: checked(["Split stance", "Tuck and squeeze", "Shift"], [
    "Stand in a long split stance, one foot well in front of the other, back heel up. Hold a wall or chair if you like.",
    "Tuck your tailbone under and squeeze the bottom on the back leg's side. Bend both knees a little.",
    "Keep the tuck and shift your hips forward until the front of the back hip stretches. Stay tall; a small shift is enough.",
  ], "Leaning forward or arching the back. Stay upright and keep the tuck; if you feel it in the lower back, shift less.", [reinold, mayo]),
  low_lunge: checked(["Kneel", "Tuck", "Sink"], [
    "Step one foot forward into a lunge and put the back knee down on something soft. Front knee over the ankle.",
    "Tuck your tailbone under and squeeze the bottom on the kneeling side, hands on the front knee.",
    "Let the hips ease forward until you feel the front of the back hip. Chest up, breathe. Then the other side.",
  ], "Sinking forward with an arched back. If the front knee pushes far past the toes, step the front foot further forward.", [mayo, prehabHip]),
  worlds_greatest: checked(["Lunge", "Elbow down", "Turn open"], [
    "From hands and knees, step one foot outside the hand on that side. Keep the foot flat. Rest the back knee on a pad or lift it and straighten the leg.",
    "Keep the opposite hand planted. Slowly lower the elbow beside the front knee toward the inside of that foot.",
    "Turn your chest toward the front knee as that arm reaches up. Follow your hand with your eyes if comfortable. Return slowly.",
  ], "Forcing the elbow to the floor or swinging the arm up. Let your ribs lead the turn.", [pelotonWgs, sweatWgs], "2026-12-27"),
  figure_four: checked(["Lie down", "Cross", "Pull in"], [
    "Lie on your back, knees bent, feet flat on the floor.",
    "Rest one ankle on the opposite thigh just above the knee. Let the crossed knee fall open.",
    "Hold behind the bottom thigh and draw both legs toward your chest until you feel the back of the hip. Head and shoulders stay down. Then the other side.",
  ], "Lifting the head or tailbone to pull harder. Stay flat. For less stretch, leave the bottom foot on the floor and slide it closer.", [hingeFigure4, healthlinkPiriformis]),
  pigeon: checked(["Bring it forward", "Leg back", "Settle"], [
    "From hands and knees, bring one knee forward behind that wrist. Let the shin angle back toward you; it does not need to lie across the front.",
    "Slide the other leg straight back, top of the foot down. Square the hips to the front; a folded blanket under the front hip helps.",
    "Stay up on your hands, or fold forward over the front leg only while the knee feels nothing. Breathe. Then the other side.",
  ], "Forcing the front shin square to the front, or folding when the knee complains. Any knee pain: do the figure-four stretch instead.", [yogaJournalPigeon, yogabodyPigeon]),
  seated_hamstring: checked(["Sit", "Hinge", "Reach"], [
    "Sit with one leg straight in front, toes up. Bend the other and rest its foot against the inside of the straight thigh.",
    "Sit tall, then lean forward from the hips, the chest going toward the knee and the back staying long.",
    "Reach toward the shin or ankle, as far as the back stays long. Breathe and let it ease. Then the other side.",
  ], "Rounding the back to reach the toes. The hands go only as far as a long back allows.", [mayo]),
  box_stretch: checked(["Heel up", "Lean", "Turn sideways"], [
    "Stand facing a box or bench about hip height or lower. Rest one heel on it, leg straight, toes up, hips facing forward.",
    "Stand tall and lean forward from the hips until you feel the back of the leg. Breathe.",
    "Halfway through, step down and turn so the box is beside you. Rest the same leg on it again. Keep your chest tall and feel the inner thigh stretch.",
  ], "Rounding the back to reach further. Use a lower box: the back stays long.", [mayo]),
  forward_fold: checked(["Stand", "Fold", "Hang"], [
    "Stand with your feet hip-width apart, knees soft.",
    "Fold forward from the hips, not the waist. Bend the knees as much as you need.",
    "Let the head, arms and upper body hang heavy. Breathe out and let it ease. Roll up slowly.",
  ], "Bouncing or locking the knees to reach the floor. Hang and let it come.", [mayo]),
  calf_wall: checked(["Hands on the wall", "Step back", "Lean"], [
    "Stand an arm's length from a wall, hands on it at shoulder height.",
    "Step one foot back. Back leg straight, heel pressed to the floor, toes pointing straight at the wall.",
    "Bend the front knee and lean in until the back calf stretches. Hold without bouncing. For a lower stretch, try a slight bend in the back knee.",
  ], "Letting the back heel lift or the foot turn out. Move closer to the wall if you need to keep it down.", [mayo]),
  supine_twist: checked(["Lie down", "Knee across", "Breathe"], [
    "Lie on your back with one leg long. Draw the other knee toward your chest and reach that arm out to the side.",
    "Guide the bent knee across your body with your opposite hand. Keep both shoulders heavy.",
    "Rest your head where it feels comfortable. Breathe slowly into your ribs, then bring the knee back to center.",
  ], "Pulling the knee down until your shoulder lifts. Rest the knee on a cushion if needed.", [supineTwist], "2026-12-27"),
  knees_to_chest: checked(["Lie down", "Hug", "Rock"], [
    "Lie on your back, knees bent.",
    "Bring both knees to your chest and hold behind them, under the knees, not over.",
    "Pull gently and breathe. Rock a little side to side if it feels good.",
  ], "Lifting the head to pull harder. Let it rest on the floor.", [mayo]),

  // ---- the back ----
  cat_cow: checked(["All fours", "Cat", "Cow"], [
    "On hands and knees: hands under the shoulders, knees under the hips.",
    "Breathe out, tuck the chin and tailbone, and round your back up toward the ceiling, pushing the floor away.",
    "Breathe in, let the belly drop, the tailbone and head lift, and the shoulder blades come together. One slow breath for each.",
  ], "Forcing a bigger curve. Match each movement to your breath and ease off if you feel a pinch.", [aceCatCow, clevelandCatCow]),
  childs_pose: checked(["Kneel", "Sit back", "Breathe"], [
    "Kneel with your big toes touching and your knees wide.",
    "Sit your hips back toward your heels and lower your belly between your thighs. Forehead down, on a cushion if it doesn't reach.",
    "Arms long in front, shoulders away from the ears. Breathe slowly into the back of your ribs.",
  ], "Holding the breath. If the knees complain, a cushion between the heels and the hips helps.", [uwYoga]),
  cobra: checked(["Face down", "Lift", "Shoulders down"], [
    "Lie face down, hands flat under your shoulders, elbows tucked in to your sides.",
    "Breathe in and press gently to lift the chest. The hips and legs stay on the floor.",
    "Shoulder blades back and down, away from the ears. Rise only as high as the lower back is happy. Breathe out and lower.",
  ], "Pushing up to straight arms and pinching the lower back. Keep the elbows bent.", [aceYoga]),
  downward_dog: checked(["All fours", "Hips up", "Long back"], [
    "Start on hands and knees, hands a little in front of the shoulders, fingers spread.",
    "Tuck the toes and lift the hips up and back, so the body makes an upside-down V.",
    "Make the back long first: bend the knees as much as you need. Head between the arms. The heels move toward the floor only if the back stays long.",
  ], "Rounding the back to straighten the legs or touch the heels down. Bent knees and a long back is the pose done right.", [yogaJournalDog, yogaIntlDog]),
  thread_needle: checked(["All fours", "Thread", "Open"], [
    "On hands and knees: hands under the shoulders, knees under the hips.",
    "Slide one arm, palm up, under the other arm along the floor. Let that shoulder and the side of your head come down.",
    "Let the ribs lead the turn; the hips stay over the knees. Then come up and reach that arm to the ceiling. Then the other side.",
  ], "Letting the hips swing to the side. Keep them steady, as if a glass of water sat on your lower back.", [hingeThread]),

  // ---- shoulders ----
  chest_opener: checked(["Wide grip", "Over", "Back"], [
    "Hold a light stick in front of your hips with your hands well outside shoulder width.",
    "Arms straight, raise it slowly up over your head.",
    "Ease it back only as far as your shoulders move comfortably. Reverse slowly, taking about four seconds each way.",
  ], "Forcing it, or bending the arms. If it pinches, stop and grip wider next time.", [passThrough]),
  lat_wall: checked(["Forearm up", "Shift back", "Breathe"], [
    "Stand near a wall with soft knees. Rest one forearm upright against it, elbow around shoulder height.",
    "Press lightly through the forearm. Move your hips slowly away from the wall until you feel a gentle stretch below your armpit.",
    "Breathe into that side of your ribs. Ease out slowly, then switch arms.",
  ], "Shrugging the shoulders to the ears or arching the lower back. Keep it long and flat.", [hingeLat, bentArmLat], "2026-12-27"),
  cross_body: checked(["Arm across", "Hold the elbow", "Pull in"], [
    "Bring one arm straight across the front of your chest, at chest height.",
    "Hold it above the elbow with the other hand, not at the wrist.",
    "Pull it gently toward you, the shoulder staying down. You feel it at the back of the shoulder. Then the other side.",
  ], "Pulling at the wrist, or turning the body with the arm.", [crossBody]),
  ball_shoulder: checked(["Ball on the wall", "Lean", "Roll"], [
    "Stand by a wall with a tennis or massage ball between it and the front of your shoulder, below the collarbone.",
    "Lean in just enough to feel gentle pressure on the muscle. Roll slowly in small circles.",
    "Pause where you feel mild tension and breathe. If it hurts, ease off.",
  ], "Pressing so hard you tense up, or rolling on the bone. Firm, slow, and on the muscle."),
  arm_circles: checked(["Arms out", "Small circles", "Bigger"], [
    "Stand tall with your arms straight out to the sides, at shoulder height.",
    "Draw small circles with your hands, slow and controlled.",
    "Let them grow bigger. Halfway through, circle the other way.",
  ], "Shrugging the shoulders up toward the ears.", [aceArmCircles]),
  wall_slide: checked(["Against the wall", "W", "Slide up"], [
    "Stand with your back against a wall, feet a small step forward and knees soft. Keep your ribs over your hips.",
    "Raise your arms into a W against the wall: elbows bent, a little below the shoulders, backs of the hands on the wall.",
    "Slide the arms up into a Y, keeping them and your back on the wall, then slowly back down. Shoulders down, away from the ears.",
  ], "Arching your back to reach higher. Stop before your ribs flare or your arms lose contact.", [sussexWall, gentilcoreWall]),
  prone_y_raise: checked(["Face down", "Y", "Lift"], [
    "Lie face down, forehead on a folded towel. Arms overhead in a Y, thumbs pointing up.",
    "Pull the shoulder blades down and back, away from your ears.",
    "Lift both arms a hand's width off the floor. Hold for a moment, then lower slowly.",
  ], "Shrugging, or lifting the head and chest instead of the arms.", [pabauScap]),
  scapular_pushup: checked(["Push-up position", "Sink", "Push away"], [
    "Get into a push-up position, on your knees if you like, hands under the shoulders, arms straight.",
    "Keeping the arms straight, let the chest sink a little between the shoulder blades.",
    "Then push the floor away so the upper back rounds a little and the shoulder blades spread. That's one.",
  ], "Bending the elbows. The arms stay straight; only the shoulder blades move.", [pushUpPlus]),
  band_pull_apart: checked(["Hold", "Pull apart", "Slow back"], [
    "Hold a light band in front of you at shoulder height, hands shoulder-width, arms straight with a soft bend in the elbows.",
    "Breathe out and pull the band apart until it reaches your chest, squeezing the shoulder blades together.",
    "Resist the band as your hands come together. Use a lighter band if you cannot slow the return.",
  ], "Shrugging, pushing the head forward, or arching the back to get the band wider.", [physitrackPullApart, roguePullApart]),
  band_external_rotation: checked(["Set up", "Pin the elbow", "Turn out"], [
    "Secure a light, undamaged band to a sturdy anchor at elbow height. Stand side-on and grip it in the far hand.",
    "Put a rolled towel between the elbow and your side. Bend the elbow to a right angle and keep it pressed to the towel.",
    "Rotate your forearm out slowly. Feel the back of your shoulder work, then resist the pull on the way back.",
  ], "Letting the elbow drift off the towel, or twisting the body to help.", [msdExternal, healthlinkExternal]),

  // ---- the kung fu class's warm-up ----
  wide_stance: checked(["Feet wide", "Sit in", "Pulse"], [
    "Stand with your feet wide, well past your shoulders, toes turned out a little. Let the feet grip the floor.",
    "Bend your knees in line with your toes and sit between your heels. Bring your hands together at your chest.",
    "Rise a little and lower again. Feel your thighs and glutes control each pulse. Stay higher if you start to bounce.",
  ], "Letting your knees drift inward or your heels lift to gain depth.", [gmbHorse]),
  side_stance: checked(["From wide", "Sit to one side", "Pulse"], [
    "From the wide stance, shift your weight over to one side and bend that knee, knee over the toes.",
    "Keep the other leg straight, its toes pointing up. Both heels stay down.",
    "Feel a gentle stretch along the inner thigh of the straight leg. Use the bent leg to rise and lower a few centimeters under control.",
  ], "Lifting the heel of the bent leg, or rounding the back to go deeper. Only as low as the heel stays down.", [monashCossack]),
  knee_circles: checked(["Stand tall", "Lift a knee", "Circle"], [
    "Stand tall with your hands on your hips. Use a wall for balance if needed.",
    "Lift one knee up in front, as high as is comfortable.",
    "Draw a slow circle from the hip, keeping your torso still. Start small and reverse direction halfway through.",
  ], "Leaning or twisting the upper body to make the circle bigger. Smaller and still is better.", [hipCars]),
  hamstring_bounce: checked(["Stand", "Fold", "Ease back"], [
    "Stand with your feet hip-width apart, knees a little bent.",
    "Hinge forward from the hips and relax your arms. Stop at a light pull in the backs of your thighs.",
    "Rise a few centimeters, then fold back to that same gentle stretch. Keep each pulse smooth.",
  ], "Bouncing deeper on each pulse or locking your knees to reach the floor.", [mayo, s("Mayo Clinic · Stretching safely", "https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20047931")], "2026-12-27"),
  front_kick_swing: checked(["Stand tall", "Swing up", "Lower slowly"], [
    "Stand tall with your arms straight out to the sides at shoulder height. Hold a wall with one hand if you need to.",
    "Swing one straight leg forward and up, then let it come back down under control.",
    "Start low and swing a little higher each time, as long as the back stays straight. Then the other leg.",
  ], "Swinging so high the back rounds or the upper body tips back.", [nasmWarmup]),
  leg_swing: checked(["Hold on", "Swing", "Higher"], [
    "Stand side-on to a wall or rail and hold it with one hand. Stand tall, stomach firm.",
    "Swing one leg forward and back from the hip. Start with a small arc.",
    "A little higher each time, only as far back as you can go without arching your back. Then turn round for the other leg.",
  ], "Kicking hard, or leaning back to get the leg higher.", [nasmWarmup, specialOlympicsSwings]),
  side_kick_swing: checked(["Hold on", "Swing out", "Lower slowly"], [
    "Face a wall or rail and hold it with both hands, or stand side-on and hold with one.",
    "Swing one straight leg out to the side and up, then let it come back down, across the front of the other.",
    "A little higher each time, the body staying upright. Then the other leg.",
  ], "Leaning far over to get the leg higher.", [specialOlympicsSwings]),

  // ---- the floor and the bottom of the squat ----
  hip_switch: checked(["Sit", "Tip over", "Back again"], [
    "Sit on the floor with both knees bent to a right angle and tipped to one side: one shin across in front, the other out to the side.",
    "Place your hands behind you. Bring both knees up through center and let your feet pivot as you lower your knees to the other side.",
    "Reverse slowly. Feel your hips turn together and keep your chest tall. Let your knees stop above the floor if needed.",
  ], "Slumping the back to get the knees down. Sit up tall, even if the knees stay higher. A cushion under the bottom helps.", [cleveland9090, rehabHero9090]),
  hip_ir: checked(["Sit", "Knee in", "Back out"], [
    "Sit on the floor, knees bent, feet flat and wide apart, wider than your hips. Hands on the floor behind you, chest tall.",
    "Keep one knee upright. Slowly turn the other thigh inward from the hip, letting the knee move toward the opposite foot. A small movement is fine.",
    "Bring it back up, then the other leg: left, right, left, right. Slow, one knee at a time, the chest staying tall.",
  ], "Forcing the knee down with your hands. Stop if your knee hurts.", [prehabIR, hingeIR, pelotonIR]),
  hip_opener: checked(["Sit in 90/90", "Lift your hips", "Lower slowly"], [
    "Sit with one shin across your body and the other leg folded behind you. Bend both knees about 90 degrees. Use your hands on the floor for support if needed.",
    "Shift slightly forward. Press your front shin into the floor and squeeze your glutes to bring your hips forward and up over both knees.",
    "Pause tall, then ease your hips back to the same seated position. Repeat on the other side.",
  ], "Swinging your torso for momentum or arching your lower back to finish. Use your hands to keep the rise smooth.", [cleveland9090, s("Prehab · 90/90 hip lift off", "https://theprehabguys.com/vimeo-video/90-90-hip-lift-off-2/")]),
  kickups: checked(["Rock back", "Sit tall", "Stretch"], [
    "Lie on your back and draw your knees in. Reach your feet up, keeping your weight on your upper back and off your neck.",
    "Bend your knees and rock gently up to sitting. Use your hands if needed. Pause until you feel steady.",
    "Extend one or both legs and hinge forward until you feel a gentle stretch. Sit tall again before rolling back.",
  ], "Rolling onto your neck or using the momentum of the roll to force a deeper stretch."),
  ankle_rock: checked(["Foot near the wall", "Knee to the wall", "Rock"], [
    "Face a wall with one foot flat a few centimeters away. Kneel on the other knee and rest your hands on the wall.",
    "Glide your front knee toward the wall over your second toe. Stop before your heel lifts.",
    "Rock back slowly and repeat. If the knee touches easily, move the foot a little farther away.",
  ], "The heel lifting, or the knee falling in past the big toe.", [physiopediaLunge]),
  frog: checked(["All fours", "Knees wide", "Sink back"], [
    "Start on hands and knees on something soft. Slide the knees out wide, the inside of the feet on the floor, ankles in line with the knees.",
    "Come down onto your forearms. Keep the back flat and the stomach lightly firm.",
    "Ease the hips back toward your heels until you feel the inner thighs. Hold and breathe; widen the knees only a little at a time.",
  ], "Bouncing, or forcing the knees wider than is comfortable. Find your edge and hold it there.", [fitbodFrog, kineticFrog]),
  seated_twist: checked(["Sit tall", "Cross over", "Turn"], [
    "Sit on the floor with both legs long, on a folded towel if the back rounds. Sit up tall on your sit bones.",
    "Bend one knee and set that foot on the floor across the other leg, by its knee. Hug the knee with the opposite arm; the other hand on the floor behind you.",
    "Breathe in to grow tall; breathe out and turn toward the bent knee, from the middle of the back first, the head last. Then the other side.",
  ], "Leaning or slumping as you turn, or cranking with the arm. Stay tall and turn only as far as is easy.", [lifetimeTwist, illinoisTwist, yogauTwist]),
  goblet_hold: checked(["Bell at the chest", "Sit down", "Hold"], [
    "Hold a light kettlebell by the horns at your chest, feet a little wider than the hips, toes a little out.",
    "Sit down deep between your heels, chest up, heels flat.",
    "Rest your elbows inside your knees. Keep your feet rooted and breathe. Stand up to reset whenever you need to.",
  ], "The heels coming up, or the back rounding at the bottom. Only as deep as the back stays long.", [nasmGoblet, strongfirstPry]),
  bodyweight_squat: checked(["Stand", "Sit down", "Stand up"], [
    "Feet shoulder-width apart, toes a little out, arms out in front for balance.",
    "Sit down slowly, knees over the toes, as deep as you can with the chest up and heels down. Pause at the bottom.",
    "Press the floor away and feel your thighs and glutes work as you stand.",
  ], "Dropping fast into the bottom, the heels coming up, or the knees falling in.", [nasmGoblet]),
};
