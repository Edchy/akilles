import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";

import { EdgeFade, FADE } from "@/components/edge-fade";
import { easeOut } from "@/constants/motion";

/**
 * How far a card's content may shrink to fit before it scrolls instead:
 * three-quarters of its size still reads at arm's length.
 */
const LEAST = 0.75;
/** How long the content takes to come to a new size: a glide, never a jump. */
const GLIDE = 220;
/**
 * How long it waits before growing back. A card's content can be short for a
 * frame while one line gives way to another — the tip to the result, when the
 * last set goes in — and growing at once would pump it up and straight back.
 */
const SETTLE = 250;
/**
 * And before shrinking: a beat, while the card itself takes up its tighter
 * layout (see `LAYOUT.tight` in the workout), which may make shrinking
 * unnecessary after all.
 */
const BEAT = 120;

/**
 * A point measured inside a `Fit` (with `measureInWindow`, which leaves the
 * shrinking out), to where it is really drawn on screen; the point as it is
 * outside one.
 */
type Place = (x: number, y: number, at: (x: number, y: number) => void) => void;
const PlaceContext = createContext<Place>((x, y, at) => at(x, y));
export const useFitPlace = () => useContext(PlaceContext);

/**
 * A card's content, always whole. A card never grows and never scrolls, so
 * when what it holds is taller than its room — a long question, a note, an
 * extra line under the name — the content is drawn a little smaller, just
 * enough to fit, rather than cut off at the bottom. Its own layout is left
 * alone (a card's tight layout still comes first; this is the last resort),
 * so measuring never feeds back into what is measured. Only past `LEAST`,
 * which should never happen, does it scroll rather than shrink further.
 *
 * A new size is glided to, not jumped to: shrinking starts at once, growing
 * after a moment's wait, so a line changing never makes the card blink.
 */
export function Fit({
  children,
  contentContainerStyle,
  keyboardShouldPersistTaps,
  fade,
  onOver,
  onRoom,
  onScrollability,
}: {
  /** The room it has, whatever it holds: what is inside can size itself to it, rather than to itself. */
  onRoom?: (px: number) => void;
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  keyboardShouldPersistTaps?: "always" | "never" | "handled";
  /**
   * The card's colour. When it has to scroll after all, what runs past the
   * room fades into it at the edge (`EdgeFade`), rather than being cut by a
   * hard line that looks like a mistake.
   */
  fade?: string;
  /**
   * How far what it holds runs past its room, 0 when it fits: so the content
   * can count it against the room it measures for itself, which — inside
   * here — grows with whatever it holds and so can never say it is short.
   */
  onOver?: (px: number) => void;
  onScrollability?: (scrolls: boolean) => void;
}) {
  const [box, setBox] = useState(0);
  const [content, setContent] = useState(0);
  // Scrolled from the top, and at the very end: which edges fade.
  const [scrolled, setScrolled] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const over = box > 0 && content > box + 1;
  const ratio = over ? box / content : 1;
  const scrolls = ratio < LEAST;
  useEffect(() => {
    if (!scrolls || !onScrollability) return;
    onScrollability(true);
    return () => onScrollability(false);
  }, [scrolls, onScrollability]);
  const target = scrolls ? 1 : ratio;
  // The size it is drawn at, and the content's height it was worked out for.
  const scale = useSharedValue(target);
  const tall = useSharedValue(content);
  // The size it is on its way to. A new aim replaces the last one, so a
  // shrink still waiting its beat is called off if it is no longer needed.
  const aim = useRef<number | null>(null);
  // Shrunk about its middle across, and from its top down (see `shrunk`).
  const inside = useRef<View>(null);
  // The size it settles at: a point asked for is wanted where it comes to rest.
  const place = useCallback<Place>(
    (x, y, at) => {
      const s = target;
      if (s === 1 || !inside.current) return at(x, y);
      inside.current.measureInWindow((left, top, width) => at(left + width / 2 + (x - left - width / 2) * s, top + (y - top) * s));
    },
    [target],
  );
  useEffect(() => {
    if (box > 0 && content > 0) onOver?.(Math.max(0, Math.round(content - box)));
  }, [box, content, onOver]);
  useEffect(() => {
    if (box <= 0 || content <= 0) return;
    tall.value = content;
    if (aim.current === null) {
      // The card's first look: straight at its size, nothing to glide from.
      aim.current = target;
      scale.value = target;
      return;
    }
    if (Math.abs(target - aim.current) < 0.002) return;
    aim.current = target;
    const glide = withTiming(target, { duration: GLIDE, easing: easeOut });
    scale.value = withDelay(target < scale.value ? BEAT : SETTLE, glide);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, box, content]);
  // Shrunk about its middle, then lifted so its top stays at the top.
  const shrunk = useAnimatedStyle(() => ({
    transform: [{ translateY: (-tall.value * (1 - scale.value)) / 2 }, { scale: scale.value }],
  }));
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        scrollEnabled={scrolls}
        bounces={false}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
        onLayout={(e) => {
          setBox(e.nativeEvent.layout.height);
          onRoom?.(e.nativeEvent.layout.height);
        }}
        onScroll={(e) => {
          const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
          setScrolled(contentOffset.y > 2);
          setAtEnd(contentOffset.y + layoutMeasurement.height >= contentSize.height - 4);
        }}
        scrollEventThrottle={32}
        // Room under the last of it, so it can be scrolled clear of the fade.
        contentContainerStyle={{ flexGrow: 1, paddingBottom: scrolls && fade ? FADE / 2 : 0 }}
      >
        <Animated.View
          ref={inside}
          style={[{ flexGrow: 1 }, contentContainerStyle, scrolls ? null : shrunk]}
          onLayout={(e) => setContent(e.nativeEvent.layout.height)}
        >
          <PlaceContext.Provider value={place}>{children}</PlaceContext.Provider>
        </Animated.View>
      </ScrollView>
      {scrolls && fade && scrolled ? <EdgeFade color={fade} edge="top" height={FADE / 2} /> : null}
      {scrolls && fade && !atEnd ? <EdgeFade color={fade} /> : null}
    </View>
  );
}
