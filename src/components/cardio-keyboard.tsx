import { createContext, useContext, useEffect, useId, useRef, useState, type PropsWithChildren } from "react";
import { InputAccessoryView, Keyboard, Platform, Pressable, ScrollView, View, type TextInput as NativeTextInput, type TextInputProps } from "react-native";
import { Text, TextInput } from "@/components/text";
import { colors, font, space, dimmed, touch } from "@/constants/theme";

import { EdgeFade, FADE } from "@/components/edge-fade";

/** Whether a field in the cardio card is being written in, the keyboard up. */
const Editing = createContext(false);
/**
 * True while the keyboard is up: what is only there to read — the target and
 * how hard — folds away, so the field sits under the name and nothing is left
 * cut in half at the top.
 */
export const useCardioEditing = () => useContext(Editing);

type Focus = { focus: (input: NativeTextInput) => void; blur: (input: NativeTextInput) => void; touchedInput: () => void };
const InputFocus = createContext<Focus | null>(null);

/** Numeric keyboards need an explicit way out on iOS. */
export function CardioInput({ onFocus, onBlur, onSubmitEditing, onTouchEnd, stays, handle, ...props }: TextInputProps & {
  /** Filled with a way to put the cursor here, for a button elsewhere on the card ("Write your time"). */
  handle?: { current: (() => void) | null };
  /** Typing here leaves the target in place: the target itself is being typed. */
  stays?: boolean;
}) {
  const input = useRef<NativeTextInput>(null);
  const shared = useContext(InputFocus);
  const focus = stays ? null : shared;
  const accessory = useId();
  if (handle) handle.current = () => input.current?.focus();
  return (
    <>
      <TextInput {...props} ref={input} inputAccessoryViewID={Platform.OS === "ios" ? accessory : undefined}
        underlineColorAndroid="transparent"
        returnKeyType="done" submitBehavior="blurAndSubmit"
        onFocus={(event) => { if (input.current) focus?.focus(input.current); onFocus?.(event); }}
        onBlur={(event) => { if (input.current) focus?.blur(input.current); onBlur?.(event); }}
        // Said for every field, the target's too (`stays`): unsaid, the area
        // takes the touch for one on the card and puts the keyboard away
        // as it comes up.
        onTouchEnd={(event) => { shared?.touchedInput(); onTouchEnd?.(event); }}
        onSubmitEditing={(event) => { onSubmitEditing?.(event); Keyboard.dismiss(); }} />
      {Platform.OS === "ios" ? (
        <InputAccessoryView nativeID={accessory} backgroundColor={colors.bg}>
          <View style={{ alignItems: "flex-end", borderTopWidth: 1, borderColor: colors.line, paddingHorizontal: space.m }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Dismiss keyboard" onPress={() => Keyboard.dismiss()}
              style={({ pressed }) => ({ minWidth: 64, minHeight: touch.min, alignItems: "center", justifyContent: "center", opacity: pressed ? dimmed.pressedText : 1 })}>
              <Text style={{ color: colors.text, ...font.body }}>Done</Text>
            </Pressable>
          </View>
        </InputAccessoryView>
      ) : null}
    </>
  );
}

/** Fixed at rest; only an open keyboard allows scrolling to the focused field. */
export function CardioKeyboardArea({ fade, side = 0, children }: PropsWithChildren<{
  /** The card's colour: anything scrolled up past the top fades into it. */
  fade?: string;
  /**
   * The card's margin each side, kept in here and not round it: so the dock
   * at its foot can run out to the card's edges, and down to what is under it.
   */
  side?: number;
}>) {
  const scroll = useRef<ScrollView>(null);
  const focused = useRef<NativeTextInput | null>(null);
  const keyboardTop = useRef<number | null>(null);
  const offset = useRef(0);
  const inputTouched = useRef(false);
  const dragging = useRef(false);
  const [editing, setEditing] = useState(false);
  const [height, setHeight] = useState(0);
  const [inset, setInset] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const frame = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

  const reveal = () => {
    if (!scroll.current || !focused.current) return;
    scroll.current.getNativeScrollRef()?.measureInWindow((_x, y, _width, viewportHeight) => {
      const top = keyboardTop.current;
      const padding = top === null ? 0 : Math.max(0, y + viewportHeight - top) + 60;
      setInset(padding);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = requestAnimationFrame(() => {
        focused.current?.measureInWindow((_ix, inputY, _iw, inputHeight) => {
          // Clear of the keyboard by a little: more, and a tall field (a cardio
          // result's figures) is pushed up until its label is out of sight.
          const bottom = top === null ? y + viewportHeight - 16 : Math.min(y + viewportHeight - 16, top - 24);
          const delta = inputY + inputHeight > bottom ? inputY + inputHeight - bottom : inputY < y + 12 ? inputY - y - 12 : 0;
          if (delta) scroll.current?.scrollTo({ y: Math.max(0, offset.current + delta), animated: true });
        });
      });
    });
  };
  const reset = () => {
    keyboardTop.current = null;
    setEditing(false);
    setInset(0);
    scroll.current?.scrollTo({ y: 0, animated: false });
    offset.current = 0;
    setScrolled(false);
  };
  useEffect(() => {
    const show = (event: { endCoordinates: { screenY: number } }) => { keyboardTop.current = event.endCoordinates.screenY; if (focused.current) { setEditing(true); reveal(); } };
    const subscriptions = [Keyboard.addListener("keyboardWillShow", show), Keyboard.addListener("keyboardDidShow", show), Keyboard.addListener("keyboardDidHide", reset)];
    const viewport = Platform.OS === "web" && typeof window !== "undefined" ? window.visualViewport : null;
    const resize = () => { if (viewport && focused.current) { keyboardTop.current = viewport.offsetTop + viewport.height; reveal(); } };
    viewport?.addEventListener("resize", resize);
    return () => { subscriptions.forEach((subscription) => subscription.remove()); viewport?.removeEventListener("resize", resize); if (frame.current !== null) cancelAnimationFrame(frame.current); };
  }, []);

  return (
    <InputFocus.Provider value={{
      focus: (input) => { focused.current = input; setEditing(true); reveal(); },
      blur: (input) => { if (focused.current === input) { focused.current = null; reset(); } },
      touchedInput: () => { inputTouched.current = true; },
    }}>
      <View style={{ flex: 1 }}>
      <ScrollView ref={scroll} style={{ flex: 1 }} scrollEnabled={editing} bounces={false} overScrollMode="never"
        keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" scrollEventThrottle={16}
        onTouchStart={() => { inputTouched.current = false; dragging.current = false; }}
        onTouchMove={() => { dragging.current = true; }}
        onTouchEnd={() => { if (!inputTouched.current && !dragging.current) Keyboard.dismiss(); }}
        onScroll={(event) => { offset.current = event.nativeEvent.contentOffset.y; setScrolled(offset.current > 2); }}
        onLayout={(event) => { setHeight(event.nativeEvent.layout.height); if (focused.current) reveal(); }}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: inset }}>
        {/* Tempo: from the top, under the name — the target on the orange, then
            how hard and the result on the cream — at rest and while writing. */}
        <View style={{ minHeight: height, justifyContent: "flex-start", paddingTop: space.xs, paddingBottom: side ? 0 : space.m, paddingHorizontal: side, gap: space.m }}>
          <Editing.Provider value={editing}>{children}</Editing.Provider>
        </View>
      </ScrollView>
      {fade && fade !== "transparent" && scrolled ? <EdgeFade color={fade} edge="top" height={FADE / 2} /> : null}
      </View>
    </InputFocus.Provider>
  );
}
