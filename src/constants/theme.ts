import type { Family } from "@/data/families";

/**
 * Fresh Clay (lab, 30 November 2026). Bright plasticine cards, lit from above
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
const CORAL = "#FF7A59";
/** Darker than the sketch's #4C6FFF so white words on it pass 4.5:1. */
const COBALT = "#3D5BEB";
const MARIGOLD = "#FFB547";
const GRAPHITE = "#2B2D42";
const MINT = "#3CCB8A";
const LILAC = "#B79CFF";

/** Each family's colour as a mark: the little shape for push, pull, legs and the rest. */
export const HUE: Record<Family, string> = {
  push: CORAL,
  pull: COBALT,
  legs: MARIGOLD,
  core: GRAPHITE,
  cardio: MINT,
  mobility: LILAC,
  goal: MARIGOLD,
  // Graphite, not Pull's cobalt (until 18 December 2026): two Full body days read as two Pull days.
  full: GRAPHITE,
};

/** Light words, for a dark card. */
const BONE_INK = "#F7F8FC";
/** Dark words, for a light card. */
const BLACK_INK = "#1C1D26";

/**
 * Each family's card. `ink` is the words on it: navy on the light cards,
 * bone on slate and navy. `deep` is a done set: a shade deeper on a light
 * card, and salmon on a dark one, so it always stands out.
 */
export const CLAY_TONE: Record<Family, { card: string; deep: string; ink: string }> = {
  push: { card: CORAL, deep: "#E25A38", ink: BLACK_INK },
  pull: { card: COBALT, deep: "#2741C4", ink: BONE_INK },
  legs: { card: MARIGOLD, deep: "#E89A22", ink: BLACK_INK },
  core: { card: GRAPHITE, deep: CORAL, ink: BONE_INK },
  cardio: { card: MINT, deep: "#24AE70", ink: BLACK_INK },
  mobility: { card: LILAC, deep: "#9C7BF2", ink: BLACK_INK },
  goal: { card: MARIGOLD, deep: "#E89A22", ink: BLACK_INK },
  full: { card: GRAPHITE, deep: CORAL, ink: BONE_INK },
};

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
  page: "#EEF0F4",
  /** The near-white pressed into a card: a list, a number. */
  well: "#F8F9FC",
  ink: "#1C1D26",
  // Ink (14 December 2026): everything flat on the page, drawn with a line
  // of ink round it, nothing floating or lit. The line is drawn inside the
  // edge, so it takes no room and nothing moves when it comes or goes.
  /** A card: a line of ink round it. */
  puff: "inset 0 0 0 2.5px #1C1D26",
  /** A button, a row: the same line. */
  bump: "inset 0 0 0 2.5px #1C1D26",
  /** Pressed: the line, and a shade of ink over it — never moved. */
  dent: "inset 0 0 0 2.5px #1C1D26, inset 0 0 0 999px rgba(28, 29, 38, 0.14)",
  /** What lies over the screen for a moment — a menu, a tip: the same line. */
  float: "inset 0 0 0 2.5px #1C1D26",
};

/**
 * For a row with a border of its own, in Ink: the border is the line (in
 * `CLAY_LOOK.ink`, `stroke.ink` wide), and over it, drawn inside so nothing
 * moves, a second line when it is the one picked or up next, and the ink
 * shade of a press.
 */
export const inkOver = (on: boolean, pressed: boolean): string | undefined =>
  [on && "inset 0 0 0 2px #1C1D26", pressed && "inset 0 0 0 999px rgba(28, 29, 38, 0.14)"].filter(Boolean).join(", ") || undefined;

/** The page and what sits on it, in sand and the warm ink. */
export const colors = {
  /** Page background: sand. */
  bg: CLAY_LOOK.page,
  /** Raised panels and every secondary control. */
  surface: "#E4E7EE",
  /** A step above surface, for controls that sit on it. */
  raised: "#DADEE7",
  /** Hairlines and progress tracks. */
  line: "#D3D7E0",
  /** A card that has to stand off the page: the workout card above the deck. */
  panel: CLAY_LOOK.well,
  panelEdge: CLAY_LOOK.ink,
  /** Primary text: the warm ink. */
  text: CLAY_LOOK.ink,
  /** Secondary text: targets, explanations, inactive tabs. Still 4.5:1 on sand. */
  muted: "#545868",
  /** Hints. */
  faint: "#545868",
  /** A placeholder — last time's number, shown as a starting point. */
  dim: "#646878",
  /** The weight, a hit, the active thing. */
  rise: CLAY_LOOK.ink,
  /** A pressed row, a selected option. */
  riseWash: "rgba(28, 29, 38, 0.06)",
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

/** A workout card's palette: its family's clay, in the one warm ink; a done set pressed in, a shade deeper. */
export function fieldColors(family: Family): Palette {
  const { card, deep, ink } = CLAY_TONE[family];
  const dark = darkCard(family);
  // A step off the card, towards the light on a dark card and towards the
  // ink on a light one.
  const step = (n: number) => mix(card, dark ? "#FFFFFF" : ink, n);
  return {
    bg: card,
    surface: step(0.1),
    raised: step(0.16),
    line: mix(card, ink, 0.3),
    panel: step(0.1),
    panelEdge: ink,
    text: ink,
    // Close to the ink: secondary words on a card still read at 4.5:1 on
    // every light family, on the card and on its panel.
    muted: mix(ink, card, 0.12),
    faint: mix(ink, card, 0.12),
    dim: mix(ink, card, 0.32),
    rise: ink,
    riseWash: mix(card, ink, 0.1),
    bend: ink,
    danger: ink,
    // Anything filled, and a done set: the card pressed deeper (salmon on a
    // dark card), in whichever words read best on it.
    cloud: deep,
    ink: wordsOn(deep),
    white: colors.white,
    shade: colors.shade,
    wash: deep,
    blank: setBlank(family),
    ground: card,
  };
}

/** A not-yet-done set on a family's card: a lump a step lighter (or darker) than the card. */
const setBlank = (family: Family): string =>
  darkCard(family) ? mix(CLAY_TONE[family].card, "#FFFFFF", 0.14) : CLAY_LOOK.well;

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
  /** Names and headings. */
  display: "Rubik_800ExtraBold",
  /** Numbers: the weight, the circles, scores. */
  displayBold: "Rubik_800ExtraBold",
  /** Klay talking. */
  voice: "Rubik_500Medium",
  regular: "Rubik_400Regular",
  medium: "Rubik_500Medium",
  semibold: "Rubik_700Bold",
  bold: "Rubik_800ExtraBold",
  italic: "Rubik_400Regular",
  mediumItalic: "Rubik_500Medium",
  semiboldItalic: "Rubik_700Bold",
  /** The interface — tabs, buttons, chips, small labels. Reached with `<Text ui>`. */
  ui: "Rubik_500Medium",
  uiItalic: "Rubik_500Medium",
  uiMedium: "Rubik_500Medium",
  uiSemibold: "Rubik_600SemiBold",
  uiBold: "Rubik_700Bold",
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
  small: 12,
  /** A row in a list, a field you type in, a box on a card. */
  row: 16,
  /** Buttons, chips and the bar. */
  button: 20,
  /**
   * Every big shape shares one corner, so the cards, the big buttons and the
   * bar read as one family: cards and the big rows of a list,
   */
  card: 28,
  /** a card that fills the screen — the workout's card, Today's card — */
  hero: 28,
  /** and the big buttons you move on with: Start, Next, Done. The bar wears it too. */
  action: 28,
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
export const stroke = { hair: 1, outline: 2, ink: 2.5 } as const;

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
const PAGE_CLAY = "#C9B6FF";
export function profileColors() {
  const calm = lookNow() === "calm";
  const card = calm ? "#1C1D26" : "#2B2D42";
  const text = "#F7F8FC";
  return {
    page: calm ? colors.bg : PAGE_CLAY,
    card,
    pressed: mix(card, text, 0.12),
    well: mix(card, text, 0.1),
    text,
    muted: mix(text, card, 0.28),
    line: mix(card, text, 0.16),
    /** Light: what you tap on You (Exercises, History, Settings); the dark cards are to read. */
    light: calm ? "#FFFFFF" : "#F8F9FC",
    onLight: "#1C1D26",
    onLightMuted: "#545868",
  };
}

/**
 * You, read top to bottom in one pass: your week, what the work adds up to,
 * the two ways into your past, then the lifts that went up. Every block is
 * a card of clay, as on Plan and Next up; Plans and Settings follow below.
 */
