---
name: Klay
description: A strength-training app made of modelling clay. Soft, rounded cards in one colour per kind of exercise, on a sand page, in one warm ink.
tokens: src/constants/theme.ts
motion: src/constants/motion.ts
haptics: src/lib/haptics.ts
guard: tests/design-system.cjs
---

# Klay design system

Klay is made of clay. Everything you touch is a soft, rounded lump, lit from above and sitting on a warm shadow. It lies on a sand page and is written in one warm dark-brown ink. Each kind of exercise has its own card colour, so you can tell a push day from a leg day before you read a word.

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

---

## 1. Principles

These are the motto, "Extreme consistency. Obsessive quality of execution.", applied to pixels.

1. **One thing, one look.** A kind of control has one appearance and one behaviour everywhere. If two things look alike, they do the same thing.
2. **Clear to anyone.** An 80-year-old opening Klay for the first time should understand every screen. That means plain words, big type, big targets and roomy screens. Nothing is crowded.
3. **Simple is the product.** Each screen has one main thing to do. A good default beats a setting. A quiet line beats a new screen.
4. **Nothing moves under a thumb.** Targets are big and stay put. They are made for sweaty hands mid-set, read at arm's length.
5. **Never a silent no.** If something can't be done, say why, right where it was tapped.

---

## 2. Colour

Defined in `theme.ts`: `colors`, `CLAY_LOOK`, `CLAY_TONE`, `HUE`, `fieldColors()`.

### The page
| Token | Value | Use |
|---|---|---|
| `colors.bg` | `#F3ECE2` sand | Every screen's ground |
| `colors.surface` | `#EADFD0` | Rows, secondary buttons, chips, raised panels |
| `colors.raised` | `#E0D3C1` | A control sitting on a surface |
| `colors.line` | `#DCCFBF` | Hairlines, progress tracks |
| `CLAY_LOOK.well` | `#FBF5EC` cream | Pressed into a card: a list, a number, a set not yet done |
| `colors.text` | `#2A160C` warm ink | All words; the primary button |
| `colors.muted` / `faint` | `#6B5546` | Details, hints, "Cancel". Still 4.5:1 on sand |
| `colors.dim` | `#7A6454` | A placeholder: last time's number |
| `colors.danger` | `#B42318` | **Only** for removing. Nothing else is red |
| `colors.shade` | `#000000` | Shadows and dimming, always with an opacity |
| `PICTURE_WHITE` | `#FAFAF8` | The exercise pictures' own white; the how-to sheet's ground |

### The families
Each family of exercise has a card colour (`CLAY_TONE[family].card`), a deeper shade for a done set (`deep`), and the ink that reads on it (`ink`). The five clay colours were the user's pick on 23 November 2026.

| Family | Card | Words |
|---|---|---|
| Push | salmon `#E9967A` | navy |
| Pull | slate `#4A4E69` | bone |
| Legs | tan `#A98467` | navy |
| Core | navy `#22223B` | bone |
| Cardio | sand `#E3C7A1` | navy |
| Mobility | mist `#9A9DB5` | navy |

On a family card, never use `colors` directly. Use `fieldColors(family)`. It gives the same roles (`text`, `muted`, `surface`, `cloud` for filled things) shifted to suit that card, so a component works on the page and on any card.

**Rules**
- Colour means a kind of exercise. It is never decoration and never a status.
- Red means "this takes something away". It never means a mistake or a warning. A missed target is information, so it stays in ink.
- `tests/looks.cjs` checks that the words on every card, and on every done set, stay 4.5:1 or better.

---

## 3. Type

Two faces, and nothing else.

- **Bebas Neue** (`fonts.display`) is for **names**: an exercise, a workout, a screen title. It is capitals only, so it never sets a sentence.
- **M PLUS Rounded 1c** is for **everything else**: sentences, buttons, labels and numbers. It comes in 400, 500, 700 and 800. `Text` picks the right file from an ordinary `fontWeight`, so you rarely name a face.

Neither face has italics. Where something used to be italic, it is upright.

### The scale (`font` in theme.ts)
Seven roles. Use `<Text variant="body">`, or spread one into a style (`...font.body`). Sizes in between don't exist.

| Role | Size / line | For |
|---|---|---|
| `caption` | 13 / 19 | Section labels, tags, small print under a row |
| `small` | 15 / 21 | A row's detail, a hint, a quiet link |
| `body` | 17 / 24 | Sentences in lists and sheets; button and row labels |
| `lead` | 19 / 27 | The sentence that is the point of the screen |
| `heading` | 22 / 28 | A sheet's title; a big row's name |
| `title` | 28 / 34 | A section name in Bebas; a big number in a list |
| `display` | 40 / 44 | A screen's name in Bebas: Today, Plan, Profile |

Numbers bigger than `display`, such as the weight on a card or the rest clock, are drawn to fit their card (`fit-text.tsx`). They are exempt.

**Rules**
- Sentence case everywhere. Bebas names are capitalised in the words themselves, not with `textTransform`, so they measure right.
- Every number uses lining figures (`Text` does this for you). Use tabular figures where numbers stack or tick.
- A paragraph never ends on one word alone (`noOrphan`). Names are exempt (`<Text name>`).
- Show importance with size and weight. Don't fade the ink.

---

## 4. Space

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

---

## 5. Shape and depth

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

### Clay depth (`CLAY_LOOK`)
Three lights, and nothing else:
- **`puff`** is a card: lit from above, a little shadow at its foot, and a warm shadow underneath.
- **`bump`** is the same, smaller: a button or a row standing up from a card.
- **`dent`** is pressed in: a well inside a card.

Shadows are warm brown (`rgba(80, 40, 10, …)`), never grey. A plain dark shadow (`colors.shade`) is only for something floating over everything, like a popover.

### Lines (`stroke`)
`hair` (1) for dividers and `outline` (2) for the remove button and a picked chip.

---

## 6. Touch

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
- Pressed clay (a `Button`, a `ChoiceRow`, a set circle): it **sinks** `SINK` (3 pt) and its raised `bump` turns to a `dent`, like a thumb in clay, then springs back. Moved, never scaled, never faded.
- Pressed flat thing (an outlined button, a plain row): `dimmed.pressed` (0.7).
- Pressed word with no box (a link, Back, Done): `dimmed.pressedText` (0.5).
- Can't be pressed: `dimmed.disabled` (0.35), **with a line saying why** next to it.
- Never a hand-typed fade: the guard fails on `pressed ? 0.8`.

---

## 7. Components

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

**Buttons follow the card they sit on.** On the page, primary is ink; on a family's card (inside `Field`), it is that card's clay pressed deeper, read from `useColors()`. No screen colours a button by hand.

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
- **Ground:** sand. The how-to sheet uses `PICTURE_WHITE`, so pictures have no edge.
- Opening a sheet right after another one closes must wait `SHEET_SWAP_MS`.
- A whole-screen editor (New workout, Edit workout) is a full-screen page with **Done**. Leaving always saves.

### Rows and lists
- **`OpenRow`** is a row that opens something: a name, one line of detail, a chevron. It is `touch.row` tall on a `surface`, with a `row` corner. Use `large` for the big rows of Plan.
- **`ChoiceRow`** is one choice in a list you pick from: Swap for today, Choose cardio, Add exercise, a slot's options. A lump of the family's clay (or the surface), the name, an optional detail line. The current one is outlined and says **Now**; one already in the workout is faded with **✓ Already in** and can't be picked; the rest end in what a tap does (+, ⇄, ›).
- **`SectionLabel`** goes over a group: `caption`, muted, weight 600, sentence case.
- Rows in a group sit `space.m` apart. Groups sit `space.xxl` apart.
- **Swipe a row left** to see its actions. A destructive action is red, and Undo follows.

### Navigation
- **Three tabs** in the floating bottom bar: Today, Plan, Profile. The main screens change only through the tabs.
- **In a workout,** the same bar carries Back, Leave and Skip. The bar's shape never changes, only what it carries.
- **Deeper screens** (Settings, History, About) push in from Profile with `BackButton`.
- **Gestures** mean one thing everywhere:
  - tap does it
  - swipe a row left shows its actions
  - swipe a card moves to the next one
  - swipe down closes a sheet
  - hold lifts a row to move it

### Cards
- A workout card is the family's clay (`CLAY_TONE`) with the `puff` light and a `hero` corner. It **always fits**: wrap the body in `Fit`, and it never scrolls or clips.
- The title row is the gear icon, the name centred in Bebas, and a round ⋯ button (44 pt). The ⋯ is the only way into the card's menu.
- Sets are cream lumps (`setBlank`). A done set is pressed a shade deeper (`deep`).

### Text input
`TextInput` from `text.tsx`, on a `surface` with a `row` corner, `body` size, at least `touch.min` tall. Saving happens as you type. There is no Save button.

---

## 8. Motion and haptics

From `motion.ts` and `haptics.ts`. Don't use inline numbers.

- **Springs** for anything a finger drives:
  - `snappy` for flicked rows and cards,
  - `gentle` for something arriving, like a sheet or a selection,
  - `bouncy` for a small reward, like a set's mark or a button let go.
- **Ease-out** (`easeOut`) for things that appear or fade: `quick` 160 ms, `base` 240 ms. A press goes down in `press`, 85 ms.
- Nothing you wait on runs past 300 ms.
- Never animate a scale on a parent of text or circles. Change their size through layout.
- Respect Reduce Motion (`useReduceMotion`): fades instead of slides, and no sink on press.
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

---

## 9. Voice and tone

Klay has **two voices**, and they never mix in one sentence.

### Instructions and facts
These are plain, calm and direct, written in full sentences.
- They say what to do and what happens next: "Delete this plan and its workouts? What you lifted in them stays in your history."
- **Clear to an 80-year-old.** Use no gym word (rep, set, reload) unexplained where someone new meets it. Use no slogan where a plain heading belongs.
- **Name the action.** Buttons say what they do: "Delete plan", "Start workout", "Keep it". Never "OK", "Yes" or "Submit".
- **Say what stays.** Every removal says what goes and what is kept.
- **Say why.** A blocked tap is explained where you tapped. It is never a silent no-op.
- **No guilt.** A short session is a complete session. Skipping is always one tap and is never punished. Never "You missed…", "Don't give up".
- Speak to "you". Write "Klay" for the app, never "we".
- Use British spelling (colour, practise) and curly quotes and apostrophes (’ “ ”). Write numbers as figures with units: "40 kg", "5:30".

### Klay talking back (`src/data/voice.ts`)
This is cheeky, blunt and a bit harsh, and it is **about the lifting, never about the person**.
- It teases momentum, swinging, bouncing and ego: "Clean reps. The ego is sulking."
- It praises control and honest short counts. It never teases a small number or calls anyone weak.
- Every quip is paired with the plain fact underneath, so nothing important lives only in the joke.
- Keep lines short: under about 50 characters.

### Words we use
| Say | Not |
|---|---|
| Own the weight | Lift heavy, beast mode |
| Lighter, own it | Fail, failed |
| Workout, exercise, set (explained once) | WOD, session, PR |
| Plan | Program, routine (routines are stretches) |
| Delete (for good) / Remove (from here) | Destroy, trash |
| Keep it | Cancel (inside a removal) |

Never say "lift less" to anyone. It sounds like training fewer days. Only the weight is ever less.

---

## 10. Brand

- **Name:** Klay. **Line:** "Klay. Get in shape."
- **The K:** a single letter K modelled in dark clay, on the pictures' white (`assets/icon.png`).
  - It is the app icon, the splash, and the end of the film.
  - Show it on white or sand, never on a family colour.
  - Never outline it, recolour it, stretch it or set it in type. It is always the clay object.
- **Clay is the one look.** The cards, the figures and the K are all made of the same stuff. New pictures use the clay cast (`art/clay.mjs`). The stretch pictures are a clay figure, and the lift pictures show textbook form with a neutral neck.
- **Icons** are our own Phosphor-Bold-style drawings (`icon.tsx`, `gear-icon.tsx`). They have rounded ends and one weight, and are drawn in the ink of whatever they sit on.

---

## 11. Do and don't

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
- Don't use a third typeface, italics, all-caps sentences, or text below 13 pt.
- Don't add a setting where a default would do, or a screen where a line would do.
