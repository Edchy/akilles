import { useEventListener } from "expo";
import Constants from "expo-constants";
import { useVideoPlayer, VideoView } from "expo-video";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { useReduceMotion } from "@/lib/use-reduce-motion";

import clips from "@/data/ymove-clips.json";

export const canPreview = (id: string) =>
  __DEV__ && process.env.EXPO_PUBLIC_YMOVE_PREVIEW === "1" && Object.prototype.hasOwnProperty.call(clips, id);

type Props = { move: string; paused: boolean; onVisible?: (visible: boolean) => void; children: ReactNode };

function Waiting() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator accessibilityLabel="Loading demonstration" />
    </View>
  );
}

// This component is mounted only on the visible card of the opt-in dev server.
export function YMovePreview({ move, paused, children, onVisible }: Props) {
  // Undefined is pending. Only a definite failure selects the local art.
  const [url, setUrl] = useState<string | null>();
  const fallback = useCallback(() => setUrl(null), []);
  const reduce = useReduceMotion();
  const host = Constants.expoConfig?.hostUri;
  const enabled = !reduce && (Platform.OS === "web" || !!host);
  const local = !enabled || url === null;
  useEffect(() => {
    onVisible?.(!local);
    return () => onVisible?.(false);
  }, [local, onVisible]);
  useEffect(() => {
    if (!enabled) return;
    setUrl(undefined);
    const origin = Platform.OS === "web" ? "" : `http://${host}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      fallback();
    }, 5000);
    fetch(`${origin}/__klay/ymove/${move}`, {
      headers: { "X-Klay-Preview": "1" },
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = response.ok ? await response.json() : null;
        if (!controller.signal.aborted) {
          setUrl(typeof data?.url === "string" && data.url.startsWith("https://") ? data.url : null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) fallback();
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [move, enabled, host, fallback]);

  if (local) return children;
  if (!url) return <Waiting />;
  return <Stream url={url} paused={paused} onFailure={fallback} />;
}

function Stream({ url, paused, onFailure }: { url: string; paused: boolean; onFailure: () => void }) {
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const player = useVideoPlayer({ uri: url, useCaching: false }, (video) => {
    video.muted = true;
    video.loop = true;
    video.audioMixingMode = "mixWithOthers";
  });
  useEventListener(player, "statusChange", ({ status }) => {
    if (status === "error") onFailure();
    setLoading(status === "loading");
  });
  useEffect(() => {
    if (visible && !loading) return;
    const timeout = setTimeout(onFailure, 6000);
    return () => clearTimeout(timeout);
  }, [visible, loading, onFailure]);
  useEffect(() => {
    if (paused) player.pause();
    else player.play();
  }, [player, paused]);
  return (
    <View pointerEvents="none" style={{ flex: 1, overflow: "hidden" }}>
      {!visible && <Waiting />}
      <VideoView
        player={player}
        nativeControls={false}
        playsInline
        surfaceType="textureView"
        contentFit="contain"
        onFirstFrameRender={() => setVisible(true)}
        style={{ ...StyleSheet.absoluteFill, width: "100%", height: "100%", opacity: visible ? 1 : 0 }}
      />
    </View>
  );
}
