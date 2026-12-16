# Klay

**Klay. Get in shape.** The gym app for people who quit gym apps. No plan
to make. No days to make up.

A workout app with one job: open it and know exactly what to do.

No planning, no picking, no thinking. One exercise on screen at a time with the
weight and reps already decided.

**Own the weight.** Most gym apps count how much you lift. Klay counts how
much you own. A rep counts when you lower it under control, hold it where it is
hardest, and lift it without a swing or a bounce — so start lighter than your
ego wants and log only the reps you owned. Progress is slow on purpose: every
lift [goes round again](#reloads) as it climbs, so form keeps up with the
number.

Product direction lives in [PRODUCT.md](./PRODUCT.md), the look in
[DESIGN.md](./DESIGN.md), the exercise library's rules in
[EXERCISE_LIBRARY.md](./EXERCISE_LIBRARY.md), and ideas for later in
[FUTURE.md](./FUTURE.md).

## Run

```bash
npm install
npm start            # Expo Go on the phone
npm run start:dev    # every workout runs only its first two exercises
npm test             # node --test tests/*.cjs
npm run typecheck
npm run deploy-web   # the web build, which is how people try Klay for now
```

## How it works

**The loop** — workouts take turns, top to bottom and round again. It moves on
*when you train*, not when the calendar moves: miss a day and you pick up at
the next workout. There is no debt and nothing to make up.

**A new phone starts small.** The first launch is one short flow: a welcome
page (with the one-minute film if you ask for it), how much you have lifted,
your weight and sex, how many push-ups, whether Klay should talk to you, then
Start. Every question can be declined; the answers only set the first weights
and stay on the phone. There is no question about days a week: the loop
doesn't care.

Everyone starts on **Push, Pull, Legs** with three lifts each, about forty
minutes:

| | | Starts with | Grows to add |
|---|---|---|---|
| 1 | **Push** · chest, shoulders | DB bench · DB shoulder press · push-up | dips · dead bug |
| 2 | **Pull** · back, arms | pull-up · lat pulldown · seated cable row | one-arm DB row · plank |
| 3 | **Legs** · legs, hips | goblet squat · DB Romanian deadlift · split squat | farmer's carry · plank |

Every lift climbs **6 → 8 → 10** reps, then the weight goes up. Small muscles
(triceps, biceps, shoulders, calves and core) climb **10 → 12 → 14**, since
they do their best work on ten reps or more. Lifts get three sets, abs two.
The picks are ones a first-timer can lower slowly and lift without swinging
from the first day: dumbbells, cables and machines, with harder versions one
swap away. The program lives in `src/data/split.ts`.

**The plan grows by showing up** (`src/data/growth.ts`). After three weeks of
coming most days (twelve workouts in 21 days), the plan takes a bit more by
itself, one step at a time: a fourth lift each day and later a fifth, five
easy minutes of cardio to finish as well as start, and the Yoga flow in place
of the everyday stretch. Next up says what changed, with **Keep it** or **Not
yet**. Growth stops at five lifts and cardio at both ends; past that, the
weights do the growing. It only touches Klay's own Push, Pull and Legs, never
a workout you made or paused, and a slot you took out is never put back.

Other plans to start from are under Profile → Plans (`src/data/plans.ts`):
*Push, pull, legs, advanced* (three bigger workouts with dumbbells and
kettlebells), *Kettlebell Flow* (one short kettlebell workout, light enough
for every day) and *Glutes at home* (one workout for the glutes with a
kettlebell and your own weight: swing, goblet squat, split squat, one-leg
deadlift, glute bridge and side-lying leg raise, no cardio; the single-leg
bridge, KB hip thrust and bodyweight Bulgarian split squat are its harder
swaps).

**A workout, in order:**

1. **Cardio to open:** five easy minutes, on the rower on Pull and the
   treadmill otherwise. Choose a distance and log your time, or a time and
   log your distance.
2. **Quick daily:** three minutes of the best moves from Daily, the
   ten-minute routine to get limber.
3. **The day's mobility:** the shoulders before pressing, the lats and upper
   back before pulling, the hips and ankles before squatting.
4. **The lifts**, one card each.
5. **The everyday stretch:** couch stretch, pigeon, frog, seated hamstring
   and a seated twist, while you are warm.

Routines run as a deck of cards, one per move and one per side where a move
has two: the picture, the name and a countdown. One big button starts,
pauses and moves on; a voice talks you through it, if you said yes to the
voice. Nothing in a routine is logged.

**Slots, not fixed exercises.** Each workout is a list of *slots*
("Horizontal press", "Vertical pull") and a slot offers every exercise of its
movement type, so the muscles trained stay the same however you fill it.
**Swap for today**, in a card's **⋯** menu, is for this session only: the
machine is taken today, so next time the usual exercise comes back. To change
what a slot uses for good, change it in Plan. A lift you skip with **Later**
comes back after the others, so a taken bench costs nothing.

**Progression follows the exercise, not the slot.** Swap bench for dumbbell
bench and you get dumbbell bench's own weight and ladder; swap back weeks
later and bench resumes where it left off. An exercise in two workouts is one
ladder at one weight, so both days move it along.

**Warm-up sets** come before the first lift of each muscle group: up to three
ramping sets at 40/60/80% of the working weight, for 10/6/3 reps
(`src/lib/warmup.ts`). They are never logged. Bodyweight and timed movements,
and weights too light to ramp, get none.

**How to do it**, in every card's ⋯ menu, opens the picture, setup, the
steps, how to own it (where to pause, what to slow down) and the one mistake
to watch for. Guides live in `src/data/guides.ts` and
`src/data/reviewed-guides.ts`; see EXERCISE_LIBRARY.md for how they are
checked against sources.

**Notes to yourself** sit under the exercise name: the seat height, which
grip, the treadmill's speed. One note per exercise, shown in every workout
that uses it, edited by tapping it. **Add a note** is in the ⋯ menu when
there is none.

**Pictures** are clay, for every lift, machine and stretch: Klay and a cast
of eight people (`art/clay/cast.json`), one fixed person per exercise, drawn
by `art/clay.mjs` and exported to `assets/clay` as WebP by
`art/clay-export.mjs`. A lift is a short sequence of poses cut between at
lifting pace; a stretch is one picture for a hold or two that swap with the
breath. Pictures in routines can be hidden in Settings. An exercise you added
yourself shows a placeholder. There are no stock photos.

**The voice.** Klay can talk you through a workout: routines, the reminders
arriving on a lift, and a line after a lift's last set. The lines are in
`src/data/spoken.ts`, recorded once with ElevenLabs by `npm run voice-lines`
into `assets/voice`. A line with no recording is a chime instead. Settings
has the voice, chimes only, or silent.

## Logging and progression

**Logging a set** — one circle per set. Tap it and it fills at the target reps;
tap again and it counts down if you got fewer — and a rep you swung, bounced or
cut short is one you got fewer of. Tap past 1 and it clears. Hold a circle to
put it straight back to the target.

```
( 8 )( 8 )(  )      tap        ( 8 )( 8 )( 8 )
( 8 )( 8 )( 8 )     tap tap    ( 8 )( 8 )( 7 )   ← short
```

The weight is an input. Type into it or use −/+ to step by one increment.
A small clock counts up from your last set, with no target and no alarm: how
long to rest is yours to judge.

**Progression** — the reps decide it; nothing is asked
(`src/lib/progression.ts`):

| | |
|---|---|
| every set on target | climb the rep ladder — 6 → 8 → 10 |
| on target at the top | the next weight up, back to the bottom rung |
| …after two steps up | go round again: same weight, back one rung, the top climbed again |
| short of target | repeat it exactly |
| short twice in a row | same weight, one rung down; on the bottom rung, the weight down a step |

The top of the ladder is the top: topping out adds the next weight there is,
however big the step. **An unfinished exercise is not a miss**: leave with
sets still empty and it simply repeats, since running out of time says nothing
about the weight. The line under the circles says where today's number came
from, how to own the next set, and once every circle is filled, what happens
next time.

<a id="reloads"></a>**Going round again.** Two steps up, then the lift climbs
the same weight again before the next: on 20 kg dumbbells that is 20 → 22.5 →
25, then 25 × 8 and 25 × 10 once more, then 27.5. It is called by progress,
never by the calendar, and counted in steps rather than kilograms, so it means
the same on a dumbbell, a machine stack or a kettlebell. It is a hit, not a
setback, and Klay treats it as one. (In code and older notes this is a
*reload*; the app no longer uses the word.)

Time away changes nothing: a lift comes back at the weight it left. (The
layoff rule in `progression.ts`, easing a weight back after three weeks away,
is no longer offered anywhere in the app.)

**Rep ranges.** Every target is on even steps: 4 to 14, never an 11 or a 13.
Slots start on 6–10; a range can be changed in Plan, within 6–12. Each
exercise keeps one working weight across workouts and ranges; a stale range
restarts at its bottom when the shared weight changes.

**Dumbbell weights are per hand** — the number written on the thing you pick
up — and said that way on the card.

**Bodyweight movements go negative.** Pull-ups, chin-ups and dips can be done
on an assist machine, so their weight runs below zero:

```
−30 kg assist   →   Bodyweight   →   +10 kg added
```

**Bodyweight movements you cannot load progress by holding.** On a push-up or
a hanging leg raise the number is **seconds held at the hardest point of every
rep**, one more second each time it tops out, up to five.

**Timed holds count real seconds:** a plank climbs 30 → 40 → 50 seconds.

## Saving

**Nothing is committed to history until the workout ends.** Circle taps,
weight edits and skips all live on the session, so you can go back to any
card and change what you logged. Ending before you have trained anything
cancels: the same workout stays next.

**A workout in progress survives until the end of the day it was started.**
Close the app mid-session and Next up offers to continue it. Open the app on a
later day and the session is closed out as if you had ended it: what you
trained counts and the loop moves on.

**A skip records nothing** — the weight and ladder come back next time exactly
as they were.

**Your training is saved on the device**: AsyncStorage, under `achilles/state`
(the app's old name), written after every change. It is one small JSON blob.
It is lost if the app's data is cleared or the app is uninstalled, unless you
saved a backup (Profile → Settings → Backup & restore). There is no sync yet;
see FUTURE.md.

**Test mode** (Profile → Settings → Test mode) is a second, separate save for
trying things out: while it is on, your real training is neither read nor
written, and a navy strip across the top of every screen says so, with
**Leave** beside it. Start it like a new phone or with a copy of your
training. Backup is off while it is on.

## Screens

Three tabs, plus the workout itself, which takes over the screen. A bottom
bar, mounted once, carries the tabs or the workout's actions (Back, Leave,
Skip or Later).

| Tab | |
|---|---|
| **Next up** | The next workout and **Start**, or **Continue** and **End** while one is in progress. Skip moves on to the next workout without logging anything; Undo puts it back. |
| **Plan** | **Workouts**: the active ones, which take turns, and the paused ones, which wait exactly as they were. **Library**: every exercise, grouped by movement (Push, Pull, Legs, Hinge, Carry, Core), with filters for movement, body area, muscle and equipment, then cardio and mobility routines. |
| **Profile** | This week, your results (time under control, honest sets, workouts this month, lifts that came back stronger, records), then **History**, **Plans** and **Settings**. |

## Editing your training

Everything about the program is edited in **Plan**.

- **Workouts:** any number from one up; with one, it simply repeats. New
  workout starts blank or copies one you have. A row's actions pause, resume
  or delete it. Deleting keeps your training history and offers Undo; the last
  workout, and one in progress, cannot be deleted.
- **Inside a workout:** its exercises in order (drag to reorder), each with
  what it can be swapped for, its sets and its rep range; the cardio to open
  and close, its warm-up and its stretch, or none of them. Edits to a workout
  in progress take effect from its next run.
- **Exercises:** what a thing is, the same in every workout: its name, weight
  step and note. A built-in edited this way keeps its id and its history.
  Create your own with a name, equipment and what it counts as.
- **Routines:** add stretches, take them out, reorder, change a hold's time.
  A routine is shared by every workout that ends on it. An edited built-in can
  be put back as it was.

| What | Where |
|---|---|
| The starting program | `src/data/split.ts` |
| Other plans | `src/data/plans.ts`, `src/data/templates.ts` |
| How a plan grows | `src/data/growth.ts` |
| Exercises | `src/data/exercises.ts`, tags in `src/data/exercise-tags.ts` |
| Cardio, stretches and routines | `src/data/conditioning.ts` |
| Progression | `src/lib/progression.ts` |
| What Klay says | `src/data/voice.ts`, `src/data/spoken.ts` |
| The look | `src/constants/theme.ts`, DESIGN.md |

## Known gaps

- **Your training lives only on this phone.** No accounts and no sync yet;
  backup is a file you make yourself. See FUTURE.md.
- **Starting weights are estimates** from the onboarding answers and related
  lifts, unless you set one.
- Not every guide has been checked against sources yet: `npm run
  audit:exercises` lists what is left.
