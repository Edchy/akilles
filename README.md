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

**A new phone is asked nothing about you.** The first launch is one flow
(`src/components/onboarding.tsx`): a welcome page, with the longer clay film
if you ask for it; then five ideas as one film of a little over a minute
(*Every day. Push. Pull. Legs. The plan is yours. Stronger, with less weight.
Move well.*, from `src/data/first-run.ts`); then **Your plan**, where you see
the three workouts and pick **Simple** or **Advanced**; then Start. Weights
start light, and each lift asks how its first sets felt, so the weights find
themselves. The voice is on from the start, with a mute button at the top of
every workout. On the first workout a tour points at one thing at a time on
the real card.

Everyone starts on **Push, Pull, Legs**. Simple is three lifts a day:

| | | Lifts |
|---|---|---|
| 1 | **Push** · chest, shoulders | DB bench press · DB shoulder press · push-up (as a ladder, at your level) |
| 2 | **Pull** · back, arms | lat pulldown · seated cable row · single-arm DB row |
| 3 | **Legs** · legs, hips | DB goblet squat · DB Romanian deadlift · DB split squat |

Advanced is the same three days with five or six lifts each, for dumbbells and
kettlebells. Every lift climbs **6 → 8 → 10** reps, then the weight goes up.
Small muscles (triceps, biceps, shoulders, calves and core) climb
**10 → 12 → 14**. Lifts get three sets, abs two. The picks are ones a
first-timer can lower slowly and lift without swinging: dumbbells, cables and
machines, with harder versions one swap away. The program lives in
`src/data/split.ts`.

**The plan is yours, and it only changes when you change it.** Until 17
December 2026 a plan grew by itself after three weeks of showing up; it no
longer does, and nothing is suggested. A plan that grew before then keeps what
it grew (`src/data/growth.ts`).

**Other plans** are on the Plan tab: tap the plan's name. *Kettlebell Flow*
(one short kettlebell workout, light enough for every day) and *Glutes at
home* (one workout with a kettlebell and your own weight) come with the app. A
new plan can be a copy of one you have, *Home* (two full-body workouts with no
equipment) or empty. The plan you leave waits as it was
(`src/data/plans.ts`, `src/components/plans-sheet.tsx`).

**A workout, in order:**

1. **Cardio to open:** one kilometre on the treadmill, timed, or five minutes
   on the rower on Pull. A block is a distance you log your time for, or a
   time you log your distance for.
2. **Quick daily:** about three minutes of the best moves from Daily, the
   ten-minute routine to get limber.
3. **The day's mobility:** the shoulders before pressing, the lats and upper
   back before pulling, the hips and ankles before squatting.
4. **The lifts**, one card each.
5. **The everyday stretch:** couch stretch, pigeon, frog, seated hamstring
   and a seated twist, while you are warm.

**A routine is one card** holding its moves as a small stack: the picture, the
name and a countdown. Start begins it, and each move follows the last by
itself; a move with two sides does the left, chimes, then the right. A voice
talks you through it unless the sound is off. A single mobility move can also
be added to a workout on its own. Nothing in a routine is logged.

**Swipe to move on.** A workout is a deck of cards. Swipe left for the next
card and right to go back, to any card, done or not. A card you swipe past is
not a miss: it comes back the same next time. The track at the top shows where
you are; tap it for the list of every card, with **Leave for now** under it.
The tab bar is put away while you train.

**Swap** is in a card's **⋯** menu. It opens one page with a search: similar
exercises first, then every exercise. Pick one and choose **Swap for today**
(the machine is taken) or **Swap from now on**.

**Progression follows the exercise, not the slot.** Swap bench for dumbbell
bench and you get dumbbell bench's own weight and ladder; swap back weeks
later and bench resumes where it left off.

**Ladders** (`src/data/chains.ts`) are exercises you climb to one level at a
time: a pull-up by way of a dead hang, a scapular pull-up and a slow lowering.
There are thirteen, from the push-up to the muscle-up. The first time one
comes up, the card asks a question or two to place you. Own a level and the
next workout puts you on the next one; an easier and a harder level are one
tap away on the card. The goal is also there as a plain exercise ("Pull-up"
beside "Pull-up ladder"), sharing its record with the last level.

**Combos** are several exercises done back to back with no rest, at one
weight, logged as one set: the *Three-way cable shoulder raise* (side raise,
front raise, rear fly) and the *DB biceps triple*. Each move is an exercise of
its own that can be added anywhere. A combo climbs 8 → 10 only: twelve of
three moves would be thirty-six in a row.

**How to.** Tap a card and it turns over (**How to** in the ⋯ menu does the
same). The back has the picture and two tabs: *Instructions* (the steps, how
to own it, and the one mistake to watch for) and *About it*. A combo's back
has a page for each move. Guides live in `src/data/guides.ts` and
`src/data/reviewed-guides.ts`; see EXERCISE_LIBRARY.md for how they are
checked against sources.

**Notes to yourself** sit under the exercise name: the seat height, which
grip, the treadmill's speed. One note per exercise, shown in every workout
that uses it, edited by tapping it. **Add a note** is in the ⋯ menu when
there is none.

**Pictures** are clay, for every lift, machine and stretch: a cast of eight
people (`art/clay/cast.json`), one fixed person per exercise, drawn by
`art/clay.mjs` and exported to `assets/clay` as WebP by
`art/clay-export.mjs`. A lift is a short sequence of poses cut between at
lifting pace; a stretch is one picture for a hold or two that swap with the
breath. Pictures in routines can be hidden in Settings. In Exercises and in a
preview, a guide can also carry a short video from YouTube that plays when
tapped (`src/data/videos.ts`).

**The voice.** Klay can talk you through a workout: routines, the reminders
arriving on a lift, and a line after a lift's last set. The lines are in
`src/data/spoken.ts`, recorded once with ElevenLabs by `npm run voice-lines`
into `assets/voice`. A line with no recording is a chime instead. Settings →
Sound has *Talk me through it*, *Just chimes* or *Silent*.

**The look.** Settings → Appearance has three themes: Original (each card in
the colour of its kind of exercise), Black and White (plain cards with a
stripe of that colour). See DESIGN.md.

## Logging and progression

**Logging a set** — each set is a big number, and the number is the button. It
starts as an outline showing the target. Tap it and it fills in: done, on
target. Tap again and it counts down one rep at a time if you got fewer, and
turns paler to show it was short — a rep you swung, bounced or cut short is
one you got fewer of. Past 1 it reads 0, a set not done; one more tap clears
it. Press and hold a number to clear it at once. Any set can be tapped, not
only the next.

```
8  8 [8]      tap        8  8  8
8  8  8       tap        8  8  7     ← short, drawn paler
```

Tap the weight to change it: type a number, or use the − and + that appear.
On dumbbells and kettlebells − and + walk the rack's real weights. A small
clock at the top of the workout counts up from your last set, with no target
and no alarm: how long to rest is yours to judge.

**A lift Klay is still learning asks how it felt**: *Too light*, *About
right* or *Too heavy*. Between sets the answer changes today's weight; once
every set is in, it sets next time's (by at most 10 kg either way).

**Progression** — after that, the reps decide it (`src/lib/progression.ts`):

| | |
|---|---|
| every set on target | climb the rep ladder — 6 → 8 → 10 |
| on target at the top | the next weight up, back to the bottom rung |
| …after two steps up | go round again: same weight, back one rung, the top climbed again |
| short of target | repeat it exactly |
| short twice in a row | same weight, one rung down; on the bottom rung, the weight down about a tenth |
| far short, even once (under 80% of the reps due) | step back straight away |

The top of the ladder is the top: topping out adds the next weight there is,
however big the step. **An unfinished exercise is not a miss**: leave with
sets still empty and it simply repeats, since running out of time says nothing
about the weight. The band at the foot of the card says where today's number
came from, how to own the next set, and once every set is in, what happens
next time.

<a id="reloads"></a>**Going round again.** Two steps up, then the lift climbs
the same weight again before the next: on 20 kg dumbbells that is 20 → 22.5 →
25, then 25 × 8 and 25 × 10 once more, then 27.5. It is called by progress,
never by the calendar, and counted in steps rather than kilograms, so it means
the same on a dumbbell, a machine stack or a kettlebell. It is a hit, not a
setback, and Klay treats it as one. (In code and older notes this is a
*reload*; the app no longer uses the word.)

**Lighter just today.** Lift less than you were due and the card asks:
*Lighter just today* or *Lighter from now on*. Just today leaves the lift's
weight where it was.

**The easy week.** After about three months of steady training, Today offers
an easy week: the same workouts at about 60% of your weights, a set fewer,
for seven days. Nothing lifted that week moves your numbers, and you can go
back to full weights at any time (`src/components/easy-week.tsx`).

Time away changes nothing: a lift comes back at the weight it left.

**Rep ranges.** Targets are on even steps. Slots start on 6–10; a range can be
changed in the workout's editor, within 6–12. A lift with a range of its own
stays inside it: 10–14 for small muscles, 8–10 for a combo. Each exercise
keeps one working weight across workouts and ranges; a stale range restarts
at its bottom when the shared weight changes.

**Dumbbell weights are per hand** — the number written on the thing you pick
up — and said that way on the card. A machine can be counted in its own
numbered steps instead of kilograms.

**Bodyweight movements go negative.** Pull-ups, chin-ups and dips can be done
on an assist machine, so their weight runs below zero:

```
−30 kg assist   →   Bodyweight   →   +10 kg added
```

**Bodyweight movements you cannot load progress by holding.** On a push-up or
a hanging leg raise the number is **seconds held at the hardest point of every
rep**, one more second each time it tops out, up to five.

**Timed holds count real seconds:** a plank climbs 30 → 40 → 50 seconds. Press
a number and its clock counts 3, 2, 1, then runs; it stops itself at the
target, or press again to stop and log what you held.

## Saving

**Nothing is committed to history until the workout ends.** Taps, weight edits
and skips all live on the session, so you can go back to any card and change
what you logged. Ending before you have trained anything cancels: the same
workout stays next.

**A workout in progress survives until the end of the day it was started.**
Close the app mid-session and Today offers **Continue** and **End**. Open the
app on a later day and the session is closed out as if you had ended it: what
you trained counts and the loop moves on.

**A skip changes nothing** — the weight and ladder come back next time exactly
as they were.

**The workout's time** starts at the first thing you log, not at Start, and
leaves out long gaps. It is on the end card, and it sets Today's "About N
min".

**Your training is saved on the device**: AsyncStorage, under `achilles/state`
(the app's old name), one small JSON blob written shortly after every change.
Once a day the phone also keeps a copy of its own, the last fourteen. It is
lost if the app's data is cleared or the app is uninstalled, unless you saved
a backup (You → Settings → Backup & restore, which also lists the earlier
copies). There is no sync yet; see FUTURE.md. The theme is saved apart from
training, under `klay.appearance`.

**Test mode** (You → Settings → Test mode; in Expo Go and development builds,
not on the published web version) is a second, separate save for trying
things out: while it is on, your real training is neither read nor written,
and a dark strip across the top of every screen says so, with **Leave** beside
it. Start it like a new phone or with a copy of your training. Backup is off
while it is on.

## Screens

Three tabs in a floating glass bar, shown as icons: **Today**, **Plan** and
**You**. The workout takes over the screen, and the bar is put away.

| Tab | |
|---|---|
| **Today** | The workouts as a deck, the next one on top: what it trains, about how long, and every card in it. **Start** trains the card on top. Swipe the deck to train a different one today; that one becomes next in turn. While a workout is under way: **Continue** and **End**. |
| **Plan** | The plan's name (tap it for your plans), then one list of its workouts in turn, paused ones greyed where they stand. Tap a workout to edit it. |
| **You** | This week, then **Exercises**, **History** and **Settings**, then your results: time under control, honest sets, workouts this month, lifts that came back stronger, records. |

**Exercises** is every exercise, A to Z until you narrow it: a search, chips
for Ladder, Combo, Routine and kinds of activity, tabs for Push, Pull, Legs,
Core, Cardio and Mobility, and equipment chips.

## Editing your training

- **Workouts** (Plan): drag a workout to reorder it; swipe it left to pause,
  resume or delete. Deleting keeps your training history and offers Undo; the
  last workout, and one in progress, cannot be deleted. **Add a workout** asks
  what kind (Push, Pull, Legs, Full body, Bodyweight or Build your own) and
  arrives filled with lifts for it, or copies one you have
  (`src/data/kinds.ts`).
- **Inside a workout:** its name, then three blocks: *Warm-up and mobility*,
  *Lifts*, *Cool-down and stretch*. Drag a row to move it, swipe it to remove
  it, tap it to change its sets, its rep range or the exercise. Add opens the
  same browser as Exercises.
- **Exercises** (You → Exercises): what a thing is, the same in every
  workout: its name, starting weight, weight step and note. A built-in edited
  this way keeps its id and its history. Making an exercise of your own is not
  in the app at the moment.
- **Routines** (the Routine chip in Exercises, or a routine's row in a
  workout): add moves, take them out, reorder, change a hold's time. A routine
  is one thing: a change reaches every workout that uses it. An edited
  built-in can be put back as it was.
- **Plans** (Plan, the plan's name): use another plan, make one, rename it,
  set its equipment, restore it or delete it.

| What | Where |
|---|---|
| The starting program | `src/data/split.ts`, `src/data/ready-plans.ts` |
| Other plans | `src/data/plans.ts` |
| Kinds of workout | `src/data/kinds.ts` |
| Exercises | `src/data/exercises.ts`, tags in `src/data/exercise-tags.ts` |
| Ladders | `src/data/chains.ts` |
| Cardio, stretches and routines | `src/data/conditioning.ts` |
| Progression | `src/lib/progression.ts` |
| The first run | `src/components/onboarding.tsx`, `src/data/first-run.ts` |
| What Klay says | `src/data/voice.ts`, `src/data/spoken.ts` |
| The session and what is saved | `src/store/session.ts`, `src/store/storage.ts` |
| The look | `src/constants/theme.ts`, `src/store/appearance.ts`, DESIGN.md |

## Known gaps

- **Your training lives only on this phone.** No accounts and no sync yet;
  backup is a file you make yourself. See FUTURE.md.
- **Starting weights are light guesses**, corrected by how each lift's first
  sets felt, unless you type one.
- **You cannot make an exercise of your own yet**, and **Ask Klay** on Plan is
  a placeholder that says it is not built.
- **The workout card's layout is still being decided** (see DESIGN.md, Cards).
- Not every guide has been checked against sources yet: `npm run
  audit:exercises` lists what is left.
