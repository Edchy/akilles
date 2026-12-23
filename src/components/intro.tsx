import { usePathname } from "expo-router";
import { useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Image, Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/buttons";
import { Icon } from "@/components/icon";
import { COLUMN } from "@/components/screen";
import { Text } from "@/components/text";
import { colors, FILM_WHITE, fonts, font, radii, space, dimmed, touch } from "@/constants/theme";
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

/** The film itself (assets/video/intro.mp4, from `video/`). */
const FILM = require("../../assets/video/intro.mp4");

/**
 * The film, playing as soon as it shows, on its own white (`FILM_WHITE`):
 * whoever shows it gives it a panel with rounded corners, since the page
 * is no longer that white. A tap pauses or plays; once it has run, "Watch again".
 */
export function IntroFilm({ source = FILM }: { /** Another film to play the same way: one of the first run's. */ source?: number }) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.play();
  });
  const [ended, setEnded] = useState(false);
  const [paused, setPaused] = useState(false);
  useEventListener(player, "playToEnd", () => setEnded(true));
  // Stop the sound the moment the film leaves the screen. The player may
  // already be released by then — going Back from the film — and a released
  // player throws rather than pausing; it is silent anyway.
  useEffect(
    () => () => {
      try {
        player.pause();
      } catch {}
    },
    [player],
  );

  const again = () => {
    player.currentTime = 0;
    player.play();
    setEnded(false);
    setPaused(false);
  };
  const toggle = () => {
    if (ended) return again();
    // Decided from what it was doing before the tap: asked straight after
    // `play()`, the player still says it is stopped, which left the play
    // button over a film that was running.
    const wasPlaying = player.playing;
    if (wasPlaying) player.pause();
    else player.play();
    setPaused(wasPlaying);
  };
  // A phone may refuse to start a film with sound by itself: if it has not
  // started a moment after showing, say so with the play button.
  useEffect(() => {
    const check = setTimeout(() => {
      try {
        if (!player.playing && player.currentTime === 0) setPaused(true);
      } catch {}
    }, 1200);
    return () => clearTimeout(check);
  }, [player]);

  return (
    // Held to the page's column. The film's white is not the app's page
    // colour, so whoever shows a film makes the whole page `FILM_WHITE`:
    // the film then has no edge at all.
    <View style={{ flex: 1, width: "100%", maxWidth: COLUMN, alignSelf: "center" }}>
    <View style={{ flex: 1, overflow: "hidden", backgroundColor: FILM_WHITE }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={ended ? "Watch again" : paused ? "Play" : "Pause"}
        onPress={toggle}
        style={{ flex: 1 }}
      >
        <VideoView
          player={player}
          contentFit="contain"
          nativeControls={false}
          style={{ flex: 1, backgroundColor: FILM_WHITE }}
          pointerEvents="none"
        />
      </Pressable>
      {/* Stopped, the way every film says it: the picture steps back
          under a veil and one round button sits in its middle. A tap
          anywhere plays, the button included. */}
      {ended || paused ? (
        <View pointerEvents="none" style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center", gap: space.s, backgroundColor: FILM_VEIL }}>
          <View style={{ width: PLAY, height: PLAY, borderRadius: radii.pill, alignItems: "center", justifyContent: "center", backgroundColor: colors.text }}>
            <Icon name="play" size={PLAY / 2.5} color={colors.white} />
          </View>
          {ended ? <Text style={{ color: colors.text, fontFamily: fonts.strong, ...font.body }}>Watch again</Text> : null}
        </View>
      ) : null}
    </View>
    </View>
  );
}

/** How long a finger rests on a film before it counts as holding it still. */
const HOLD_MS = 220;
/** The share of the film's width, from its left edge, where a tap goes back. */
const BACK_SHARE = 0.3;
/** The marks at the top, one a part: how thick. */
const RUN_MARK = 4;

/**
 * One film in parts, the way stories play: it runs through by itself, a row
 * of marks at the top fills as it goes, one a part (`chapters`, where each
 * starts, in seconds). A tap on the right goes to the next part and on the
 * left to the one before, and a finger held down holds the film still.
 * After the last, `onDone`. Nothing to press to be let on.
 *
 * One file, so nothing is loaded between the parts: as four films swapped
 * in one after the other (until 17 December 2026), each started from a
 * blank page and the sound started over.
 */
export function FilmRun({ source, chapters, onDone }: { source: number; chapters: number[]; onDone: () => void }) {
  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.play();
  });
  // Which chapter is on, and how far through it.
  const [at, setAt] = useState(0);
  const [progress, setProgress] = useState(0);
  // Stopped and waiting for a tap: a phone that would not start it by itself.
  const [stuck, setStuck] = useState(false);
  // Where the film is on the screen: its left edge and its width. A tap is
  // placed by this and where it fell on the page, since a browser's click
  // does not say where on the film it fell (`locationX`), and every tap went on.
  const frame = useRef({ left: 0, width: 0 });
  const film = useRef<View>(null);
  const now = useRef(0);
  const held = useRef(false);
  const holding = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  /** To a chapter's start; past the last one is the end. */
  const go = (to: number) => {
    if (to >= chapters.length) return onDone();
    const next = Math.max(0, to);
    now.current = next;
    setAt(next);
    setProgress(0);
    setStuck(false);
    try {
      player.currentTime = chapters[next];
      if (!held.current) player.play();
    } catch {}
  };
  useEventListener(player, "playToEnd", onDone);
  // Where it is: the chapter, and how far through that, for the marks.
  useEffect(() => {
    const tick = setInterval(() => {
      try {
        const time = player.currentTime;
        if (!(player.duration > 0)) return;
        let k = 0;
        while (k < chapters.length - 1 && time >= chapters[k + 1]) k++;
        const end = chapters[k + 1] ?? player.duration;
        now.current = k;
        setAt(k);
        setProgress(Math.min(1, Math.max(0, (time - chapters[k]) / (end - chapters[k]))));
      } catch {}
    }, 100);
    return () => clearInterval(tick);
  }, [player, chapters]);
  useEffect(() => {
    const check = setTimeout(() => {
      try {
        if (!player.playing && player.currentTime === 0) setStuck(true);
      } catch {}
    }, 1200);
    return () => clearTimeout(check);
  }, [player]);
  useEffect(
    () => () => {
      clearTimeout(holding.current);
      try {
        player.pause();
      } catch {}
    },
    [player],
  );

  return (
    <View style={{ flex: 1, width: "100%", maxWidth: COLUMN, alignSelf: "center" }}>
      <View
        accessible
        accessibilityLabel={`Part ${at + 1} of ${chapters.length}`}
        style={{ flexDirection: "row", gap: space.xs, paddingHorizontal: space.l, paddingBottom: space.s }}
      >
        {chapters.map((_, i) => (
          <View key={i} style={{ flex: 1, height: RUN_MARK, borderRadius: radii.pill, overflow: "hidden", backgroundColor: colors.line }}>
            <View style={{ width: `${(i < at ? 1 : i === at ? progress : 0) * 100}%`, height: RUN_MARK, backgroundColor: colors.text }} />
          </View>
        ))}
      </View>
      <View ref={film} onLayout={() => film.current?.measureInWindow((left, _top, width) => (frame.current = { left, width }))} style={{ flex: 1, overflow: "hidden", backgroundColor: FILM_WHITE }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={stuck ? "Play" : at < chapters.length - 1 ? "Next part" : "On to your plan"}
          onPressIn={() => {
            held.current = false;
            holding.current = setTimeout(() => {
              held.current = true;
              player.pause();
            }, HOLD_MS);
          }}
          onPressOut={() => {
            clearTimeout(holding.current);
            if (!held.current) return;
            player.play();
            // Let go of after the tap that follows has seen it, even if no tap follows.
            setTimeout(() => {
              held.current = false;
            }, 0);
          }}
          onPress={(e) => {
            // Let go after holding it still: it plays on, and that is all.
            if (held.current) return void (held.current = false);
            if (stuck) {
              setStuck(false);
              return player.play();
            }
            const { left, width } = frame.current;
            go(now.current + (width > 0 && e.nativeEvent.pageX - left < width * BACK_SHARE ? -1 : 1));
          }}
          style={{ flex: 1 }}
        >
          <VideoView player={player} contentFit="contain" nativeControls={false} style={{ flex: 1, backgroundColor: FILM_WHITE }} pointerEvents="none" />
        </Pressable>
        {stuck ? (
          <View pointerEvents="none" style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center", backgroundColor: FILM_VEIL }}>
            <View style={{ width: PLAY, height: PLAY, borderRadius: radii.pill, alignItems: "center", justifyContent: "center", backgroundColor: colors.text }}>
              <Icon name="play" size={PLAY / 2.5} color={colors.white} />
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** The round play button over a stopped film, and the veil the film steps back under. */
const PLAY = 76;
const FILM_VEIL = "rgba(252, 252, 249, 0.6)";

/** The one big button under the film. */
export function MainButton({ label, onPress }: { label: string; onPress: () => void }) {
  return <Button kind="primary" size="large" label={label} trailingIcon="forward" onPress={onPress} />;
}

/** The clay fellow in the gym with his phone, relieved (art/clay/gym_lost-2.png): the onboarding's last page. */
export const READY = require("../../assets/clay/gym_ready.jpg");

/** One of the clay fellow's pictures, 3:2, on the page's own white. */
export function ClayPicture({ source, width = 330 }: { source: number; width?: number }) {
  return <Image source={source} resizeMode="contain" style={{ width, height: (width * 2) / 3 }} />;
}
