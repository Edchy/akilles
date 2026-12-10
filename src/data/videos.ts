/**
 * A short video of each movement, from YouTube, played in the guide (see
 * `components/guide-video.tsx`). One channel per kind where it can be, so
 * the videos look alike: PureGym's "How To Do" series for lifts, The Active
 * Life's movement demos for stretches, a physio library where neither has
 * one. Picked 8 December 2026 by searching each channel for the exact name,
 * none over 75 seconds; change a pick by changing its line. The L-sit and
 * bridge levels (10 December 2026) come from Calixpert's calisthenics
 * series and yoga teachers' short wheel pose demos. A movement with
 * no line has no video.
 */
export type Video = { youtube: string; channel: string; seconds: number };

export const VIDEOS: Record<string, Video> = {
  adv_tuck_front_lever: { youtube: "foJ5wVhF7hc", channel: "Calixpert", seconds: 37 }, // How To Do Advanced Tuck Front Lever
  arm_circles: { youtube: "9pEYwmufn48", channel: "Rehab My Patient", seconds: 44 }, // Pilates: Arm circles
  arnold_press: { youtube: "jeJttN2EWCo", channel: "PureGym", seconds: 24 }, // How To Do The Arnold Press
  back_ext: { youtube: "Fs0tvAX-wVY", channel: "The Active Life", seconds: 52 }, // Performance Care Movement Demo -  GHD Back Extension
  back_squat: { youtube: "rrJIyZGlK8c", channel: "PureGym", seconds: 24 }, // How To Do A Barbell Back Squat
  ball_shoulder: { youtube: "QV9uDCuEphE", channel: "The Active Life", seconds: 15 }, // Wall Ball
  band_external_rotation: { youtube: "ybNV36DoRfY", channel: "Rehab My Patient", seconds: 40 }, // Banded Shoulder External Rotation | Band | Strength and Conditioning Exercises
  band_pull_apart: { youtube: "pct3bP74WSw", channel: "The Active Life", seconds: 23 }, // Band Pull Apart
  bird_dog: { youtube: "QVRtIHp9h-M", channel: "The Active Life", seconds: 25 }, // Alternating Bird Dog
  block_bridge: { youtube: "iLvAI2MZZ2Q", channel: "Daily Yoga App", seconds: 35 }, // Modify Wheel Pose With Blocks - Yoga for Beginners
  bodyweight_squat: { youtube: "l83R5PblSMA", channel: "PureGym", seconds: 17 }, // Leg exercise - How to bodyweight squat
  box_jump: { youtube: "k7dmYdknbac", channel: "PureGym", seconds: 10 }, // How To Do Box Jumps
  broad_jump: { youtube: "uhz-ia-2UcM", channel: "PureGym", seconds: 8 }, // How To Do Broad Jumps
  bulgarian: { youtube: "TEXl2b3__S4", channel: "PureGym", seconds: 16 }, // How To Do Bulgarian Split Squats
  bw_squat: { youtube: "l83R5PblSMA", channel: "PureGym", seconds: 17 }, // Leg exercise - How to bodyweight squat
  cable_crossover: { youtube: "QcTcWpkn_bw", channel: "PureGym", seconds: 16 }, // How To Do A Cable Fly/ Cable Crossover
  cable_curl: { youtube: "GNlopToAZyg", channel: "PureGym", seconds: 20 }, // How To Do A Cable Curl
  cable_lateral_raise: { youtube: "Z5FA9aq3L6A", channel: "PureGym", seconds: 15 }, // How To Do Cable Lateral Raises
  cable_pull_through: { youtube: "oFAz1b92GAQ", channel: "The Active Life", seconds: 21 }, // Single Arm Cable Pull Through
  cable_row: { youtube: "lJoozxC0Rns", channel: "PureGym", seconds: 16 }, // How To Do A Seated Cable Row
  calf_raise: { youtube: "kHFWiLjYokc", channel: "The Active Life", seconds: 13 }, // Standing Calf Raise
  calf_wall: { youtube: "8PQleXdrnXg", channel: "Rehab My Patient", seconds: 39 }, // An amazing way to stretch your calf muscles
  cat_cow: { youtube: "CE_5RWjFA3Q", channel: "PureGym", seconds: 52 }, // How To Do Cat Cow Stretch
  chest_supported_row: { youtube: "F5a1-IlwJdE", channel: "The Active Life", seconds: 22 }, // Chest Supported Dumbbell Row
  chest_to_bar: { youtube: "xf69XHAs5w8", channel: "CrossFit", seconds: 48 }, // The Strict Chest-to-Bar Pull-Up
  childs_pose: { youtube: "zauSHHqcfGM", channel: "The Active Life", seconds: 23 }, // Childs Pose
  chinup: { youtube: "w-jVwUyIZqM", channel: "The Active Life", seconds: 20 }, // Toe Assisted Chin Up
  close_grip_bench: { youtube: "DzA2xZhDGeo", channel: "PureGym", seconds: 16 }, // How To Do A Close Grip Barbell Bench Press
  close_grip_pulldown: { youtube: "IjoFCmLX7z0", channel: "PureGym", seconds: 16 }, // How To Do A Close Grip Lat Pulldown
  cobra: { youtube: "YYudWYM5Q9g", channel: "PureGym", seconds: 42 }, // How To Do Cobra Pose
  concentration_curl: { youtube: "llD6MImgqe8", channel: "PureGym", seconds: 22 }, // How To Do Concentration Curls
  couch: { youtube: "yJqGtJscZBs", channel: "The Active Life", seconds: 17 }, // Couch Stretch
  crow: { youtube: "TJOJH1PS7jw", channel: "Well+Good", seconds: 61 }, // Crow Pose For Beginners | The Right Way
  crow_prep: { youtube: "8_1u2_25W1E", channel: "shyam ahir physioyogi", seconds: 61 }, // How to do bakasana step by step: the setup, toes still down
  crunch: { youtube: "NnVhqMQRvmM", channel: "PureGym", seconds: 21 }, // AB EXERCISE - How to do an abdominal crunch (ab crunch)
  db_bench: { youtube: "AduT4Eq-iP0", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Bench Press
  db_bent_over_row: { youtube: "6gvmcqr226U", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Bent Over Row
  db_curl: { youtube: "MtXdEcW3Eog", channel: "PureGym", seconds: 29 }, // How To Double Arm Curl (Dumbbell Bicep Curl)
  db_floor_press: { youtube: "T0Y3OBF1bNI", channel: "PureGym", seconds: 12 }, // How To Do A Dumbbell Floor Press
  db_front_squat: { youtube: "voMp7Q9ho6Y", channel: "The Active Life", seconds: 26 }, // Dumbbell Front Squat
  db_row: { youtube: "ZRSGpBUVcNw", channel: "PureGym", seconds: 11 }, // How To Do Single Arm Dumbbell Rows
  db_shoulder: { youtube: "aI2hGzsAMXs", channel: "PureGym", seconds: 21 }, // How To Do A Dumbbell Shoulder Press
  db_shrug: { youtube: "maV8IRUagDw", channel: "The Active Life", seconds: 13 }, // Dumbbell Shrug
  dead_bug: { youtube: "AHOFOyQyY7w", channel: "The Active Life", seconds: 33 }, // Alternating Dead Bug
  deadlift: { youtube: "GxsLrTzyGUU", channel: "PureGym", seconds: 53 }, // How to Do A Conventional Deadlift Correctly
  decline_push_up: { youtube: "QBlYp-EwHlo", channel: "PureGym", seconds: 18 }, // How To Do A Decline Push Up
  decline_situp: { youtube: "N7hf1_vcX5w", channel: "PureGym", seconds: 11 }, // How To Do Decline Sit Ups
  dips: { youtube: "2HYAeF6o7Bc", channel: "PureGym", seconds: 12 }, // How To Do Chest Dips
  double_kb_front_squat: { youtube: "SLIPAMd-SKU", channel: "The Active Life", seconds: 14 }, // Double KB Front Squat
  downward_dog: { youtube: "6-C8WTwUG58", channel: "The Active Life", seconds: 19 }, // Downward Dog Toe Taps
  face_pull: { youtube: "0Po47vvj9g4", channel: "PureGym", seconds: 15 }, // How To Do Cable Face Pulls
  figure_four: { youtube: "37rXwaFvFoM", channel: "The Active Life", seconds: 19 }, // Figure Four Hip Stretch
  forward_fold: { youtube: "K-4wSniPxFI", channel: "The Active Life", seconds: 15 }, // Standing Forward Fold
  frog: { youtube: "HGxv4JuJFlc", channel: "The Active Life", seconds: 19 }, // Frog Stretch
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
  hip_thrust: { youtube: "aweBS7K71l8", channel: "PureGym", seconds: 17 }, // How To Do A Barbell Hip Thrust
  hollow_hold: { youtube: "Gkh7ZF_lcGw", channel: "The Active Life", seconds: 26 }, // Hollow Body Hold
  incline_db_fly: { youtube: "JSDpq14vCZ8", channel: "PureGym", seconds: 16 }, // How To Do An Incline Dumbbell Fly
  incline_db_press: { youtube: "oZVCBM9f8Eo", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Incline Press
  incline_push_up: { youtube: "yAbg3_pJKvw", channel: "PureGym", seconds: 22 }, // How To Do An Incline Push Up
  inverted_row: { youtube: "0AsxBmXeOIo", channel: "PureGym", seconds: 8 }, // How To Do Inverted Rows
  jump_squat: { youtube: "BRfxI2Es2lE", channel: "PureGym", seconds: 14 }, // How To Jump Squat
  kb_swing: { youtube: "6A0yJetx7hg", channel: "PureGym", seconds: 56 }, // How To Do A Kettlebell Swing Correctly
  kickback: { youtube: "JPmbMOu4IYw", channel: "PureGym", seconds: 19 }, // How To Do A Tricep Kickback
  knee_circles: { youtube: "9esj-Itzgi0", channel: "The Active Life", seconds: 15 }, // Knee Circles
  knee_push_up: { youtube: "heUajz_ZtSU", channel: "The Active Life", seconds: 18 }, // Push Up on Knees
  knees_to_chest: { youtube: "Yd9wY25koVk", channel: "AskDoctorJo", seconds: 27 }, // Single Knee to Chest - Ask Doctor Jo
  lat_pulldown: { youtube: "JGeRYIZdojU", channel: "PureGym", seconds: 14 }, // How To Do A Lat Pulldown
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
  machine_row: { youtube: "TeFo51Q_Nsc", channel: "PureGym", seconds: 61 }, // How To Use The Seated Row Machine
  machine_shoulder: { youtube: "TnhIyp4kmO8", channel: "PureGym", seconds: 55 }, // How To Use The Shoulder Press Machine
  muscle_up: { youtube: "lbEl3yg4YWA", channel: "Pierre Dalati", seconds: 40 }, // How To Do A Muscle Up
  negative_muscle_up: { youtube: "WKf1PfMqfmU", channel: "Tom Morrison", seconds: 32 }, // Muscle Up Progression 5: The negative muscle up
  nordic_curl: { youtube: "Wo746janD2E", channel: "PureGym", seconds: 11 }, // How To Do Nordic Curls
  ohp: { youtube: "-5MmFTKLC-0", channel: "PureGym", seconds: 44 }, // How To Perfect The Overhead Press
  one_foot_crow: { youtube: "pslrrADfVkM", channel: "Yoga with Shvasa", seconds: 42 }, // How to Practice Crow Pose: the lean, then the feet lift
  one_leg_front_lever: { youtube: "I3VzDLjDU5U", channel: "calisthenicsCOM", seconds: 12 }, // One Leg Front Lever
  one_leg_lsit: { youtube: "Cfb5JgiMiwg", channel: "Calixpert", seconds: 71 }, // How To Do One Leg L-sit Hold
  overhead_ext: { youtube: "9wxRhONFsRA", channel: "PureGym", seconds: 21 }, // How To Do An Overhead Tricep Extension
  pallof_press: { youtube: "HXrLaqNIkTs", channel: "PureGym", seconds: 11 }, // How To Do A Pallof Press
  pigeon: { youtube: "SCDOe_Exfvc", channel: "The Active Life", seconds: 26 }, // Dynamic Pigeon Stretches
  pike_push_up: { youtube: "9NLyrC2joJs", channel: "PureGym", seconds: 17 }, // How To Do A Pike Push up
  plank: { youtube: "q4rDeHYMcIg", channel: "PureGym", seconds: 12 }, // How To Do A Plank
  preacher_curl: { youtube: "Zbs3ko8ycyg", channel: "PureGym", seconds: 19 }, // How To Do Preacher Curls
  pullup: { youtube: "WvWW7As3LmA", channel: "PureGym", seconds: 61 }, // 6 Exercises To Help You Get Your First Pull Up
  push_up: { youtube: "yAbg3_pJKvw", channel: "PureGym", seconds: 22 }, // How To Do An Incline Push Up
  pushdown: { youtube: "LXkCrxn3caQ", channel: "PureGym", seconds: 16 }, // How To Do A Tricep Pushdown
  rdl: { youtube: "zU-f6DMCdAI", channel: "PureGym", seconds: 22 }, // Leg exercise - How To Do A Romanian Deadlift
  rear_delt_fly: { youtube: "nlkF7_2O_Lw", channel: "PureGym", seconds: 16 }, // How To Do A Rear Delt Fly
  reverse_curl: { youtube: "X5df_LHBVKQ", channel: "PureGym", seconds: 10 }, // How To Do Reverse Curls (Pronated Bicep Curl)
  reverse_lunge: { youtube: "xrPteyQLGAo", channel: "PureGym", seconds: 15 }, // How To Reverse Lunge
  reverse_tabletop: { youtube: "TwR1zPKGsAQ", channel: "Ashleigh Elizabeth Fitness", seconds: 33 }, // How to: Reverse Plank Table Top
  russian_twist: { youtube: "99T1EfpMwPA", channel: "PureGym", seconds: 20 }, // How To Do A Russian Twist
  seated_calf: { youtube: "3ZRe_QpvRPg", channel: "PureGym", seconds: 16 }, // How To Do A Seated Calf Raise
  seated_twist: { youtube: "Pjq54qOuE_A", channel: "Rehab My Patient", seconds: 55 }, // How to stretch your glutes part 7 - Seated Spinal Twist
  side_lying_leg_raise: { youtube: "DA4FVJH2PnU", channel: "The Active Life", seconds: 24 }, // Side Lying Leg Raises
  side_plank: { youtube: "Oe9Tp9SvTCE", channel: "PureGym", seconds: 18 }, // How To Do A Side Plank
  side_stance: { youtube: "Lgg0fPvKsgM", channel: "AskDoctorJo", seconds: 30 }, // Romberg Stance Head Movement Side to Side - Ask Doctor Jo
  single_leg_calf_raise: { youtube: "IphGZ8OlfYg", channel: "PureGym", seconds: 16 }, // How To Do A Single Leg Calf Raise
  single_leg_ext: { youtube: "82IuSLk5zNc", channel: "PureGym", seconds: 14 }, // How To Do A Single Leg Extension
  single_leg_glute_bridge: { youtube: "sVfp4LN9niA", channel: "PureGym", seconds: 20 }, // How To  Do A Single Leg Glute Bridge
  smith_squat: { youtube: "zZj-ibOLJHs", channel: "PureGym", seconds: 12 }, // How To Do Smith Machine Hack Squats
  spider_curl: { youtube: "9Dd8iiEUs_Q", channel: "PureGym", seconds: 19 }, // How To Do Spider Curls
  split_squat: { youtube: "rlvpaDkc76g", channel: "PureGym", seconds: 26 }, // How To Do A Split Squat
  step_up: { youtube: "DxUNi119Qzs", channel: "PureGym", seconds: 16 }, // How To Do A Dumbbell Step Up
  straight_arm_pulldown: { youtube: "ey9Fv3FGrRg", channel: "PureGym", seconds: 11 }, // How To Do Straight Arm Lat Pulldowns
  straight_bar_dip: { youtube: "gTyaLS1Xwh4", channel: "Testosterone Nation", seconds: 16 }, // Straight Bar Dips
  sumo_deadlift: { youtube: "JbY72Him34Q", channel: "PureGym", seconds: 60 }, // How To Correctly Perform A Sumo Deadlift
  support_hold: { youtube: "vVybJ3hTpFw", channel: "Calixpert", seconds: 52 }, // How To Do L sit Support Hold
  tbar_row: { youtube: "hYo72r8Ivso", channel: "PureGym", seconds: 11 }, // How To Do T Bar Rows (Landmine Rows)
  thread_needle: { youtube: "Inlria8Vi8k", channel: "Rehab My Patient", seconds: 58 }, // Thread the Needle Exercise
  tuck_front_lever: { youtube: "BQXsRxfYOUQ", channel: "Chalk Fitness", seconds: 29 }, // How to Perform the Tuck Front Lever Hold
  tuck_lsit: { youtube: "fEQg1Tr6LN4", channel: "Calixpert", seconds: 55 }, // How To Do Tuck L sit Hold
  upright_row: { youtube: "PrAgNTAWGPY", channel: "The Active Life", seconds: 33 }, // Performance Care - Upright Row - Movement Demo
  walking_lunge: { youtube: "mAgbXQdd4LM", channel: "PureGym", seconds: 15 }, // How To Do Walking Lunges
  wall_slide: { youtube: "WIdjSjzNS2A", channel: "The Active Life", seconds: 36 }, // Serratus Wall Slides
  wall_walk: { youtube: "UZ4mOx0M-a4", channel: "The Active Life", seconds: 35 }, // Banded Wall Walk
  wide_stance: { youtube: "d8c2ezD76SM", channel: "Rehab My Patient", seconds: 45 }, // Hip Swings Standing Wide Stance
  worlds_greatest: { youtube: "pO3KPQ5fzJ0", channel: "The Active Life", seconds: 30 }, // Worlds Greatest Stretch
};

export const videoFor = (id: string): Video | undefined => VIDEOS[id];
