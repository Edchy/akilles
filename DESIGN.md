---
name: "Klay"
description: "A strength-training app in the Tempo look: a cream page in one dark ink, flat cards filled with the colour of their kind of exercise, everything set in Barlow Condensed with names and numbers in capitals. Black and White themes swap the fills for a stripe of the same colour."
colors:
  bg: "#F3F1E9"
  surface: "#E7E5DA"
  raised: "#DCD9CC"
  line: "#D5D2C6"
  panel: "#FFFDF6"
  panel-edge: "#171914"
  text: "#171914"
  muted: "#55564C"
  faint: "#55564C"
  dim: "#6A6B60"
  rise: "#171914"
  rise-wash: "rgba(23, 25, 20, 0.06)"
  bend: "#171914"
  danger: "#B42318"
  cloud: "#171914"
  wash: "#171914"
  ink: "#FFFDF6"
  white: "#FFFFFF"
  shade: "#000000"
  blank: "#FFFDF6"
  ground: "#F3F1E9"
  well: "#FFFDF6"
  picture-white: "#FAFAF8"
  film-white: "#FCFCF9"
  clay-card-top: "#F9F9F7"
  clay-card-foot: "#E3E0D8"
  on-ink: "#FFFDF5"
  tempo-blank: "#EEEADE"
  bar-quiet: "#404238"
  bar-on: "rgba(23, 25, 20, 0.13)"
  bar-glass: "rgba(255, 253, 245, 0.62)"
  pencil: "#FF7746"
  lift: "#2C3433"
  move-up: "#0F6B42"
  move-down: "#A1201A"
  push-card: "#FF602C"
  pull-card: "#679FFF"
  legs-card: "#C6B48D"
  core-card: "#D68D7F"
  cardio-card: "#73B4A7"
  mobility-card: "#A6A1C2"
  goal-card: "#FF602C"
  full-card: "#98A9B6"
  ladder-card: "#D1FF38"
  combo-card: "#54F1FF"
  card-dock: "#EFEBDF"
typography:
  caption:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: "20px"
  kicker:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: "20px"
  body:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "17px"
    fontWeight: 500
    lineHeight: "24px"
  heading:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "28px"
  title:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: "34px"
  display:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "44px"
    fontWeight: 800
    lineHeight: "46px"
  hero:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "56px"
    fontWeight: 800
    lineHeight: "58px"
  numeral:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "72px"
    fontWeight: 800
    lineHeight: "78px"
  figure:
    fontFamily: "Barlow Condensed, sans-serif"
    fontSize: "124px"
    fontWeight: 800
    lineHeight: "120px"
  band:
    fontFamily: "Instrument Serif, serif"
    fontSize: "22px"
    fontWeight: 400
    lineHeight: "28px"
rounded:
  hair: "2px"
  corner: "9px"
  bar: "12px"
  pill: "999px"
spacing:
  xs: "4px"
  s: "8px"
  m: "16px"
  l: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.cloud}"
    textColor: "{colors.ink}"
    rounded: "{rounded.corner}"
    height: "56px"
    padding: "0 16px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.corner}"
    height: "56px"
    padding: "0 16px"
  button-remove:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.danger}"
    rounded: "{rounded.corner}"
    height: "56px"
    padding: "0 16px"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.white}"
    rounded: "{rounded.corner}"
    height: "56px"
    padding: "0 16px"
  button-primary-large:
    backgroundColor: "{colors.cloud}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.corner}"
    height: "64px"
    padding: "0 16px"
  chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.corner}"
    height: "44px"
    padding: "0 16px"
  chip-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.white}"
    rounded: "{rounded.corner}"
    height: "44px"
    padding: "0 16px"
  note-input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
    rounded: "{rounded.corner}"
    padding: "16px"
    typography: "{typography.body}"
  workout-card-push:
    backgroundColor: "{colors.push-card}"
    textColor: "{colors.text}"
    rounded: "{rounded.corner}"
  bottom-bar:
    backgroundColor: "{colors.bar-glass}"
    textColor: "{colors.bar-quiet}"
    rounded: "{rounded.bar}"
    height: "64px"
    padding: "6px"
---

# Klay design system

## Overview

Klay wears **Tempo** (since 19 December 2026, from the Klay-III study): a cream page in one dark ink, with everything on it flat. A card is told from the page by its fill, not by a line round it; the one thing that floats is the glass tab bar. Everything is set in Barlow Condensed, with names and numbers in its extra bold capitals; the band at a workout card's foot speaks in Instrument Serif. Each kind of exercise has its own colour, so you can tell a push day from a leg day before you read a word: a workout card is that colour all over, on both sides, in ink. **Colour says what something is**: the page, the bar and the buttons on the page stay cream and ink.

Tempo is the theme called **Original**. Settings has two more under Appearance, **Black** and **White** (26 December 2026), where pages and cards are plain and a card keeps its colour as a stripe along its top. This document describes Original unless it says otherwise; see Appearances under Colors.

**The workout card is on trial.** Its layout changed several times between 22 and 26 December 2026. The Cards section says what is in the app as of 26 December; check `src/app/workout.tsx` before relying on it.

(Tempo replaced Ink, 14 December 2026, and Fresh Clay, 30 November 2026, whose colours, Rubik type and round corners are in git history. The clay figures and the clay K stay.)

The design system is **strict**. The same thing looks the same everywhere. A delete button in the Library is the delete button in Plan. A sheet in Settings opens, reads and closes like a sheet in the workout. The rules live in code, not just in this document:

| Where | What |
|---|---|
| `src/constants/theme.ts` | Every token: colours, type, space, corners, touch sizes, press states |
| `src/components/buttons.tsx` | Every button: `Button`, `LinkButton`, `Chip`, `BackButton`, `ConfirmRemove` |
| `src/components/sheet.tsx` | Every sheet: `Sheet`, `SectionLabel`, `OpenRow` |
| `src/components/text.tsx` | Every word: `Text` and `TextInput`, with `variant` for the type scale |
| `src/constants/motion.ts`, `src/lib/haptics.ts` | Every movement and every buzz |
| `src/data/voice.ts` | Every line Klay says back |
| `tests/design-system.cjs` | **The guard.** It fails on a raw font size, corner, spacing number or colour in a screen, on any delete that skips `ConfirmRemove`, a hand-typed press fade, a hand-made big button, or a hand-made pick list |

**How to follow it:** build screens from the components. When a component can't do what you need, add a variant to it. Don't hand-build a lookalike. When a token is missing, add it to `theme.ts` with a line saying what it's for. Don't type the number in the screen. Drawings are exempt: icons, family marks, the set numerals and the fitted text are pictures, listed in the guard's `DRAWINGS`.

### Principles

These are the motto, "Extreme consistency. Obsessive quality of execution.", applied to pixels.

1. **One thing, one look.** A kind of control has one appearance and one behaviour everywhere. If two things look alike, they do the same thing.
2. **Clear to anyone.** An 80-year-old opening Klay for the first time should understand every screen. That means plain words, big type, big targets and roomy screens. Nothing is crowded.
3. **Simple is the product.** Each screen has one main thing to do. A good default beats a setting. A quiet line beats a new screen.
4. **Nothing moves under a thumb.** Targets are big and stay put. They are made for sweaty hands mid-set, read at arm's length.
5. **Never a silent no.** If something can't be done, say why, right where it was tapped.

## Colors
Defined in `theme.ts`: `colors`, `CLAY_LOOK`, `TEMPO`, `CLAY_TONE`, `HUE`, `FORMAT_TONE`, `cardGround()`, `paperColors()`. The tables below are Original's values.

### Appearances (`appearances`, `applyAppearance`, `src/store/appearance.ts`)
Three themes, picked in Settings under Appearance. The choice is the phone's, saved under `klay.appearance`, apart from training, backups and test mode.

| Theme | Page | Panel | Words | A workout card |
|---|---|---|---|---|
| **Original** | cream `#F3F1E9` | `#FFFDF6` | ink `#171914` | Filled with its family's colour |
| **Black** | `#08090A` | `#1B1C1E` | `#F6F6F5`, muted `#BDBEC1` | The panel, with the family's colour as a stripe along its top |
| **White** | `#FFFFFF` | `#F2F2F2` | `#101113`, muted `#56575B` | The same, on white |

- `applyAppearance` rewrites the shared tables in place (`colors`, `CLAY_LOOK`, `TEMPO`, `MOVE`, `CLAY_TONE`, the card paper, dock and band), always worked out from Original. A screen that reads tokens as it draws follows the theme without knowing about it. A token's value copied into a constant when a file loads does not.
- The family and format colours are the same in every theme (`cardAccent(tone)`). In Black and White they are a stripe `space.xs` thick (`familyEdge(tone)`), not a fill.
- On Black, removing is a lighter red (`#FF9087`) and going up or down on the end card is `#72DFAD` / `#FFA59A`, so each still reads on the dark.
- The tab bar's glass is cream at 62% in Original, near-black at 84% in Black and white at 78% in White.
- `tests/appearance.cjs` checks that the accents survive both plain themes and that going back to Original restores every value.

### The page
| Token | Value | Use |
|---|---|---|
| `colors.bg` | `#F3F1E9` cream page | Every screen's ground |
| `colors.surface` | `#E7E5DA` | Rows, secondary buttons, chips, raised panels |
| `colors.raised` | `#DCD9CC` | A control sitting on a surface |
| `colors.line` | `#D5D2C6` | Hairlines, progress tracks |
| `CLAY_LOOK.well` | `#FFFDF6` cream | A panel, a list, a number; the words on an ink-filled button |
| `colors.text` | `#171914` ink | All words; the primary button |
| `colors.muted` / `faint` | `#55564C` | Details, hints, "Cancel". Still 4.5:1 on the page |
| `colors.dim` | `#6A6B60` | A placeholder: last time's number |
| `colors.danger` | `#B42318` | **Only** for removing. Nothing else is red |
| `colors.shade` | `#000000` | Dimming what is behind, always with an opacity |
| `PICTURE_WHITE` | `#FAFAF8` | The exercise pictures' own white; the how-to sheet's ground |
| `FILM_WHITE` | `#FCFCF9` | The white the films are made on |

### Tempo's own (`TEMPO`)
| Token | Value | Use |
|---|---|---|
| `TEMPO.ink` / `onInk` | `#171914` / `#FFFDF5` | The ink, and the light words on it |
| `TEMPO.foot` | `#FFFDF6` | The cream the end card's foot starts from |
| `TEMPO.blank` | `#EEEADE` | Something not filled in yet |
| `TEMPO.barGlass` | cream at 62% | The tab bar's glass |
| `TEMPO.barQuiet` / `barOn` | `#404238` / ink at 13% | The bar's icons, and the fill of the tab you are on |
| `TEMPO.pencil` | `#FF7746` | The pencil on a dark box |
| `TEMPO_LIFT` | `#2C3433` slate | A lift on the workout's track |
| `MOVE.up` / `down` | `#0F6B42` / `#A1201A` | Next time against this time, on the end card |

### The families
Each family of exercise has one colour (`CLAY_TONE[family].card`, the same as its mark, `HUE`). The words on it and a done set are both ink. Orange stays fixed for Push. This palette dates from 23 December 2026 and is still open to change. See `theme.ts` for current values.

A card's **format** comes before its family (`FORMAT_TONE`): ladder cards use lime `#D1FF38` and climbing bars, combo cards use cyan `#54F1FF` and slanted stripes (`FormatMark`, `FormatBadge` in `combo-badge.tsx`). These colours fill each card from header to footer, including library rows, plan previews, workout tracks and both faces in the deck. Separate exercises keep their family colours.

| Family | Colour | Words |
|---|---|---|
| Push | orange `#FF602C` | ink |
| Pull | race blue `#679FFF` | ink |
| Legs | khaki `#C6B48D` | ink |
| Core | clay red `#D68D7F` | ink |
| Cardio | sea glass `#73B4A7` | ink |
| Mobility | dusk `#A6A1C2` | ink |
| Full body | steel `#98A9B6` | ink |

Bodyweight and mixed workouts classified as full body use steel in Plan and Today. Each exercise keeps its own colour. Goal cards use orange.

**On a workout card** the colours are worked out in `theme.ts`, never typed:
- **`cardGround(tone)`** is the card's ground, on both faces, and the ground of that card's row in Plan, its preview and its mark on the workout's track. In Original it is the family's colour, or the format's for a ladder or a combo. In Black and White it is the panel, and `familyEdge(tone)` draws the stripe.
- **`paperColors(tone)`** is what sits on it: ink words, quiet words mixed from the ink and the ground, lines at 22% ink. Wrap a card's parts in `FieldTop` (`field.tsx`) and read `useColors()`, so a component works on the page and on any card.
- **`cardBand(tone)`** (laid over the card as `CARD_BAND_OVER`) is the band at the foot: the ground, 13% toward ink.
- **`cardLines(tone)`** is the print over the card: the ground, a step lighter.
- The end card still uses the older pair: a top in the family's colour taken 80% toward ink (`cardTop`, light words from `topColors`) over a foot in the colour paled toward cream (`fieldColors`). Don't build a new card on these.

**Rules**
- Colour means a kind of exercise. It is never decoration and never a status.
- Every kind of card has its own colour. Orange is push's, not the app's.
- Red means "this takes something away". It never means a mistake or a warning. A missed target is information, so it stays in ink.
- `tests/looks.cjs` checks that the words on every card, band and format label stay 4.5:1 or better.

## Typography
Two families and nothing else (23 December 2026; `tests/looks.cjs` fails on a third).

- **Barlow Condensed** is every word in the app, in three weights:
  - `fonts.text` (500) for what you read;
  - `fonts.strong` (700) for what carries weight: a label, a button, a name in a row, a heading;
  - `fonts.display` (800) for **names and big numbers**: an exercise, a workout, a screen title, the weight, the words on a big button. The 800 is **always set in capitals**; `Text` adds them, so a screen never types `textTransform`. `fonts.card` is the same 800 on a workout card.
- **Instrument Serif** (`fonts.band`, `fonts.bandItalic`) is only for what the band at a workout card's foot says: the cue, what to do while resting, the result. It is set large (`heading` or `title`), a calmer voice than the label above it. Its italic is for the words that lead a line ("Own it:"). It is used nowhere else.

Name the face (`fontFamily: fonts.strong`); a typed `fontWeight` fails the guard. `<Text ui>` (a button, a tab, a chip, a small label) is strong unless it says otherwise. There are no italics outside the band.

### The scale (`font` in theme.ts)
Use `<Text variant="body">`, or spread a role into a style (`...font.body`). Sizes in between don't exist.

| Role | Size / line | For |
|---|---|---|
| `caption` | 14 / 20 | Small print: a label, a tag, a row's detail, a hint |
| `body` | 17 / 24 | Everything you read: sentences, button and row labels |
| `heading` | 22 / 28 | A sheet's title; a big row's name; a number in a row |
| `title` | 28 / 34 | A section's name; a big button's words; a workout's name in a list |
| `display` | 44 / 46 | A screen's name, a card's name |

Five sizes of words. Three more are for the big names and numbers, in the 800 weight:

| Role | Size / line | For |
|---|---|---|
| `hero` | 56 / 58 | A headline said once: a day's name on its card, "Done", a hold's clock |
| `numeral` | 72 / 78 | The one number a screen is about |
| `figure` | 124 / 120 | A card's target, the biggest figures in the app |

Always the whole role (`...font.body`), so a size never goes without its line. The small heading is `kicker` (theme.ts): `caption` in strong capitals, a little open.

**Text size (Dynamic Type)**: words follow the phone's text size, capped so nothing breaks its card. Text up to `body` grows to 1.5×, `heading` and `title` to 1.2×, and `display` and up not at all. On a workout card, which fits one screen whole, words grow to 1.15× at most. `Text` applies this for you.

**Rules**
- Capitals are for the 800 weight and for kickers: names, numbers, big buttons, small headings. Sentences are sentence case, never all capitals.
- Never cut a name or a line off with "…". Fit it by design, or rewrite it.
- Every number uses lining figures (`Text` does this for you). Use tabular figures where numbers stack or tick.
- A paragraph never ends on one word alone (`noOrphan`). Names are exempt (`<Text name>`).
- Show importance with size and weight. Don't fade the ink.

## Layout

`space` in theme.ts has five steps and nothing in between.

| Step | pt | For |
|---|---|---|
| `xs` | 4 | An icon and its word; a label and its detail; lines of one thought |
| `s` | 8 | Things inside one control; rows in a list; a label over what it labels |
| `m` | 16 | Inside a row or a card |
| `l` | 24 | **`gutter`**: the side margin of every screen, sheet and the bar; between sections |
| `xl` | 40 | Above and below a screen's whole content |

**Rules**
- Every screen and sheet has the same side margin: `gutter` (24).
- Content is one column, at most `COLUMN` (460) wide, centred on wide screens.
- Separate sections with `space.l`. Don't use a spacer `View` with a height you made up.
- Use `gap` between things rather than margins on each thing.

### Touch

`touch` in theme.ts: three heights and one margin, nothing in between.

| Token | pt | For |
|---|---|---|
| `min` | 44 | A small control: close, back, ⋯, a link, a chip |
| `row` | 56 | A row in a list, and every `Button` |
| `button` | 64 | The big button you move on with (`<Button size="large">`) |
| `slop` | 8 | `hitSlop` round a control smaller than `min` |

The bottom bar (`BAR`) is `touch.button` (64) tall.

### Icons

`iconSize` in theme.ts: `s` 16 beside small words and at a row's end, `m` 20 beside a button's words, `l` 24 on its own. An `<Icon size={18}>` fails the guard.

### Press states (`dimmed`)
- Pressed button: a **shade of ink** lies over it (`CLAY_LOOK.dent`, or `inkOver(…, pressed)`). An ink-filled one, where a shade can't show, fades to `dimmed.pressed`. Never moved, never scaled.
- Pressed flat thing (a row, a tile, a chip, an outlined button; anything drawn with `flat()`): `dimmed.pressed` (0.7).
- Pressed word with no box (a link, Back, Done): `dimmed.pressedText` (0.5).
- Can't be pressed: `dimmed.disabled` (0.35), **with a line saying why** next to it.
- Never a hand-typed fade: the guard fails on `pressed ? 0.8`.

## Elevation & Depth
### Flat (`CLAY_LOOK`, `flat()`)
There is no depth on the page. Everything lies flat and is told apart by its **fill**: no line round a card, a row, a chip or a tile, no shadow under it, no light from above.
- **`puff`** (a card) and **`bump`** (a button, a row) are nothing at all: both are empty.
- **`dent`** is pressed: a shade of ink over the whole thing.
- **`float`** is the one shadow (`0 10px 30px rgba(23, 25, 20, 0.18)`): what lies over the screen, a menu, a tip, and the tab bar, which is the one thing that stays afloat (see Navigation).
- **`flat(on, pressed)`** draws a surface: no border, a line of ink (`stroke.ink`, 1.5 pt) drawn *inside* only when it is the one picked or lifted, and `dimmed.pressed` when pressed. It is drawn inside, never as a border, so nothing shifts and a card's colour can't show round a white picture.
- A `Button` is the one thing with a line of its own: primary and secondary carry a 1.5 pt line of ink (a primary filled with a day's colour carries that colour's), and a press shades it.


## Shapes

### Corners (`radii`)
| Token | pt | For |
|---|---|---|
| `corner` | 9 | Every card, button, row, field, chip and box |
| `bar` | 12 | Sheet and navigation bar corners |
| `hair` | 2 | Thin bars and tracks; a workout card's own corners |
| `pill` | 999 | Round ends; circles |

One corner for every shape on the page, so they read as one family. Always pair it with `borderCurve: "continuous"` so it rounds like iOS does.

### The lane (`slant`, `src/components/lane.tsx`)
The slanted stripe of the workout's track, taken as a shape, with the track's `hair` corner. Only the shape leans (`slant.lane`, 14°; the track's own small stripes lean 20°); what is written on it stands upright. A lane's corners run past its box by `slant.reach` of its height each side, so a row of lanes keeps that much clear. `Lane` is the shape (a day of the week on You); `LaneChoice` is one answer among a few (how a lift felt). For a day, 23 December 2026, a card's sets were lanes too; they are numerals now (see Cards).

### Lines (`stroke`)
`hair` (1) for dividers, `outline` (2) for the remove button, and `ink` (1.5) for the fine line of ink: round a button and inside a picked row.

Swipeable workout cards have no outer stroke on either face. A static rubber texture (`CardSurface`, overlay at 35%) moves with the card. The guide keeps its media above the texture. Keep the rules between rows, set outlines and button rings.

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
| `LinkButton kind="quiet"` | Muted, centred | The way out: "Cancel" |
| `Chip` | Surface, or ink when picked | Choosing one of a few |

**Two sizes.** `size="regular"` for everything; `size="large"` (`touch.button` tall, its words in the condensed capitals at `font.title`) for the one big button you move on with: Start, Next, Leave for now, Finish, Let's go. `trailingIcon="forward"` puts the arrow after the words.

**Buttons follow the card they sit on.** On the page, primary is ink, including Start and Continue on Today; on a family's card (inside `Field` or `FieldTop`), it is that card's ink, read from `useColors()`. No screen colours a button by hand.

Button labels are `body` size, strong, sentence case; a large button's are condensed capitals. They name what happens ("Delete plan", "Start workout"), never "OK" or "Yes".

### Removing anything: `ConfirmRemove`
Every delete, remove, reset and forget works the same way:
1. **Red outline button** that names the thing: "Delete plan".
2. Tapped, a **plain sentence** says what goes, what stays and whether it can come back. Then **"Keep it"** first, a full ink button, and the **filled red button** under it (27 December 2026; the red button was on top, with Keep it a quiet link). The question comes up into place as it appears.
3. If it can't be removed, the button is disabled and `reason` says why, right under it.

Where the removal starts somewhere else (a backup file picked to restore), use `ConfirmStep`, which is step 2 on its own. A swipe-to-remove row (`swipe.tsx`) removes at once, and an **Undo** stays on screen. That is the one other allowed shape.

### Back: `BackButton`
Top left, a chevron and the word **Back**. It is the same on every screen (Settings, History, About), in every sheet page (`Sheet onBack`), and in a picker inside a sheet. Never put an icon alone, and never put Back in the top right.

### Sheets (`sheet.tsx`)
- **Opening:** it slides up over the screen as an iOS page sheet. Nothing underneath moves.
- **Header:** the title on the left (`heading`, strong), and the way out on the right:
  - **Done** (ink) where changes apply as you make them,
  - **Cancel** (muted) where you are picking and nothing has changed yet.
- **A page inside a sheet:** `Back` top left, the title under it, and no close button. Back goes up one level.
- **Closing:** swipe down, or Done/Cancel. Both always work, unless rows inside can be dragged. Then the sheet is `full`, with no swipe, and Done only.
- **Body:** `gutter` sides, scrolls, and keeps fields above the keyboard.
- **Ground:** the cream page. The how-to sheet uses `PICTURE_WHITE`, so pictures have no edge.
- Opening a sheet right after another one closes must wait `SHEET_SWAP_MS`.
- A whole-screen editor (New workout, Edit workout) is a full-screen page with **Done**. Leaving always saves.

### Rows and lists
- **`OpenRow`** is a row that opens something: a name, one line of detail, a chevron. On a `surface`. It can start with a `mark` (a family’s shape, a +).
- **`ChoiceRow`** is one choice in a list you pick from: Swap for today, Choose cardio, Add exercise, a slot's options. The family's colour (or the surface), flat, with the name and an optional detail line. The current one has a line of ink inside it and says **Now**; one already in the workout is faded with **✓ Already in** and can't be picked; the rest end in what a tap does (+, ⇄, ›).
- **`AddRow`** (`buttons.tsx`) is the dashed “+ Add” where a list you edit ends: a workout’s parts, a routine’s moves, your plans, a missing exercise.
- **One box for every row:** `rowBox` in theme.ts (`touch.row` tall, `space.m` at the sides, `space.s` above and below, the one corner). `OpenRow`, `ChoiceRow`, `AddRow` and Plan’s `Row` all spread it; a new row does too. In a row the name is `body` in the strong face, the detail under it `caption` in the text face, and the icon at its end `iconSize.s`.
- **`SectionLabel`** goes over a group: the `kicker` style (small capitals, 14, a little open, the strong weight), muted; on a card, in the card's colour. Every small heading in the app is this one style: spread `...kicker` from theme.ts, never build one.
- **`PreviewPage`** (`preview-page.tsx`) is what a pick is looked at on before it is picked: Back and the name, one scrolling column, the button held at the foot. A lift, a cardio machine and a mobility routine all swap through it (`ExercisePreview`).
- Rows in a group sit `space.s` apart. Groups sit `space.l` apart.
- **Swipe a row left** to see its actions. A destructive action is red, and Undo follows.

### Navigation
- **Three tabs** in the floating bottom bar: Today, Plan, You. The main screens change only through the tabs. Use light Liquid Glass on supported iPhones, frosted glass on compatible browsers and an opaque cream panel elsewhere. The bar has a 12px radius. The selected tab has a 6px radius and a translucent ink fill. Use 24px Phosphor Bold icons only (lightning, cards-three, user-circle). Keep the names as accessibility labels.
- **In a workout** the bar is put away (`useHideBar`), so a card has the whole screen. The way on is a swipe, or Next on the card. The workout's track at the top opens the list of every card, with **Leave for now** under it.
- **Deeper screens** (Exercises, History, Settings, About) push in from You with `BackButton`.
- **Gestures** mean one thing everywhere:
  - tap does it
  - swipe a row left shows its actions
  - tap a workout card turns it over, to how it is done
  - swipe a card moves to the next one
  - swipe down closes a sheet
  - hold lifts a row to move it

### Cards
**On trial.** This is the *label card*, first built on 23 December 2026 and adjusted since. It is what the app has on 26 December; the layout is not settled.

- **One ground.** A workout card of every kind (lift, cardio, mobility, ladder, combo) is `cardGround(tone)` all over, on both faces. Over the ground lie its kind's print (`FootPrint`, in `cardLines`), on a lift the equipment drawn large and faint behind the middle (`GearArt`), and one still rubber texture over everything (`CardSurface`). Its corners are `hair`. It **always fits**: the body is wrapped in `Fit`, and it never scrolls or clips.
- **The front, top to bottom:** the name in condensed capitals with the ⋯ beside it (`LiftTitle`); ruled lines of small capitals saying what it is done with and what the numbers count (`LabelLine`), the weight on a ruled line of its own; the sets; the band.
- **A set is a numeral** (`Numeral`, drawn through `SetCircle bare`): the number is the button. It is an outline until pressed, solid once done, and paler when it stands for fewer than the target. A hold whose clock is running is the figure on a tile of ink. Its size comes from how many figures it could hold, never from what it says now, so a count going from 12 to 9 changes the number and nothing else.
- **The band** (`CardDock band`) is the card's foot, a shade deeper than the card. It holds what comes and goes, in Instrument Serif: the cue before the first set, what to do while resting, how the lift felt (`LaneChoice`), what happens next time, and **Next** once every set is in. It keeps its height from the start, so nothing above it moves when something arrives.
- **Cardio and mobility** are the same card: the name, one ruled line ("Cardio" and Distance, Time or On the clock; "Mobility" and the hold, or the routine's name and "2 of 5"), the target or the clock, the band.
- **A ladder** (lime) is named for its goal; one row under the name (`StepLine`) says which level today is, between an arrow to the easier one and an arrow to the harder. **A combo** (cyan) carries its badge over the name, then its moves, each a number and a name on a ruled line of its own (`ComboSteps`); what one set is ("8 each, no rest") is said on the line over the weight.
- **The back.** A tap on the card turns it over (`FlipGuide`); **How to** in the ⋯ does the same. The back has a kicker ("Push · how to") and the name where the front has them, a switch between Instructions and About it (`Segments`), then the picture, which takes about 70% of the room so the first words show under it, then the steps as a plain numbered list (`GuideInstructions plain`). A combo's back is its own guide (`ComboGuide`): how a combo goes, then a page a move. A tap on the name or the picture turns it back.
- No panel inside a card: nothing on a card is boxed off as a card of its own.
- The name, the numbers and the band never move or resize while the card is on screen.

### Text input
`TextInput` from `text.tsx`, on a `surface` with the one corner, `body` size, at least `touch.min` tall. Saving happens as you type. There is no Save button.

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
- **Finishing** a workout you trained gets its own screen in the workout's colour: "Done.", Klay's word, three numbers and the week so far, arriving a line at a time (`FadeInDown`, `base`, 90 ms apart; a fade with Reduce Motion) with a `done` buzz. Close goes to Today, where the next workout is on top of the deck.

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
- **Honest sets are the good news.** A set stopped short of its target (some reps, fewer than aimed at) is drawn exactly like a full one, and only its number is smaller. The You tab counts honest sets and time under control, never a hit rate or kilos as the headline. "Came back stronger" shows short sets that were later done in full.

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
  - Show it on white or the cream page, never on a family colour.
  - Never outline it, recolour it, stretch it or set it in type. It is always the clay object.
- **The pictures are clay.** The figures and the K are made of the same stuff, whatever look the screens wear. New pictures use the clay cast (`art/clay.mjs`). The stretch pictures are a clay figure, and the lift pictures show textbook form with a neutral neck.
- **Icons** for navigation and actions come from Phosphor Bold through `Icon` in `icon.tsx`. Use the shared `GearIcon` in `gear-icon.tsx` for equipment. Klay’s equipment drawings use the same 256-unit grid, 24-unit stroke and rounded ends.

## Do's and Don'ts

**Do**
- Use `ConfirmRemove` for every removal, and `BackButton` for every way back.
- Use `Text variant` or `...font.role` for every size, and `space`, `radii` and `touch` for every measure.
- Read `useColors()` on a card, and `colors` on the page.
- Give one primary button per screen.
- When something is disabled, say why next to it.

**Don't**
- Don't type a number for a size, corner, gap or colour in a screen. The guard test will fail.
- Don't hand-build a button, a back arrow, a close or a delete flow that a component already draws.
- Don't use red for anything but removing.
- Don't lift, light or sink anything on the page: no drop shadow, no sheen, no press that moves, and no line round a card, row, chip or tile. Tell things apart by their fill. (The glass tab bar is the one thing that floats.)
- Don't use a third typeface, Instrument Serif or italics outside a card's band, all-caps sentences, lower-case 800, or text below 13 pt.
- Don't cut text off with "…", and don't put a card inside a card.
- Don't add a setting where a default would do, or a screen where a line would do.
