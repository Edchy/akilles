import { memo } from "react";
import { Image, StyleSheet, View } from "react-native";

// The rubber tile from study C. One static layer travels with the card.
// Repeating it keeps the pebbles round even on a tall screen.
const rubber = require("../../assets/card-rubber.png");

export const CardSurface = memo(function CardSurface() {
  return (
    <View pointerEvents="none" aria-hidden style={styles.surface}>
      <Image source={rubber} resizeMode="repeat" fadeDuration={0} style={styles.tile} />
    </View>
  );
});

const styles = StyleSheet.create({
  tile: { width: "100%", height: "100%" },
  surface: { ...StyleSheet.absoluteFill, mixBlendMode: "overlay", opacity: 0.35 },
});
