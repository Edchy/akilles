import { useEventListener } from "expo";
import Constants from "expo-constants";
import { useVideoPlayer, VideoView } from "expo-video";
import { type ReactNode, useEffect, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useReduceMotion } from "@/lib/use-reduce-motion";

type Props = { move: string; paused: boolean; children: ReactNode };

// This component is mounted only on the visible card of the opt-in dev server.
export function YMovePreview({ move, paused, children }: Props) {
  const [url, setUrl] = useState<string>();
  const reduce = useReduceMotion();
  useEffect(() => {
    const host = Constants.expoConfig?.hostUri;
    if (Platform.OS !== "web" && !host) return;
    const origin = Platform.OS === "web" ? "" : `http://${host}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    fetch(`${origin}/__klay/ymove/${move}`, {
      headers: { "X-Klay-Preview": "1" },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json();
        if (!controller.signal.aborted && typeof data.url === "string" && data.url.startsWith("https://")) {
          setUrl(data.url);
        }
      })
      .catch(() => {}) // Keep the illustration when offline or outside the trial.
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [move]);

  return url ? <Stream url={url} paused={paused || reduce}>{children}</Stream> : children;
}

function Stream({ url, paused, children }: Omit<Props, "move"> & { url: string }) {
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const player = useVideoPlayer({ uri: url, useCaching: false }, (video) => {
    video.muted = true;
    video.loop = true;
    video.audioMixingMode = "mixWithOthers";
  });
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "error") setFailed(true);
  });
  useEffect(() => {
    if (paused || failed) player.pause();
    else player.play();
  }, [player, paused, failed]);
  if (failed) return children;
  return (
    <View pointerEvents="none" style={{ flex: 1 }}>
      {!visible && children}
      <VideoView
        player={player}
        nativeControls={false}
        playsInline
        surfaceType="textureView"
        contentFit="contain"
        onFirstFrameRender={() => setVisible(true)}
        style={[StyleSheet.absoluteFill, { opacity: visible ? 1 : 0 }]}
      />
    </View>
  );
}
