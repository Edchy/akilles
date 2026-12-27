import { mediaEndpoint, ymoveMode } from "@/lib/exercise-media";
import { useEventListener } from "expo";
import Constants from "expo-constants";
import { useVideoPlayer, VideoView } from "expo-video";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Platform, StyleSheet, View } from "react-native";
import { useReduceMotion } from "@/lib/use-reduce-motion";

import clips from "@/data/ymove-clips.json";

export const canPreview = (id: string) =>
  ymoveMode && Object.prototype.hasOwnProperty.call(clips, id);

type Props = { move: string; paused: boolean; onVisible?: (visible: boolean) => void };

function Waiting() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
      <ActivityIndicator accessibilityLabel="Loading demonstration" />
    </View>
  );
}

// Only a visible guide requests a signed URL, never the exercise list.
export function YMovePreview({ move, paused, onVisible }: Props) {
  // Undefined is pending. A failed stream leaves the written guide and external demo available.
  const [url, setUrl] = useState<string | null>();
  const fallback = useCallback(() => setUrl(null), []);
  const reduce = useReduceMotion();
  const host = Constants.expoConfig?.hostUri;
  const previewOrigin = Platform.OS === "web" ? "" : host ? `http://${host}` : null;
  const endpoint = mediaEndpoint ?? (previewOrigin === null ? null : previewOrigin + "/__klay/ymove");
  const enabled = canPreview(move) && !reduce && !!endpoint;
  const unavailable = !enabled || url === null;
  useEffect(() => {
    onVisible?.(!unavailable);
    return () => onVisible?.(false);
  }, [unavailable, onVisible]);
  useEffect(() => {
    if (!enabled) return;
    setUrl(undefined);
    const controller = new AbortController();
    const timeout = setTimeout(() => {
      controller.abort();
      fallback();
    }, 5000);
    fetch(`${endpoint}/${encodeURIComponent(move)}`, {
      headers: mediaEndpoint ? { "X-Klay-Media": "1" } : { "X-Klay-Preview": "1" },
      credentials: "omit",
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
  }, [move, enabled, endpoint, fallback]);

  if (unavailable) return null;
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
