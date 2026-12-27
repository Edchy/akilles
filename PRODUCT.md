# Product

<!-- impeccable:product-schema 1 -->

## Platform

ios

## Users

Right now: one person, the author, training in a commercial gym with an iPhone in hand between sets. The app is also meant to grow into a product for people who want to train but struggle to start and keep coming back. Design for the first user without closing the door on the second group. Teaching is in three parts. The first run is a welcome page and one film of a little over a minute in five ideas (every day; push, pull, legs; the plan is yours; stronger, with less weight; move well), ending on the plan itself, Simple or Advanced. A longer clay film about why to move at all is offered from the welcome page and again from Settings. Then tours on the real screens, the first time each comes up: the screen dims and one thing is explained at a time (Today's deck, Plan, the first card of a workout, the first lift, the first routine, the first combo), with one-time tips and finger hints for the rest. Nothing is asked about the person: no weight, sex or lifting history (dropped 14 December 2026). There is no marketing surface yet.

Situation of use: mid-session, heart rate up, sweaty hands, a glance at arm's length, often while walking between machines.

## Product Purpose

Open it and know exactly what to do. One exercise on screen at a time, with the weight and reps already decided, and the next session's numbers worked out from how this one went. Success means the user keeps coming back, not that they have a perfect program (the best program is the most effective one a person will keep doing).

## Positioning

The app decides and the user performs. It is not a logbook you have to fill in and not a program you have to plan. Progression is automatic, done per exercise and per rep range. Missed days create no debt: the cycle only moves forward when you actually train.

Today shows the workouts as a deck with the next one on top and Start along its foot, even after training earlier that day. Finishing advances the cycle; it does not turn Today into a completion screen. To train a different workout today, swipe the deck: Start trains the card on top and makes it the next in turn, and swiping alone changes nothing and asks nothing. A plan with only one workout has nothing to swipe to. A workout in progress is the only card, with Continue and End. Workouts follow a rotation, not calendar dates. (Until late December 2026 Today had Skip and Undo buttons.)

## Philosophy: Own the Weight

**Train movements for life.** Klay is a movement app: stand up, squat down,
lift something from the floor, push, pull, step and carry. Recommended workouts
start with a few useful movements that involve several joints and muscles.
Single-leg work and trunk stability belong alongside squats, hinges and presses.
The aim is capability in everyday life, not a separate exercise for every muscle.

**Accessories are the seasoning.** Curls, pushdowns and isolation machines stay in
the library and can fill a particular need. They do not dominate our defaults.
An accessible machine or pushdown is a valid beginner option; dips and pull-ups
are progressions to earn or assist, not mandatory starting points. Choose an
exercise someone can perform well rather than treating complexity as quality.

**Control is specific to the movement.** For controlled strength work, lower
smoothly, avoid using a bounce or body swing to move the load, and use a brief
pause at a clearly described, stable position. Feel and control the working
muscles without forcing a range or joint position. That position is not always
the anatomical point of greatest tension; neither a squeeze nor soreness proves
effectiveness. Pause duration is our coaching approach, not a universal scientific
claim. Breathe throughout manageable efforts. Running uses natural arm swing;
rowing uses rhythm; kettlebell swings deliberately use hip-driven momentum.
Those movements must never inherit a slow-lifting or static-pause instruction.

**Teach the exercise, not the session.** Guides explain setup, execution, control
and a documented mistake in plain words. Workout targets, intervals and changes
of pace belong to the workout. Every new or substantively rewritten guide needs
traceable primary technique references, including support for its Watch out text.
We do not invent a "most common" mistake or imply a frequency ranking without
evidence. Source checking is separate from qualified professional review, and
neither guarantees that an exercise is appropriate or injury-free for everyone.

Leave the ego at the door. Klay is the opposite of the typical gym-bro app, and it wants gym bros anyway.

> Most gym apps count how much you lift. Klay counts how much you own. A rep counts when you lower it slowly, hold it where it's hardest, and lift it without a swing. When a lift climbs, it reloads: back down the ladder and up again, slower. Lighter today is how you get heavier for good.

- **A rep counts when it is owned:** lowered under control, held where it is hardest, no swing and no bounce. Progression runs entirely on the reps you log, so honest counting is the form check. Progress slows to the speed of your form without another rule.
- **Go light.** Weights start with two reps to spare. Light and controlled is praised over heavy and sloppy.
- **Harder without heavier.** Where nothing can be added — a hanging leg raise, a push-up — the step up is a longer hold at the hardest point, a second at a time up to five. Owning the position is the progress.
- **Reload as you climb.** After two steps up, a lift climbs the same weight again before the next. Progress calls it, never the calendar. Today's card lists every card of the workout one line each, lifts with their weight; a weight that changed since last time is in full ink. The lift card said what would change when the last session ended. Time away does not change weights in the normal Today flow.
- **Reps before weight.** One completed attempt short of target repeats unchanged (far short, under 80% of the reps due, steps back at once). Two lower the reps one step at the same weight; only at the bottom of the range does the weight decrease. Skipped or unfinished work never counts as a miss. Reductions use the weights available; if none is lighter, a suitable alternative fills the slot or it sits out.
- **Make control the flex.** Reloads, honest short counts and slow reps are what Klay praises. Momentum and ego are what it teases. The only pitch that reaches gym bros is control as the harder, more impressive thing, so say it in their language: "lighter is the flex", "owned, not borrowed".

## The Core (November 2026)

Klay is being cut back to its core and rebuilt from it. What was put away is in the git tag `full-app-2026-11-13` (`git checkout full-app-2026-11-13` shows the app as it was).

- **Move every day.** The aim is that everyone trains every day, not three times a week: the hard thing done daily until it is not so hard. A day can be small — twenty minutes of cardio and a stretch — but there is always something for today, and Klay has it worked out. Start small, build up, drop back a little, build up again.
- **Two people.** Someone who has trained for years and never stayed consistent, and someone anxious about the gym who doesn't know where to go or what to do. Both get the same app: everything decided, easy to change, never a reason to feel ashamed.
- **Make a light weight feel heavy.** That is the skill. Every lift's instructions say how to breathe, how fast to move, and where to pause.
- **Never wait.** A card you swipe past is not a miss and can be swiped back to at any point in the workout, so a taken bench costs nothing. Swapping the exercise, for today or from now on, is the other way round it.
- **The one that gets done.** The stretch, the cardio, the whole day: what is easy enough to do beats what is best on paper.
- **Start small; the plan is yours.** A new plan is Push, Pull, Legs: Simple is three lifts each, easy cardio and mobility to open and a stretch to close; Advanced is five or six lifts. It is picked by seeing it, at the end of the first run. The plan changes only when its owner changes it: nothing is added and nothing is suggested. (Until 17 December 2026 a plan grew by itself after three weeks of showing up, one step at a time, with Keep it or Not yet. A suggestion cannot know what someone has already swapped in, so it was dropped. A plan that grew that way keeps what it grew. See `src/data/growth.ts`.)
- **Paused, for when life changes.** Plan is one list of workouts in turn. A paused workout stays where it stands, greyed, and waits exactly as it was. Away from the gym, pause what you can't do there and add a workout you can; back home, resume them. Weights belong to exercises, so nothing is lost either way. For a bigger change there are plans: tap the plan's name on Plan to use another, make one (a copy, Home, or empty) or set a plan's equipment. The plan you leave waits as it was. (Loops, an earlier second set of workouts to switch to, were scrapped on 16 November 2026 as too hard to understand; plans are the simpler form that came back in December.)
- **Plans, made simple (27 December 2026).** Back to the core: a plan, its workouts in turn, and reps and weights that move by themselves. The plan's name still opens your plans, and New plan is one tap: a copy, Simple, Advanced or Empty. Nothing is asked about where you train or what with: the Home plans and setting a plan's equipment are out of the app (their logic is kept; a plan that already has equipment keeps its Equipment row). The same day: a weight step is learned only after the same jump is made three times running, not once, and an easy week is offered only after twelve weeks with real workouts on at least four days in every one. Warm-up sets (lighter rounds worked out from a lift's weight) were taken out altogether. Carries are a minute every set, and only the weight goes up. A hold's range is set in seconds in the workout's editor, from 20 seconds to three minutes (a plank, a hollow hold); holds with a ladder of their own (a dead hang, an L-sit) keep it. A lift or hold that has reached its top says so on its card, with the way on: raise it on Plan, or swap it.
- **One plan to start on (27 December 2026).** No Simple or Advanced: the first run ends on the one plan everyone gets (the one the code calls advanced, five or six lifts a day), and it is called Gym Plan One. The list of plans shows Gym Plan One and the plans you made; Klay's own other plans (Kettlebell Flow, Glutes at home) are no longer listed. New plan offers a copy or Empty. The first-run film, its voice and the tours still speak of the old choices and are to be remade.
- **The plans drawer, one ruled list (27 December 2026).** Your plans are lines on one label, not blocks: a tick for the plan in use, a ring for the rest, the name big, and each plan's workouts as stripes in their own colours. A tap on a plan uses it and closes the drawer (it took a second page and a button); the ⋯ at a line's end holds Rename and Delete, and a swipe still deletes. New plan is a page of its own: the name first, big, on a line of ink, then two short lines on what several plans are for. A new plan starts empty and is used at once. Chosen from a board (`.impeccable/mocks/plans-drawer-2026-12-27`), as a trial.
- **Kinds of card.** Besides a plain lift there are ladders (an exercise climbed to one level at a time, such as the pull-up, placed by a question on the card) and combos (several exercises back to back at one weight, logged as one set). Both are built from ordinary exercises.
- **Still to design:** the ladder of day sizes, a core of the best exercises in place of the long catalogue, making an exercise of your own (taken out for now), Ask Klay (a placeholder on Plan: say what you want and Klay shows the change it would make), and goals in a simpler form. Ideas further out are in `FUTURE.md`.

## Operating Context

- Three tabs: **Today** (the workouts as a deck, the next on top), **Plan** (the plan's workouts in turn, and its plans), and **You** (this week, then Exercises, History and Settings, then your results). The tabs are icons in a floating glass bar. Main screens change through the tabs, not horizontal swipes.
- Plan's workout rows are dragged to reorder and swiped left for Pause/Resume and Delete; both are also at the foot of the workout's editor. Deletion keeps training history and offers Undo; the final workout and an active session's workout are protected. Add a workout asks what kind (Push, Pull, Legs, Full body, Bodyweight, Build your own) and arrives filled for it, or copies an existing workout. The editor is the workout's own card in three blocks: Warm-up and mobility, Lifts, Cool-down and stretch.
- The workout is a deck of coloured cards, one on screen: the exercise name and the weight lead each card. Each set is a number that is the button: tap it to log it, tap again to count down. A tap on the card turns it over to how it is done. A lift Klay is still learning asks how it felt.
- One kilometre on the treadmill (five minutes on the rower on Pull) opens each session. After it comes Quick daily, about three minutes of the best moves from Daily (the full ten-minute routine to get limber), then the day's mobility (the shoulders on a push day), and the everyday stretch's deep holds end it. Cardio can use equipment, happen outdoors, or be bodyweight work. Choose a distance and log your time, or choose a time and log your distance or reps. The cardio card has the same title and ⋯ menu as a lift's; its target can be typed over for today, and there is one result to enter; time accepts 5:30 or 530. Notes sit beneath the exercise name and are edited by tapping them; only an absent note gets an Add a note menu action. The kind of target (distance or time) and cardio replacements are set in the workout's editor and apply to future workouts. Each exact target and mode keeps separate records. Last time is the main comparison; Fastest (or Furthest for a time target) is the separate goal to beat. Today's result is never prefilled from either. Any block of a workout can be emptied. A routine is one card with a clay picture and a guide for every move; once started it runs itself from the first move to the last. Routines are edited from Exercises or from a workout's row, and a change reaches every workout using that routine.
- The bottom bar, mounted once, carries only the tabs. It is put away in a workout and in the editors. In a workout a swipe moves on or back, and the track at the top opens the list of every card, with Leave for now.
- Three appearances in Settings: Original, Black and White (see DESIGN.md).
- It ships to the phone through Expo Go and EAS Update, and as a web build (`npm run deploy-web`) that people can add to their Home Screen: the web version is how others try Klay for now (owner decision, 24 November 2026: the App Store later, only if people want it). There is no standalone build and no paid Apple developer account.

## Capabilities and Constraints

- Expo SDK 57 / React Native 0.86, expo-router, running in Expo Go. Native modules are limited to what Expo Go bundles, so custom fonts have to load through `expo-font` / `@expo-google-fonts/*` (Barlow Condensed and Instrument Serif are the two loaded) and icons are SVG paths.
- The theme tokens live in `src/constants/theme.ts`. Styles are inline objects, with no styling library.
- All state stays on the device (AsyncStorage). Backup and restore work through a file.
- The program the user must never lose lives in code defaults (`src/data/split.ts`, `src/data/exercises.ts`).

## Brand Commitments

- The app name is **Klay**, with the line **"Klay. Get in shape."** It is followed by who it is for, **"The gym app for people who quit gym apps."**, and why it works, **"No plan to make. No days to make up."** (owner decision, 16 December 2026, replacing "The gym app that shows you what to do", which every competitor now says). The quitters line suits the web page, the store and posts; the welcome page speaks to someone who has never used a gym app, so it does not lead with it. The figure in the stretch pictures is a little clay fellow, and that is the idea: you are shaped slowly, by hand, a little every day — go light, own the weight, show up. Every other gym app is called heavy, strong or big; this one is soft clay that gets shaped. Never say "lift less" to users: it sounds like training fewer days, and Klay wants you there every day. Only the weight is ever less. It was called Akilles, then Humbell, then Humble Training before (renamed to Klay 2026-11-18). The Expo project, slug and scheme became "klay" on 2026-11-19 (nobody had training saved yet); the storage keys (`achilles/state`) keep the old name.
- Two voices. **Instructions and facts** are plain and direct: what to do, what happens next time, in full sentences. **Klay itself** talks back: cheeky, blunt, a bit harsh — about the lifting, never about the person. It teases momentum, swinging and ego, never a small number. It respects an honest short count, doesn't call anyone weak, and doesn't guilt anyone for skipping. A quip is always paired with the plain fact, so nothing important lives only in the joke. Lines live in `src/data/voice.ts`.
- The product promise: "Open the app. Do the next useful thing. Leave before you hate it."

## Evidence on Hand

No users other than the author, and no testimonials, metrics or press. None should be invented.

## Product Principles

1. The screen shows the next thing to do and nothing else. Remove options before adding toggles.
2. Big, stable targets. Nothing shifts under a thumb, and controls are sized for a glance mid-set.
3. The app does the arithmetic. The user only sees an instruction and one number to beat.
4. No guilt: a short session is a complete session, and skipping is always one tap and never punished.
5. Own the weight. Control beats load: the app slows progress on purpose, says why, and never rewards a heavier number for its own sake.
6. Clear to anyone. An 80-year-old opening the app for the first time should understand exactly what is going on. Plain words in full sentences, a heading that says what it means rather than a slogan, and no gym word (rep, set, reload) left unexplained where someone new meets it.
7. Simple is the product. Klay is the answer to gym apps that are far too cluttered, and that is its reason to exist. Every new feature has to stay minimal, clean and intuitive and add no cognitive load: one smart default beats a setting, one quiet line beats a new screen, and an option that doesn't change what Klay builds gets cut. Grow by filling real gaps, never by adding more for its own sake.

## Accessibility & Inclusion

The app is used in bright gyms and at arm's length: text must be highly legible with strong contrast, and touch targets should be well above 44pt (the bottom bar is 64pt).

A swap asks whether it is for today or from now on. Cardio's kind of target is set in the workout's editor; its length can be typed over on the card for today. Treadmill defaults to a distance of 1 km, scored by the time you enter. Selecting Time in Plan starts at five minutes. Strength and cardio notes are shared per exercise across all workouts, including notes edited during training. Notes remember machine settings and technique for next time. Other lasting workout edits belong in Plan. Logged results continue to drive automatic progression.

- Exercises (opened from You, and the same browser when adding to a workout) searches every built-in exercise by name, muscle or equipment. With nothing chosen it is one list, A to Z. It narrows by chips (Ladder, Combo, Routine, and kinds of activity such as Strength, Yoga or Calisthenics), by six tabs (Push, Pull, Legs, Core, Cardio, Mobility; hinges are under Legs and carries under Core) and by equipment chips (Barbell, Dumbbell, Kettlebell, Machine, Bodyweight). Variations remain individual exercises selected in one tap, with independent weights, progression, history and notes. Push means pressing (chest, shoulders and triceps); Pull means pulling (back and biceps). Cardio targets are read-only here and edited in a workout. Notes remain shared for every exercise. (The dropdown filters for Movement, Body area and Muscle, and the Hinge and Carry groups, were removed in December 2026.)
- Strength uses one working weight per exercise across workouts and rep ranges. Rep ladders remain range-specific; a stale range restarts at its bottom when the shared weight changes. A manual session weight carries forward only after actual sets are logged and the session finishes; untrained edits never change history.
- A routine's card has arrows for the previous and the next move, and Finish on the last. A side cut short or left early is recorded as skipped, never as performed.
- Blank workouts start empty. No arbitrary exercise limit: a compact progress track shows up to ten marks around the current card; the expanded overview lists every card in rows of 52 to 60 points, which close up to fit, and keeps Leave for now outside the list. Active workout rows use stronger family colours; paused rows use a neutral background.

- Cardio in Exercises shows every built-in and custom cardio exercise in one list. Built-ins cannot be hidden; only custom cardio can be deleted. Workout cardio pickers show the same full pool, and explicitly choosing a previously hidden exercise makes it available again without changing saved records.


## Related exercises and first-use weights

Exercise relationships use explicit built-in IDs, never editable names. Close equipment alternatives can inform a new exercise through the existing per-exercise load ratios; broader relatives inform a bounded adjustment of its starting estimate. Related evidence takes precedence over unrelated upper- or lower-body history. Machines and materially different variants are weaker relatives, not identical lifts. Estimates are product heuristics, not validated strength conversions or maximum-lift predictions.

A trained exercise keeps its own weight and rep ladder. A manual weight wins over every estimate. Built-in starting placeholders are fallbacks, so they do not prevent a new exercise learning from related training; explicit custom starting weights are preserved. New variations still ask how their first session felt. Recorded performed weights, when available, inform other exercises rather than an unperformed next-session increase. Custom names do not silently acquire relationships.
