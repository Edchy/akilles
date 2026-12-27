import type { Family } from "@/data/families";

/**
 * Tempo uses one dark ink on cream. Family colours carry from the small
 * movement marks to the workout cards. Push shares the app's orange.
 */
export const TEMPO_ORANGE = "#FF602C";
const RACE_BLUE = "#679FFF";
const KHAKI = "#C6B48D";
const CLAY_RED = "#D68D7F";
const SEA_GLASS = "#73B4A7";
const DUSK = "#A6A1C2";
const STEEL = "#98A9B6";

/** Format takes colour priority over family without changing exercise classification. */
export const FORMAT_TONE = { ladder: "#D1FF38", combo: "#54F1FF" } as const;
export type CardTone = Family | keyof typeof FORMAT_TONE;
/** Next time against this time, on the end card: going up, going down. Deep enough to read on any day's colour. */
export const MOVE = { up: "#0F6B42", down: "#A1201A" } as const;
/** Tempo's slate: a lift on the workout's track, whatever its day. */
export const TEMPO_LIFT = "#2C3433";

/** Each family's colour as a mark: the little shape for push, pull, legs and the rest. */
export const HUE: Record<Family, string> = {
  push: TEMPO_ORANGE,
  pull: RACE_BLUE,
  legs: KHAKI,
  core: CLAY_RED,
  cardio: SEA_GLASS,
  mobility: DUSK,
  goal: KHAKI,
  full: STEEL,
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
  // Exercise colours stay the same on mixed days.
  push: { card: TEMPO_ORANGE, deep: BLACK_INK, ink: BLACK_INK },
  pull: { card: RACE_BLUE, deep: BLACK_INK, ink: BLACK_INK },
  legs: { card: KHAKI, deep: BLACK_INK, ink: BLACK_INK },
  core: { card: CLAY_RED, deep: BLACK_INK, ink: BLACK_INK },
  cardio: { card: SEA_GLASS, deep: BLACK_INK, ink: BLACK_INK },
  mobility: { card: DUSK, deep: BLACK_INK, ink: BLACK_INK },
  goal: { card: TEMPO_ORANGE, deep: BLACK_INK, ink: BLACK_INK },
  full: { card: STEEL, deep: BLACK_INK, ink: BLACK_INK },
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
  [on && `inset 0 0 0 2px ${colors.text}`, pressed && "inset 0 0 0 999px rgba(23, 25, 20, 0.12)"].filter(Boolean).join(", ") || undefined;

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
  onDanger: "#FFFFFF",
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
export const pictureList = (): string => CARD_PAPER;

/**
 * Behind a list you search and filter (Add exercise, Swap): the pictures'
 * white in Original. In Black and White that white is the panel grey, the
 * same as the search field, the chips and the rows, which then had no edge
 * (27 December 2026); there the list sits on the page, as Exercises does.
 */
export const listGround = (): string => (appearance === "original" ? CARD_PAPER : colors.bg);

/**
 * What a filter or a search field is filled with while it is not picked. In
 * Black and White the surface is the panel grey, a shade off the page and the
 * same as a row: a filter there is a step darker, so it is seen as something
 * to tap. Picked, every filter is solid ink (27 December 2026).
 */
export const filterFill = (): string => (appearance === "original" ? colors.surface : colors.raised);
/** For a `Chip` used as a filter: its fill while it is not picked. */
export const filterStyle = (on: boolean) => (on ? {} : { backgroundColor: filterFill() });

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
  /** Light glass with dark labels and a translucent selection. */
  barGlass: "rgba(255, 253, 245, 0.62)",
  barQuiet: "#404238",
  /** Almost the bar's own glass, a shade deeper (27 December 2026; at 0.13 it was a grey block). */
  barOn: "rgba(23, 25, 20, 0.06)",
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
    onDanger: colors.onDanger,
    shade: colors.shade,
    wash: ink,
    blank: dayTop(family),
    ground: card,
  };
}

/** A not-yet-done set on a family's card: a lump a step lighter (or darker) than the card. */
export const setBlank = (family: Family): string =>
  darkCard(family) ? mix(CLAY_TONE[family].card, "#FFFFFF", 0.14) : TEMPO.blank;

/**
 * The dock at the foot of a workout card (23 December 2026): the tab bar's
 * ink, holding everything that is pressed. Light words; a set to do is a
 * lane of the family's own colour (`blank`).
 */
/**
 * A workout card's paper (23 December 2026): every kind of card, both its
 * sides, on the clay pictures' own white, in ink. The family's colour is a
 * dash on it — the mark by the kicker, the lanes on the dock — and no more.
 */
export let CARD_PAPER = PICTURE_WHITE;
/** The dock at the card's foot: an off-white a step under the paper (it was the bar's ink for a day). */
export let CARD_DOCK = "#EFEBDF";
/** What sits on a workout card's paper: ink on white. */
export function paperColors(family: CardTone): Palette {
  // A trial, 23 December 2026 (evening): the card is its family's colour
  // again, all of it, in ink. The set to do next is the one light thing on it.
  const ground = cardGround(family);
  return { ...colors, bg: ground, ground, panel: ground, blank: TEMPO.onInk, muted: mix(TEMPO.ink, ground, 0.28), line: mix(ground, TEMPO.ink, 0.22) };
}
/** One ground for both faces, plan rows, previews and the workout track. */
export const cardGround = (tone: CardTone): string =>
  appearance === "original" ? cardAccent(tone) : colors.panel;

export const cardAccent = (tone: CardTone): string =>
  tone === "ladder" || tone === "combo" ? FORMAT_TONE[tone] : original.tones[tone].card;

/**
 * In Black and White a card is the panel grey with one even line of ink round
 * it; its family is said by the family's mark (see `Mark`), never a coloured
 * stripe along its top (27 December 2026: on a round corner the stripe met
 * the line in a slant, and whatever sat in a corner cut into it).
 */
export const familyMarked = (): boolean => appearance !== "original";
/** The print on a workout card in its family's colour (23 December 2026): that colour, a step towards white. */
export const cardLines = (family: CardTone): string => mix(cardGround(family), appearance === "original" ? TEMPO.onInk : TEMPO.ink, appearance === "original" ? 0.1 : 0.055);
/** The band on a card's front, as a shade of ink laid over the card, so the print runs on under it. The same tone as `cardBand`. */
export let CARD_BAND_OVER = "rgba(23, 25, 20, 0.13)";
/** What sits on the dock: ink on its off-white, a lane not yet done in the family's colour. */
export function dockColors(family: CardTone): Palette {
  const step = (n: number) => mix(CARD_DOCK, TEMPO.ink, n);
  return {
    ...paperColors(family),
    bg: CARD_DOCK,
    ground: CARD_DOCK,
    surface: step(0.06),
    raised: step(0.12),
    line: step(0.2),
  };
}
/**
 * A set's lane on the dock. Three states that cannot be mistaken for each
 * other (23 December 2026: done and waiting were both pale): done is solid
 * ink with a light number; the one to do is the family's colour, beating;
 * the ones after it are that colour, paler.
 */
/** The band at a card's foot: the card's colour, a shade deeper. */
export const cardBand = (family: CardTone): string => mix(cardGround(family), TEMPO.ink, 0.13);
export const dockSet = (family: CardTone) => ({ wash: TEMPO.ink, onWash: cardGround(family), onBlank: TEMPO.ink });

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
  /** Words: sentences, details, anything read. */
  text: "BarlowCondensed_500Medium",
  /** Words that carry weight: a label, a button, a name in a row, a heading. */
  strong: "BarlowCondensed_700Bold",
  /**
   * Names, headings and numbers: Barlow Condensed's extra bold, set in
   * capitals. Two families in the whole app (23 December 2026): Barlow
   * Condensed in three weights, and Instrument Serif for a card's band.
   * Until then words were Archivo.
   */
  display: "BarlowCondensed_800ExtraBold",
  /**
   * A workout card's name, numbers and cue (a trial, 23 December 2026):
   * the same condensed extra bold as every heading, in capitals.
   * (Instrument Serif, Rubik, then Bricolage Grotesque, before it.)
   */
  card: "BarlowCondensed_800ExtraBold",
  /**
   * What the band at a card's foot says (23 December 2026): Instrument
   * Serif, large, a calmer voice than the label above it. Its italic for a
   * word that leads a line ("Own it:").
   */
  band: "InstrumentSerif_400Regular",
  bandItalic: "InstrumentSerif_400Regular_Italic",
};

/**
 * The design system's measures. Every screen draws with these and nothing
 * else: a raw number for a font size, a corner, a padding, a margin or a gap
 * in a screen fails `tests/design-system.cjs`. Drawings (icons, marks, the
 * set circle) are left alone; they are pictures, not layout. See DESIGN.md.
 */

/**
 * Corners. One for every shape there is (a card, a button, a row, a field,
 * a chip), so they read as one family; the bar's, a little rounder; a thin
 * track's; and round ends. Nothing else.
 */
export const radii = {
  /** Every card, button, row, field and box. */
  corner: 9,
  /** Sheet and navigation bar corners. */
  bar: 12,
  /** A thin bar or track: a progress line, a slider's groove. */
  hair: 2,
  /** Round ends, whatever the height; a circle. */
  pill: 999,
} as const;

/**
 * The lean of a lane mark (23 December 2026): the slanted stripe of the
 * workout's track, taken as the shape of what is pressed on a card. The
 * track's own stripes are small and lean further; a lane is big enough to
 * hold a number, so it leans less. `reach` is how far a lane's corners run
 * past its box each side, as a share of its height (half the lean's tangent).
 */
export const slant = { lane: "-14deg", track: "-20deg", reach: 0.125 } as const;

/**
 * Space: between things (`gap`), inside things (`padding`), and around them
 * (`margin`). Five steps; nothing in between, and nothing typed by hand.
 */
export const space = {
  /** An icon and its word; a label and its detail; lines of one thought. */
  xs: 4,
  /** Things in one control; rows in a list; a label over what it labels. */
  s: 8,
  /** Inside a row or a card. */
  m: 16,
  /** The screen's side margin, the space inside a sheet, and between sections. */
  l: 24,
  /** Above and below a screen's whole content. */
  xl: 40,
} as const;

/** The screen's side margin: every screen, every sheet, and the bar. */
export const gutter = space.l;

/**
 * Where a screen's content starts below the clock, and ends above the bar:
 * every tab and every screen pushed from one, so a Back or a first card
 * sits at the same height everywhere.
 */
export const screenEdge = { top: space.m, bottom: space.l } as const;

/**
 * Type, by role. Each is a size with the line it sits on; the face comes
 * from `Text` (Rubik throughout: 800 for names and numbers, 400 to 700 for
 * the rest). Use `<Text variant="body">`, or spread a role (`...font.body`) into a style.
 * Numbers bigger than `display` (the weight, the clock) are pictures sized
 * to fit their card, and are left to them.
 */
export const font = {
  /** Small print: a label, a tag, a row's detail, a hint. */
  caption: { fontSize: 14, lineHeight: 20 },
  /** Everything you read: sentences, button and row labels. */
  body: { fontSize: 17, lineHeight: 24 },
  /** A sheet's title, a row's big name, a number in a row. */
  heading: { fontSize: 22, lineHeight: 28 },
  /** A section's name, a big button's words, a workout's name in a list. */
  title: { fontSize: 28, lineHeight: 34 },
  /** A screen's name, a card's name: Today, Plan, a lift. */
  display: { fontSize: 44, lineHeight: 46 },
  /** A headline said once: a day's name on its card, "Done", a hold's clock. */
  hero: { fontSize: 56, lineHeight: 58 },
  /** The one number a screen is about: minutes, what you have lifted in all. */
  numeral: { fontSize: 72, lineHeight: 78 },
  /** A card's target, the biggest figures in the app. */
  figure: { fontSize: 124, lineHeight: 120 },
} as const;
export type FontRole = keyof typeof font;

/**
 * The small heading: over a group in a sheet, a part of a card, a card's
 * name. Small capitals, a little open, in the semibold. One way to say
 * "this is a label", everywhere: spread it into a style and add a colour.
 */
export const kicker = { fontFamily: fonts.strong, ...font.caption, letterSpacing: 0.63, textTransform: "uppercase" } as const;

/** How big a thing you press is: three heights, and how far past its edge a small one still answers. */
export const touch = {
  /** A small control: a close, a back, a ⋯, a link, a chip. */
  min: 44,
  /** A row in a list, and a button. */
  row: 56,
  /** The big button you move on with: Start, Next, Done. */
  button: 64,
  /** Round a control smaller than `min`: its `hitSlop`. */
  slop: 8,
} as const;

/**
 * A row's box: every row you press in a list is laid out by this, whatever
 * it is filled with. Spread it, then add a colour.
 */
export const rowBox = {
  flexDirection: "row",
  alignItems: "center",
  gap: space.s,
  minHeight: touch.row,
  paddingHorizontal: space.m,
  paddingVertical: space.s,
  borderRadius: radii.corner,
  borderCurve: "continuous",
} as const;

/** An icon's size: beside small words, beside a row's or a button's words, and on its own. */
export const iconSize = { s: 16, m: 20, l: 24 } as const;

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
  /** Quiet words on a colour that has no muted ink of its own (a family's row, a tile). On the page or a card, use `colors.muted`. */
  quiet: 0.7,
} as const;

/** Line widths: a hairline, an outline (the remove button, a picked chip), and the ink line the workout card is drawn in. */
/** Tempo draws in hairlines: `ink`, Clay's heavy outline, is now a fine line of ink. */
export const stroke = { hair: 1, outline: 2, ink: 1.5 } as const;

/**
 * The bottom bar is a floating glass panel.
 *
 * Deliberately oversized. The bar is used mid-set — sweaty hands, heart rate
 * up, half a glance — so each slot is a thumb-sized lozenge well past the 44pt
 * platform minimum, and the icons read at arm's length.
 */
export const BAR = {
  /** Capsule height: the big button's. */
  height: touch.button,
  /** Inset of the slots from the bar's edge. */
  padding: 6,
  /**
   * Gap to the screen's sides — the content's own gutter, so the capsule
   * lines up with the buttons above it — and to its foot on phones without
   * a home bar.
   */
  margin: gutter,
  glyph: iconSize.l,
} as const;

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
  const mono = appearance !== "original";
  const card = mono ? colors.panel : TEMPO.ink;
  const text = mono ? colors.text : TEMPO.onInk;
  return {
    page: CLAY_LOOK.page,
    card,
    pressed: mix(card, text, 0.12),
    well: mix(card, text, 0.1),
    text,
    muted: mix(text, card, 0.28),
    line: mix(card, text, 0.16),
    /** The week's card, and the days on it. */
    week: mono ? card : "#7F391E",
    weekWell: mix(mono ? card : "#7F391E", text, 0.16),
    weekDone: TEMPO_ORANGE,
    /** Light: what you tap on You (Exercises, History, Settings); the dark cards are to read. */
    light: colors.surface,
    onLight: TEMPO.ink,
    onLightMuted: mono ? colors.muted : "#5E5F57",
  };
}

/**
 * You, read top to bottom in one pass: your week, what the work adds up to,
 * the two ways into your past, then the lifts that went up. Every block is
 * a card of clay, as on Plan and Next up; Plans and Settings follow below.
 */

export const appearances = ["original", "black", "white"] as const;
export type Appearance = typeof appearances[number];
export let appearance: Appearance = "original";

const original = {
  colors: { ...colors }, look: { ...CLAY_LOOK }, tempo: { ...TEMPO }, move: { ...MOVE },
  tones: { ...CLAY_TONE }, paper: PICTURE_WHITE, dock: CARD_DOCK, band: CARD_BAND_OVER,
};
export const samples = {
  original: { page: original.colors.bg, panel: original.colors.panel },
  black: { page: "#08090A", panel: "#1B1C1E" },
  white: { page: "#FFFFFF", panel: "#F2F2F2" },
};

/** Update the shared token tables before notifying the React tree. Always
 * derive from Original so switching through Black never tints White. */
export function applyAppearance(next: Appearance) {
  appearance = next;
  const dark = next === "black";
  const mono = next !== "original";
  const { page, panel } = samples[next];
  const text = dark ? "#F6F6F5" : "#101113";
  const muted = dark ? "#BDBEC1" : "#56575B";
  const line = dark ? "#46474B" : "#D4D4D6";
  const raised = dark ? "#353639" : "#E4E4E5";
  const wash = dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)";
  Object.assign(colors, original.colors, mono && {
    bg: page, ground: page, panel, surface: panel, raised, line, text, muted, faint: muted,
    dim: muted, panelEdge: text, rise: text, bend: text, cloud: text, wash: text,
    riseWash: wash, ink: page, blank: raised, onDanger: dark ? page : colors.white, danger: dark ? "#FF9087" : original.colors.danger,
  });
  Object.assign(CLAY_LOOK, original.look, mono && {
    page, well: panel, ink: text, dent: `inset 0 0 0 999px ${wash}`,
  });
  Object.assign(TEMPO, original.tempo, mono && {
    ink: text, onInk: page, foot: panel, blank: raised, barQuiet: muted, barOn: dark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.04)",
    barGlass: dark ? "rgba(34,35,38,0.84)" : "rgba(255,255,255,0.78)", edge: line,
  });
  Object.assign(MOVE, original.move, dark && { up: "#72DFAD", down: "#FFA59A" });
  for (const family of Object.keys(HUE) as Family[]) {
    CLAY_TONE[family] = mono ? { card: panel, deep: text, ink: text } : original.tones[family];
  }
  CARD_PAPER = mono ? panel : original.paper;
  CARD_DOCK = mono ? raised : original.dock;
  CARD_BAND_OVER = mono ? wash : original.band;
}
