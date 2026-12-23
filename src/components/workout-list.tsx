import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

import { WholeText } from "@/components/fit-text";
import { Icon } from "@/components/icon";
import { Text } from "@/components/text";
import { dimmed, fonts, font, mix, space, TEMPO } from "@/constants/theme";

/** The mark before a row's name, and the dot in the one you are on. */
const MARK = { size: 22, edge: 2, dot: 10, tick: 13 } as const;

/**
 * One row of a workout's list of cards: the same row on Today's card, before
 * the workout is started and after it is left part way, and in the workout's
 * own pull-down list, so they read and work as one list.
 *
 * Only the mark and the weight of the name say how a card stands; there is
 * no band, box or line through anything:
 * - to do: a ring in the card's colour;
 * - done: the ring filled, a tick in it, the name gone quiet;
 * - where you are: a ring of ink with a dot of the colour, the name in bold.
 * A tap, where there is one, goes to that card.
 */
export function WorkoutRow({ name, color, done = false, current = false, height, ground, accessibilityLabel, onPress, detail, strong = false, inked = false, children }: {
  /** On a band of colour (Today's card): every mark ringed in ink and filled with its kind's colour, a done one filled with ink. */
  inked?: boolean;
  name: string;
  /** The card's own colour: its kind's. */
  color: string;
  done?: boolean;
  current?: boolean;
  height: number;
  /** What the list lies on, for the quiet of a done name. */
  ground: string;
  accessibilityLabel: string;
  /** Left out, the row is only read. */
  onPress?: () => void;
  /** A figure at the row's end: the weight, the time. */
  detail?: string;
  /** That figure in full ink: it changed since last time. */
  strong?: boolean;
  /** Something small between the name and the figure: a ladder's pips. */
  children?: ReactNode;
}) {
  const ink = TEMPO.ink;
  const quiet = mix(ink, ground, 0.5);
  const row = (
    <>
      <View
        style={{
          width: MARK.size,
          height: MARK.size,
          borderRadius: MARK.size / 2,
          borderWidth: MARK.edge,
          borderColor: current || inked ? ink : color,
          backgroundColor: inked ? (done && !current ? ink : color) : done && !current ? color : "transparent",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {current ? (
          <View style={{ width: MARK.dot, height: MARK.dot, borderRadius: MARK.dot / 2, backgroundColor: inked ? ink : color }} />
        ) : done ? (
          <Icon name="check" size={MARK.tick} color={inked ? ground : ink} />
        ) : null}
      </View>
      <WholeText
        least={0.8}
        style={{ flex: 1, color: done && !current ? quiet : ink, fontFamily: current ? fonts.strong : fonts.text, ...font.body }}
      >
        {name}
      </WholeText>
      {children}
      {detail ? (
        <Text style={{ flexShrink: 0, color: strong ? ink : quiet, fontFamily: strong ? fonts.strong : fonts.text, ...font.caption, textAlign: "right", fontVariant: ["lining-nums", "tabular-nums"] }}>
          {detail}
        </Text>
      ) : null}
    </>
  );
  const laid = { flexDirection: "row", alignItems: "center", gap: space.s, height } as const;
  if (!onPress) {
    return (
      <View accessible role="listitem" accessibilityLabel={accessibilityLabel} style={laid}>
        {row}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      aria-selected={current}
      onPress={onPress}
      style={({ pressed }) => ({ ...laid, opacity: pressed ? dimmed.pressedText : 1 })}
    >
      {row}
    </Pressable>
  );
}
