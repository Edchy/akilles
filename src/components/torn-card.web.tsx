import { useMemo, type PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { tornPaths } from "@/components/torn-edge";

/** The torn card on the web, where a view can't be cut to a shape: the page's colour is painted over what is torn away (see torn-card.tsx). */
export function TornCard({ width, height, seed, ground, rim, page, children }: PropsWithChildren<{
  width: number;
  height: number;
  seed: number;
  ground: string;
  rim: string;
  ink: string;
  page: string;
}>) {
  const paths = useMemo(() => (width > 0 && height > 0 ? tornPaths(width, height, seed) : null), [width, height, seed]);
  if (!paths) return null;
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: ground }]}>
      {children}
      <Svg pointerEvents="none" style={StyleSheet.absoluteFill} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <Path d={paths.rim} fill={rim} fillRule="evenodd" />
        <Path d={paths.page} fill={page} fillRule="evenodd" />
      </Svg>
    </View>
  );
}
