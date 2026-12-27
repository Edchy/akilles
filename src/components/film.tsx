import { useEventListener } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useRef, useState } from "react";
import { Pressable, View } from "react-native";

import { Button } from "@/components/buttons";
import { Icon } from "@/components/icon";
import { COLUMN } from "@/components/screen";
import { Text } from "@/components/text";
import { colors, FILM_WHITE, fonts, font, radii, space } from "@/constants/theme";

/**
 * The films and the button under them: the intro's (`intro.tsx`) and the
 * first run's (`onboarding.tsx`). Here, in a file of their own, so those
 * two don't have to import each other.
 */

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
