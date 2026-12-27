import { Pressable, View } from "react-native";

import { useColors } from "@/components/field";
import { FitLines } from "@/components/fit-text";
import { Guide } from "@/components/guide";
import { Icon } from "@/components/icon";
import { Tabs } from "@/components/tabs";
import { Text } from "@/components/text";
import { useTourTarget } from "@/components/tour";
import { colors as base, dimmed, font, fonts, radii, space, iconSize, kicker, stroke, touch } from "@/constants/theme";
import { fullName } from "@/lib/exercise-name";
import { comboMoves, type Exercise } from "@/data/exercises";

/** A move's row: its number, big, with its name and what it needs beside it. */
const ROW = 48;
/** The room a move's number has, so every name starts at the same place. */
const NUMBER = 20;
/** How far a long move name may come down in size to stay on its line. */
const NAME_LEAST = 0.7;
/** How tall `ComboSteps` is: a row a move. The card sizes itself round it. */
export const comboStrip = (moves: number) => ROW * moves;

/**
 * A combo's moves, on its card under the weight: one rule saying what a set
 * is here, then the moves down the card by name, in the order they are
 * done, then what to do after the last.
 *
 * A plain list (23 December 2026): until then the moves were stops on a
 * line, numbered discs with one word each ("Side", "Front", "Rear"), under
 * a sentence in capitals. Read cold, it was not clear that the three were
 * one set, nor what a tap on a lane counted. Now the rule says it in its
 * own words, each move has its name, and the last line says when to tap.
 *
 * Down, not across (until 22 December 2026 they were three chips in a row):
 * three across sat right over the three sets and read as one set a move.
 *
 * How each goes is a tap away, with a picture, on the back of the card
 * (`ComboGuide`).
 *
 * Always there and always `comboStrip` tall, so nothing on the card moves.
 */
export function ComboSteps({ exercise, reps, active, compact, onOpen }: {
  exercise: Exercise;
  /** The reps of each move, each arm: the number in the lanes. */
  reps: number;
  /** On the card on top: the tour can point at it. */
  active: boolean;
  compact?: boolean;
  onOpen: (at: number) => void;
}) {
  const colors = useColors();
  const tourRef = useTourTarget("combo", active);
  const moves = comboMoves(exercise);
  const each = exercise.perHand ? `${reps} per arm` : exercise.sides ? `${reps} each side` : `${reps} each`;
  if (compact) return (
    <View ref={tourRef} style={{ borderBottomWidth: stroke.ink, borderColor: colors.text }}>
      <Text ui style={{ color: colors.text, ...kicker }}>{`${each} · no rest between moves`}</Text>
      <View style={{ flexDirection: "row" }}>
        {moves.map((move, i) => (
          <Pressable key={move.id} accessibilityRole="button" accessibilityLabel={fullName(move.name)}
            onPress={() => onOpen(i)} style={{ flex: 1, minHeight: touch.min, justifyContent: "center" }}>
            <Text style={{ color: colors.text, ...font.caption, fontFamily: fonts.strong }}>{`${i + 1} ${move.title ?? move.short}`}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
  return (
    // The moves are the hero (23 December 2026, late; the user's choice from
    // the board): each a big number and its name on a ruled line of its own,
    // what it needs small under the name. What a set is ("8 each, no rest")
    // is said on the line over the weight.
    <View ref={tourRef} style={{ height: comboStrip(moves.length) }}>
      {moves.map((move, i) => (
        <Pressable
          key={move.id}
          accessibilityRole="button"
          accessibilityLabel={`${i + 1}: ${move.name}. ${move.line}`}
          accessibilityHint="Shows how it is done."
          onPress={() => onOpen(i)}
          style={({ pressed }) => ({ height: ROW, flexDirection: "row", alignItems: "center", gap: space.m, borderBottomWidth: stroke.ink, borderBottomColor: colors.text, opacity: pressed ? dimmed.pressed : 1 })}
        >
          <Text aria-hidden style={{ width: NUMBER, color: colors.text, fontFamily: fonts.card, ...font.title }}>{i + 1}</Text>
          {/* One line a move: its name big, what it needs small at the far end. (Under the name it made each line taller, and the set numbers paid for it.) */}
          <Text numberOfLines={1} style={{ color: colors.text, fontFamily: fonts.card, ...font.title }}>{move.title ?? move.short}</Text>
          <FitLines lines={2} least={NAME_LEAST} style={{ flex: 1, textAlign: "right", color: colors.text, ...font.caption }}>{move.setup}</FitLines>
        </Pressable>
      ))}
    </View>
  );
}

const countWord = (n: number): string => (n === 2 ? "both" : n === 3 ? "all three" : `all ${n}`);

/** The guide's first page, before the moves: how a combo goes. */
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
export function ComboGuide({ exercise, reps, at, onAt, paused }: {
  exercise: Exercise;
  /** The reps of each move: the number in the circles. */
  reps: number;
  at: number;
  onAt: (at: number) => void;
  /** The card is not showing this side: its video waits. */
  paused?: boolean;
}) {
  const moves = comboMoves(exercise);
  if (!moves.length) return null;
  const shown = Math.max(1, Math.min(at || 1, moves.length));
  // One page (23 December 2026, night; it was a badge, four tabs and a page
  // a move, and read as confusing): what a set is in a sentence, the moves
  // in order, and what to do after. A tap on a move puts it in the picture.
  return (
      <View style={{ gap: space.m, width: "100%", maxWidth: 640, alignSelf: "center" }}>
        <Text style={{ color: base.text, fontFamily: fonts.strong, ...font.body }}>
          {`One set is all ${numberWord(moves.length)} moves back to back, ${reps} of each${exercise.perHand ? " per arm" : ""}, with the same weight. Then rest.`}
        </Text>
        <View>
          {moves.map((m, i) => (
            <Pressable
              key={m.id}
              accessibilityRole="button"
              aria-selected={shown === i + 1}
              accessibilityLabel={`${i + 1}: ${m.name}. ${m.line}`}
              accessibilityHint="Shows it in the picture."
              onPress={() => onAt(i + 1)}
              style={({ pressed }) => ({ ...CARD, opacity: pressed ? dimmed.pressed : 1 })}
            >
              <Text aria-hidden style={{ width: 30, color: base.text, fontFamily: fonts.card, ...font.display }}>{i + 1}</Text>
              <View style={{ flex: 1, gap: space.xs }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space.s }}>
                  <Text ui style={{ flexShrink: 1, color: base.text, ...font.body, fontFamily: fonts.strong }}>{fullName(m.name)}</Text>
                  {shown === i + 1 ? <Text ui style={{ color: base.text, ...kicker }}>In the picture</Text> : null}
                </View>
                <Text style={{ color: base.text, ...font.body }}>{m.line}</Text>
              </View>
            </Pressable>
          ))}
        </View>
        <Text style={{ color: base.text, ...font.body }}>
          Pick a weight you control on the hardest of them. If a move comes up short, count the fewest you did.
        </Text>
      </View>
  );
}

/** A step on the first page: a row on the paper under a hairline, as a step of any guide on a card's back (`GuideInstructions`, `plain`). */
const CARD = { flexDirection: "row", gap: space.m, alignItems: "flex-start", paddingVertical: space.m, borderTopWidth: stroke.hair, borderTopColor: base.line } as const;

const numberWord = (n: number): string => (n === 2 ? "two" : n === 3 ? "three" : String(n));
