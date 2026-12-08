import { createElement, useState } from "react";
import { Image, Platform, Pressable, View } from "react-native";
import { WebView } from "react-native-webview";

import { Icon } from "@/components/icon";
import { Text } from "@/components/text";
import { colors, dimmed, font, radii, space } from "@/constants/theme";
import { videoFor, type Video } from "@/data/videos";

/**
 * Who is embedding the player. YouTube refuses an embed that doesn't say
 * which app it is in (its error 153), and an app says so with a referrer of
 * `https://` and its bundle ID. Klay has no bundle ID yet: when it gets one
 * for the App Store, put it here.
 */
const APP_REFERRER = "https://app.klay";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/** The player page: YouTube's own player, the whole box, playing inline. */
const playerUrl = (video: Video) =>
  `https://www.youtube-nocookie.com/embed/${video.youtube}?autoplay=1&playsinline=1&rel=0&origin=${encodeURIComponent(APP_REFERRER)}`;

const playerHtml = (video: Video) => `<!doctype html><html><head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>html,body{margin:0;height:100%;background:#000}iframe{border:0;width:100%;height:100%}</style>
</head><body><iframe src="${playerUrl(video)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen
referrerpolicy="strict-origin-when-cross-origin"></iframe></body></html>`;

/**
 * A short video of the movement, in the guide, under the picture. Until it
 * is tapped only YouTube's still of it loads, not the player; then YouTube's
 * own player plays it right here.
 * Nothing at all for a movement without one (`data/videos.ts`).
 */
export function GuideVideo({ id }: { id: string }) {
  const video = videoFor(id);
  const [playing, setPlaying] = useState(false);
  if (!video) return null;

  const box = { width: "100%", aspectRatio: 16 / 9, borderRadius: radii.card, borderCurve: "continuous", overflow: "hidden", backgroundColor: colors.shade } as const;

  return (
    <View style={{ gap: space.s }}>
      {playing ? (
        <View style={box}>
          {Platform.OS === "web" ? (
            createElement("iframe", {
              src: playerUrl(video),
              title: `Video: how to do it, from ${video.channel}`,
              allow: "autoplay; encrypted-media; picture-in-picture",
              allowFullScreen: true,
              style: { border: 0, width: "100%", height: "100%" },
            })
          ) : (
            <WebView
              source={{ html: playerHtml(video), baseUrl: APP_REFERRER }}
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              allowsFullscreenVideo
              scrollEnabled={false}
              style={{ flex: 1, backgroundColor: colors.shade }}
            />
          )}
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Play a ${clock(video.seconds)} video of it, from ${video.channel}`}
          onPress={() => setPlaying(true)}
          style={({ pressed }) => ({ ...box, opacity: pressed ? dimmed.pressed : 1 })}
        >
          <Image
            source={{ uri: `https://i.ytimg.com/vi/${video.youtube}/hqdefault.jpg` }}
            resizeMode="cover"
            style={{ width: "100%", height: "100%" }}
            accessibilityIgnoresInvertColors
          />
          <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: 64, height: 64, borderRadius: radii.pill, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" }}>
              <Icon name="play" size={28} color={colors.text} />
            </View>
          </View>
        </Pressable>
      )}
      <Text ui style={{ color: colors.muted, ...font.caption }}>
        {`Video · ${video.channel} · ${clock(video.seconds)} · YouTube`}
      </Text>
    </View>
  );
}
