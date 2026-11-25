import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Backup } from "@/components/backup";
import { BackButton, ConfirmRemove } from "@/components/buttons";
import { useBarSpace } from "@/components/bottom-bar";
import { useOpenIntro } from "@/components/intro";
import { COLUMN } from "@/components/screen";
import { PlansSheet } from "@/components/plans-sheet";
import { OpenRow, Section, Sheet } from "@/components/sheet";
import { TestMode } from "@/components/test-mode";
import { TEST_MODE_OFFERED } from "@/store/test-mode";
import { Text } from "@/components/text";
import { colors, space, screenEdge } from "@/constants/theme";
import { forgetBody, loopInUse, loopName, loopsOf, useSession } from "@/store/session";

/**
 * Everything you set once and rarely touch, in one place, so the screens you
 * train from stay clear: where you are training, how Klay works, and your
 * data. Reached from the Settings card at the bottom of Profile.
 */
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const barSpace = useBarSpace();
  const router = useRouter();
  const { state, setState } = useSession();
  const openIntro = useOpenIntro();
  const [sheet, setSheet] = useState<"plan" | "backup" | "test" | "body" | null>(null);
  const others = loopsOf(state).length - 1;

  // Said at the start, for first weights only: shown so it can be taken back.
  const body =
    state.lifter &&
    (state.lifter.bodyweight !== undefined || state.lifter.sex !== undefined || state.lifter.pushUps !== undefined);
  const PUSH_UPS_SAID = { none: "No push-ups yet", few: "1 to 10 push-ups", some: "11 to 25 push-ups", many: "More than 25 push-ups" } as const;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{
        paddingTop: insets.top + screenEdge.top,
        paddingHorizontal: space.xl,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        paddingBottom: barSpace + screenEdge.bottom,
        gap: space.xxl,
      }}
    >
      <BackButton accessibilityLabel="Back to Profile" onPress={() => router.back()} />

      <Section label="Your plan">
        <OpenRow
          title={loopName(state, loopInUse(state))}
          detail={others > 0 ? `${others === 1 ? "One other plan" : `${others} other plans`} waiting. Switch, add or rename.` : "Add a plan, or rename this one."}
          onPress={() => setSheet("plan")}
        />
      </Section>

      <Section label="About Klay">
        <OpenRow title="How Klay works" detail="A one-minute film" onPress={openIntro} />
        <OpenRow title="What Klay believes" detail="Why it works the way it does" onPress={() => router.push("/about")} />
      </Section>

      <Section label="Your training">
        <OpenRow
          title="Backup & restore"
          detail="Save everything to a file, or put it back"
          onPress={() => setSheet("backup")}
        />
        {TEST_MODE_OFFERED ? (
          <OpenRow
            title="Test mode"
            detail="Try things out without touching your training"
            onPress={() => setSheet("test")}
          />
        ) : null}
        {body ? (
          <OpenRow
            title="What you told Klay"
            detail="Your weight, sex and push-ups, used only to guess first weights"
            onPress={() => setSheet("body")}
          />
        ) : null}
      </Section>

      <PlansSheet visible={sheet === "plan"} onClose={() => setSheet(null)} />
      <Sheet
        visible={sheet === "backup"}
        title="Backup"
        closeLabel="Done"
        onClose={() => setSheet(null)}
      >
        <Backup />
      </Sheet>
      <Sheet
        visible={sheet === "test"}
        title="Test mode"
        closeLabel="Done"
        onClose={() => setSheet(null)}
      >
        <TestMode onDone={() => setSheet(null)} />
      </Sheet>
      <Sheet
        visible={sheet === "body"}
        title="What you told Klay"
        closeLabel="Done"
        onClose={() => setSheet(null)}
      >
        <View style={{ gap: space.xl, paddingTop: space.s }}>
          <Text variant="lead" style={{ color: colors.text }}>
            {[
              state.lifter?.bodyweight !== undefined ? `${state.lifter.bodyweight} kg` : null,
              state.lifter?.sex ? (state.lifter.sex === "woman" ? "Female" : "Male") : null,
              state.lifter?.pushUps ? PUSH_UPS_SAID[state.lifter.pushUps] : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          <Text variant="lead" style={{ color: colors.text }}>
            Klay uses these only to guess the weight for an exercise you have never done. They stay
            on your phone. Once you have trained, your own weights matter more.
          </Text>
          <ConfirmRemove
            label="Forget them"
            warning="Klay forgets what you told it. Your weights and your history stay."
            onConfirm={() => {
              setState((s) => forgetBody(s));
              setSheet(null);
            }}
          />
        </View>
      </Sheet>
    </ScrollView>
  );
}
