# Future

Where Klay could go next, and the ideas to keep for later. Nothing here is
built or decided unless it says so. PRODUCT.md is what Klay is today; this is
what it might become. When an idea is built, move what it decided into
PRODUCT.md or the README and take it out of here.

First written 2 December 2026, from a conversation about how to position Klay
and get people to use and enjoy it.

## The bet

In five years, logging will be automatic (watch, camera, glasses) and every
gym app will have an AI that writes plans. Planning becomes cheap and the same
everywhere. What stays rare is getting people to show up, trust the app and
enjoy it, and Klay is already built for that: no debt, no shame, "lighter is
the flex", a character with a voice.

Positioning to test: **the gym app for people who quit gym apps.** Logbook
apps are for lifters who already train, AI planners are for optimisers, and
human coaching costs a lot more than an app. A warm coach that decides
everything, at app price, is a real gap.

The honest risk: no one but the author uses Klay yet. The biggest unknown is
not a feature but whether someone anxious about the gym is still coming back
in week three.

## Suggested order

1. Accounts and quiet cloud sync (below). They work in the web build too, so
   they don't have to wait for the App Store.
2. Ten to twenty real testers on the web beta, mostly people who are anxious
   about the gym. Watch who is still training after four weeks. (Owner
   decision, 24 November 2026: the web version is how people try Klay for
   now; the App Store comes later, only if people want it.)
3. A paid Apple developer account and a real build, once testers want it.
   It unlocks iCloud, HealthKit, Watch, widgets and Live Activities.
4. The how-do-you-feel check-in as buttons, then voice on top of it.
5. Tempo films for the fifteen or so exercises in the default plans.

## Your data, kept for you

Today everything lives in one AsyncStorage blob and backup is a file you
make yourself. That is fine for one person and loses a real user's training
the first time they change phones.

- **The phone stays the main copy.** Gyms have bad signal, and opening the
  app can never wait on a network. Write locally as now and sync in the
  background. One person trains on one phone at a time, so conflicts are rare
  and simple handling is enough.
- **No login before the first workout.** Start with an anonymous account.
  After the first finished session, offer "Keep your training safe" with Sign
  in with Apple, one tap.
- **Supabase** (Postgres, with Sign in with Apple) is the plain choice, and
  works in the web build as well as the app. A backend is needed anyway for
  AI voice, since API keys cannot ship inside the app.
- On the web, a Home Screen app's storage can be cleared by the browser,
  so sync matters even more there than on the phone.

## Say what you want: onboarding

Instead of building a plan, say what you want from training, in text or by
voice, and Klay shapes the plan from it.

- The broad wants: **look good, feel good, move a little, get more limber.**
  Someone can also say more: "bad knees, thirty minutes, the gym at work, I
  want to carry my kids without my back hurting."
- Klay stays opinionated whatever the answer. Someone who says "build muscle"
  still gets form before anything else: control, the pause, going light.
  The want changes what the plan holds, never how a rep is done.
- This is how workouts get created without anyone having to create one.
  Making the workout editor easier is not the goal; making it unnecessary is.

## Talk to the plan: during training

Voice for **adjusting** the decided plan, not for commanding it. It is the
natural way into things already on PRODUCT.md's "still to design" list.

| Someone says | What Klay does |
|---|---|
| "I'm tired today" | a smaller day (the ladder of day sizes) |
| "The bench is taken" | swap for today, or later |
| "Only dumbbells here" | train with the equipment at hand |
| "My shoulder feels off" | a swap that avoids pressing |
| "Let's lower this one" | the weight down one step |
| "I want to really focus on this one" | slower tempo, more of Klay talking (meaning to be confirmed) |

- **The AI only translates.** It turns speech into a small set of typed
  actions the app already supports. The progression engine stays exactly as
  it is, and the AI never touches the numbers. Every change shows what it did,
  with Undo.
- **Push to talk, not a wake word.** Gyms are loud. A text box uses the same
  path.
- **Prove it with buttons first.** A check-in on Start, *Tired · Normal ·
  Fresh*, before any voice code. If people use it, voice is a nicer way into
  something already proven.
- **The voice out matters more than the voice in, mid-set.** Klay counting the
  tempo in your ear ("down… two… three… hold… up") is worth more than hearing
  commands. The recorded lines (`npm run voice-lines`) are the start of it.

## Pictures that teach timing

Today each lift is two clay pictures, start and finish. Films with muscle
heat-maps are standard in fitness apps and expensive to make, so they would
not set Klay apart. What Klay is about is making a light weight feel heavy,
and nothing teaches that well yet.

- **Animate the clay figure at the real tempo:** three seconds down, the pause
  where it is hardest, then up, in time with the voice counting.
- **One "feel it here" glow on the figure,** not an anatomy chart.
- **About fifteen exercises first,** the ones in the default plans, not the
  whole catalogue (in line with "a core of the best exercises").
- Image-to-video models could fill in frames between the existing start and
  finish pictures. Keeping the clay character consistent is the hard part.

## Later: a tour of your gym

Walk round your gym with the camera on, filming or taking a few pictures, and
let AI work out what is there: the machines, racks, dumbbells up to what
weight, cables, benches. Klay then builds and swaps only with what you have.
It is the full version of "train with the equipment at hand", and a natural
next step after onboarding: say what you want, show where you train.

## Further out: smart glasses

Meta glasses or other smart glasses are probably where training goes. The
glasses see what you do and what is around you, so everything is recorded
without logging: the reps, the tempo, whether a rep was owned, which machine
you are on. Klay could count an honest rep itself and coach the pause in the
moment, through the speaker, with nothing in your hands.

Not for now. Worth keeping in mind so nothing built today closes that door:
the plan, the actions the voice uses and the progression engine should not
assume a hand on a phone.

## Open questions

- What does "I want to think about this very hard" mean in a workout: a focus
  mode, or something else?
- Free, paid, or a subscription, and what would someone pay for?
- What data, if any, is collected from testers, and how is consent asked?
