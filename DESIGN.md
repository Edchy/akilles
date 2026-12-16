---
name: "Klay"
description: "A strength-training app drawn in ink on clay colours. Flat, rounded cards in bright plasticine, one colour per kind of exercise, each with a line of dark ink round it, on a cool putty page."
colors:
  bg: "#EEF0F4"
  surface: "#E4E7EE"
  raised: "#DADEE7"
  line: "#D3D7E0"
  panel: "#F8F9FC"
  panel-edge: "#1C1D26"
  text: "#1C1D26"
  muted: "#545868"
  faint: "#545868"
  dim: "#646878"
  rise: "#1C1D26"
  rise-wash: "rgba(28, 29, 38, 0.06)"
  bend: "#1C1D26"
  danger: "#B42318"
  cloud: "#1C1D26"
  wash: "#1C1D26"
  ink: "#F8F9FC"
  white: "#FFFFFF"
  shade: "#000000"
  blank: "#F8F9FC"
  ground: "#EEF0F4"
  well: "#F8F9FC"
  picture-white: "#FAFAF8"
  clay-card-top: "#F9F9F7"
  clay-card-foot: "#E3E0D8"
  push-card: "#FF7A59"
  push-deep: "#E25A38"
  push-ink: "#1C1D26"
  pull-card: "#3D5BEB"
  pull-deep: "#2741C4"
  pull-ink: "#F7F8FC"
  legs-card: "#FFB547"
  legs-deep: "#E89A22"
  legs-ink: "#1C1D26"
  core-card: "#2B2D42"
  core-deep: "#FF7A59"
  core-ink: "#F7F8FC"
  cardio-card: "#3CCB8A"
  cardio-deep: "#24AE70"
  cardio-ink: "#1C1D26"
  mobility-card: "#B79CFF"
  mobility-deep: "#9C7BF2"
  mobility-ink: "#1C1D26"
  goal-card: "#FFB547"
  goal-deep: "#E89A22"
  goal-ink: "#1C1D26"
  full-card: "#3D5BEB"
  full-deep: "#2741C4"
  full-ink: "#F7F8FC"
typography:
  caption:
    fontFamily: "Rubik, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "19px"
  small:
    fontFamily: "Rubik, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "21px"
  body:
    fontFamily: "Rubik, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: "24px"
  lead:
    fontFamily: "Rubik, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: "27px"
  heading:
    fontFamily: "Rubik, sans-serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: "28px"
  title:
    fontFamily: "Rubik, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: "34px"
  display:
    fontFamily: "Rubik, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: "44px"
  hero:
    fontFamily: "Rubik, sans-serif"
    fontSize: "52px"
    fontWeight: 500
    lineHeight: "58px"
  numeral:
    fontFamily: "Rubik, sans-serif"
    fontSize: "72px"
    fontWeight: 800
    lineHeight: "78px"
rounded:
  hair: "2px"
  small: "12px"
  row: "16px"
  button: "20px"
  card: "26px"
  hero: "30px"
  action: "32px"
  pill: "999px"
spacing:
  xxs: "2px"
  xs: "4px"
  s: "8px"
  m: "12px"
  l: "16px"
  xl: "22px"
  xxl: "28px"
  xxxl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.cloud}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    height: "60px"
    padding: "0 16px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.button}"
    height: "60px"
    padding: "0 16px"
  button-remove:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.danger}"
    rounded: "{rounded.button}"
    height: "60px"
    padding: "0 16px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "60px"
    padding: "0 16px"
  button-primary-large:
    backgroundColor: "{colors.cloud}"
    textColor: "{colors.ink}"
    rounded: "{rounded.action}"
    height: "60px"
    padding: "0 16px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 16px"
  chip-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "44px"
    padding: "0 16px"
  note-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.row}"
    padding: "16px"
    typography: "{typography.lead}"
  workout-card-push:
    backgroundColor: "{colors.push-card}"
    textColor: "{colors.push-ink}"
    rounded: "{rounded.hero}"
  bottom-bar:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "80px"
    padding: "6px"
---

# Klay design system

## Overview

Klay is drawn in ink on clay colours. Everything you touch is a flat, rounded shape with a line of dark ink round it, lying flat on a cool putty page: nothing floats, nothing is lit, nothing moves when pressed. (This is Ink, since 14 December 2026; it keeps Fresh Clay's colours, type and corners and replaces its puffy light and shadows.) Each kind of exercise has its own bright plasticine card, so you can tell a push day from a leg day before you read a word. **Colour lives only on the cards**: the page, the bar and the buttons on the page stay putty and ink. (Fresh Clay, 30 November 2026, replaced the sand, salmon and Bebas look.)

The design system is **strict**. The same thing looks the same everywhere. A delete button in the Library is the delete button in Plan. A sheet in Settings opens, reads and closes like a sheet in the workout. The rules live in code, not just in this document:

| Where | What |
|---|---|
| `src/constants/theme.ts` | Every token: colours, type, space, corners, touch sizes, press states, shadows |
| `src/components/buttons.tsx` | Every button: `Button`, `LinkButton`, `Chip`, `BackButton`, `ConfirmRemove` |
| `src/components/sheet.tsx` | Every sheet: `Sheet`, `SectionLabel`, `OpenRow`, `BigButton`, `TextButton` |
| `src/components/text.tsx` | Every word: `Text` and `TextInput`, with `variant` for the type scale |
| `src/constants/motion.ts`, `src/lib/haptics.ts` | Every movement and every buzz |
| `src/data/voice.ts` | Every line Klay says back |
| `tests/design-system.cjs` | **The guard.** It fails on a raw font size, corner, spacing number or colour in a screen, on any delete that skips `ConfirmRemove`, a hand-typed press fade, a hand-made big button, or a hand-made pick list |

**How to follow it:** build screens from the components. When a component can't do what you need, add a variant to it. Don't hand-build a lookalike. When a token is missing, add it to `theme.ts` with a line saying what it's for. Don't type the number in the screen. Drawings are exempt: icons, family marks, the set circle and the fitted text are pictures, listed in the guard's `DRAWINGS`.

### Principles

These are the motto, "Extreme consistency. Obsessive quality of execution.", applied to pixels.

1. **One thing, one look.** A kind of control has one appearance and one behaviour everywhere. If two things look alike, they do the same thing.
2. **Clear to anyone.** An 80-year-old opening Klay for the first time should understand every screen. That means plain words, big type, big targets and roomy screens. Nothing is crowded.
3. **Simple is the product.** Each screen has one main thing to do. A good default beats a setting. A quiet line beats a new screen.
4. **Nothing moves under a thumb.** Targets are big and stay put. They are made for sweaty hands mid-set, read at arm's length.
5. **Never a silent no.** If something can't be done, say why, right where it was tapped.

## Colors

Defined in `theme.ts`: `colors`, `CLAY_LOOK`, `CLAY_TONE`, `HUE`, `fieldColors()`.

### The page
| Token | Value | Use |
|---|---|---|
| `colors.bg` | `#EEF0F4` putty | Every screen's ground |
| `colors.surface` | `#E4E7EE` | Rows, secondary buttons, chips, raised panels |
| `colors.raised` | `#DADEE7` | A control sitting on a surface |
| `colors.line` | `#D3D7E0` | Hairlines, progress tracks |
| `CLAY_LOOK.well` | `#F8F9FC` near-white | Pressed into a card: a list, a number, a set not yet done |
| `colors.text` | `#1C1D26` ink | All words; the primary button |
| `colors.muted` / `faint` | `#545868` | Details, hints, "Cancel". Still 4.5:1 on putty |
| `colors.dim` | `#646878` | A placeholder: last time's number |
| `colors.danger` | `#B42318` | **Only** for removing. Nothing else is red |
| `colors.shade` | `#000000` | Shadows and dimming, always with an opacity |
| `PICTURE_WHITE` | `#FAFAF8` | The exercise pictures' own white; the how-to sheet's ground |

### The families
Each family of exercise has a card colour (`CLAY_TONE[family].card`), a deeper shade for a done set (`deep`), and the ink that reads on it (`ink`). Fresh Clay's six plasticine colours were chosen on 30 November 2026.

| Family | Card | Words |
|---|---|---|
| Push | coral `#FF7A59` | ink |
| Pull | cobalt `#3D5BEB` | white |
| Legs | marigold `#FFB547` | ink |
| Core | graphite `#2B2D42` | white |
| Cardio | mint `#3CCB8A` | ink |
| Mobility | lilac `#B79CFF` | ink |

On a family card, never use `colors` directly. Use `fieldColors(family)`. It gives the same roles (`text`, `muted`, `surface`, `cloud` for filled things) shifted to suit that card, so a component works on the page and on any card.

**Rules**
- Colour means a kind of exercise. It is never decoration and never a status.
- Red means "this takes something away". It never means a mistake or a warning. A missed target is information, so it stays in ink.
- `tests/looks.cjs` checks that the words on every card, and on every done set, stay 4.5:1 or better.

## Typography

One face, **Rubik**, and nothing else.

- **Rubik 800** (`fonts.display`) is for **names and big numbers**: an exercise, a workout, a screen title, the weight.
- **Rubik 400 to 700** is for **everything else**: sentences, buttons and labels. `Text` picks the right file from an ordinary `fontWeight`, so you rarely name a face.

No italics. Where something used to be italic, it is upright.

### The scale (`font` in theme.ts)
Seven roles. Use `<Text variant="body">`, or spread one into a style (`...font.body`). Sizes in between don't exist.

| Role | Size / line | For |
|---|---|---|
| `caption` | 13 / 19 | Section labels, tags, small print under a row |
| `small` | 15 / 21 | A row's detail, a hint, a quiet link |
| `body` | 17 / 24 | Sentences in lists and sheets; button and row labels |
| `lead` | 19 / 27 | The sentence that is the point of the screen |
| `heading` | 22 / 28 | A sheet's title; a big row's name |
| `title` | 28 / 34 | A section name in Rubik 800; a big number in a list |
| `display` | 40 / 44 | A screen's name in Rubik 800: Next up, Plan, Profile; a lift's name on its card |
| `hero` | 52 / 58 | A screen's headline, said once: "Done.", the end of a workout, History; a hold's clock |
| `numeral` | 72 / 78 | The one number a screen is about: the lifetime total, a cardio target |

The weight and the set numbers on a lift card are drawn to fit their card (`fit-text.tsx`), and the cardio clock is set larger as the one live clock. Those are exempt; every other size comes from this table.

**Text size (Dynamic Type)**: words follow the phone's text size, capped so nothing breaks its card. Text up to `lead` grows to 1.5×, `heading` and `title` to 1.2×, and `display` and up not at all. On a workout card, which fits one screen whole, words grow to 1.15× at most. `Text` applies this for you.

**Rules**
- Sentence case everywhere, names included.
- Every number uses lining figures (`Text` does this for you). Use tabular figures where numbers stack or tick.
- A paragraph never ends on one word alone (`noOrphan`). Names are exempt (`<Text name>`).
- Show importance with size and weight. Don't fade the ink.

## Layout

`space` in theme.ts has eight steps and nothing in between.

| Step | pt | For |
|---|---|---|
| `xxs` | 2 | A label and its detail, stacked |
| `xs` | 4 | An icon and its word; lines of one thought |
| `s` | 8 | Things inside one control: chips, an icon and its label |
| `m` | 12 | Rows in a list; a label over what it labels |
| `l` | 16 | Inside a row or a card |
| `xl` | 22 | **`gutter`**: the side margin of every screen, sheet and the bar |
| `xxl` | 28 | Between sections of a screen |
| `xxxl` | 40 | Above and below a screen's whole content |

**Rules**
- Every screen and sheet has the same side margin: `gutter` (22).
- Content is one column, at most `COLUMN` (460) wide, centred on wide screens.
- Separate sections with `space.xxl`. Don't use a spacer `View` with a height you made up.
- Use `gap` between things rather than margins on each thing.

### Touch

`touch` in theme.ts:

| Token | pt | For |
|---|---|---|
| `min` | 44 | The smallest thing you can press: close, back, ⋯ |
| `link` | 48 | A link, a text action |
| `button` | 60 | Every `Button` |
| `row` | 64 | A row that opens something |
| `rowLarge` | 84 | A workout in Plan |

The bottom bar (`BAR`) is 80 tall with thumb-sized slots, about twice the platform minimum, because it is used mid-set.

### Press states (`dimmed`)
- Pressed inked thing (a `Button`, a `ChoiceRow`, a Plan row, a set circle): a **shade of ink** lies over it (`CLAY_LOOK.dent`, or `inkOver(…, pressed)` on a row with its own border). An ink-filled one, where a shade can't show, fades to `dimmed.pressed`. Never moved, never scaled.
- Pressed flat thing (an outlined button, a plain row): `dimmed.pressed` (0.7).
- Pressed word with no box (a link, Back, Done): `dimmed.pressedText` (0.5).
- Can't be pressed: `dimmed.disabled` (0.35), **with a line saying why** next to it.
- Never a hand-typed fade: the guard fails on `pressed ? 0.8`.

## Elevation & Depth

### Ink (`CLAY_LOOK`)
There is no depth: everything lies flat and is told apart by a line of ink (`CLAY_LOOK.ink`, `stroke.ink` = 2.5 pt) round it. The line is drawn inside the edge, so it takes no room and nothing shifts when it comes or goes.
- **`puff`** is a card, **`bump`** a button or a row, **`float`** a menu or tip laid over the screen for a moment: each is the same ink line.
- **`dent`** is pressed: the line, and a shade of ink over the whole thing.
- A row or button with a border of its own makes that border the ink line, and takes `inkOver(on, pressed)`: a second line inside it when it is picked or up next, the shade when pressed.

No drop shadows, no sheen, no light from above. The one exception is a card being dragged off the deck, which casts a shadow while it is in the air. (The Calm look, in Settings, keeps its own hairline shadows.)

## Shapes

### Corners (`radii`)
| Token | pt | For |
|---|---|---|
| `hair` | 2 | Thin bars and tracks |
| `small` | 12 | Tags, keys, little wells inside a card |
| `row` | 16 | A list row, a text field, a box on a card |
| `button` | 20 | Buttons, chips, the bar's slots |
| `card` | 26 | Cards and the big rows of Plan |
| `hero` | 30 | A card that fills the screen: the workout card, Today's card |
| `action` | 32 | The big buttons you move on with: Start, Next, Done |
| `pill` | 999 | Round ends; circles |

Always pair a corner with `borderCurve: "continuous"` so it rounds like iOS does.

### Lines (`stroke`)
`hair` (1) for dividers, `outline` (2) for the remove button and a picked chip, and `ink` (2.5) for the line round every card, button and row.

## Components

Build from these. Each section says when to use it.

### Buttons (`buttons.tsx`)
| Kind | Looks like | Use |
|---|---|---|
| `Button kind="primary"` | Filled ink, or the day's colour (`fill`) | The **one** main thing on a screen |
| `Button kind="secondary"` | Quiet surface slab | Another thing you might do (Skip) |
| `Button kind="remove"` | Red outline | First tap of a removal. Only through `ConfirmRemove` |
| `Button kind="danger"` | Filled red | Second tap, which does it. Only through `ConfirmRemove` |
| `LinkButton kind="add"` | Ink with a + | "Add exercise", "New routine" |
| `LinkButton kind="back"` | Ink with a ‹ | Going up a level inside a list |
| `LinkButton kind="link"` | Ink | "Rename", "Undo" |
| `LinkButton kind="quiet"` | Muted, centred | The way out: "Keep it", "Cancel" |
| `Chip` | Surface, or ink when picked | Choosing one of a few |

**Two sizes.** `size="regular"` for everything; `size="large"` (the `action` corner, `lead`-size words) for the one big button you move on with: Start, Next, Leave for now, Finish, Let's go. `trailingIcon="forward"` puts the arrow after the words.

**Buttons follow the card they sit on.** On the page, primary is ink, including Start and Continue on Next up; on a family's card (inside `Field`), it is that card's clay pressed deeper, read from `useColors()`. No screen colours a button by hand.

All button labels are `body` size (`lead` when large), weight 700, sentence case. They name what happens ("Delete plan", "Start workout"), never "OK" or "Yes".

### Removing anything: `ConfirmRemove`
Every delete, remove, reset and forget works the same way:
1. **Red outline button** that names the thing: "Delete plan".
2. Tapped, a **plain sentence** says what goes, what stays and whether it can come back. Then comes a **filled red button**, and **"Keep it"** under it.
3. If it can't be removed, the button is disabled and `reason` says why, right under it.

Where the removal starts somewhere else (a backup file picked to restore), use `ConfirmStep`, which is step 2 on its own. A swipe-to-remove row (`swipe.tsx`) removes at once, and an **Undo** stays on screen. That is the one other allowed shape.

### Back: `BackButton`
Top left, a chevron and the word **Back**. It is the same on every screen (Settings, History, About), in every sheet page (`Sheet onBack`), and in a picker inside a sheet. Never put an icon alone, and never put Back in the top right.

### Sheets (`sheet.tsx`)
- **Opening:** it slides up over the screen as an iOS page sheet. Nothing underneath moves.
- **Header:** the title on the left (`heading` weight 700), and the way out on the right:
  - **Done** (ink) where changes apply as you make them,
  - **Cancel** (muted) where you are picking and nothing has changed yet.
- **A page inside a sheet:** `Back` top left, the title under it, and no close button. Back goes up one level.
- **Closing:** swipe down, or Done/Cancel. Both always work, unless rows inside can be dragged. Then the sheet is `full`, with no swipe, and Done only.
- **Body:** `gutter` sides, scrolls, and keeps fields above the keyboard.
- **Ground:** putty. The how-to sheet uses `PICTURE_WHITE`, so pictures have no edge.
- Opening a sheet right after another one closes must wait `SHEET_SWAP_MS`.
- A whole-screen editor (New workout, Edit workout) is a full-screen page with **Done**. Leaving always saves.

### Rows and lists
- **`OpenRow`** is a row that opens something: a name, one line of detail, a chevron. It is `touch.row` tall on a `surface`, with a `row` corner. Use `large` for the big rows of Plan.
- **`ChoiceRow`** is one choice in a list you pick from: Swap for today, Choose cardio, Add exercise, a slot's options. The family's clay (or the surface) with an ink line, the name, an optional detail line. The current one has a double line and says **Now**; one already in the workout is faded with **✓ Already in** and can't be picked; the rest end in what a tap does (+, ⇄, ›).
- **`SectionLabel`** goes over a group: `caption`, muted, weight 600, sentence case.
- Rows in a group sit `space.m` apart. Groups sit `space.xxl` apart.
- **Swipe a row left** to see its actions. A destructive action is red, and Undo follows.

### Navigation
- **Three tabs** in the floating bottom bar: Today, Plan, Profile. The main screens change only through the tabs. The tab you are on is full ink and bold; the others are the ink at 65%, still 5:1 on white.
- **In a workout,** the same bar carries Back, Leave and Skip. The bar's shape never changes, only what it carries.
- **Deeper screens** (Settings, History, About) push in from Profile with `BackButton`.
- **Gestures** mean one thing everywhere:
  - tap does it
  - swipe a row left shows its actions
  - swipe a card moves to the next one
  - swipe down closes a sheet
  - hold lifts a row to move it

### Cards
- A workout card is the family's clay (`CLAY_TONE`) with the ink line and a `hero` corner. It **always fits**: wrap the body in `Fit`, and it never scrolls or clips.
- The title row is the gear icon, the name centred in Rubik 800, and a round ⋯ button (44 pt). The ⋯ is the only way into the card's menu.
- Sets are flat cream discs with an ink line (`setBlank`). A done set fills with ink; the next one to do has a slow dashed ring.
- The little exercise shapes on a card are always in the card's own ink, on every card alike. The card's colour already says the kind of day.

### Text input
`TextInput` from `text.tsx`, on a `surface` with a `row` corner, `body` size, at least `touch.min` tall. Saving happens as you type. There is no Save button.

### Motion and haptics

From `motion.ts` and `haptics.ts`. Don't use inline numbers.

- **Springs** for anything a finger drives:
  - `snappy` for flicked rows and cards,
  - `gentle` for something arriving, like a sheet or a selection,
  - `bouncy` for a small reward, like a set's mark or a button let go.
- **Ease-out** (`easeOut`) for things that appear or fade: `quick` 160 ms, `base` 240 ms. A press goes down in `press`, 85 ms.
- Nothing you wait on runs past 300 ms.
- Never animate a scale on a parent of text or circles. Change their size through layout.
- Respect Reduce Motion (`useReduceMotion`): fades instead of slides.
- **Haptics** mean one thing each:
  - `tick` for a selection,
  - `set` for logging a set,
  - `lift` and `drop` for picking up and dropping a dragged row,
  - `done` for finishing,
  - `warn` for something taken away, with Undo on screen,
  - `blocked` for a tap that can't happen now (the screen says why),
  - `clock` for starting or stopping a clock by tap, `go` for a clock's go.
- Only `haptics.ts` calls expo-haptics; the guard test fails anything else.
- **Small moments**, each once and quiet: a track dot **lands** (swells and springs back) as its card is done; a changed weight **rolls** to its new number (up for heavier); the end card reads out what is **going up**, a line at a time with a `tick`.
- **Finishing** a workout you trained gets its own screen in the workout's colour: "Done.", Klay's word, three numbers and the week so far, arriving a line at a time (`FadeInDown`, `base`, 90 ms apart; a fade with Reduce Motion) with a `done` buzz. Close goes to Today, where the next workout's card says "Next time · Push done ✓" above its name, and its button reads "Start anyway".

### Voice and tone

Klay has **two voices**, and they never mix in one sentence.

#### Instructions and facts
These are plain, calm and direct, written in full sentences.
- They say what to do and what happens next: "Delete this plan and its workouts? What you lifted in them stays in your history."
- **Clear to an 80-year-old.** Use no gym word (rep, set, reload) unexplained where someone new meets it. Use no slogan where a plain heading belongs.
- **Name the action.** Buttons say what they do: "Delete plan", "Start workout", "Keep it". Never "OK", "Yes" or "Submit".
- **Say what stays.** Every removal says what goes and what is kept.
- **Say why.** A blocked tap is explained where you tapped. It is never a silent no-op.
- **No guilt.** A short session is a complete session. Skipping is always one tap and is never punished. Never "You missed…", "Don't give up".
- Speak to "you". Write "Klay" for the app, never "we".
- Use British spelling (colour, practise) and curly quotes and apostrophes (’ “ ”). Write numbers as figures with units: "40 kg", "5:30".

#### Klay talking back (`src/data/voice.ts`)
This is cheeky, blunt and a bit harsh, and it is **about the lifting, never about the person**.
- It teases momentum, swinging, bouncing and ego: "Clean reps. The ego is sulking."
- It praises control and honest short counts. It never teases a small number or calls anyone weak.
- Every quip is paired with the plain fact underneath, so nothing important lives only in the joke.
- Keep lines short: under about 50 characters.
- **Honest sets are the good news.** A set stopped short of its target (some reps, fewer than aimed at) is drawn exactly like a full one, and only its number is smaller. Profile counts honest sets and time under control, never a hit rate or kilos as the headline. "Came back stronger" shows short sets that were later done in full. The first honest set ever, and the 10th, 25th, 50th, 100th and 250th, each get a line of their own once (`HONEST_LINES`). These lines are never announced ahead, so people find them.

#### Words we use
| Say | Not |
|---|---|
| Own the weight | Lift heavy, beast mode |
| Lighter, own it | Fail, failed |
| Workout, exercise, set (explained once) | WOD, session, PR |
| Plan | Program, routine (routines are stretches) |
| Delete (for good) / Remove (from here) | Destroy, trash |
| Keep it | Cancel (inside a removal) |

Never say "lift less" to anyone. It sounds like training fewer days. Only the weight is ever less.

### Brand

- **Name:** Klay. **Line:** "Klay. Get in shape." Then "The gym app for people who quit gym apps." and "No plan to make. No days to make up." (see PRODUCT.md, Brand Commitments).
- **The K:** a single letter K modelled in dark clay, on the pictures' white (`assets/icon.png`).
  - It is the app icon, the splash, and the end of the film.
  - Show it on white or putty, never on a family colour.
  - Never outline it, recolour it, stretch it or set it in type. It is always the clay object.
- **Clay is the one look.** The cards, the figures and the K are all made of the same stuff. New pictures use the clay cast (`art/clay.mjs`). The stretch pictures are a clay figure, and the lift pictures show textbook form with a neutral neck.
- **Icons** are our own Phosphor-Bold-style drawings (`icon.tsx`, `gear-icon.tsx`). They have rounded ends and one weight, and are drawn in the ink of whatever they sit on.

## Do's and Don'ts

**Do**
- Use `ConfirmRemove` for every removal, and `BackButton` for every way back.
- Use `Text variant` or `...font.role` for every size, and `space`, `radii` and `touch` for every measure.
- Use `fieldColors(family)` on a card, and `colors` on the page.
- Give one primary button per screen.
- When something is disabled, say why next to it.

**Don't**
- Don't type a number for a size, corner, gap or colour in a screen. The guard test will fail.
- Don't hand-build a button, a back arrow, a close or a delete flow that a component already draws.
- Don't use red for anything but removing.
- Don't lift, light or sink anything: no drop shadow, no sheen, no press that moves. Draw it with the ink line.
- Don't use a third typeface, italics, all-caps sentences, or text below 13 pt.
- Don't add a setting where a default would do, or a screen where a line would do.
