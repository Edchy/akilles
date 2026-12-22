/**
 * A short video of each movement, from YouTube, played in the guide (see
 * `components/guide-video.tsx`). One channel per kind where it can be, so
 * the videos look alike: PureGym's "How To Do" series for lifts, The Active
 * Life's movement demos for stretches, a physio library where neither has
 * one. Picked 8 December 2026 by searching each channel for the exact name,
 * none over 75 seconds; change a pick by changing its line. The L-sit and
 * bridge levels (10 December 2026) come from Calixpert's calisthenics
 * series and yoga teachers' short wheel pose demos. The rest (10 December
 * 2026) were searched channel first, PureGym or The Active Life, then the
 * exact move from any channel, checked by title and still. Two of the kung
 * fu class's drills (hamstring bounces, kick-ups) have none: nothing short
 * shows them. A movement with no line has no video.
 */
export type Video = { youtube: string; channel: string; seconds: number };

export const VIDEOS: Record<string, Video> = {
  ab_machine: { youtube: "gXOg-UTRkqY", channel: "Gymleco", seconds: 27 }, // HOW TO USE GYM MACHINES: Torso Rotation
  ab_wheel: { youtube: "SBO5aFR09D4", channel: "PureGym", seconds: 12 }, // How To Do Ab Wheel Roll Outs
  adv_tuck_front_lever: { youtube: "foJ5wVhF7hc", channel: "Calixpert", seconds: 37 }, // How To Do Advanced Tuck Front Lever
  ankle_rock: { youtube: "Gs4AyvJpG1M", channel: "Train With Cuz", seconds: 33 }, // Knee-to-Wall Ankle Rocks
  arm_circles: { youtube: "9pEYwmufn48", channel: "Rehab My Patient", seconds: 44 }, // Pilates: Arm circles
  arnold_press: { youtube: "jeJttN2EWCo", channel: "PureGym", seconds: 24 }, // How To Do The Arnold Press
  assisted_pistol: { youtube: "tiA23NSUm7A", channel: "The Barbell Physio", seconds: 14 }, // Assisted Pistol Squat
  back_ext: { youtube: "Fs0tvAX-wVY", channel: "The Active Life", seconds: 52 }, // Performance Care Movement Demo -  GHD Back Extension
  back_squat: { youtube: "rrJIyZGlK8c", channel: "PureGym", seconds: 24 }, // How To Do A Barbell Back Squat
  balance_pistol: { youtube: "XtD55Ge3Y_E", channel: "6Percent Fitness", seconds: 18 }, // BOSU Ball Pistol Squats
  ball_hamstring_curl: { youtube: "rqRQJ2ji3qw", channel: "PureGym", seconds: 16 }, // How To Do Swiss Ball Hamstring Curls
  ball_shoulder: { youtube: "QV9uDCuEphE", channel: "The Active Life", seconds: 15 }, // Wall Ball
  band_external_rotation: { youtube: "ybNV36DoRfY", channel: "Rehab My Patient", seconds: 40 }, // Banded Shoulder External Rotation | Band | Strength and Conditioning Exercises
  band_pull_apart: { youtube: "pct3bP74WSw", channel: "The Active Life", seconds: 23 }, // Band Pull Apart
  bb_curl: { youtube: "N5x5M1x1Gd0", channel: "PureGym", seconds: 11 }, // How To Do A Barbell Bicep Curl
  bb_row: { youtube: "FsK19s8eGFs", channel: "PureGym", seconds: 12 }, // How To Do A Barbell Bent Over Row
  bb_shrug: { youtube: "larn3Asl6oM", channel: "PureGym", seconds: 11 }, // How To Do Barbell Shrugs
  bench: { youtube: "CjHIKDQ4RQo", channel: "PureGym", seconds: 16 }, // How To Do A Barbell Bench Press Correctly
  bench_dip: { youtube: "qrS6aa0aQ9I", channel: "PureGym", seconds: 25 }, // How To Do A Bodyweight Tricep Dip
  bird_dog: { youtube: "QVRtIHp9h-M", channel: "The Active Life", seconds: 25 }, // Alternating Bird Dog
  block_bridge: { youtube: "iLvAI2MZZ2Q", channel: "Daily Yoga App", seconds: 35 }, // Modify Wheel Pose With Blocks - Yoga for Beginners
  bodyweight_squat: { youtube: "l83R5PblSMA", channel: "PureGym", seconds: 17 }, // Leg exercise - How to bodyweight squat
  box_jump: { youtube: "k7dmYdknbac", channel: "PureGym", seconds: 10 }, // How To Do Box Jumps
  box_stretch: { youtube: "qQ26F282VRo", channel: "Fit Family Physical Therapy", seconds: 10 }, // Standing hamstring stretch with leg elevated
  broad_jump: { youtube: "uhz-ia-2UcM", channel: "PureGym", seconds: 8 }, // How To Do Broad Jumps
  bulgarian: { youtube: "TEXl2b3__S4", channel: "PureGym", seconds: 16 }, // How To Do Bulgarian Split Squats
  bw_bulgarian: { youtube: "beqcqA6I0oM", channel: "Range Physio", seconds: 11 }, // Bulgarian split squat - Bodyweight
  bw_split_squat: { youtube: "JLW4AVzdzTc", channel: "Functional Bodybuilding", seconds: 20 }, // Bodyweight Split Squat
  bw_squat: { youtube: "l83R5PblSMA", channel: "PureGym", seconds: 17 }, // Leg exercise - How to bodyweight squat
  cable_crossover: { youtube: "QcTcWpkn_bw", channel: "PureGym", seconds: 16 }, // How To Do A Cable Fly/ Cable Crossover
  cable_crunch: { youtube: "ToJeyhydUxU", channel: "Testosterone Nation", seconds: 26 }, // Cable Crunch: Do It Right!
  cable_curl: { youtube: "GNlopToAZyg", channel: "PureGym", seconds: 20 }, // How To Do A Cable Curl
  cable_fly: { youtube: "KFl3Re5UbPo", channel: "Live Lean TV Daily Exercises", seconds: 47 }, // How To: Low To High Cable Fly
  cable_hammer_curl: { youtube: "vsarApmqJmo", channel: "Bodybuilding.com", seconds: 46 }, // How To: Cable Hammer Curl
  cable_kickback: { youtube: "SqO-VUEak2M", channel: "PureGym", seconds: 5 }, // How To Do Cable Kickbacks
  cable_lateral_raise: { youtube: "Z5FA9aq3L6A", channel: "PureGym", seconds: 15 }, // How To Do Cable Lateral Raises
  cable_overhead_ext: { youtube: "1u18yJELsh0", channel: "Renaissance Periodization", seconds: 12 }, // Cable Overhead Triceps Extension
  cable_pull_through: { youtube: "oFAz1b92GAQ", channel: "The Active Life", seconds: 21 }, // Single Arm Cable Pull Through
  cable_rear_delt_fly: { youtube: "er15V96hG5U", channel: "PureGym", seconds: 16 }, // How To Do Cable Rear Delt Flyes
  cable_row: { youtube: "lJoozxC0Rns", channel: "PureGym", seconds: 16 }, // How To Do A Seated Cable Row
  calf_raise: { youtube: "kHFWiLjYokc", channel: "The Active Life", seconds: 13 }, // Standing Calf Raise
  calf_wall: { youtube: "8PQleXdrnXg", channel: "Rehab My Patient", seconds: 39 }, // An amazing way to stretch your calf muscles
  captains_chair: { youtube: "7KDDZtaUaxw", channel: "Live Lean TV Daily Exercises", seconds: 52 }, // How To Do A CAPTAIN'S CHAIR KNEE RAISE
  cat_cow: { youtube: "CE_5RWjFA3Q", channel: "PureGym", seconds: 52 }, // How To Do Cat Cow Stretch
  chest_opener: { youtube: "l5I_E0_My5s", channel: "HomeWODs", seconds: 26 }, // Shoulder Pass Through
  chest_supported_row: { youtube: "F5a1-IlwJdE", channel: "The Active Life", seconds: 22 }, // Chest Supported Dumbbell Row
  chest_to_bar: { youtube: "xf69XHAs5w8", channel: "CrossFit", seconds: 48 }, // The Strict Chest-to-Bar Pull-Up
  childs_pose: { youtube: "zauSHHqcfGM", channel: "The Active Life", seconds: 23 }, // Childs Pose
  chinup: { youtube: "w-jVwUyIZqM", channel: "The Active Life", seconds: 20 }, // Toe Assisted Chin Up
  close_grip_bench: { youtube: "DzA2xZhDGeo", channel: "PureGym", seconds: 16 }, // How To Do A Close Grip Barbell Bench Press
  close_grip_pulldown: { youtube: "IjoFCmLX7z0", channel: "PureGym", seconds: 16 }, // How To Do A Close Grip Lat Pulldown
  cobra: { youtube: "YYudWYM5Q9g", channel: "PureGym", seconds: 42 }, // How To Do Cobra Pose
  concentration_curl: { youtube: "llD6MImgqe8", channel: "PureGym", seconds: 22 }, // How To Do Concentration Curls
  db_preacher_curl: { youtube: "fuK3nFvwgXk", channel: "Renaissance Periodization", seconds: 16 }, // Dumbbell Single Arm Preacher Curl
  couch: { youtube: "yJqGtJscZBs", channel: "The Active Life", seconds: 17 }, // Couch Stretch
  cross_body: { youtube: "aIq0fLi8iak", channel: "React Physical Therapy", seconds: 20 }, // Shoulder Crossbody Stretch
  crow: { youtube: "TJOJH1PS7jw", channel: "Well+Good", seconds: 61 }, // Crow Pose For Beginners | The Right Way
  crow_prep: { youtube: "8_1u2_25W1E", channel: "shyam ahir physioyogi", seconds: 61 }, // How to do bakasana step by step: the setup, toes still down
  crunch: { youtube: "NnVhqMQRvmM", channel: "PureGym", seconds: 21 }, // AB EXERCISE - How to do an abdominal crunch (ab crunch)
  db_bench: { youtube: "AduT4Eq-iP0", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Bench Press
  db_bent_over_row: { youtube: "6gvmcqr226U", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Bent Over Row
  db_curl: { youtube: "MtXdEcW3Eog", channel: "PureGym", seconds: 29 }, // How To Double Arm Curl (Dumbbell Bicep Curl)
  db_floor_press: { youtube: "T0Y3OBF1bNI", channel: "PureGym", seconds: 12 }, // How To Do A Dumbbell Floor Press
  db_fly: { youtube: "Nhvz9EzdJ4U", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Chest Fly
  db_front_squat: { youtube: "voMp7Q9ho6Y", channel: "The Active Life", seconds: 26 }, // Dumbbell Front Squat
  db_pullover: { youtube: "jQjWlIwG4sI", channel: "Renaissance Periodization", seconds: 15 }, // Dumbbell Pullover
  db_rdl: { youtube: "5WxMW-Fu5KU", channel: "Denvyr", seconds: 48 }, // How to do a Dumbbell RDL / Romanian Deadlift
  db_row: { youtube: "ZRSGpBUVcNw", channel: "PureGym", seconds: 11 }, // How To Do Single Arm Dumbbell Rows
  db_shoulder: { youtube: "aI2hGzsAMXs", channel: "PureGym", seconds: 21 }, // How To Do A Dumbbell Shoulder Press
  db_shrug: { youtube: "maV8IRUagDw", channel: "The Active Life", seconds: 13 }, // Dumbbell Shrug
  dead_bug: { youtube: "AHOFOyQyY7w", channel: "The Active Life", seconds: 33 }, // Alternating Dead Bug
  dead_hang: { youtube: "2vspW4N4BMs", channel: "FIT.nl", seconds: 13 }, // Dead Hang | Proper Form Tutorial
  deadlift: { youtube: "GxsLrTzyGUU", channel: "PureGym", seconds: 53 }, // How to Do A Conventional Deadlift Correctly
  decline_bench: { youtube: "Kxt_5D2Rpgg", channel: "MyTraining App", seconds: 48 }, // Decline Barbell Bench Press - Chest Exercise
  decline_push_up: { youtube: "QBlYp-EwHlo", channel: "PureGym", seconds: 18 }, // How To Do A Decline Push Up
  decline_situp: { youtube: "N7hf1_vcX5w", channel: "PureGym", seconds: 11 }, // How To Do Decline Sit Ups
  deficit_push_up: { youtube: "gmNlqsE3Onc", channel: "Renaissance Periodization", seconds: 13 }, // Deficit Pushup
  dips: { youtube: "2HYAeF6o7Bc", channel: "PureGym", seconds: 12 }, // How To Do Chest Dips
  double_kb_front_squat: { youtube: "SLIPAMd-SKU", channel: "The Active Life", seconds: 14 }, // Double KB Front Squat
  double_kb_press: { youtube: "IfGxPcgiTmY", channel: "Onnit Academy", seconds: 25 }, // Double Kettlebell Overhead Press
  downward_dog: { youtube: "6-C8WTwUG58", channel: "The Active Life", seconds: 19 }, // Downward Dog Toe Taps
  ez_bar_curl: { youtube: "SR8cbgjqjFg", channel: "Hypro", seconds: 13 }, // EZ Bar Curl - How to Do It
  face_pull: { youtube: "0Po47vvj9g4", channel: "PureGym", seconds: 15 }, // How To Do Cable Face Pulls
  farmer_carry: { youtube: "8OtwXwrJizk", channel: "PureGym", seconds: 16 }, // How To Do A Farmer's Walk (Farmer's Carry)
  figure_four: { youtube: "37rXwaFvFoM", channel: "The Active Life", seconds: 19 }, // Figure Four Hip Stretch
  forward_fold: { youtube: "K-4wSniPxFI", channel: "The Active Life", seconds: 15 }, // Standing Forward Fold
  frog: { youtube: "HGxv4JuJFlc", channel: "The Active Life", seconds: 19 }, // Frog Stretch
  front_kick_swing: { youtube: "UezSaXf9mtI", channel: "The Active Life", seconds: 13 }, // Front Leg Swing
  front_lever: { youtube: "ErmDE9DNI3c", channel: "Calixpert", seconds: 50 }, // How To Do Assisted Front Lever: the full lever's shape, held with a band
  front_raise: { youtube: "zkP0MsTcIVU", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Front Raise
  front_squat: { youtube: "Q1Ypb8ZNzI4", channel: "PureGym", seconds: 14 }, // How To Do A Barbell front squat
  full_bridge: { youtube: "UzMtEA7nXqY", channel: "Dr. Zio - Yoga Teacher", seconds: 63 }, // How To Do:  Wheel Pose (Chakrasana) Yoga
  glute_bridge: { youtube: "tqp5XQPpTxY", channel: "PureGym", seconds: 21 }, // How To Do A Glute Bridge
  goblet_hold: { youtube: "4HirA8i5cOs", channel: "The Active Life", seconds: 15 }, // Goblet Squat Hold
  goblet_squat: { youtube: "axpwWUh3G-k", channel: "The Active Life", seconds: 41 }, // Performance Care - Movement Demo - Goblet Squat
  good_morning: { youtube: "nWyx81AfTos", channel: "PureGym", seconds: 16 }, // How To Do A Barbell Good Morning
  hack_squat: { youtube: "scs5XcsZuc8", channel: "PureGym", seconds: 25 }, // How To Do Hack Squats On The Hack Squat Machine
  hammer_curl: { youtube: "B4RznoFvTl4", channel: "PureGym", seconds: 20 }, // How To Do Hammer Curls
  handstand: { youtube: "bWy2axG-Pj0", channel: "The Active Life", seconds: 36 }, // Handstand Holds
  hanging_leg_raise: { youtube: "Yrtvs-nEnk0", channel: "PureGym", seconds: 11 }, // How To Do Hanging Leg Raises
  hip_abduction: { youtube: "GtnSaENGhBw", channel: "The Active Life", seconds: 26 }, // Side Plank with Hip Abduction
  hip_adduction: { youtube: "CjAVezAggkI", channel: "PureGym", seconds: 16 }, // How To Use The Seated Thigh Adduction (Hip Adduction) Machine
  hip_ir: { youtube: "bMIERPNApdc", channel: "E3 Rehab Exercise Library", seconds: 15 }, // Seated Active Hip Internal Rotation
  hip_opener: { youtube: "ZpI3cEml_X4", channel: "Team Wilpers", seconds: 34 }, // 90 90 Knee Lift
  hip_switch: { youtube: "m51AZSXMvEA", channel: "The Active Life", seconds: 31 }, // 90 90 Hip Switch
  hip_thrust: { youtube: "aweBS7K71l8", channel: "PureGym", seconds: 17 }, // How To Do A Barbell Hip Thrust
  hollow_hold: { youtube: "Gkh7ZF_lcGw", channel: "The Active Life", seconds: 26 }, // Hollow Body Hold
  incline_bench: { youtube: "2jFFCy8JBU8", channel: "PureGym", seconds: 16 }, // How To Do A Barbell Incline Bench Press
  incline_db_curl: { youtube: "XVQBeug_9LU", channel: "PureGym", seconds: 10 }, // How To Do Incline Bicep Curls
  incline_db_fly: { youtube: "JSDpq14vCZ8", channel: "PureGym", seconds: 16 }, // How To Do An Incline Dumbbell Fly
  incline_db_press: { youtube: "oZVCBM9f8Eo", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Incline Press
  incline_machine_press: { youtube: "MtlHy8hvHDs", channel: "Power Foods Lifestyle", seconds: 43 }, // How to do Incline Chest Press Machine
  incline_push_up: { youtube: "yAbg3_pJKvw", channel: "PureGym", seconds: 22 }, // How To Do An Incline Push Up
  inverted_row: { youtube: "0AsxBmXeOIo", channel: "PureGym", seconds: 8 }, // How To Do Inverted Rows
  jump_squat: { youtube: "BRfxI2Es2lE", channel: "PureGym", seconds: 14 }, // How To Jump Squat
  kb_curl: { youtube: "Z8KoDsB2fxM", channel: "Atomic Athlete", seconds: 11 }, // Kettlebell Curl
  kb_deadlift: { youtube: "l6gDwf3xC6s", channel: "Onnit", seconds: 15 }, // Kettlebell Deadlift | Exercise Tutorial
  kb_floor_press: { youtube: "pNgpSubqYMQ", channel: "Atomic Athlete", seconds: 12 }, // Kettlebell Floor Press
  kb_goblet_squat: { youtube: "MWHIs0zxkCU", channel: "National Academy of Sports Medicine", seconds: 28 }, // How to do a Kettlebell Goblet Squat
  kb_high_pull: { youtube: "mP1BHxBeAEM", channel: "National Academy of Sports Medicine", seconds: 15 }, // How to do a Single-Arm Kettlebell High Pull
  kb_hip_thrust: { youtube: "D2nNU3FonZE", channel: "Rehab My Patient", seconds: 40 }, // Kettlebell Hip Thrust
  kb_press: { youtube: "X-uFqWtjpGI", channel: "National Academy of Sports Medicine", seconds: 12 }, // How to do a Kettlebell Overhead Press
  kb_rdl: { youtube: "M6fGnnNR4bQ", channel: "U.S. Forces Fitness", seconds: 39 }, // U.S. Marine Corps Fitness - Kettlebell Romanian Deadlift
  kb_row: { youtube: "l5qelXL5nfs", channel: "OPEX Fitness", seconds: 11 }, // Single Arm Kettlebell Row
  kb_single_leg_rdl: { youtube: "ztGVc9sqhvo", channel: "SATS Nordic", seconds: 15 }, // How To: One Leg Kettlebell Deadlift
  kb_suitcase_carry: { youtube: "Q1GjhRDAil0", channel: "Rehab My Patient", seconds: 43 }, // Kettlebell Suitcase Carry
  kb_swing: { youtube: "6A0yJetx7hg", channel: "PureGym", seconds: 56 }, // How To Do A Kettlebell Swing Correctly
  kickback: { youtube: "JPmbMOu4IYw", channel: "PureGym", seconds: 19 }, // How To Do A Tricep Kickback
  knee_circles: { youtube: "9esj-Itzgi0", channel: "The Active Life", seconds: 15 }, // Knee Circles
  knee_push_up: { youtube: "heUajz_ZtSU", channel: "The Active Life", seconds: 18 }, // Push Up on Knees
  knees_to_chest: { youtube: "Yd9wY25koVk", channel: "AskDoctorJo", seconds: 27 }, // Single Knee to Chest - Ask Doctor Jo
  lat_pulldown: { youtube: "JGeRYIZdojU", channel: "PureGym", seconds: 14 }, // How To Do A Lat Pulldown
  lat_wall: { youtube: "JUglskfkdgQ", channel: "The Running PTs", seconds: 13 }, // Wall lat stretch for lat mobility
  lateral_raise: { youtube: "z-kOn7flIZg", channel: "PureGym", seconds: 16 }, // How To Do Lateral Raises
  leg_curl: { youtube: "QjNFk4F5dAs", channel: "PureGym", seconds: 60 }, // How To Use The Prone Leg Curl Machine
  leg_ext: { youtube: "4ZDm5EbiFI8", channel: "PureGym", seconds: 14 }, // How To Do A Leg Extension
  leg_press: { youtube: "p5dCqF7wWUw", channel: "PureGym", seconds: 61 }, // How To Use The Leg Press Machine
  leg_press_calf: { youtube: "dhRz1Ns60Zg", channel: "PureGym", seconds: 14 }, // How To Do Calf Raises On The Leg Press
  leg_swing: { youtube: "UezSaXf9mtI", channel: "The Active Life", seconds: 13 }, // Front Leg Swing
  low_lunge: { youtube: "OBf9PWJGAnU", channel: "Rehab My Patient", seconds: 41 }, // How to do a Low Lunge
  lsit: { youtube: "SSObIetKzoE", channel: "Live Lean TV Daily Exercises", seconds: 56 }, // How To Do A L-SIT ON THE PARALLETTES
  lying_leg_raise: { youtube: "DA4FVJH2PnU", channel: "The Active Life", seconds: 24 }, // Side Lying Leg Raises
  machine_chest: { youtube: "sqNwDkUU_Ps", channel: "PureGym", seconds: 61 }, // How To Use The Chest Press Machine
  machine_crunch: { youtube: "fuPFq2EYswE", channel: "FitLife Fitness", seconds: 66 }, // Abdominal Crunch Machine
  machine_curl: { youtube: "rwo-3PTM8U4", channel: "Hammer Strength", seconds: 27 }, // Hammer Strength Select Biceps Curl
  machine_lateral_raise: { youtube: "xMEs3zEzS8s", channel: "My PT Hub", seconds: 12 }, // Lateral Raise Machine
  machine_pulldown: { youtube: "QkyAbP1r8Nc", channel: "Hammer Strength", seconds: 44 }, // Iso-Lateral Wide Pulldown | Hammer Strength Plate Loaded
  machine_row: { youtube: "TeFo51Q_Nsc", channel: "PureGym", seconds: 61 }, // How To Use The Seated Row Machine
  machine_shoulder: { youtube: "TnhIyp4kmO8", channel: "PureGym", seconds: 55 }, // How To Use The Shoulder Press Machine
  med_ball_slam: { youtube: "DMrxbUgoZTg", channel: "PureGym", seconds: 16 }, // How To Do Medicine Ball Slams
  muscle_up: { youtube: "lbEl3yg4YWA", channel: "Pierre Dalati", seconds: 40 }, // How To Do A Muscle Up
  negative_muscle_up: { youtube: "WKf1PfMqfmU", channel: "Tom Morrison", seconds: 32 }, // Muscle Up Progression 5: The negative muscle up
  nordic_curl: { youtube: "Wo746janD2E", channel: "PureGym", seconds: 11 }, // How To Do Nordic Curls
  ohp: { youtube: "-5MmFTKLC-0", channel: "PureGym", seconds: 44 }, // How To Perfect The Overhead Press
  one_foot_crow: { youtube: "pslrrADfVkM", channel: "Yoga with Shvasa", seconds: 42 }, // How to Practice Crow Pose: the lean, then the feet lift
  one_leg_front_lever: { youtube: "I3VzDLjDU5U", channel: "calisthenicsCOM", seconds: 12 }, // One Leg Front Lever
  one_leg_lsit: { youtube: "Cfb5JgiMiwg", channel: "Calixpert", seconds: 71 }, // How To Do One Leg L-sit Hold
  overhead_ext: { youtube: "9wxRhONFsRA", channel: "PureGym", seconds: 21 }, // How To Do An Overhead Tricep Extension
  pallof_press: { youtube: "HXrLaqNIkTs", channel: "PureGym", seconds: 11 }, // How To Do A Pallof Press
  pec_deck: { youtube: "eGjt4lk6g34", channel: "PureGym", seconds: 16 }, // How To Use The Chest Fly Machine
  pigeon: { youtube: "SCDOe_Exfvc", channel: "The Active Life", seconds: 26 }, // Dynamic Pigeon Stretches
  pike_push_up: { youtube: "9NLyrC2joJs", channel: "PureGym", seconds: 17 }, // How To Do A Pike Push up
  pistol_squat: { youtube: "aYZnBGYloG4", channel: "Squat University", seconds: 52 }, // Unlock Your 1st Pistol Squat
  plank: { youtube: "q4rDeHYMcIg", channel: "PureGym", seconds: 12 }, // How To Do A Plank
  preacher_curl: { youtube: "Zbs3ko8ycyg", channel: "PureGym", seconds: 19 }, // How To Do Preacher Curls
  prone_y_raise: { youtube: "YpE7HmoJ2wY", channel: "Get Strong with Emily", seconds: 35 }, // How to do a Prone Y Raise
  pullup: { youtube: "WvWW7As3LmA", channel: "PureGym", seconds: 61 }, // 6 Exercises To Help You Get Your First Pull Up
  pullup_negative: { youtube: "jBSMDqs7OzM", channel: "PureGym", seconds: 13 }, // How To Do Negative Pull Ups
  push_up: { youtube: "yAbg3_pJKvw", channel: "PureGym", seconds: 22 }, // How To Do An Incline Push Up
  pushdown: { youtube: "LXkCrxn3caQ", channel: "PureGym", seconds: 16 }, // How To Do A Tricep Pushdown
  rdl: { youtube: "zU-f6DMCdAI", channel: "PureGym", seconds: 22 }, // Leg exercise - How To Do A Romanian Deadlift
  rear_delt_fly: { youtube: "nlkF7_2O_Lw", channel: "PureGym", seconds: 16 }, // How To Do A Rear Delt Fly
  reverse_curl: { youtube: "X5df_LHBVKQ", channel: "PureGym", seconds: 10 }, // How To Do Reverse Curls (Pronated Bicep Curl)
  reverse_lunge: { youtube: "xrPteyQLGAo", channel: "PureGym", seconds: 15 }, // How To Reverse Lunge
  reverse_tabletop: { youtube: "TwR1zPKGsAQ", channel: "Ashleigh Elizabeth Fitness", seconds: 33 }, // How to: Reverse Plank Table Top
  rolling_pistol: { youtube: "T91-mrS7NtE", channel: "JFKALI", seconds: 40 }, // Rolling Pistol Squats
  rope_pushdown: { youtube: "-xa-6cQaZKY", channel: "Renaissance Periodization", seconds: 12 }, // Rope Pushdown
  rotation_machine: { youtube: "gXOg-UTRkqY", channel: "Gymleco", seconds: 27 }, // HOW TO USE GYM MACHINES: Torso Rotation
  russian_twist: { youtube: "99T1EfpMwPA", channel: "PureGym", seconds: 20 }, // How To Do A Russian Twist
  scap_pullup: { youtube: "kCoCVLZvI8E", channel: "The Active Life", seconds: 28 }, // Scap Pull ups
  scapular_pushup: { youtube: "NKekqeudgWs", channel: "The Active Life", seconds: 17 }, // Scap Push ups
  seated_calf: { youtube: "3ZRe_QpvRPg", channel: "PureGym", seconds: 16 }, // How To Do A Seated Calf Raise
  seated_dip: { youtube: "gTSge1qIkcI", channel: "Tri Cities Gold's Gym", seconds: 74 }, // How-To Use the "Seated Dip" Machine
  seated_hamstring: { youtube: "u55F2jOzBVI", channel: "MassGeneralHospital", seconds: 39 }, // How to do a seated hamstring stretch
  seated_leg_curl: { youtube: "Orxowest56U", channel: "Renaissance Periodization", seconds: 11 }, // Seated Leg Curl
  seated_twist: { youtube: "Pjq54qOuE_A", channel: "Rehab My Patient", seconds: 55 }, // How to stretch your glutes part 7 - Seated Spinal Twist
  shoulder_triple_front: { youtube: "K5dzvQCDm60", channel: "Austin Current", seconds: 12 }, // Facing Away Cable Front Delt Raise
  shoulder_triple_rear: { youtube: "1u2LbQBx6Vc", channel: "Bret Contreras Glute Guy", seconds: 11 }, // Single Arm Cable Reverse Fly
  shoulder_triple_side: { youtube: "LLXW6PAsGfQ", channel: "Rachel Scheer", seconds: 27 }, // How to: Single Arm Cable Lateral Raise
  side_kick_swing: { youtube: "IR8013dfcM4", channel: "The Active Life", seconds: 14 }, // Leg Swings - Side to Side
  side_lying_leg_raise: { youtube: "DA4FVJH2PnU", channel: "The Active Life", seconds: 24 }, // Side Lying Leg Raises
  side_plank: { youtube: "Oe9Tp9SvTCE", channel: "PureGym", seconds: 18 }, // How To Do A Side Plank
  side_stance: { youtube: "Lgg0fPvKsgM", channel: "AskDoctorJo", seconds: 30 }, // Romberg Stance Head Movement Side to Side - Ask Doctor Jo
  single_leg_calf_raise: { youtube: "IphGZ8OlfYg", channel: "PureGym", seconds: 16 }, // How To Do A Single Leg Calf Raise
  single_leg_ext: { youtube: "82IuSLk5zNc", channel: "PureGym", seconds: 14 }, // How To Do A Single Leg Extension
  single_leg_glute_bridge: { youtube: "sVfp4LN9niA", channel: "PureGym", seconds: 20 }, // How To  Do A Single Leg Glute Bridge
  single_leg_rdl: { youtube: "hk80eAoQshc", channel: "PureGym", seconds: 16 }, // How To Do A Single Leg Deadlift
  sit_to_stand: { youtube: "qveKmiXEkIQ", channel: "Hinge Health", seconds: 58 }, // How to Do a Sit to Stand: A Guide from Physical Therapists
  skullcrusher: { youtube: "d9iksezvqKk", channel: "Bodybuildergreats", seconds: 62 }, // The Proper Way to Do Skullcrushers
  smith_bench: { youtube: "O5viuEPDXKY", channel: "Renaissance Periodization", seconds: 12 }, // Smith Machine Bench Press
  smith_incline_press: { youtube: "8urE8Z8AMQ4", channel: "Renaissance Periodization", seconds: 13 }, // Smith Machine Incline Press
  smith_shoulder_press: { youtube: "OLqZDUUD2b0", channel: "Renaissance Periodization", seconds: 13 }, // Smith Machine Seated Shoulder Press
  smith_squat: { youtube: "zZj-ibOLJHs", channel: "PureGym", seconds: 12 }, // How To Do Smith Machine Hack Squats
  spider_curl: { youtube: "9Dd8iiEUs_Q", channel: "PureGym", seconds: 19 }, // How To Do Spider Curls
  split_squat: { youtube: "rlvpaDkc76g", channel: "PureGym", seconds: 26 }, // How To Do A Split Squat
  standing_hip_flexor: { youtube: "lXZwdTtZyFA", channel: "Live Lean TV Daily Exercises", seconds: 35 }, // How To: Standing Hip Flexor Stretch
  step_up: { youtube: "DxUNi119Qzs", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Step Up
  straight_arm_pulldown: { youtube: "ey9Fv3FGrRg", channel: "PureGym", seconds: 11 }, // How To Do Straight Arm Lat Pulldowns
  straight_bar_dip: { youtube: "gTyaLS1Xwh4", channel: "Testosterone Nation", seconds: 16 }, // Straight Bar Dips
  suitcase_carry: { youtube: "VD6u03iRsD8", channel: "Strong Made Simple", seconds: 16 }, // Dumbbell Suitcase Carry
  sumo_deadlift: { youtube: "JbY72Him34Q", channel: "PureGym", seconds: 60 }, // How To Correctly Perform A Sumo Deadlift
  supine_twist: { youtube: "B2YBWYQ8hDE", channel: "Get Strong with Emily", seconds: 14 }, // Supine Spinal Twist Static Stretch
  support_hold: { youtube: "vVybJ3hTpFw", channel: "Calixpert", seconds: 52 }, // How To Do L sit Support Hold
  supported_squat: { youtube: "WLjOoQUgWs4", channel: "National Stroke Association", seconds: 53 }, // Supported Mini-Squats
  suspension_row: { youtube: "yCuSGoe1gjY", channel: "PureGym", seconds: 10 }, // How To Do TRX Rows
  tbar_row: { youtube: "hYo72r8Ivso", channel: "PureGym", seconds: 11 }, // How To Do T Bar Rows (Landmine Rows)
  thread_needle: { youtube: "Inlria8Vi8k", channel: "Rehab My Patient", seconds: 58 }, // Thread the Needle Exercise
  trap_bar_deadlift: { youtube: "FYx76NSijfU", channel: "OPEX Fitness", seconds: 17 }, // Trap Bar Deadlift
  tripod_headstand: { youtube: "pUXbzv4mtbM", channel: "Candace Cabrera", seconds: 68 }, // How to do Tripod Headstand
  tripod_knees_elbows: { youtube: "0x-lk9t2syw", channel: "Stack 52", seconds: 26 }, // Yoga Tripod Headstand with Knees on Elbows Pose
  tuck_front_lever: { youtube: "BQXsRxfYOUQ", channel: "Chalk Fitness", seconds: 29 }, // How to Perform the Tuck Front Lever Hold
  tuck_lsit: { youtube: "fEQg1Tr6LN4", channel: "Calixpert", seconds: 55 }, // How To Do Tuck L sit Hold
  turkish_get_up: { youtube: "sgd8n917Zv0", channel: "Furthermore from Equinox", seconds: 28 }, // How to do a Turkish get-up
  twisting_knee_raise: { youtube: "Xuq8dvY45Wk", channel: "TruForm Nutrition", seconds: 29 }, // Hanging Knee Raise Oblique Twist
  upright_row: { youtube: "PrAgNTAWGPY", channel: "The Active Life", seconds: 33 }, // Performance Care - Upright Row - Movement Demo
  walking_lunge: { youtube: "mAgbXQdd4LM", channel: "PureGym", seconds: 15 }, // How To Do Walking Lunges
  wall_handstand: { youtube: "sfPsRW0eypU", channel: "Robin Chee", seconds: 31 }, // Chest To Wall Handstand
  wall_push_up: { youtube: "w8in7tdjsaY", channel: "Rehab My Patient", seconds: 56 }, // How to do a wall press up
  wall_slide: { youtube: "WIdjSjzNS2A", channel: "The Active Life", seconds: 36 }, // Serratus Wall Slides
  wall_walk: { youtube: "UZ4mOx0M-a4", channel: "The Active Life", seconds: 35 }, // Banded Wall Walk
  wide_stance: { youtube: "d8c2ezD76SM", channel: "Rehab My Patient", seconds: 45 }, // Hip Swings Standing Wide Stance
  woodchop: { youtube: "gcGNypjIQDo", channel: "Rob Morgan", seconds: 36 }, // Cable Woodchop (High to Low)
  worlds_greatest: { youtube: "pO3KPQ5fzJ0", channel: "The Active Life", seconds: 30 }, // Worlds Greatest Stretch
};

export const videoFor = (id: string): Video | undefined => VIDEOS[id];
