import { Pressable, View } from "react-native";

import { useColors } from "@/components/field";
import { Guide } from "@/components/guide";
import { Icon } from "@/components/icon";
import { Segments } from "@/components/segments";
import { Sheet } from "@/components/sheet";
import { Text } from "@/components/text";
import { useTourTarget } from "@/components/tour";
import { colors as base, dimmed, font, fonts, PICTURE_WHITE, radii, space } from "@/constants/theme";
import { comboMoves, type Exercise } from "@/data/exercises";

/** A move's row, the disc its number stands in, and the line that joins the discs. */
const ROW = 38;
const DISC = 24;
const RAIL = 2;
/** The room a move's short name has, so what each needs starts at the same place on every row. */
const NAME = 64;
/** How tall `ComboSteps` is: its line, a gap, a row a move. The card sizes itself round it. */
const HEAD = font.kicker.lineHeight + space.s;
export const comboStrip = (moves: number) => HEAD + ROW * moves;

/**
 * A combo's moves, on its card over the circles: one line saying what a set
 * is here, then the moves down the card, one under the other, as stops on
 * one line — the order they are done in, with nothing between them.
 *
 * Down, not across (until 22 December 2026 they were three chips in a row):
 * three across sat right over the three circles and read as one circle a
 * move. A list down reads as what it is, the steps inside a set, and the
 * circles under it stay the sets.
 *
 * Each row says the one thing that changes from the move before: the
 * handle, the cable's height, which way to face. How it goes is a tap away,
 * with a picture (`ComboGuideSheet`).
 *
 * Always there and always `comboStrip` tall, so nothing on the card moves.
 */
export function ComboSteps({ exercise, reps, active, onOpen }: {
  exercise: Exercise;
  /** The reps of each move, each arm: the number in the circles. */
  reps: number;
  /** On the card on top: the tour can point at it. */
  active: boolean;
  onOpen: (at: number) => void;
}) {
  const colors = useColors();
  const tourRef = useTourTarget("combo", active);
  const moves = comboMoves(exercise);
  const each = exercise.sides ? `${reps} each side` : `${reps} each`;
  return (
    <View ref={tourRef} style={{ height: comboStrip(moves.length) }}>
      <Text ui style={{ height: HEAD, color: colors.text, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>
        {`One set is ${countWord(moves.length)} · ${each}`}
      </Text>
      <View>
        {/* The line through the discs: one go, from the first move to the last. */}
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: (DISC - RAIL) / 2, width: RAIL, top: ROW / 2, bottom: ROW / 2, backgroundColor: colors.text }}
        />
        {moves.map((move, i) => (
          <Pressable
            key={move.id}
            accessibilityRole="button"
            accessibilityLabel={`${i + 1}: ${move.name}. ${move.line}`}
            accessibilityHint="Shows how it is done."
            onPress={() => onOpen(i)}
            style={({ pressed }) => ({ height: ROW, flexDirection: "row", alignItems: "center", gap: space.m, opacity: pressed ? dimmed.pressed : 1 })}
          >
            <View style={{ width: DISC, height: DISC, borderRadius: DISC / 2, alignItems: "center", justifyContent: "center", backgroundColor: colors.text }}>
              <Text aria-hidden style={{ color: colors.bg, fontFamily: fonts.display, ...font.small, lineHeight: DISC }}>{i + 1}</Text>
            </View>
            <Text style={{ width: NAME, color: colors.text, fontFamily: fonts.display, ...font.heading }}>{move.short}</Text>
            <Text style={{ flex: 1, color: colors.text, ...font.small }}>{move.setup}</Text>
            <Icon name="forward" size={14} color={colors.text} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const countWord = (n: number): string => (n === 2 ? "both" : n === 3 ? "all three" : `all ${n}`);

/** The sheet's first page, before the moves: how a combo goes. */
export const COMBO_HOW = 0;

/**
 * How a combo is done. Its first page says how a combo goes at all: the
 * moves in order by their own names, back to back, then the tap and the
 * rest, and what a set comes to (the number in the circle, of every move:
 * worked out, so it follows the card). After it, one page a move: that
 * exercise's own guide, the same one it has on a card of its own. All of them are a tap away at the top, so
 * they can be read through without closing it.
 *
 * `at` is `COMBO_HOW` for the first page, then 1 for the first move.
 */
export function ComboGuideSheet({ visible, exercise, reps, at, onAt, onClose }: {
  visible: boolean;
  exercise: Exercise;
  /** The reps of each move: the number in the circles. */
  reps: number;
  at: number;
  onAt: (at: number) => void;
  onClose: () => void;
}) {
  const colors = useColors();
  const moves = comboMoves(exercise);
  if (!moves.length) return null;
  const move = at === COMBO_HOW ? undefined : moves[Math.min(at, moves.length) - 1];
  // What a set comes to: the number in the circle, of every move.
  const total = `${moves.length} × ${reps} = ${moves.length * reps} reps${exercise.sides ? ", each side" : ""}`;
  return (
    <Sheet visible={visible} title={move ? move.name : exercise.name} closeLabel="Done" onClose={onClose} background={PICTURE_WHITE} scrollKey={move?.id ?? "how"}>
      <View style={{ gap: space.l, paddingTop: space.s, width: "100%", maxWidth: 640, alignSelf: "center" }}>
        <Segments
          options={[{ value: String(COMBO_HOW), label: "How" }, ...moves.map((m, i) => ({ value: String(i + 1), label: `${i + 1} ${m.short}` }))]}
          value={String(move ? at : COMBO_HOW)}
          onChange={(v) => onAt(Number(v))}
        />
        {move ? (
          <>
            {/* What this move needs, before how it goes: the one thing that changes between them. */}
            <Text style={{ color: colors.text, fontFamily: fonts.medium, ...font.lead }}>{move.line}</Text>
            <Guide key={move.id} id={move.id} cue={move.line} onWhite />
          </>
        ) : (
          <>
            <Text style={{ color: colors.text, fontFamily: fonts.medium, ...font.lead }}>
              {`This is a combo, a superset: ${numberWord(moves.length)} exercises done back to back, with no rest between them. All ${numberWord(moves.length)} together are one set.`}
            </Text>
            {/* The set, in the order it is done. Each move opens its own page. */}
            <View style={{ gap: space.m }}>
              {moves.map((m, i) => (
                <Pressable
                  key={m.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${i + 1}: ${m.name}. ${m.line}`}
                  accessibilityHint="Shows how it is done."
                  onPress={() => onAt(i + 1)}
                  style={({ pressed }) => ({ ...CARD, alignItems: "center", opacity: pressed ? dimmed.pressed : 1 })}
                >
                  <Text aria-hidden style={{ width: 30, color: base.text, fontFamily: fonts.bold, ...font.display }}>{i + 1}</Text>
                  <View style={{ flex: 1, gap: space.xs }}>
                    <Text ui style={{ color: base.text, ...font.body, fontWeight: "700" }}>{m.name}</Text>
                    <Text style={{ color: base.text, ...font.body }}>{i === 0 ? m.line : `Straight on, no rest. ${m.line}`}</Text>
                  </View>
                  <Icon name="forward" size={20} color={base.text} />
                </Pressable>
              ))}
              <View style={CARD}>
                <View style={{ width: 30, paddingTop: space.xs }}><Icon name="check" size={24} color={base.text} /></View>
                <View style={{ flex: 1, gap: space.xs }}>
                  <Text ui style={{ color: base.text, ...font.body, fontWeight: "700" }}>Then tap the circle, and rest</Text>
                  <Text style={{ color: base.text, ...font.body }}>
                    {`That was one set. The circle says ${reps}: that is ${reps} of each exercise, so a set is ${total}.`}
                  </Text>
                </View>
              </View>
            </View>
            <View style={{ gap: space.m, borderRadius: radii.button, borderCurve: "continuous", backgroundColor: base.text, padding: space.xl }}>
              <Text ui accessibilityRole="header" style={{ color: base.white, fontSize: font.body.fontSize, fontWeight: "700" }}>One weight, one count</Text>
              <Text style={{ color: base.white, ...font.body }}>
                The weight is the same for every move, so it has to be one you control on the hardest of them. If a move comes up short, count the fewest you did.
              </Text>
            </View>
          </>
        )}
      </View>
    </Sheet>
  );
}

/** A step on the first page: the same box as a step of any guide (`GuideInstructions`). */
const CARD = { flexDirection: "row", gap: space.l, alignItems: "flex-start", padding: space.xl, borderRadius: radii.button, borderCurve: "continuous", backgroundColor: base.surface } as const;

const numberWord = (n: number): string => (n === 2 ? "two" : n === 3 ? "three" : String(n));
