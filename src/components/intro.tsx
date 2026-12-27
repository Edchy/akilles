import { usePathname } from "expo-router";
import { createContext, useContext, useState, type ReactNode } from "react";
import { Image, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLUMN } from "@/components/screen";
import { Text } from "@/components/text";
import { colors, FILM_WHITE, fonts, font, space, dimmed, touch } from "@/constants/theme";
import { IntroFilm, MainButton } from "@/components/film";
import { Onboarding } from "@/components/onboarding";
import { seeIntro, useSession, wantsIntro, wantsOnboarding } from "@/store/session";

/**
 * Why Klay, as one short clay film (made in `video/`, see its SCRIPT.md): the
 * body talks to its person — it remembers playing, it is learning to sit, it
 * wants to move — then the gym, where nobody ever showed us what to do, the
 * app's one move (Start, a circle), and the walk home. Said aloud and
 * captioned, so it works with the sound off.
 *
 * The rest — swap, warm-ups, the Library — is taught by a tip the first time
 * it comes up (see `tips.tsx`), not here.
 *
 * A new phone can watch it from the onboarding's welcome page (see
 * `onboarding.tsx`). This modal shows it again from Settings, and opens by
 * itself only on a phone that trained before the onboarding existed and never
 * saw it. Skip is always there.
 */

const Open = createContext<() => void>(() => {});

/** Open the intro again, from Settings. */
export const useOpenIntro = () => useContext(Open);

/** The intro over everything, the bar included, when it is wanted. */
export function IntroProvider({ children }: { children: ReactNode }) {
  const { state, setState } = useSession();
  const [again, setAgain] = useState(false);
  // The plan's questions come first; the intro follows them.
  const path = usePathname();
  const asking = wantsOnboarding(state);
  const first = wantsIntro(state) && !asking;

  if (__DEV__ && path === "/card-test") return <>{children}</>;
  return (
    <Open.Provider value={() => setAgain(true)}>
      {children}
      <Onboarding />
      <Intro
        visible={first || again}
        again={!first}
        onDone={() => {
          setAgain(false);
          setState((s) => seeIntro(s));
        }}
      />
    </Open.Provider>
  );
}

function Intro({ visible, again, onDone }: { visible: boolean; again: boolean; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType={again ? "slide" : "fade"} presentationStyle="fullScreen" onRequestClose={onDone} aria-label="How Klay works">
      <View style={{ flex: 1, backgroundColor: FILM_WHITE, paddingTop: insets.top }}>
        <View style={{ height: 44, paddingHorizontal: space.m, alignItems: "flex-end", justifyContent: "center" }}>
          <Pressable
            accessibilityRole="button"
            onPress={onDone}
            hitSlop={touch.slop}
            style={({ pressed }) => ({ minWidth: 44, minHeight: touch.min, justifyContent: "center", opacity: pressed ? dimmed.pressedText : 1 })}
          >
            <Text style={{ color: colors.muted, fontFamily: fonts.text, ...font.body }}>{again ? "Close" : "Skip"}</Text>
          </Pressable>
        </View>
        {visible ? <IntroFilm /> : null}
        <View
          style={{
            width: "100%",
            maxWidth: COLUMN,
            alignSelf: "center",
            paddingHorizontal: space.l,
            paddingTop: space.m,
            paddingBottom: Math.max(insets.bottom, space.m),
          }}
        >
          <MainButton label={again ? "Done" : "Get started"} onPress={onDone} />
        </View>
      </View>
    </Modal>
  );
}

/** The clay fellow in the gym with his phone, relieved (art/clay/gym_lost-2.png): the onboarding's last page. */
export const READY = require("../../assets/clay/gym_ready.jpg");

/** One of the clay fellow's pictures, 3:2, on the page's own white. */
export function ClayPicture({ source, width = 330 }: { source: number; width?: number }) {
  return <Image source={source} resizeMode="contain" style={{ width, height: (width * 2) / 3 }} />;
}
