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
const lumbarRotation = s("UMass Memorial Health · Lumbar rotation", "https://www.ummhealth.org/health-library/lumbar-rotation");
const aceCatCow = s("ACE · Cat-cow", "https://www.acefitness.org/resources/everyone/exercise-library/15/cat-cow/");
const clevelandCatCow = s("Cleveland Clinic · Cat-cow stretch", "https://health.clevelandclinic.org/cat-cow-stretch");
const uwYoga = s("University of Washington · Yoga poses handout", "https://thewholeu.uw.edu/wp-content/uploads/yoga-handout.pdf");
const passThrough = s("Athlepedia · Pass-throughs", "https://athletics.fandom.com/wiki/Pass-Throughs");
const hingeLat = s("Hinge Health · Lat stretches", "https://www.hingehealth.com/resources/articles/lat-stretches/");
const aceLat = s("ACE · 90/90 lat stretch", "https://www.acefitness.org/education-and-resources/lifestyle/exercise-library/198/90-lat-stretch");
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

const checked = (stepTitles: string[], steps: string[], avoid: string, sources?: NonNullable<Guide["sources"]>): Guide =>
  ({ stepTitles, steps, avoid, ...(sources ? { sources, reviewedOn: "2026-11-26" } : {}) });

export const MOBILITY_GUIDES: Record<string, Guide> = {
  // ---- hips and legs, held ----
  couch: checked(["Set up", "Tuck and squeeze", "Lean in"], [
    "Kneel with your back to a wall or bench, a cushion under the knee. Slide that knee back to the wall so the shin and foot rest up against it. Put the other foot flat in front, knee over the ankle.",
    "Before you lean: tuck your tailbone under, as if to tuck a tail between your legs, and squeeze the bottom on the kneeling side. Most of the stretch comes from this.",
    "Keep squeezing and bring your chest up tall, hands on the front knee. You feel it at the front of the hip and thigh. Too much? Move the knee a little away from the wall.",
  ], "Arching the lower back to get upright. Then you feel it in your back, not the hip. Tuck first, then rise only as far as you can keep the tuck.", [reinold, prehabHip, mayo]),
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
    "From a push-up position, or bent over with hands on the floor, step one foot up outside that hand. Front foot flat, knee over the ankle. Back leg long, back knee off the floor.",
    "Put the other hand on the floor. Lower the elbow on the front-foot side toward the inside of that foot, only as far as is comfortable.",
    "Then place that hand down and turn your chest open, reaching the arm to the ceiling. Eyes follow the hand. Back down, step back, other side.",
  ], "Letting the back knee drop and the hips sag. Keep the back leg long and strong; go less deep rather than collapse.", [pelotonWgs, sweatWgs]),
  figure_four: checked(["Lie down", "Cross", "Pull in"], [
    "Lie on your back, knees bent, feet flat on the floor.",
    "Cross one ankle over the other knee, so the legs make a 4. Let the crossed knee fall open.",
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
  box_stretch: checked(["Heel up", "Lean", "Side kick"], [
    "Stand facing a box or bench about hip height or lower. Rest one heel on it, leg straight, toes up, hips facing forward.",
    "Stand tall and lean forward from the hips until you feel the back of the leg. Breathe.",
    "At halfway, turn a quarter away so the box is at your side. Lay the same foot down on its outside edge, like a side kick, and tilt the body away from it. Then the other leg.",
  ], "Rounding the back to reach further. Use a lower box: the back stays long.", [mayo]),
  forward_fold: checked(["Stand", "Fold", "Hang"], [
    "Stand with your feet hip-width apart, knees soft.",
    "Fold forward from the hips, not the waist. Bend the knees as much as you need.",
    "Let the head, arms and upper body hang heavy. Breathe out and let it ease. Roll up slowly.",
  ], "Bouncing or locking the knees to reach the floor. Hang and let it come.", [mayo]),
  calf_wall: checked(["Hands on the wall", "Step back", "Lean"], [
    "Stand an arm's length from a wall, hands on it at shoulder height.",
    "Step one foot back. Back leg straight, heel pressed to the floor, toes pointing straight at the wall.",
    "Bend the front knee and lean in until the back calf stretches. Hold, then bend the back knee a little to feel it lower down. Other side.",
  ], "Letting the back heel lift or the foot turn out. Move closer to the wall if you need to keep it down.", [mayo]),
  supine_twist: checked(["Lie down", "Knees over", "Look away"], [
    "Lie on your back, knees bent, feet flat, arms out wide on the floor.",
    "Let both knees fall slowly to one side, as far as is easy.",
    "Turn your head the other way. Both shoulders stay on the floor. Hold and breathe, then bring the knees up and over to the other side.",
  ], "Letting the far shoulder lift. Go less far with the knees; a cushion under them helps.", [lumbarRotation]),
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
  ], "Rushing, or pushing into a pinch in the lower back. Move only as far as feels easy.", [aceCatCow, clevelandCatCow]),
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
    "Hold a stick or empty bar in front of your hips, hands much wider than the shoulders.",
    "Arms straight, raise it slowly up over your head.",
    "Keep going behind you as far as is easy, then back to the front. Slow, about four seconds each way.",
  ], "Forcing it, or bending the arms. If it pinches, stop and grip wider next time.", [passThrough]),
  lat_wall: checked(["Hands on the wall", "Hinge", "Sink"], [
    "Stand facing a wall, counter or rail. Put one or both hands on it at about hip to waist height.",
    "Step back and hinge at the hips, arms straight, until the back is flat and the head is between the arms.",
    "Sink the chest toward the floor and push the hips back. For one side at a time, shift the hips away from that arm.",
  ], "Shrugging the shoulders to the ears or arching the lower back. Keep it long and flat.", [hingeLat, aceLat]),
  cross_body: checked(["Arm across", "Hold the elbow", "Pull in"], [
    "Bring one arm straight across the front of your chest, at chest height.",
    "Hold it above the elbow with the other hand, not at the wrist.",
    "Pull it gently toward you, the shoulder staying down. You feel it at the back of the shoulder. Then the other side.",
  ], "Pulling at the wrist, or turning the body with the arm.", [crossBody]),
  ball_shoulder: checked(["Ball on the wall", "Lean", "Roll"], [
    "Stand by a wall with a tennis or massage ball between it and the front of your shoulder, below the collarbone.",
    "Lean in until it presses firmly but you can still relax. Roll it slowly in small circles.",
    "On a tender spot, stop and breathe for a few breaths. Then the back of the shoulder.",
  ], "Pressing so hard you tense up, or rolling on the bone. Firm, slow, and on the muscle."),
  arm_circles: checked(["Arms out", "Small circles", "Bigger"], [
    "Stand tall with your arms straight out to the sides, at shoulder height.",
    "Draw small circles with your hands, slow and controlled.",
    "Let them grow bigger. Halfway through, circle the other way.",
  ], "Shrugging the shoulders up toward the ears.", [aceArmCircles]),
  wall_slide: checked(["Against the wall", "W", "Slide up"], [
    "Stand with your back against a wall, feet a small step out, knees soft. The lower back, upper back and head touch the wall.",
    "Raise your arms into a W against the wall: elbows bent, a little below the shoulders, backs of the hands on the wall.",
    "Slide the arms up into a Y, keeping them and your back on the wall, then slowly back down. Shoulders down, away from the ears.",
  ], "Arching the lower back off the wall to get the arms higher. Stop where the back or arms would leave the wall.", [sussexWall, gentilcoreWall]),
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
    "Let it back slowly. Shoulders down and chest up the whole time.",
  ], "Shrugging, pushing the head forward, or arching the back to get the band wider.", [physitrackPullApart, roguePullApart]),
  band_external_rotation: checked(["Set up", "Pin the elbow", "Turn out"], [
    "Tie a light band at elbow height. Stand side-on to it and hold it in the far hand.",
    "Put a rolled towel between the elbow and your side. Bend the elbow to a right angle and keep it pressed to the towel.",
    "Turn the hand out away from your belly, slowly, then back. Then the other side.",
  ], "Letting the elbow drift off the towel, or twisting the body to help.", [msdExternal, healthlinkExternal]),

  // ---- the kung fu class's warm-up ----
  wide_stance: checked(["Feet wide", "Sit in", "Bounce"], [
    "Stand with your feet wide, well past your shoulders, toes turned out a little. Let the feet grip the floor.",
    "Bend the knees and lean forward. Rest the elbows on the inside of the knees, hands down toward the feet.",
    "Make small, soft bounces, about fifty. Start gently and only go as deep as feels good.",
  ], "Letting the knees fall in. They point the same way as the toes; push them out with the elbows.", [gmbHorse]),
  side_stance: checked(["From wide", "Sit to one side", "Bounce"], [
    "From the wide stance, shift your weight over to one side and bend that knee, knee over the toes.",
    "Keep the other leg straight, its toes pointing up. Both heels stay down.",
    "Sink until you feel the inside of the straight leg, and make small, soft bounces. Then the other side.",
  ], "Lifting the heel of the bent leg, or rounding the back to go deeper. Only as low as the heel stays down.", [monashCossack]),
  knee_circles: checked(["Stand tall", "Lift a knee", "Circle"], [
    "Stand tall with your arms straight out to the sides at shoulder height. Hold a wall with one hand if you need to.",
    "Lift one knee up in front, as high as is comfortable.",
    "Draw a big, slow circle with it, in and out to the side. Five one way, five the other. The upper body stays still. Then the other leg.",
  ], "Leaning or twisting the upper body to make the circle bigger. Smaller and still is better.", [hipCars]),
  hamstring_bounce: checked(["Stand", "Fold", "Bounce"], [
    "Stand with your feet hip-width apart, knees a little bent.",
    "Fold forward from the hips and let the head and arms hang. Make small, gentle bounces.",
    "Halfway through, straighten the legs a little more and let the hands reach a little further forward.",
  ], "Bouncing hard. Small and soft; the hands don't need to reach the floor.", [mayo]),
  front_kick_swing: checked(["Stand tall", "Swing up", "Lower slowly"], [
    "Stand tall with your arms straight out to the sides at shoulder height. Hold a wall with one hand if you need to.",
    "Swing one straight leg forward and up, then let it come back down under control.",
    "Start low and swing a little higher each time, as long as the back stays straight. Then the other leg.",
  ], "Swinging so high the back rounds or the upper body tips back.", [nasmWarmup]),
  leg_swing: checked(["Hold on", "Swing", "Higher"], [
    "Stand side-on to a wall or rail and hold it with one hand. Stand tall, stomach firm.",
    "Swing the outside leg forward and back, easy and loose.",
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
    "Hands on the floor behind you, chest tall. Lift the knees and tip them over to the other side.",
    "Then back again, slowly. Sit as tall as you can. Without the hands, once that gets easy.",
  ], "Slumping the back to get the knees down. Sit up tall, even if the knees stay higher. A cushion under the bottom helps.", [cleveland9090, rehabHero9090]),
  hip_ir: checked(["Sit", "Knee in", "Back out"], [
    "Sit on the floor, knees bent, feet flat and wide apart, wider than your hips. Hands on the floor behind you, chest tall.",
    "Keep one foot planted and fold that knee in toward the other foot, slowly, as far as it goes on its own. Most people only get a little way: that is normal.",
    "Bring it back up, then the other leg: left, right, left, right. Slow, one knee at a time, the chest staying tall.",
  ], "Forcing the knee down with your hands, or letting the foot roll. The leg does it alone; stop at once if the knee hurts.", [prehabIR, hingeIR, pelotonIR]),
  hip_opener: checked(["Sit in 90/90", "Lift the back knee", "Rise up"], [
    "Sit in the 90/90: one shin across in front, the other leg out to the side, its shin behind. Hands together at the chest.",
    "Lift the back knee as high as is comfortable, the foot staying on the floor, and lower it.",
    "Then press through both legs and rise up tall on your knees, hips forward. Sit back down. Eight, then the other side.",
  ], "Leaning back to get up. Push the hips forward and keep the chest tall.", [cleveland9090]),
  kickups: checked(["Kick up", "Roll forward", "Stretch"], [
    "Lie on your back and pull the knees to the chest. Kick both legs up toward the ceiling; the weight goes on the upper back, never the neck.",
    "Use the way back down to roll forward to sitting, and stretch: over both straight legs, over one with the other bent in, with the legs wide, or into a low lunge.",
    "Roll back and kick up again between each stretch. To finish, roll forward into a deep squat and stand up.",
  ], "Rolling onto the neck, or bouncing into the stretches. Smooth, and breathe out as you kick."),
  ankle_rock: checked(["Foot near the wall", "Knee to the wall", "Rock"], [
    "Face a wall, one foot flat on the floor about a hand's length from it. Kneel on the other knee or stand, hands on the wall.",
    "Push the knee forward until it touches the wall. The knee goes over the second toe and the heel stays down.",
    "Back, and again. If it's easy, move the foot a little further away. Then the other side.",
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
  goblet_hold: checked(["Bell at the chest", "Sit deep", "Push the knees out"], [
    "Hold a light kettlebell by the horns at your chest, feet a little wider than the hips, toes a little out.",
    "Sit down deep between your heels, chest up, heels flat.",
    "Rest the elbows inside the knees and push them gently out. Stay there, and shift a little side to side. Twice for about 30 seconds.",
  ], "The heels coming up, or the back rounding at the bottom. Only as deep as the back stays long.", [nasmGoblet, strongfirstPry]),
  bodyweight_squat: checked(["Stand", "Sit down", "Stand up"], [
    "Feet shoulder-width apart, toes a little out, arms out in front for balance.",
    "Sit down slowly, knees over the toes, as deep as you can with the chest up and heels down. Pause at the bottom.",
    "Stand up, pushing the floor away.",
  ], "Dropping fast into the bottom, the heels coming up, or the knees falling in.", [nasmGoblet]),
};
