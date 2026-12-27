import { useState } from "react";
import { Pressable, View } from "react-native";

import { Icon, type IconName } from "@/components/icon";
import { Sheet } from "@/components/sheet";
import { Text, TextInput } from "@/components/text";
import { colors, dimmed, font, fonts, iconSize, radii, rowBox, space, stroke, touch } from "@/constants/theme";
import { REQUESTS } from "@/lib/plan-advice";

/**
 * How Plan works, from the "?" beside the plan's name (27 December 2026;
 * the "?" was Ask Klay's placeholder, which is the button under the list
 * now). Everything the tab can do, each said once: the turn, a workout
 * opened, moved, paused, deleted, added and reset, and plans. The tour says
 * the same once, the first time; this is there whenever it is wanted.
 */
const HOW: { icon: IconName; title: string; text: string }[] = [
  { icon: "cards", title: "Your workouts take turns", text: "Each time you train you do the next workout down the list, then start from the top again. The one that is up is marked on its card." },
  { icon: "open", title: "Open a workout to change it", text: "Tap a workout. Inside you change its name, its exercises, their sets and ranges, and the order they come in." },
  { icon: "grip", title: "Change the order", text: "Hold the handle on the left of a workout and drag it up or down. That is its new place in the turn." },
  { icon: "pause", title: "Pause one", text: "Swipe a workout to the left and press Pause. It sits out of the turn, kept as it is, until you resume it the same way." },
  { icon: "close", title: "Delete one", text: "Swipe a workout to the left and press Delete, or open it and delete it at the foot. What you lifted in it stays in your history." },
  { icon: "plus", title: "Add one", text: "Add a workout is under the list. A new workout joins the turn at the end, and you can drag it where you want it." },
  { icon: "previous", title: "Go back to Klay's version", text: "A workout Klay made can be put back as it came: open it and press Reset this workout at the foot. Your weights stay." },
  { icon: "expand", title: "More than one plan", text: "A plan is one list of workouts. The name at the top opens your plans: tap one to use it, or make a new one. The plan you leave waits as it was, and your weights and history are the same in every plan." },
];

export function PlanHelpSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Sheet visible={visible} title="How Plan works" closeLabel="Done" onClose={onClose}>
      <View style={{ paddingTop: space.s, borderBottomWidth: stroke.ink, borderBottomColor: colors.text }}>
        {HOW.map((h) => (
          <View key={h.title} style={{ flexDirection: "row", gap: space.m, paddingVertical: space.m, borderTopWidth: stroke.ink, borderTopColor: colors.text }}>
            <View style={{ paddingTop: space.xs }}>
              <Icon name={h.icon} size={iconSize.m} color={colors.text} />
            </View>
            <View style={{ flex: 1, gap: space.xs }}>
              <Text accessibilityRole="header" style={{ color: colors.text, ...font.heading, fontFamily: fonts.strong }}>{h.title}</Text>
              <Text style={{ color: colors.text, ...font.body }}>{h.text}</Text>
            </View>
          </View>
        ))}
      </View>
    </Sheet>
  );
}

/**
 * Ask Klay, from the button under Plan's list: make a workout, or change
 * the plan, by saying what you want. The drawer as it will be used: quick
 * requests to press, a field to type in, a microphone to talk. Nothing
 * answers yet (see `lib/plan-advice`), and it says so, at the top and
 * whenever something is sent: it never pretends to have done anything.
 */
export function AskKlaySheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [text, setText] = useState("");
  // What was last sent or tried, and the plain answer that it can't be done yet.
  const [said, setSaid] = useState<{ asked: string; reply: string } | null>(null);
  const close = () => {
    setText("");
    setSaid(null);
    onClose();
  };
  const send = () => {
    const asked = text.trim();
    if (!asked) return;
    setSaid({ asked, reply: "Klay can't answer yet: this part isn't built. Nothing in your plan has changed." });
    setText("");
  };
  const round = (label: string, icon: IconName, onPress: () => void, filled: boolean, off = false) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => ({
        width: touch.row,
        height: touch.row,
        borderRadius: radii.pill,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: filled ? colors.text : colors.surface,
        opacity: off ? dimmed.disabled : pressed ? dimmed.pressed : 1,
      })}
    >
      <Icon name={icon} size={iconSize.m} color={filled ? colors.bg : colors.text} />
    </Pressable>
  );
  return (
    <Sheet
      visible={visible}
      title="Ask Klay"
      closeLabel="Close"
      onClose={close}
      foot={
        <View style={{ flexDirection: "row", alignItems: "center", gap: space.s }}>
          <TextInput
            value={text}
            onChangeText={setText}
            accessibilityLabel="What you want"
            placeholder="Say what you want"
            placeholderTextColor={colors.muted}
            selectionColor={colors.text}
            returnKeyType="send"
            onSubmitEditing={send}
            style={{ flex: 1, minHeight: touch.row, paddingHorizontal: space.m, borderRadius: radii.corner, backgroundColor: colors.surface, color: colors.text, ...font.body }}
          />
          {text.trim()
            ? round("Send", "send", send, true)
            : round("Talk", "microphone", () => setSaid({ asked: "", reply: "Talking to Klay isn't built yet." }), false)}
        </View>
      }
    >
      <View style={{ gap: space.l, paddingTop: space.s }}>
        <View style={{ gap: space.xs, padding: space.m, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.surface }}>
          <Text style={{ color: colors.text, ...font.body, fontFamily: fonts.strong }}>Not built yet.</Text>
          <Text style={{ color: colors.text, ...font.body }}>
            This is where it will be. Say what you want, typed or spoken, and Klay shows the change it would make. Nothing changes until you say yes.
          </Text>
        </View>
        {said ? (
          <View accessibilityLiveRegion="polite" style={{ gap: space.s }}>
            {said.asked ? (
              <View style={{ alignSelf: "flex-end", maxWidth: "85%", paddingHorizontal: space.m, paddingVertical: space.s, borderRadius: radii.corner, borderCurve: "continuous", backgroundColor: colors.text }}>
                <Text style={{ color: colors.bg, ...font.body }}>{said.asked}</Text>
              </View>
            ) : null}
            <Text style={{ color: colors.text, ...font.body }}>{said.reply}</Text>
          </View>
        ) : null}
        {REQUESTS.map((group) => (
          <View key={group.title} style={{ gap: space.s }}>
            <Text accessibilityRole="header" style={{ color: colors.text, ...font.heading, fontFamily: fonts.strong }}>{group.title}</Text>
            {group.asks.map((ask) => (
              <Pressable
                key={ask}
                accessibilityRole="button"
                accessibilityLabel={ask}
                accessibilityHint="Puts it in the field, to send or change."
                onPress={() => { setSaid(null); setText(ask); }}
                style={({ pressed }) => ({ ...rowBox, flexDirection: "row", alignItems: "center", gap: space.s, backgroundColor: colors.surface, opacity: pressed ? dimmed.pressed : 1 })}
              >
                <Text style={{ flex: 1, color: colors.text, ...font.body, fontFamily: fonts.strong }}>{ask}</Text>
                <Icon name="plus" size={iconSize.s} color={colors.text} />
              </Pressable>
            ))}
          </View>
        ))}
      </View>
    </Sheet>
  );
}
