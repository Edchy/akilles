import { Pressable, View } from "react-native";

import { useColors } from "@/components/field";
import { Guide } from "@/components/guide";
import { Icon } from "@/components/icon";
import { Segments } from "@/components/segments";
import { Sheet } from "@/components/sheet";
import { Text } from "@/components/text";
import { useTourTarget } from "@/components/tour";
import { dimmed, font, fonts, PICTURE_WHITE, space, stroke } from "@/constants/theme";
import type { Exercise } from "@/data/exercises";

/**
 * A combo's moves, on its card under the name: numbered, in the order they
 * are done, each with the line that says what changes for it and the reps.
 * Over them, the one thing to know: all of them, back to back, are one set.
 * Each row is a button that opens how that move is done (`ComboGuideSheet`).
 *
 * Always there and always the same height, so nothing on the card moves:
 * the weight and the circles take what room is left (see `TRAY.sizes`).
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
  const each = exercise.sides ? `${reps} with each arm` : `${reps} each`;
  return (
    <View ref={tourRef} style={{ marginTop: space.s }}>
      <Text style={{ textAlign: "center", color: colors.text, fontFamily: fonts.medium, ...font.small }}>
        {`One set is ${countWord(moves.length)}, back to back: ${each}.`}
      </Text>
      <View style={{ marginTop: space.s, borderTopWidth: stroke.hair, borderTopColor: colors.text }}>
        {moves.map((move, i) => (
          <Pressable
            key={move.id}
            accessibilityRole="button"
            accessibilityLabel={`${i + 1}: ${move.name}. ${move.line} ${each}.`}
            accessibilityHint="Shows how it is done."
            onPress={() => onOpen(i)}
            style={({ pressed }) => ({
              minHeight: 48,
              flexDirection: "row",
              alignItems: "center",
              gap: space.m,
              paddingVertical: space.xs,
              borderBottomWidth: stroke.hair,
              borderBottomColor: colors.text,
              backgroundColor: pressed ? colors.surface : "transparent",
              opacity: pressed ? dimmed.pressedText : 1,
            })}
          >
            <Text aria-hidden style={{ width: 14, color: colors.text, fontFamily: fonts.bold, ...font.small }}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontFamily: fonts.bold, ...font.small }}>{move.short}</Text>
              <Text style={{ color: colors.text, fontFamily: fonts.regular, ...font.caption }}>{move.line}</Text>
            </View>
            <Icon name="forward" size={16} color={colors.text} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const countWord = (n: number): string => (n === 2 ? "both moves" : n === 3 ? "all three moves" : `all ${n} moves`);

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
        <Guide key={move.id} id={move.id} cue={move.line} onWhite />
      </View>
    </Sheet>
  );
}
