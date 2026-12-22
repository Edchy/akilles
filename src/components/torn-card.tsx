import MaskedView from "@react-native-masked-view/masked-view";
import { useMemo, type PropsWithChildren } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { tornPaths } from "@/components/torn-edge";

/**
 * A trial (21 Dec 2026): what is on a card, cut to a hand-torn shape (see
 * `tornPaths`). Really cut: where the card is torn away there is nothing,
 * so whatever is behind shows, still or moving. It stretches with the card, so a
 * card lower in the deck, a little narrower and longer, keeps its own tear.
 */
export function TornCard({ width, height, seed, ground, rim, ink, children }: PropsWithChildren<{
  /** The card at full size. */
  width: number;
  height: number;
  /** Which card: each tears differently. */
  seed: number;
  /** The card's own colour, the pale ply at its torn edge, and any solid colour for the cut. */
  ground: string;
  rim: string;
  ink: string;
  /** Unused here: the page behind, for where the card can't be cut (the web). */
  page: string;
}>) {
  const paths = useMemo(() => (width > 0 && height > 0 ? tornPaths(width, height, seed) : null), [width, height, seed]);
  if (!paths) return null;
  const box = `0 0 ${width} ${height}`;
  return (
    <MaskedView
      style={StyleSheet.absoluteFill}
      maskElement={
        <Svg width="100%" height="100%" viewBox={box} preserveAspectRatio="none">
          <Path d={paths.shape} fill={ink} />
        </Svg>
      }
    >
      <View style={[StyleSheet.absoluteFill, { backgroundColor: ground }]} />
      {children}
      <Svg pointerEvents="none" style={StyleSheet.absoluteFill} viewBox={box} preserveAspectRatio="none">
        <Path d={paths.rim} fill={rim} fillRule="evenodd" />
      </Svg>
    </MaskedView>
  );
}
