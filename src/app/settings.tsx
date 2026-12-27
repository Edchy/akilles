import { useRouter } from "expo-router";
import { AppearancePicker } from "@/components/appearance-picker";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Backup } from "@/components/backup";
import { BackButton, ConfirmRemove } from "@/components/buttons";
import { useBarSpace } from "@/components/bottom-bar";
import { useOpenIntro } from "@/components/intro";
import { COLUMN } from "@/components/screen";
import { OpenRow, Section, Sheet } from "@/components/sheet";
import { SoundLog } from "@/components/sound-log";
import { TestMode } from "@/components/test-mode";
import { TEST_MODE_OFFERED } from "@/store/test-mode";
import { Text } from "@/components/text";
import { colors, fonts, font, space, screenEdge } from "@/constants/theme";
import { ChoiceRow } from "@/components/buttons";
import { SOUND_CHOICES } from "@/data/sound";
import { canStartOver, resetPlans, forgetBody, loopInUse, planTitle, startOver, picturesShown, setPicturesShown, setSound, soundOf, useSession } from "@/store/session";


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
  const [sheet, setSheet] = useState<"backup" | "test" | "body" | "sound" | "sound-log" | "pictures" | "over" | "plans" | null>(null);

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
        paddingHorizontal: space.l,
        width: "100%",
        maxWidth: COLUMN,
        alignSelf: "center",
        paddingBottom: barSpace + screenEdge.bottom,
        gap: space.l, // as History and Exercises, so the heading sits where theirs does
      }}
    >
      <BackButton accessibilityLabel="Back to You" onPress={() => router.back()} />
      <Text accessibilityRole="header" style={{ color: colors.text, fontFamily: fonts.display, ...font.hero }}>
        Settings
      </Text>

      <AppearancePicker />

      <Section label="About Klay">
        <OpenRow title="How Klay works" detail="A one-minute film" onPress={openIntro} />
        <OpenRow title="What Klay believes" detail="Why it works the way it does" onPress={() => router.push("/about")} />
      </Section>

      <Section label="Your training">
        <OpenRow
          title="Sound"
          detail={SOUND_CHOICES.find((c) => c.sound === soundOf(state))!.label}
          onPress={() => setSheet("sound")}
        />
        <OpenRow
          title="Stretch pictures"
          detail={picturesShown(state) ? "Shown on every move" : "Hidden: hold a move to see it"}
          onPress={() => setSheet("pictures")}
        />
        <OpenRow
          title="Backup & restore"
          detail="Save everything to a file, or put it back"
          onPress={() => setSheet("backup")}
        />
        {TEST_MODE_OFFERED ? (
          <OpenRow
            title="Sound log"
            detail="What the voice and chimes did, to find sound bugs"
            onPress={() => setSheet("sound-log")}
          />
        ) : null}
        {TEST_MODE_OFFERED ? (
          <OpenRow
            title="Test mode"
            detail="Try things out without touching your training"
            onPress={() => setSheet("test")}
          />
        ) : null}
        {canStartOver(state) && !state.active ? (
          <OpenRow
            title="Start plan over"
            detail={`Put ${planTitle(state, loopInUse(state))} back as Klay made it`}
            onPress={() => setSheet("over")}
          />
        ) : null}
        {/* The owner's, for clearing out after trying things: Expo Go and the Mac only. */}
        {TEST_MODE_OFFERED && !state.active ? (
          <OpenRow
            title="Reset plans"
            detail="Gym Plan One as Klay made it, and no other plans"
            onPress={() => setSheet("plans")}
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

      <Sheet
        visible={sheet === "backup"}
        title="Backup"
        closeLabel="Done"
        onClose={() => setSheet(null)}
      >
        <Backup />
      </Sheet>
      <Sheet
        visible={sheet === "sound"}
        title="Sound"
        closeLabel="Done"
        onClose={() => setSheet(null)}
      >
        <View style={{ gap: space.s, paddingTop: space.s }}>
          {SOUND_CHOICES.map((c) => (
            <ChoiceRow
              key={c.sound}
              label={c.label}
              detail={c.detail}
              selected={soundOf(state) === c.sound}
              selectionMode="single"
              onPress={() => setState((s) => setSound(s, c.sound))}
            />
          ))}
          <Text variant="caption" style={{ color: colors.muted }}>
            Klay lowers your music while it speaks or chimes, and brings it back after a few quiet seconds.
          </Text>
        </View>
      </Sheet>
      <Sheet
        visible={sheet === "sound-log"}
        title="Sound log"
        closeLabel="Done"
        onClose={() => setSheet(null)}
      >
        <SoundLog />
      </Sheet>
      {/* Here, not on Plan: rarely wanted, and not worth room on the screen you train from. */}
      <Sheet visible={sheet === "over"} title="Start plan over" closeLabel="Close" onClose={() => setSheet(null)}>
        <View style={{ gap: space.m, paddingTop: space.s }}>
          <Text style={{ color: colors.text, ...font.body }}>
            {`Puts ${planTitle(state, loopInUse(state))} back as Klay made it: its workouts and what is in them. Your weights and history stay.`}
          </Text>
          <ConfirmRemove
            label="Start over"
            confirmLabel="Start over"
            warning="The changes you made to this plan go. Your other plans are not touched."
            onConfirm={() => {
              setState((s) => startOver(s));
              setSheet(null);
            }}
          />
        </View>
      </Sheet>
      <Sheet visible={sheet === "plans"} title="Reset plans" closeLabel="Close" onClose={() => setSheet(null)}>
        <View style={{ gap: space.m, paddingTop: space.s }}>
          <Text style={{ color: colors.text, ...font.body }}>
            Puts you on Gym Plan One, as Klay made it: Push, Pull and Legs. Workouts you added or changed go, and so does every other plan. Your weights and history stay.
          </Text>
          <ConfirmRemove
            label="Reset plans"
            confirmLabel="Reset"
            warning="Every plan and workout you made goes for good."
            onConfirm={() => {
              setState((s) => resetPlans(s));
              setSheet(null);
            }}
          />
        </View>
      </Sheet>
      <Sheet
        visible={sheet === "pictures"}
        title="Stretch pictures"
        closeLabel="Done"
        onClose={() => setSheet(null)}
      >
        <View style={{ gap: space.s, paddingTop: space.s }}>
          {[
            { shown: true, label: "Show pictures", detail: "Each move with its picture, to follow along" },
            { shown: false, label: "Hide pictures", detail: "For when you know the moves: a bigger clock, and room for the words" },
          ].map((c) => (
            <ChoiceRow
              key={c.label}
              label={c.label}
              detail={c.detail}
              selected={picturesShown(state) === c.shown}
              selectionMode="single"
              onPress={() => setState((s) => setPicturesShown(s, c.shown))}
            />
          ))}
          <Text variant="caption" style={{ color: colors.muted }}>
            With pictures hidden, press and hold a move to see its picture.
          </Text>
        </View>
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
        <View style={{ gap: space.l, paddingTop: space.s }}>
          <Text variant="body" style={{ color: colors.text }}>
            {[
              state.lifter?.bodyweight !== undefined ? `${state.lifter.bodyweight} kg` : null,
              state.lifter?.sex ? (state.lifter.sex === "woman" ? "Female" : "Male") : null,
              state.lifter?.pushUps ? PUSH_UPS_SAID[state.lifter.pushUps] : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
          <Text variant="body" style={{ color: colors.text }}>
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
