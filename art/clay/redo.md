# Review notes — pictures to redraw

Rejected originals are in old/rejected/. lifts.json already has the fix in
words; `node art/clay-batch.mjs lifts` redraws whatever is missing.

| Lift | Who | What was wrong | Fix |
|---|---|---|---|
| cable_fly | ingrid | finish: arms sharply bent, hands pulled to the chest | arms nearly straight, hands meet far out in front of the upper chest |
| chinup | kenji | start: mixed / overhand grip | underhand grip, both palms facing the face, in both pictures |
| close_grip_pulldown | arne | sat with his back to the machine | sits facing the machine, thighs under the pad |
| kb_swing | arne | bell held to one side with one hand | both hands on the handle, swung back between the legs |
| machine_chest | kofi | machine built backwards: stack and lever in front of him, he pushes towards the stack | frame and stack behind the seat, handles beside the chest, presses forward into open space |
| machine_row | kofi | sat with his back to the machine, handles from nowhere | faces the machine, chest on the pad, handles on levers in front |
| smith_squat | noor | bar drawn flat across while she's in profile; bar at the neck | three-quarter view, bar across the upper back behind the neck |
| bb_row | rosa | bar seen from the front, body from the side | three-quarter view, bar on a diagonal — now the rule for every barbell lift not yet drawn |
| elliptical | kenji | a hand behind his back on a stub handle | both hands on the two tall handles in front of the body |
| face_pull | klay | finish turned to a back view, looked bad | exact side view in both; rope to the forehead, hands either side of the head |
| hammer_curl | kofi | dumbbells held oddly | three-quarter view, gripped by the middle of the handle, palms in |
| incline_db_press | kenji | very long neck | every cast prompt now asks for the sheet's short neck |
| band_pull_apart (stretch) | klay | band appears out of his palms | fists wrapped round the band's looped ends; redo frames and faces |

Stretches: `node art/clay-batch.mjs stretches`, then `node art/clay-batch.mjs breaths`. Until then the old pictures keep showing in the app from art/clay/standin/.
| chest_opener (stretch) | klay | the stick barely moves: front view can't show it going back | side three-quarter view; stick carried over and back to rest behind the body |
| downward_dog (stretch) | klay | head twisted to face the camera, upside down | head between the arms, in profile, looking to the feet |
| figure_four (stretch) | klay | could be clearer | ankle on the far thigh, knee wide open, hands clasped behind the far thigh |
| knee_circles (stretch) | klay | the two positions look alike | knee straight forward, then straight out to the side; three-quarter view |
| leg_swing (stretch) | klay | hand reaching back to the wall | stands side-on, hand flat on the wall beside the shoulder |
| prone_y_raise (stretch) | klay | face drawn on the back of the head | back of the head only, no face; no breathing faces for it |
| thread_needle (stretch) | klay | the wrong arm threads under | the arm that reached up is the one that threads under; the other hand stays planted |
| worlds_greatest (stretch) | klay | wrong pose (my description had the wrong arm too); the raised arm looks tiny | hand down on the inside, front-side elbow to the instep, then that same arm up full length |

Pose references (pilot): face_pull, machine_row, machine_chest and worlds_greatest (start) now attach a photo from free-exercise-db (public domain, art/clay/refs/) via "refs" in the JSON. Compare with the text-only ones. Still wanted from the user: photos of thread_needle and figure_four (and the world greatest arm-up moment).
| db_row | kofi | head and neck tilted up | head in line with the spine, eyes on the floor; every prompt now asks for optimal form and a neutral neck |

Round 2 (2026-11-20): passed — db_row, incline_db_press, bb_row, elliptical, machine_chest (photo), chinup, machine_row (photo), smith_squat, kb_swing, face_pull (photo). Failed again, now with photos: cable_fly (elbows still bent), close_grip_pulldown (still facing away), hammer_curl (start dumbbells sideways), back_squat@maeve (flat bar in profile).
Round 3: cable_fly, hammer_curl, back_squat passed with photos; close_grip_pulldown passed with our own lat_pulldown as the reference (photos alone did not turn him round).

Batch 4 form check (rating-4 lifts, 2026-11-21): 22 of 27 pass. Redrawing: cable_curl (faced away from the column), ez_bar_curl (flat bar in profile), glute_bridge (hips barely up), hip_adduction (both pictures alike), rear_delt_fly (head up).

Round 5 (user review of redo-check, 2026-11-21). Kept old: chest_opener, figure_four (new ones worse). Redrawing: back_squat (straight front view), close_grip_pulldown (proper V-handle), incline_db_press (head may hide behind the dumbbells, no long neck), face_pull (photo + the photo's camera), machine_row (photo + camera, nothing floating), kb_swing (front view, bell between the legs, photo), downward_dog (face upside down: eyes low, smile above), worlds_greatest (photo + camera for the start), thread_needle (left/right spelled out), knee_circles (straight front, only the leg moves). Batch 4: cable_curl, ez_bar_curl, glute_bridge, hip_adduction pass on redraw; rear_delt_fly redrawn again from the front.
New: "refCamera": true in the JSON makes the picture use the reference photo's camera instead of THE VIEW.
Round 6: user-supplied references (art/clay/refs/user-*.png, cut into incline-top/bottom, needle-up/under, pulldown-up/down) for thread_needle, incline_db_press, close_grip_pulldown; machine_row simplified to one lever and a seat.
Round 7: thread_needle from the user's yoga chart (panels 2 and 4; needle2-*.png). The anatomy panel tripped the safety filter for frame 1, so frame 1 is drawn from frame 0 and the words only.
Round 8: thread_needle = front view (variant B, user picked); the face in frame 1 smoothed out by hand with ffmpeg delogo (Codex blocked every edit). No breathing faces for it.
Round 9: worlds_greatest finish to keep the start's legs (left knee down, right foot planted) with only the arms threading; queued for when Codex is back.
Batch 3 check (first 18): 16 pass; close_grip_bench redrawn with our bench as reference (flat bar on a diagonal bench).
Batch 3 check (rest): bench_dip (hips on floor, no movement), reverse_fly_machine (sat backwards), pallof_press (press not visible) redrawn.
Pallof press: 4th try (three-quarter, column at her side) passes.
User approved face_pull and worlds_greatest (current pair) on 2026-11-23.
Batch 2+1 check: 34 of 36 pass; ab_machine (no crunch visible) and leg_press_calf (no ankle movement) redrawn from the side.
Last 13 (handstand chain, double KB, Turkish get-up, etc.) drawn 2026-11-23; twisting_knee_raise redrawn so the twist shows. Every exercise now has clay; films retired; export writes WebP.

## Library triage, 2026-11-29

Reviewed all 216 shipped CLAY entries from assets/clay, both endpoints side by side. This is a visual triage, not technique approval or played-animation QA. Full inventory and individual findings: [library-review.json](library-review.json). Local contact sheets: review/library-2026-11-29/sheet-1.jpg through sheet-9.jpg (ignored by Git). 28 entries need closer review; the others have no obvious defect at contact-sheet scale.

Highest-priority discrepancies: kb_curl shows dumbbells; decline_bench lacks a clear decline; turkish_get_up omits the intermediate positions; leg_curl and seated_leg_curl both show seated machines. Inspect small-range exercises at card size before calling them correct: shrugs, calf raises, scapular work and torso rotation. Some movements need a still reference or a longer sequence rather than two widely separated poses.

Breathing captions are app-rendered overlays, not baked into the WebP files. General illustration overlays were disabled; the routine still receives breath timing separately. No images were regenerated, and no cast or character direction was changed.

Proposed next art direction, not approved: test the original Klay character against the current cast on one simple lift, one machine and one complex movement. Use the same verified pose references in both. Select on clarity, consistency and visibility at phone size before a full redraw.

## User rejection queue and fetched references, 2026-11-29

The user review supersedes the earlier contact-sheet triage. All 54 entries below require another pass. Sources, local files, checksums, visual-review scope and unresolved variation matches are recorded in [redraw-references.json](redraw-references.json). Downloaded originals and an offline visual index are in `refs/review-2026-11-29/` (ignored by Git). No replacement art has been generated.

Keep character, limb lengths, clothes, camera, crop, light and fixed machine geometry identical across frames. Body articulation and actual moving loads, stacks, levers and cables must move physically. Anchor subsequent frames to the first scene. Complex movements need more than two frames; exporter and player support must be extended before publishing those sequences.

| Exercise ID | User finding |
| --- | --- |
| decline_bench | Redo decline bench press; preserve correct decline geometry. |
| db_fly | Weird images and description; use the approved incline DB fly as the clay-style comparison. |
| machine_shoulder | Weights do not move up. |
| kb_press | Rack closer to chest, palms inward; reference must confirm the intended rack and grip. |
| double_kb_press | Same rack and grip correction as single kettlebell press. |
| turkish_get_up | Complex movement needs more than two images and a complete referenced sequence. |
| ohp | Looks bad; user requests front view. |
| smith_shoulder_press | Looks awful; redo. |
| tripod_knees_elbows | Awful; redo supported tripod with knees on elbows. |
| wall_walk | Terrible; redo with enough referenced intermediate positions. |
| handstand | Terrible; redo freestanding handstand. |
| wall_handstand | Terrible; use only the straight-arm wall-supported top position, not push-up action. |
| cable_lateral_raise | Awful; redo. |
| upright_row | User requests a higher pull; check reference range before changing pose. |
| reverse_fly_machine | Looks wrong. |
| cable_rear_delt_fly | Awful and wrong. |
| inverted_row | Rejected; redo. |
| suspension_row | Could be better; redo. |
| chinup | Palms should face the performer in both frames. |
| scap_pullup | Neck becomes longer in frame 2; preserve neck length and anatomy. |
| overhead_ext | Looks bad; confirm seated versus standing variant against the current guide. |
| rope_pushdown | Bugged out. |
| kickback | Arm too long in second image; preserve limb lengths. |
| cable_overhead_ext | Rope grip looks strange; inspect grip details. |
| seated_dip | Weights do not move. |
| bench_dip | Bench changes size between images. |
| leg_press | Bugged out. |
| hack_squat | Looks weird. |
| speed_squat | Why a separate exercise? Same squat geometry; distinguish tempo from a separate pose. Removal decision pending. |
| step_up | Use an exercise step, positioned at its edge; compare platform and foot placement. |
| leg_ext | Weights do not move; overall image looks weird. |
| single_leg_ext | Same machine and moving-weight problems as bilateral extension. |
| leg_press_calf | Bad; redo. |
| box_jump | Performer too far from box; show takeoff, flight and landing. |
| broad_jump | Does not show travelling forward; camera fixed and ground displacement visible. |
| depth_jump | Unclear movement; user suggests cutting it. Removal decision pending. |
| deadlift | Can look cleaner. |
| back_ext | Can be better. |
| cable_pull_through | Bugged out. |
| speed_deadlift | Why a separate exercise? Same deadlift geometry; tempo is distinct from pose. Removal decision pending. |
| leg_curl | Weights should move. Exercise aliases say lying/prone but current art prompt wrongly says seated. |
| seated_leg_curl | Weights should move; currently duplicates leg curl because both prompts describe seated curls. |
| nordic_curl | Bugged out in second image; confirm secure ankle support and lowering shape. |
| cable_kickback | User suggests legs side by side in first image; compare the start position with reference. |
| hanging_leg_raise | Rejected; redo. |
| cable_crunch | Rejected; redo. |
| ab_machine | Rotary torso machine is wrong; do not use standing ball rotation as a machine reference. |
| crunch | Looks bad. |
| machine_crunch | Awful. |
| ab_wheel | Rejected; redo. |
| decline_situp | Terrible second image; candidate is a decline crunch, so obtain a full sit-up reference too. |
| russian_twist | Show both sides with a centre position, three images; user requests hands toward floor, subject to reference check. |
| pallof_press | Looks terrible. |
| woodchop | Awful. |

References are comparison material, not blanket technique approval. Seventeen entries have an explicit source gap or product/variant decision; the manifest records each. Speed variants and depth jump have not been deleted. Seated and lying leg curls must not be illustrated as the same machine.

> The dated batch folders named below (pilot, batch 2–10, corrections, pending
> review) were deleted on 2026-12-01: their picked drawings live on as the
> originals in art/clay/ and the app's copies in assets/clay. The notes below
> are the record; the prompts and draft sheets are gone.

## Reference-led redraw batch 2, 2026-11-30

User liked the four-image pilot and authorized continuing in the same direction. Four new review candidates (decline_bench, db_fly, machine_shoulder, ohp), plus leg_ext and turkish_get_up refinements are saved in batch-2-2026-11-30/README.md. Exact prompts and source paths retained. No shipped assets changed. Get-up scale is more consistent; machine mechanisms and aligned-frame continuity still require production checking. Current count: eight distinct exercises have new review candidates across pilot and batch 2; the remaining rejection queue is not completed. Dumbbell-fly guide copy remains a separate outstanding fix.

## Shoulder redraw batch 3, 2026-11-30

Six candidates saved: double_kb_press, smith_shoulder_press, cable_lateral_raise, upright_row, reverse_fly_machine, cable_rear_delt_fly. Sources, exact prompts, selected provenance and review notes: batch-3-2026-11-30/README.md. Lateral raise wrist/arm corrected once. Cable rear fly deliberately uses photographed high-pulley variation. Original app assets untouched; awaiting batch review. Fourteen distinct rejected exercise IDs now have new review candidates; forty remain without redraws. Corrected db_fly-v2 was explicitly approved by user.

User decision: retire reverse_fly_machine from selectable library. Definition remains enabled:false for historical records; removed from starting catalogue. Cancel further redraws for this exercise.

## Pulling redraw batch 4, 2026-11-30

Inverted row, suspension row, chin-up and scapular pull-up review candidates saved in batch-4-2026-11-30/README.md. Inverted row rebuilt to improve bar/body perspective and chest contact; strap row edited for fixed-length consistency. Awaiting user review; no shipped replacements. Eighteen distinct exercise IDs now have candidates, one of those (reverse-fly machine) subsequently retired.

## Triceps redraw batch 5, 2026-11-30

Six review candidates: overhead_ext, rope_pushdown, kickback, cable_overhead_ext, seated_dip, bench_dip. Original character turnaround sheets used. Seated overhead-extension photos and matching high-pulley source photographs fetched. Four edits removed background props, corrected stack counts and cleared dip-machine shoes from steel rails. Selected files, exact prompts/provenance and remaining checks: batch-5-2026-11-30/README.md. Awaiting review; no app assets changed. Twenty-four distinct flagged IDs have candidates across batches, including the retired machine and shared row-art decision.

## Legs redraw batch 6, 2026-12-01

Six review pairs: leg_press, hack_squat, step_up, leg_ext, single_leg_ext, leg_press_calf. Matching photo pairs inspected; supplemental aerobic-step photographs fetched and rendered from Special Olympics Fit5 page5. Single-leg extension rebuilt on the bilateral chassis and extra-limb artifact removed. Selected sheets, exact prompts and review notes. No runtime assets changed in this batch; awaiting user review. The earlier triceps kickback-v2 and rope_pushdown-v2 pairs have since been explicitly approved and installed.

## Posterior-chain batch 7 and library retirement, 2026-12-01

Six review pairs: back_ext, cable_pull_through, leg_curl (lying), seated_leg_curl, nordic_curl and cable_kickback. Prompts, references and selected outputs. Fixed the lying-curl source recipe's mistaken seated-machine description. User explicitly retired speed_squat, speed_deadlift and depth_jump; disabled in selectable library, historical definitions retained, redraws cancelled. Catalogue/add-exercise checks:29 passing; TypeScript check passed. Sixteen flagged active entries still lack redraws; other candidates await approval/installation. Restored manifest pointers for existing deadlift/kb_press pilot files so counts include them.

User approved all six batch7 pairs. Selected panels installed as source PNGs and runtime WebPs; Nordic effort stays `to0`, others `to1`. Panel equality, asset decoding and runtime references checked; native playback unverified.

## Core batch 8, 2026-12-01

Six review pairs: hanging_leg_raise, cable_crunch, ab_machine (rotary torso), crunch, machine_crunch and ab_wheel. Selected sheets, sources and prompts. Obtained exact straight-leg hanging demo and selected lower-rotation seated-twist mechanism after reviewing animation phases; corrected rotary recipe, guide and cue. Cable stack count and wheel posture refined. No runtime artwork replaced; awaiting approval. Catalogue/add-exercise and guide checks35 passing; TypeScript passed. Ten active flagged exercises still lack redraws: four remaining core movements, four bodyweight skills and two jumps.

User approved all six batch8 pairs. Installed source PNGs and matching runtime WebPs; ab-wheel effort remains `to0`, others `to1`. Source-panel equality, image decoding and runtime references checked; native playback unverified.

## Final core batch 9, 2026-12-01

Four review sheets: decline_situp, russian_twist (three positions), pallof_press and woodchop. Selected sheets, references and exact prompts. Fetched full-range decline animation, UConn both-side twist reference and Bowdoin chest-height Pallof photographs. Refined twist side placement, rebuilt Pallof camera to show perpendicular force/press directions, corrected cable-machine plate counts. Awaiting approval; no runtime art or playback changes. Three-position twist requires extending the existing two-endpoint export/playback path when installed. Six flagged active exercises remain without redraws: tripod_knees_elbows, wall_walk, handstand, wall_handstand, box_jump, broad_jump.

User approved batch9. All four installed; exporter and sequence player now preserve/show all three Russian-twist positions, with centre as the still/Reduce Motion pose. Existing one/two-frame playback retained. Sequence behavior covered by deterministic component tests; native playback unverified.

## Final skills and jumps, batch 10, 2026-12-01

Review drafts for tripod_knees_elbows, wall_walk, handstand, wall_handstand, box_jump and broad_jump saved in batch10. Three static holds and three three-position sequences. Source photographs/diagrams inspected; exact wall-facing orientation, box landing and broad-jump landing references obtained. Wall-walk toe orientation edited. Jump translation edits left residual box/marker shifts: registration through consistent frame crops and played verification required before installation; jumps need forward-only sequence reset. No runtime assets changed. All active entries in the original flagged queue now have review drafts or selected shared art; three speed/depth entries retired without redraw. Earlier unapproved drafts and installation checks remain separate outstanding work.

### Handstand corrections approved and installed

Freestanding handstand rebuilt and wall-handstand head inverted in batch10 v2; user approved both. Updated canonical PNGs and static runtime WebPs only. Other batch10 drafts remain awaiting review.

Batch10 remaining four approved and installed: tripod knees-to-elbows (one pose), wall walk (three poses), box/broad jumps (three poses each). Jump fixed features aligned using extraction padding; jumps now restart after landing rather than playing backward. Sequence tests pass; exported frames inspected. Native playback unverified. Earlier batches still have uninstalled candidates.

Closed earlier installation omission: approved db_fly-v2 installed into canonical source PNGs and runtime WebPs. The 24-image review gallery records the pending list before this installation; 23 remain uninstalled.

## Original redraw queue installed

User approved all 24 gallery entries; db_fly had already been installed, and the remaining23 are now installed. Exported52 frames, including all8 Turkish-get-up stages. Corrected effort direction for decline bench, overhead dumbbell extension, bench dip, leg press and hack squat. Every active item in the original54-entry queue has shipped replacement/shared artwork (50 installed,4 retired). Retired exercises: reverse-fly machine, speed squat, speed deadlift and depth jump. Six sequence tests and TypeScript pass; all52 new exports decoded and contact sheets inspected. Native in-app visual/playback review remains unverified.

2026-12-02: reverse_fly_machine, speed_squat, speed_deadlift and depth_jump deleted outright (owner decision): their definitions, guides, pictures and lifts.json entries are gone. A save that still names one loads safely; any history for them is just no longer shown.

2026-12-02: drawn and approved by the owner: single_leg_glute_bridge (noor), kb_hip_thrust (kofi), side_lying_leg_raise (maeve), bw_bulgarian (dele).
