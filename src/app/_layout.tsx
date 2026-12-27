import { BarlowCondensed_500Medium, BarlowCondensed_700Bold, BarlowCondensed_800ExtraBold, useFonts } from "@expo-google-fonts/barlow-condensed";
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from "@expo-google-fonts/instrument-serif";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { Stack, usePathname } from "expo-router";
import Head from "expo-router/head";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  SafeAreaInsetsContext,
  SafeAreaProvider,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { BarActionsProvider, useBarHidden } from "@/components/bar-actions";
import { BottomBar } from "@/components/bottom-bar";
import { IntroProvider } from "@/components/intro";
import { TabButtons } from "@/components/tab-bar";
import { TestStrip } from "@/components/test-mode";
import { Button } from "@/components/buttons";
import { Text } from "@/components/text";
import { colors, fonts, font, space } from "@/constants/theme";
import { FROM_MAC } from "@/store/storage";
import { useReduceMotion } from "@/lib/use-reduce-motion";
import { SessionContext } from "@/store/session";
import { TestModeContext, useTestMode, type TestModeValue } from "@/store/test-mode";
import { AppearanceContext, useDeviceAppearance } from "@/store/appearance";
import { useSaved } from "@/store/use-saved";
import { initializeExerciseMedia, mediaEndpoint } from "@/lib/exercise-media";
import { setSoundLevel } from "@/lib/sound-level";


function Shell() {
  // A screen can replace the bar's buttons with its own; the bar itself is
  // mounted once here, floating over the screens, and never animates — so
  // screens slide underneath it.
  const reduce = useReduceMotion();
  const hidden = useBarHidden();
  // In test mode the strip takes the top of the screen, status bar and all,
  // so the screens below are told there is nothing left to keep clear up
  // there. Always wrapped, so turning it on never remounts the screens.
  const { on } = useTestMode();
  const insets = useSafeAreaInsets();
  const below = useMemo(() => (on ? { ...insets, top: 0 } : insets), [on, insets]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TestStrip />
      <SafeAreaInsetsContext.Provider value={below}>
        <View style={{ flex: 1 }}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
              animation: reduce ? "fade" : "default",
              gestureEnabled: !reduce,
            }}
          >
            {/* Main screens are tabs; sideways gestures must stay inside their content.
                The workout editor and New workout are iOS card sheets: pull
                one down to put it away, as in Apple's own apps. The system
                only lets go once the pull is deliberate, and never while a
                list inside is scrolled away from its top. Edits save as they
                happen, so there is nothing to lose. */}
            <Stack.Screen name="index" options={{ gestureEnabled: false, animation: "none" }} />
            <Stack.Screen name="plan" options={{ gestureEnabled: false, animation: "none" }} />
            {/* Presented as the editor is, which it is replaced by: iOS won't
                reliably swap a sheet for a full-screen page. */}
            <Stack.Screen name="new-workout" options={{ presentation: "fullScreenModal", gestureEnabled: false }} />
            {/* A full page, not a sheet: a sheet's swipe-down takes any drag that
                moves up or down, and holding an exercise to move it is one. Done
                closes it, and whatever you changed is kept. */}
            <Stack.Screen name="plan-editor" options={{ presentation: "fullScreenModal", gestureEnabled: false }} />
            <Stack.Screen name="profile" options={{ gestureEnabled: false, animation: "none" }} />
            {/* A swipe in a workout moves between its cards; from the edge of
                the screen it must not also mean "go back". */}
            {/* Into and out of a workout by a short fade, not a slide: a
                sideways slide is what turning a card does, so starting looked
                like the deck turning. Faded, the first card simply takes the
                day card's place. */}
            <Stack.Screen name="workout" options={{ gestureEnabled: false, animation: "fade", animationDuration: 260 }} />
          </Stack>
          {hidden ? null : <BottomBar><TabButtons /></BottomBar>}
        </View>
      </SafeAreaInsetsContext.Provider>
    </View>
  );
}

/** Each page's name in the browser tab, history and a screen reader's first words. */
const TITLES: Record<string, string> = {
  "/": "Today",
  "/plan": "Plan",
  "/profile": "You",
  "/exercises": "Exercises",
  "/settings": "Settings",
  "/history": "History",
  "/about": "About Klay",
  "/workout": "Workout",
  "/new-workout": "New workout",
  "/plan-editor": "Edit workout",
  "/plan-editor/exercise": "Exercise",
  "/plan-editor/guide": "How to do it",
  "/plan-editor/replacements": "Swap for",
};

/** The web only: on iOS a page has no title to set. */
function PageTitle() {
  const pathname = usePathname();
  if (Platform.OS !== "web") return null;
  const name = TITLES[pathname];
  return (
    <Head>
      <title>{name ? `${name} · Klay` : "Klay"}</title>
    </Head>
  );
}

export default function RootLayout() {
  return (
    <>
      <PageTitle />
      <Root />
    </>
  );
}

function Root() {
  const { state, setState, ready, locked, profile, switchTo } = useSaved();
  const theme = useDeviceAppearance();
  const [mediaReady, setMediaReady] = useState(!mediaEndpoint);
  useEffect(() => {
    if (!mediaEndpoint) return;
    let mounted = true;
    void initializeExerciseMedia().then(() => { if (mounted) setMediaReady(true); });
    return () => { mounted = false; };
  }, []);
  useEffect(() => {
    if (Platform.OS !== "web" || !theme.ready) return;
    document.body.style.backgroundColor = colors.bg;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", colors.bg);
  }, [theme.current, theme.ready]);
  const testMode = useMemo<TestModeValue>(
    () => ({
      on: profile === "test",
      start: (from) => switchTo("test", from),
      leave: () => switchTo("real"),
      fixed: FROM_MAC,
    }),
    [profile, switchTo],
  );
  // While a workout is in progress the screen stays on: between sets, on the
  // rest clock, in the plan for a peek. It sleeps again once the workout ends.
  const working = !!state.active;
  useEffect(() => {
    if (!working) return;
    activateKeepAwakeAsync("workout").catch(() => {});
    return () => {
      deactivateKeepAwake("workout").catch(() => {});
    };
  }, [working]);
  // What may sound, kept in step with the setting: muting takes effect at
  // once, mid-line included (see `lib/chime.ts`).
  const sound = state.sound ?? "voice";
  useEffect(() => setSoundLevel(sound), [sound]);
  // The face ships inside the bundle, so this is as quick as the read below.
  // A font that fails to load falls back to the system face rather than
  // holding the app on a blank screen.
  const [fontsLoaded, fontError] = useFonts({
    // Tempo's two faces (see `fonts` in theme.ts): Archivo for words, and
    // Barlow Condensed's extra bold for names and numbers.
    // The workout cards' face, on trial (see `fonts.card`).
    BarlowCondensed_500Medium,
    BarlowCondensed_700Bold,
    BarlowCondensed_800ExtraBold,
    InstrumentSerif_400Regular,
    InstrumentSerif_400Regular_Italic,
  });
  // The web page's clay K (see `+html.tsx`) stays until there is something
  // to show in its place.
  const shown = theme.ready && ready && mediaReady && (fontsLoaded || !!fontError);
  useEffect(() => {
    if (shown && Platform.OS === "web") document.getElementById("boot")?.remove();
  }, [shown]);


  // Nothing renders until the saved training is read back, so no screen can
  // act on an empty state and write it over a year of history. The read is a
  // single small file, so this is a frame or two, not a visible spinner.
  if (!shown) {
    return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  }

  // A save from a newer version is never written to, and nothing is shown
  // that could be — only what happened and the way on.
  if (locked) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <Newer testing={profile === "test" && !FROM_MAC} onLeave={() => switchTo("real")} />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <TestModeContext.Provider value={testMode}>
        <SessionContext.Provider value={{ state, setState }}>
          <AppearanceContext.Provider value={theme}>
          <StatusBar style={theme.current === "black" ? "light" : "dark"} />
          {/* The intro, when it is wanted, covers everything — the bar too. */}
          <IntroProvider>
            <BarActionsProvider>
              <Shell />
            </BarActionsProvider>
          </IntroProvider>
          </AppearanceContext.Provider>
        </SessionContext.Provider>
      </TestModeContext.Provider>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/**
 * This version is older than the save on the phone. Said plainly, with what
 * to do, and the reassurance first: nothing has been touched.
 */
function Newer({ testing, onLeave }: { testing: boolean; onLeave: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: "center", padding: space.l, gap: space.m }}>
      <Text style={{ color: colors.text, ...font.title, fontFamily: fonts.strong }}>
        {testing ? "This test is from a newer version." : "Your training is safe."}
      </Text>
      <Text style={{ color: colors.text, ...font.body }}>
        {testing
          ? "This version of Klay is older than the test it found, so it leaves the test alone."
          : "It was saved by a newer version of Klay than this one. Nothing has been changed."}
      </Text>
      <Text style={{ color: colors.muted, ...font.body }}>
        To get the newest version, close Klay completely and open it again.
      </Text>
      {testing ? <Button label="Back to my training" kind="primary" onPress={onLeave} /> : null}
    </View>
  );
}
