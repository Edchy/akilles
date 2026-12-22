import type { Family } from "@/data/families";

/**
 * Tempo (19 December 2026), from design/visual-studies/Klay-III: a cream
 * page in one dark ink, every card's top a flat orange printed with track
 * lines, its foot cream; names and numbers in a condensed extra bold, words
 * in Archivo. Colour that says what something is — push, pull, legs, cardio —
 * lives in the marks, not the cards.
 *
 * Until then: Fresh Clay (lab, 30 November 2026). Bright plasticine cards, lit from above
 * and sitting on a cool shadow, on a cool putty page, in one dark ink. Colour
 * lives only on the cards; the page, the bar and the buttons stay putty and
 * ink. Rubik throughout: 800 for names and numbers, 400 to 700 for the rest.
 *
 * (Until 23 November 2026 there were looks to choose between in a Lab:
 * Dusk, Poster, Concrete and Clay. Clay stayed; see git history for the rest.)
 *
 * Each family of exercise — push, pull, legs, core, cardio, stretch — has
 * its own card colour (`CLAY_TONE`) and mark colour (`HUE`).
 */

/**
 * Five colours, picked by the user on 23 November 2026: salmon #E9967A,
 * sand #E3C7A1, tan #A98467, slate #4A4E69 and navy #22223B. Each family
 * has its own card in one of them (stretch a light slate from the same
 * family), so you see at once what is what.
 */
/** Tempo's orange: every card's top, the Start button, the tab you are on. */
export const TEMPO_ORANGE = "#FF602C";
const CORAL = TEMPO_ORANGE;
// A trial (22 Dec 2026), "track and field": orange and mint kept; pull a
// petrol teal, legs a sun yellow, core a red clay, mobility a sky blue.
// (Before: pull #7FB7F5, legs #E3C44B, core #AAABB3, mobility #B79CFF.)
const COBALT = "#14B8C4";
const MARIGOLD = "#F7B500";
/** Core: Clay's graphite, lightened so Tempo's ink reads on it. */
const GRAPHITE = "#E5484D";
/** Cardio: Clay's mint. */
const MINT = "#3CCB8A";
/** Mobility: Clay's lilac. */
const LILAC = "#62B0FF";
/** Next time against this time, on the end card: going up, going down. Deep enough to read on any day's colour. */
export const MOVE = { up: "#0F6B42", down: "#A1201A" } as const;
/** Tempo's slate: a lift on the workout's track, whatever its day. */
export const TEMPO_LIFT = "#2C3433";

/** Each family's colour as a mark: the little shape for push, pull, legs and the rest. */
export const HUE: Record<Family, string> = {
  push: CORAL,
  pull: COBALT,
  legs: MARIGOLD,
  core: GRAPHITE,
  cardio: MINT,
  mobility: LILAC,
  goal: MARIGOLD,
  // Slate: two Full body days must not read as two Pull days.
  full: TEMPO_LIFT,
};

/** Light words, for a dark card. */
const BONE_INK = "#FFFDF5";
/** Dark words, for a light card: Tempo's ink. */
const BLACK_INK = "#171914";

/**
 * Each family's card. `ink` is the words on it: navy on the light cards,
 * bone on slate and navy. `deep` is a done set: a shade deeper on a light
 * card, and salmon on a dark one, so it always stands out.
 */
export const CLAY_TONE: Record<Family, { card: string; deep: string; ink: string }> = {
  // Tempo: a card's top is its own kind's colour — push orange, pull blue,
  // legs yellow, core graphite, cardio mint, mobility lilac — in ink; a done
  // set is filled with ink. A full-body day is orange.
  push: { card: TEMPO_ORANGE, deep: BLACK_INK, ink: BLACK_INK },
  pull: { card: COBALT, deep: BLACK_INK, ink: BLACK_INK },
  legs: { card: MARIGOLD, deep: BLACK_INK, ink: BLACK_INK },
  core: { card: GRAPHITE, deep: BLACK_INK, ink: BLACK_INK },
  cardio: { card: MINT, deep: BLACK_INK, ink: BLACK_INK },
  mobility: { card: LILAC, deep: BLACK_INK, ink: BLACK_INK },
  goal: { card: TEMPO_ORANGE, deep: BLACK_INK, ink: BLACK_INK },
  full: { card: TEMPO_ORANGE, deep: BLACK_INK, ink: BLACK_INK },
};

/** The colour of a card's top for this kind of card, or of a day's card on Today (see `CLAY_TONE`). */
export const dayTop = (family: Family): string => CLAY_TONE[family].card;

/** Navy or bone, whichever reads better on a colour. */
function wordsOn(color: string): string {
  return contrast(color, BLACK_INK) >= contrast(color, BONE_INK) ? BLACK_INK : BONE_INK;
}

/** How far apart two colours are in lightness: 4.5 and up reads as text. */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, b2] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b2;
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Whether a family's card is dark, so what sits on it is lightened rather than darkened. */
const darkCard = (family: Family): boolean => CLAY_TONE[family].ink === BONE_INK;

export const CLAY_LOOK = {
  page: "#F3F1E9",
  /** The cream of a card's foot, a list, a number. */
  well: "#FFFDF6",
  ink: "#171914",
  // Tempo (20 December 2026): everything flat on the page, no line round
  // it, nothing floating or lit; a card is told from the page by its fill.
  /** A card: nothing round it. */
  puff: "0 0 0 0 transparent",
  /** A button, a row: the same. */
  bump: "0 0 0 0 transparent",
  /** Pressed: a shade of ink over it — never moved. */
  dent: "inset 0 0 0 999px rgba(23, 25, 20, 0.12)",
  /** What lies over the screen for a moment — a menu, a tip: the same line. */
  float: "0 10px 30px rgba(23, 25, 20, 0.18)",
};

/**
 * For a row with a border of its own, in Ink: the border is the line (in
 * `CLAY_LOOK.ink`, `stroke.ink` wide), and over it, drawn inside so nothing
 * moves, a second line when it is the one picked or up next, and the ink
 * shade of a press.
 */
export const inkOver = (on: boolean, pressed: boolean): string | undefined =>
  [on && "inset 0 0 0 2px #171914", pressed && "inset 0 0 0 999px rgba(23, 25, 20, 0.12)"].filter(Boolean).join(", ") || undefined;

/**
 * Tempo's flat surface: no line round it and no shadow, a line of ink only
 * when it is picked or lifted, a shade when pressed.
 */
export const flat = (on: boolean, pressed: boolean) => ({
  // Drawn inside, never a border: an empty border lets the card's colour show
  // round a white picture.
  borderWidth: 0,
  boxShadow: on ? `inset 0 0 0 ${stroke.ink}px ${CLAY_LOOK.ink}` : undefined,
  opacity: pressed ? dimmed.pressed : 1,
});

/** The page and what sits on it, in sand and the warm ink. */
export const colors = {
  /** Page background: sand. */
  bg: CLAY_LOOK.page,
  /** Raised panels and every secondary control. */
  surface: "#E7E5DA",
  /** A step above surface, for controls that sit on it. */
  raised: "#DCD9CC",
  /** Hairlines and progress tracks. */
  line: "#D5D2C6",
  /** A card that has to stand off the page: the workout card above the deck. */
  panel: CLAY_LOOK.well,
  panelEdge: CLAY_LOOK.ink,
  /** Primary text: the warm ink. */
  text: CLAY_LOOK.ink,
  /** Secondary text: targets, explanations, inactive tabs. Still 4.5:1 on sand. */
  muted: "#55564C",
  /** Hints. */
  faint: "#55564C",
  /** A placeholder — last time's number, shown as a starting point. */
  dim: "#6A6B60",
  /** The weight, a hit, the active thing. */
  rise: CLAY_LOOK.ink,
  /** A pressed row, a selected option. */
  riseWash: "rgba(23, 25, 20, 0.06)",
  /** Missed the target, or about to undo: information, not an error. */
  bend: CLAY_LOOK.ink,
  /** For what removes or deletes. Used sparingly. */
  danger: "#B42318",
  /** The primary button and anything filled. */
  cloud: CLAY_LOOK.ink,
  /** What a logged set fills with. */
  wash: CLAY_LOOK.ink,
  /** Text and glyphs on a filled button. */
  ink: CLAY_LOOK.well,
  white: "#FFFFFF",
  /** Shadows, and the dark that dims what's behind a card. Used with an opacity. */
  shade: "#000000",
  /** A set not yet done: a cream lump. */
  blank: CLAY_LOOK.well as string,
  /** What a screen paints behind itself. */
  ground: CLAY_LOOK.page as string,
};

/** The palette a screen draws with — the page above, or a family's card. */
export type Palette = typeof colors;

/**
 * Each family's colour where it is a mark rather than a card — the dots of
 * a workout's track, a shape in History: `field` its clay, `mark` its
 * pressed-in shade.
 */
export const FAMILY: Record<Family, { field: string; mark: string; dark: boolean }> = Object.fromEntries(
  Object.entries(HUE).map(([family, hue]) => [family, { field: hue, mark: hue, dark: false }]),
) as Record<Family, { field: string; mark: string; dark: boolean }>;

/**
 * The mobility card: white, exactly the clay pictures' own white (sampled from
 * assets/clay), so the clay figure stands on the card with no box round it,
 * and a soft grey at the foot.
 */
export const CLAY_CARD = { top: "#F9F9F7", foot: "#E3E0D8" };

/**
 * The white every exercise picture is drawn on. The how-to sheet takes it as
 * its own ground, so a picture has no edge: the figure stands on the page.
 */
export const PICTURE_WHITE = "#FAFAF8";
/** The white the films are made on (video/): what shows round one that does not fill its panel. */
export const FILM_WHITE = "#FCFCF9";

/**
 * Behind a list of rows with pictures (Swap, Add exercise, Replace): the
 * pictures' own white, so a picture has no edge and the rows need no boxes.
 * (A shade darker, until 16 December 2026: the grey page read as dirty.)
 */
export const pictureList = (): string => PICTURE_WHITE;

/** A family's row or card: its clay, and the ink. */
export const cardOf = (family: Family): { bg: string; ink: string } => ({ bg: CLAY_TONE[family].card, ink: CLAY_TONE[family].ink });

/** Outlined geometry uses its family's ink, rather than a second colour. */
export const MARK_EDGE = true;

/**
 * Tempo's card, measured from the study (design/visual-studies/Klay-III):
 * the orange top printed with track lines (`top`, `print`), the cream foot
 * the circles sit on (`foot`), a set not done yet a step darker (`blank`),
 * the next set's dashed ring in red (`ring`), and the ink of everything.
 */
export const TEMPO = {
  top: TEMPO_ORANGE,
  print: "rgba(255, 226, 196, 0.55)",
  foot: "#FFFDF6",
  blank: "#EEEADE",
  ring: "#CF3913",
  ink: BLACK_INK,
  onInk: BONE_INK,
  /** The tab bar's tabs you are not on, on its ink. */
  barQuiet: "#D9D9CF",
  /** The tab you are on: a lozenge of orange, its words in ink. */
  barOn: "#FF6939",
  /** The pencil on a dark box: the orange lifted, to stand out on ink. */
  pencil: "#FF7746",
  /** The card's hairline edge. */
  edge: "rgba(22, 27, 19, 0.11)",
} as const;

/**
 * How much of the family's colour is in a card's foot. A trial (22 Dec
 * 2026): a real tint of it (it was 0.16, nearly cream), under a top that is
 * the same colour taken nearly to ink (`cardTop`), with light words.
 */
export const FOOT_TINT = 0.46;
/** How far toward ink a card's top is taken, and the gear drawn on it. */
const TOP_SHADE = 0.8;
const ART_SHADE = 0.55;
/** The top of a workout card: the family's colour, very dark. */
export const cardTop = (family: Family): string => mix(dayTop(family), TEMPO.ink, TOP_SHADE);
/** The track lines printed on that top: only just lighter than it. */
export const cardPrint = (family: Family): string => mix(cardTop(family), TEMPO.onInk, 0.08);
/** The gear on that top: the family's colour, dark, a step up from the top itself. */
export const cardArt = (family: Family): string => mix(dayTop(family), TEMPO.ink, ART_SHADE);

/** The print on a workout card's foot: the foot's own colour, a step towards the family's. */
export const footPrint = (family: Family): string => mix(mix(TEMPO.foot, dayTop(family), FOOT_TINT), dayTop(family), 0.18);

/** What sits on a workout card's top: light words on the dark of the family's colour. */
export function topColors(family: Family): Palette {
  const card = cardTop(family);
  const ink = TEMPO.onInk;
  const step = (n: number) => mix(card, ink, n);
  return {
    ...fieldColors(family),
    bg: card,
    ground: card,
    surface: step(0.08),
    raised: step(0.16),
    line: step(0.3),
    panel: step(0.08),
    panelEdge: ink,
    text: ink,
    muted: step(0.7),
    faint: step(0.7),
    dim: step(0.55),
    rise: ink,
    riseWash: step(0.1),
    bend: ink,
    cloud: ink,
    ink: TEMPO.ink,
    wash: ink,
  };
}

/**
 * A workout card's palette: ink on a foot of the family's colour, paled; a
 * set not done in the family's colour itself, a done one filled with ink.
 * (The coloured top is drawn behind: `TempoTop`.)
 */
export function fieldColors(family: Family): Palette {
  const card = mix(TEMPO.foot, dayTop(family), FOOT_TINT);
  const ink = TEMPO.ink;
  const step = (n: number) => mix(card, ink, n);
  return {
    bg: card,
    surface: step(0.06),
    raised: step(0.1),
    line: mix(card, ink, 0.22),
    panel: step(0.06),
    panelEdge: ink,
    text: ink,
    muted: colors.muted,
    faint: colors.muted,
    dim: mix(ink, card, 0.4),
    rise: ink,
    riseWash: mix(card, ink, 0.08),
    bend: ink,
    danger: colors.danger,
    cloud: ink,
    ink: TEMPO.onInk,
    white: colors.white,
    shade: colors.shade,
    wash: ink,
    blank: dayTop(family),
    ground: card,
  };
}

/** A not-yet-done set on a family's card: a lump a step lighter (or darker) than the card. */
export const setBlank = (family: Family): string =>
  darkCard(family) ? mix(CLAY_TONE[family].card, "#FFFFFF", 0.14) : TEMPO.blank;

/** Mix two colours: `amount` of the way from one to the other. */
export function mix(from: string, to: string, amount: number): string {
  return `#${[1, 3, 5].map((at) => {
    const a = parseInt(from.slice(at, at + 2), 16);
    const b = parseInt(to.slice(at, at + 2), 16);
    return Math.round(a + (b - a) * amount).toString(16).padStart(2, "0");
  }).join("")}`;
}

/**
 * One face, Rubik: round-shouldered like the clay, and firm enough to read
 * across a gym. Extra bold for names, headings and the big numbers; regular
 * and medium for everything else. No italics are loaded, so the upright
 * stands in. Custom faces ignore `fontWeight` on iOS, so each weight is its
 * own family name; `Text` in `components/text.tsx` picks the right one from an
 * ordinary `fontWeight`, so most text never names a face at all.
 */
export const fonts = {
  /** Names and headings: Barlow Condensed's extra bold, set in capitals by the screens that want it. */
  display: "BarlowCondensed_800ExtraBold",
  /** Numbers: the weight, a target, a clock. */
  displayBold: "BarlowCondensed_800ExtraBold",
  /** Klay talking. */
  voice: "Archivo_500Medium",
  regular: "Archivo_500Medium",
  medium: "Archivo_600SemiBold",
  semibold: "Archivo_700Bold",
  bold: "Archivo_800ExtraBold",
  italic: "Archivo_500Medium",
  mediumItalic: "Archivo_600SemiBold",
  semiboldItalic: "Archivo_700Bold",
  /** The interface — tabs, buttons, chips, small labels. Reached with `<Text ui>`. */
  ui: "Archivo_600SemiBold",
  uiItalic: "Archivo_600SemiBold",
  uiMedium: "Archivo_600SemiBold",
  uiSemibold: "Archivo_700Bold",
  uiBold: "Archivo_800ExtraBold",
};

/**
 * The design system's measures. Every screen draws with these and nothing
 * else: a raw number for a font size, a corner, a padding, a margin or a gap
 * in a screen fails `tests/design-system.cjs`. Drawings (icons, marks, the
 * set circle) are left alone; they are pictures, not layout. See DESIGN.md.
 */

/**
 * Soft and round, like pressed clay. Five corners, by what carries them;
 * a circle is `pill` (or size / 2).
 */
export const radii = {
  /** A thin bar or track: a progress line, a slider's groove. */
  hair: 2,
  /** A small thing inside a card: a tag, a key, a little well. */
  small: 6,
  /** A row in a list, a field you type in, a box on a card. */
  row: 8,
  /** Buttons, chips and the bar. */
  button: 9,
  /**
   * Every big shape shares one corner, so the cards, the big buttons and the
   * bar read as one family (Tempo's 9): cards and the big rows of a list,
   */
  card: 9,
  /** a card that fills the screen — the workout's card, Today's card — */
  hero: 9,
  /** and the big buttons you move on with: Start, Next, Done. The bar is 12. */
  action: 9,
  /** Tempo's tab bar: a little rounder than a card. */
  bar: 12,
  /** Round ends, whatever the height. */
  pill: 999,
} as const;

/**
 * Space: between things (`gap`), inside things (`padding`), and around them
 * (`margin`). Eight steps; nothing in between.
 */
export const space = {
  /** A label and its detail, stacked. */
  xxs: 2,
  /** An icon and its word; lines of one thought. */
  xs: 4,
  /** Things in one control: chips, an icon and its label. */
  s: 8,
  /** Rows in a list; a label over what it labels. */
  m: 12,
  /** Inside a row or a card. */
  l: 16,
  /** The screen's side margin, and the space inside a sheet. */
  xl: 22,
  /** Between sections of a screen. */
  xxl: 28,
  /** Above and below a screen's whole content. */
  xxxl: 40,
} as const;

/** The screen's side margin: every screen, every sheet, and the bar. */
export const gutter = space.xl;

/**
 * Where a screen's content starts below the clock, and ends above the bar:
 * every tab and every screen pushed from one, so a Back or a first card
 * sits at the same height everywhere.
 */
export const screenEdge = { top: space.l, bottom: space.xxl } as const;

/**
 * Type, by role. Each is a size with the line it sits on; the face comes
 * from `Text` (Rubik throughout: 800 for names and numbers, 400 to 700 for
 * the rest). Use `<Text variant="body">`, or spread a role (`...font.body`) into a style.
 * Numbers bigger than `display` (the weight, the clock) are pictures sized
 * to fit their card, and are left to them.
 */
export const font = {
  /** Section labels, tags, the small print under a row. */
  caption: { fontSize: 13, lineHeight: 19 },
  /** A row's detail, a hint, a quiet link. */
  small: { fontSize: 15, lineHeight: 21 },
  /** Sentences in lists and sheets; button and row labels. */
  body: { fontSize: 17, lineHeight: 24 },
  /** Sentences that are the point of a screen: an explanation, a question. */
  lead: { fontSize: 19, lineHeight: 27 },
  /** A sheet's title, a row's big name, a number in a row. */
  heading: { fontSize: 22, lineHeight: 28 },
  /** A section's name; a big number in a list. */
  title: { fontSize: 28, lineHeight: 34 },
  /** A screen's name, a card's name: Today, Plan, Profile, a lift. */
  display: { fontSize: 40, lineHeight: 44 },
  /** A screen's headline, said once: "Done.", the end of a workout, History; a hold's clock. */
  hero: { fontSize: 52, lineHeight: 58 },
  /** The one number a screen is about: what you have lifted in all, a cardio target. */
  numeral: { fontSize: 72, lineHeight: 78 },
  /** Tempo: the small capitals over a card's name — Barbell, Cardio. */
  kicker: { fontSize: 14, lineHeight: 19 },
  /** Tempo: a cardio card's target, the biggest figures in the app. */
  figure: { fontSize: 124, lineHeight: 120 },
  /** Tempo: a card's name, in condensed capitals. */
  name: { fontSize: 45, lineHeight: 43 },
  /** Tempo: a tile's name on You (History, Settings). */
  tile: { fontSize: 24, lineHeight: 26 },
  /** Tempo: a workout's name in Plan's list. */
  planName: { fontSize: 32, lineHeight: 32 },
  /** Tempo: a day's name on Today's card. */
  dayCard: { fontSize: 56, lineHeight: 56 },
  /** Tempo: the words on a big button — Start, Continue — in condensed capitals. */
  action: { fontSize: 28, lineHeight: 32 },
  /** Tempo: the day's name over the workout's track. */
  day: { fontSize: 26, lineHeight: 30 },
} as const;
export type FontRole = keyof typeof font;

/** How big a thing you press is. Never smaller than `min`. */
export const touch = {
  /** The smallest thing a finger presses: a close, a back, a ⋯. */
  min: 44,
  /** A link or a row of text that does something. */
  link: 48,
  /** A one-line choice in a list: an exercise to swap to, a machine. */
  choice: 56,
  /** A button. */
  button: 60,
  /** A row that opens something. */
  row: 64,
  /** A big row: a workout in Plan. */
  rowLarge: 84,
} as const;

/** How a thing looks when pressed, or when it can't be pressed. */
export const dimmed = {
  /** Pressed: a button, a row. */
  pressed: 0.7,
  /** Pressed: a word with no box around it (a link, Back, Done). */
  pressedText: 0.5,
  /** Can't be pressed right now. Say why next to it. */
  disabled: 0.35,
  /** Waiting its turn in a sequence that lights one at a time: the tempo line. */
  // The tempo's waiting steps: quieter than the lit one, still readable.
  unlit: 0.8,
} as const;

/** Line widths: a hairline, an outline (the remove button, a picked chip), and the ink line the workout card is drawn in. */
/** Tempo draws in hairlines: `ink`, Clay's heavy outline, is now a fine line of ink. */
export const stroke = { hair: 1, outline: 2, ink: 1.5 } as const;

/**
 * The bottom bar: a floating white capsule, the same shape whether it
 * carries the tabs or the workout's Back, Leave and Skip.
 *
 * Deliberately oversized. The bar is used mid-set — sweaty hands, heart rate
 * up, half a glance — so each slot is a thumb-sized lozenge well past the 44pt
 * platform minimum, and the glyphs and labels read at arm's length.
 */
export const BAR = {
  /** Capsule height. */
  height: 80,
  /** Inset of the slots from the capsule's edge. */
  padding: 6,
  /**
   * Gap to the screen's sides — the content's own gutter, so the capsule
   * lines up with the buttons above it — and to its foot on phones without
   * a home bar.
   */
  margin: gutter,
  glyph: 24,
  label: 15,
} as const;

/**
 * The two looks (9 December 2026). Clay is everything above: puffy coloured
 * cards, round, lit. Calm is the same app, nothing moved, quieter: white
 * cards in black ink, corners about half as round, shadows down to a
 * hairline. Colour stays only where it says what something is — a family's
 * mark, the workout's track.
 *
 * The values above are the ones every screen reads as it draws (no style is
 * made ahead of time), so a look is put on by changing them in place and
 * drawing the app again from its root (`app/_layout.tsx`).
 */
export type Look = "clay" | "calm";

const CALM_INK = "#1C1D26";
const CALM = {
  tone: { card: "#FFFFFF", deep: CALM_INK, ink: CALM_INK },
  look: {
    page: "#F1F1F2",
    well: "#F4F4F5",
    puff: "0 1px 3px rgba(0, 0, 0, 0.08)",
    bump: "0 1px 2px rgba(0, 0, 0, 0.06)",
    dent: "inset 0 0 0 1px rgba(0, 0, 0, 0.08)",
    float: "0 10px 30px rgba(0, 0, 0, 0.16)",
  },
  colors: { surface: "#E8E8EA", raised: "#DEDEE1", line: "#D9D9DC" },
  radii: { small: 6, row: 8, button: 10, card: 14, hero: 14, action: 14 },
};

// Clay as it is above, kept to come back to.
const CLAY = {
  tone: Object.fromEntries(Object.entries(CLAY_TONE).map(([f, t]) => [f, { ...t }])) as typeof CLAY_TONE,
  look: { ...CLAY_LOOK },
  colors: { ...colors },
  radii: { ...radii },
};

let worn: Look = "clay";

/** The look being worn. */
export const lookNow = (): Look => worn;

/** Puts a look on: every value a screen reads changes in place. Redraw after. */
export function wearLook(look: Look): void {
  if (look === worn) return;
  worn = look;
  const tone = CLAY_TONE as Record<Family, { card: string; deep: string; ink: string }>;
  const looks = CLAY_LOOK as Record<string, string>;
  const palette = colors as Record<string, string>;
  const corners = radii as unknown as Record<string, number>;
  for (const f of Object.keys(tone) as Family[]) tone[f] = look === "calm" ? { ...CALM.tone } : { ...CLAY.tone[f] };
  Object.assign(looks, look === "calm" ? CALM.look : CLAY.look);
  Object.assign(palette, CLAY.colors);
  if (look === "calm") {
    Object.assign(palette, CALM.colors, {
      bg: CALM.look.page,
      panel: CALM.look.well,
      blank: CALM.look.well,
      ground: CALM.look.page,
      ink: CALM.look.well,
    });
  }
  Object.assign(corners, look === "calm" ? CALM.radii : CLAY.radii);
}

/**
 * A family's clay card whatever the look: in Calm, where every card is
 * white, the one workout that is up today still wears its colour.
 */
export const clayCardOf = (family: Family): { bg: string; ink: string } => ({ bg: CLAY.tone[family].card, ink: CLAY.tone[family].ink });

/**
 * The Profile's own colours: dark cards with light words, on a page of
 * colour in Clay (a plain page in Calm), and one light card — the time under
 * control — that stands out among them. Read as it draws, so it follows the
 * look.
 */
/**
 * You, in Tempo (the study's `s-you`): the cream page; the week on a deep
 * orange card, days trained in the bright one; the ways on as flat stone
 * tiles; the numbers on ink.
 */
export function profileColors() {
  const card = TEMPO.ink;
  const text = TEMPO.onInk;
  return {
    page: CLAY_LOOK.page,
    card,
    pressed: mix(card, text, 0.12),
    well: mix(card, text, 0.1),
    text,
    muted: mix(text, card, 0.28),
    line: mix(card, text, 0.16),
    /** The week's card, and the days on it. */
    week: "#7F391E",
    weekWell: mix("#7F391E", text, 0.16),
    weekDone: TEMPO_ORANGE,
    /** Light: what you tap on You (Exercises, History, Settings); the dark cards are to read. */
    light: "#E7E5DA",
    onLight: TEMPO.ink,
    onLightMuted: "#5E5F57",
  };
}

/**
 * You, read top to bottom in one pass: your week, what the work adds up to,
 * the two ways into your past, then the lifts that went up. Every block is
 * a card of clay, as on Plan and Next up; Plans and Settings follow below.
 */
