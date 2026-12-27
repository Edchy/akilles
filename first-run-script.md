# First run script

What a new phone is told before its first workout. The app reads `src/data/first-run.ts`, not this file. This file was last matched to it on 26 December 2026. Edit anything here, then tell Claude to put it in the app.

**How it plays in the app** (`src/components/onboarding.tsx`):

1. **Welcome.** One page. The longer clay film can be watched from here.
2. **The first five ideas below, as one film** of a little over a minute (`assets/video/first-run.mp4`). Each idea follows the last by itself; nothing has to be pressed. Skip is at the top.
3. **Your plan.** The three workouts as they will be, and which to start from: Simple or Advanced. Then Start.

The sixth idea, "One card at a time", is not in the film. The tour on the first workout says it on the real card (`src/components/tour.tsx`).

Each idea has:

- **Title**: the big heading.
- **On screen**: the few lines under it. Must make sense with the sound off.
- **Voice**: what the voice says. Written to be heard, so read it out loud.
- **Film**: what the film shows.

---

## 1. Every day

Min idé är att försöka få till att man går till gymmet varje dag. Det vanliga rådet är 3ggr/veckan, vilket också är bra. Men om man "tvingar" sig själv att gå varje dag så finns det inget utrymme för att förhandla med sig själv "jag går imorgon istället...". Genom att gå varje dag tvingar man sig själv att faktiskt börja tycka om det. Och det gör man också allt eftersom rutinen börjar sitta och man blir bekväm och även börjar se resultat. Det blir lika självklart som det mesta man gör på daglig basis. Och man mår alltid lika bra efteråt. 

Det handlar om att ta sig till gymmet, inte om att göra ett "killer pass" varje gång. 20 minuter? Super! Bara springa på bandet en stund? Yes kör! Fullt pass? Grymt! Lite yoga-övningar. Och det kommer komma dagar då man absolut inte kan gå och det är helt fine. Men viktigt är att försöka gå de dagar man känner sig trött och opepp. Om så bara för en liten stund.

**Title**

Every day.

**On screen**

Klay asks you to go to the gym every day. It doesn't have to be a full workout. Twenty minutes counts. So does only the treadmill, or only the stretch.

**Voice**

Aim to make the gym a daily habit. Some days you'll do a lot. Some days, almost nothing. Both count. What matters is that you went.

**Film**

A week of seven circles, each filled in a day's colour as the voice goes; then the week slides on into the next.

---

## 2. Push, pull, legs

Hur tränar man varje dag och samtidigt får återhämtning? Idén är inte ny, det handlar om att träna olika muskelgrupper olika dagar vilket ger tid för återhämtning. Detta genom att dela upp övningarna efter några av männinskans grundrörelser på tre olika dagar. dag 1 handlar om att trycka bort saker, tänk efter vilka muskler du behöver för det. tryck något uppåt - axlar. tryck något framåt - bröst. och armarnas triceps hjälper till. dag 2 handlar om att dra saker till dig, här är det ryggen och armarnas biceps som får jobba. dag 3 handlar om benen och här finns det två huvudsakliga rörelser - squat och hinge.

**Title**

Push. Pull. Legs.

**On screen**

Each day trains different muscles, so the others get to rest. Push is chest, shoulders and triceps. Pull is back and biceps. Legs is squats and hip hinges. Then it starts over.

**Voice**

Every day works because each day is different. Day one, you push. Day two, you pull. Day three, legs. While one muscle group works, the others get some rest. Then it starts over.

**Film**

The three shapes: each day takes the whole page in its colour and does its move, then they take turns.

---

## 3. The plan is yours

**Title**

The plan is yours.

**On screen**

Move a workout, pause one, change what's in it, or add your own. You can make another plan too, and switch between them whenever you like.

**Voice**

This plan is yours. Move a day. Pause one. Change what's in it. Add your own workouts to the turn. Or make another plan, and switch whenever you like.

**Film**

The three days stack up as cards: one moved, one paused and grey, one changed, a new one added, the turn running down them; then a second plan beside the first.

---

## 4. Less weight

Feel the muscle. Focus on it. Imagine that you are that muscle. 
The goal should not be to move up in weights fast. The goal is to own a weight and then move on. You own it when you control it 100%.

**Title**

Stronger, with less weight.

**On screen**

Use a weight you can control completely: two seconds down, a one-second pause, and up without swinging. When you control every rep, the weight goes up.

**Voice**

It's not about how much you lift. It's about control. No swinging. No momentum. Lift lighter. Focus on form. Get stronger. Stay injury-free.

**Film**

A weight on a track: too big and heaved, then swung, then small and gliding between two guides, and growing.

---

## 5. Move well

You should be able to slip on the ice when you are 75 and not break every bone in your body. You should be able to squat down in the forest to take a dump without falling over. You should be able to get up from the couch at 40 without waking everyone due to all the moaning noices, knee quirks, farts etc [standard meme that older people make lots of sounds when getting up from places due to them being stiff and stuff].

**Title**

Move well.

**On screen**

Klay is also about moving well. Every workout starts with easy cardio and mobility, and ends with a stretch.

**Voice**

Getting in shape isn't only lifting. It's also moving well. So every workout opens with mobility, and ends with a stretch. And one day, you'll get up from the couch without the soundtrack.

**Film**

A stiff line that learns to flow; a workout with mobility at both ends; someone getting up from a couch, with the groan, the knees and the rest.

---

## 6. One card at a time

*Not in the film since 17 December 2026. The first workout's tour says this on the real card. The words below are kept in case the film is wanted again; they still say "circle", and a set on the card is a number you press now.*

**Title**

One card at a time.

**On screen**

Each exercise is a card, and you see one card at a time. One thing on the screen, so all your focus goes to doing it well. Tap a circle after each set. Did fewer reps than the number? Tap again until it shows what you did. Then swipe to the next card.

**Voice**

In Klay, every exercise is a card, and you only ever see one. That's on purpose. One thing on the screen means one thing on your mind: this exercise, done as well as you can do it. Not the next one, not the whole list. After every set, tap a circle. If you did fewer reps than the number says, tap it again until it shows what you actually did. That isn't failing. It means you counted honestly, and Klay uses it to set next time. Done with a card? Swipe to the next one. And if there's a card you're not doing today, swipe past it. It just isn't counted.

**Film**

A real screen recording of one lift card: a circle tapped, tapped again to lower the number, the card swiped away.
