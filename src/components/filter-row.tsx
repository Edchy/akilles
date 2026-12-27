import { createContext, useContext, useId, useRef, useState, type PropsWithChildren } from "react";
import { Pressable, ScrollView, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { Icon } from "@/components/icon";
import { colors, iconSize, space, touch } from "@/constants/theme";

/**
 * The colour of the page a thing sits on, where it is not the app's own: a
 * sheet says its background here, so what fades into the page fades into it.
 */
export const PageGround = createContext<string | null>(null);

/**
 * One kind of filter, in one row that scrolls sideways (27 December 2026:
 * wrapped, six kinds of filter pushed the list off the first screen). It runs
 * out past the page's margin to the screen's edge.
 *
 * That there is more is always said, never left to a chip that happens to be
 * cut: at an end with more beyond it the chips fade into the page under an
 * arrow, and a tap on the arrow brings the next ones in. A row that fits has
 * neither.
 */
export function FilterRow({ label, children }: PropsWithChildren<{ label?: string }>) {
  const ground = useContext(PageGround) ?? colors.bg;
  const scroll = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [content, setContent] = useState(0);
  const [x, setX] = useState(0);
  const before = x > SLACK;
  const after = width > 0 && content - width - x > SLACK;
  const go = (by: number) => scroll.current?.scrollTo({ x: Math.max(0, Math.min(content - width, x + by * width * STEP)), animated: true });
  return (
    <View style={{ marginHorizontal: -space.l }}>
      <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
        accessibilityRole={label ? "radiogroup" : undefined} accessibilityLabel={label}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onContentSizeChange={(w) => setContent(w)}
        onScroll={(e) => setX(e.nativeEvent.contentOffset.x)}
        scrollEventThrottle={32}
        style={{ flexGrow: 0 }}
        contentContainerStyle={{ gap: space.s, paddingHorizontal: space.l }}>
        {children}
      </ScrollView>
      {before ? <More side="left" ground={ground} onPress={() => go(-1)} /> : null}
      {after ? <More side="right" ground={ground} onPress={() => go(1)} /> : null}
    </View>
  );
}

/** How near an end counts as at it, and how much of the row an arrow brings in. */
const SLACK = 4;
const STEP = 0.7;
/** The fade and its arrow: as wide as a chip is tall, plus the page's margin. */
const CAP = touch.min + space.s;

function More({ side, ground, onPress }: { side: "left" | "right"; ground: string; onPress: () => void }) {
  const id = `filter-more-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const left = side === "left";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={left ? "Earlier filters" : "More filters"}
      onPress={onPress}
      style={{ position: "absolute", top: 0, bottom: 0, width: CAP, justifyContent: "center", ...(left ? { left: 0, alignItems: "flex-start", paddingLeft: space.xs } : { right: 0, alignItems: "flex-end", paddingRight: space.xs }) }}
    >
      <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0 }}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={id} x1={left ? "1" : "0"} y1="0" x2={left ? "0" : "1"} y2="0">
              <Stop offset="0" stopColor={ground} stopOpacity={0} />
              <Stop offset="0.55" stopColor={ground} stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill={`url(#${id})`} />
        </Svg>
      </View>
      <Icon name={left ? "back" : "forward"} size={iconSize.s} color={colors.text} />
    </Pressable>
  );
}
