import { Fragment } from "react";
import { Pressable, View } from "react-native";

import { useColors } from "@/components/field";
import { Guide } from "@/components/guide";
import { Icon } from "@/components/icon";
import { Segments } from "@/components/segments";
import { Sheet } from "@/components/sheet";
import { Text } from "@/components/text";
import { useTourTarget } from "@/components/tour";
import { dimmed, font, fonts, PICTURE_WHITE, radii, space } from "@/constants/theme";
import type { Exercise } from "@/data/exercises";

/** How tall `ComboSteps` is: its line, a gap, its row. The card sizes itself round it. */
const STEP = 48;
export const COMBO_STRIP = font.kicker.lineHeight + space.s + STEP;

/**
 * A combo's moves, on its card over the circles: one line saying what a set
 * is here, then the moves in a row, numbered in the order they are done.
 * Only their short names: what each needs (the handle, the cable's height)
 * and how it goes is a tap away, with a picture (`ComboGuideSheet`).
 *
 * Always there and always `COMBO_STRIP` tall, so nothing on the card moves.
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
  const moves = exercise.combo?.moves ?? [];
  const each = exercise.sides ? `${reps} each side` : `${reps} each`;
  return (
    <View ref={tourRef} style={{ height: COMBO_STRIP, gap: space.s }}>
      <Text ui style={{ color: colors.text, fontFamily: fonts.semibold, ...font.kicker, letterSpacing: 0.63, textTransform: "uppercase" }}>
        {`One set is ${countWord(moves.length)} · ${each}`}
      </Text>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space.xs }}>
        {moves.map((move, i) => (
          <Fragment key={move.id}>
            {i > 0 ? <Icon name="forward" size={14} color={colors.text} /> : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${i + 1}: ${move.name}. ${move.line}`}
              accessibilityHint="Shows how it is done."
              onPress={() => onOpen(i)}
              style={({ pressed }) => ({
                flex: 1,
                height: STEP,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: space.s,
                borderRadius: radii.button,
                borderCurve: "continuous",
                backgroundColor: colors.raised,
                opacity: pressed ? dimmed.pressed : 1,
              })}
            >
              <Text aria-hidden style={{ color: colors.dim, fontFamily: fonts.display, ...font.heading }}>{i + 1}</Text>
              <Text style={{ color: colors.text, fontFamily: fonts.display, ...font.heading }}>{move.short}</Text>
            </Pressable>
          </Fragment>
        ))}
      </View>
    </View>
  );
}

const countWord = (n: number): string => (n === 2 ? "both" : n === 3 ? "all three" : `all ${n}`);

/**
 * How a combo's moves are done: one move at a time, with the others a tap
 * away at the top, so the three can be read through without closing it.
 */
export function ComboGuideSheet({ visible, exercise, at, onAt, onClose }: {
  visible: boolean;
  exercise: Exercise;
  at: number;
  onAt: (at: number) => void;
  onClose: () => void;
}) {
  const colors = useColors();
  const moves = exercise.combo?.moves ?? [];
  const move = moves[Math.min(at, moves.length - 1)];
  if (!move) return null;
  return (
    <Sheet visible={visible} title={move.name} closeLabel="Done" onClose={onClose} background={PICTURE_WHITE} scrollKey={move.id}>
      <View style={{ gap: space.l, paddingTop: space.s, width: "100%", maxWidth: 640, alignSelf: "center" }}>
        <Segments
          options={moves.map((m, i) => ({ value: String(i), label: `${i + 1} ${m.short}` }))}
          value={String(at)}
          onChange={(v) => onAt(Number(v))}
        />
        {/* What this move needs, before how it goes: the one thing that changes between them. */}
        <Text style={{ color: colors.text, fontFamily: fonts.medium, ...font.lead }}>{move.line}</Text>
        <Guide key={move.id} id={move.id} cue={move.line} onWhite />
      </View>
    </Sheet>
  );
}
