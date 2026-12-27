import { ymoveMode } from "@/lib/exercise-media";
import { CLAY } from "@/data/clay";
import { useState } from "react";
import { Image, View } from "react-native";

/**
 * The cardio machines, each drawn in shades of the cardio card's colour the
 * way a lift's dumbbell or kettlebell is in its card's: the grey clay
 * machines, cut out and tinted by `node art/machine-export.mjs`.
 */
/** Each picture, and how wide it is for its height of `DRAWN` (as the export printed it). */
const DRAWN = 640;
const MACHINES: Record<string, { source: number; width: number }> = {
  treadmill: { source: require("../../assets/machines/treadmill.webp"), width: 883 },
  row: { source: require("../../assets/machines/row.webp"), width: 1222 },
  ski_erg: { source: require("../../assets/machines/ski_erg.webp"), width: 248 },
  bike: { source: require("../../assets/machines/bike.webp"), width: 560 },
  assault_bike: { source: require("../../assets/machines/assault_bike.webp"), width: 652 },
  stair: { source: require("../../assets/machines/stair.webp"), width: 512 },
  elliptical: { source: require("../../assets/machines/elliptical.webp"), width: 690 },
};

/** How strongly the machine shows: alone on the top, and under last time and best. */
const SHOWS = { alone: 1, under: 0.28 };

/**
 * A cardio card's machine on its top: as big as fits the box it is given,
 * standing on the box's foot at its right. Fainter (`under`) when last time
 * and best are written over it. Still, and never takes a touch.
 */
export function CardioArt({ id, under = false }: { id: string; under?: boolean }) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  if (ymoveMode) return null;
  const machine = MACHINES[id];
  if (!machine) {
    const source = CLAY[id]?.frames[0];
    return source ? (
      <Image aria-hidden source={source} resizeMode="contain"
        style={{ flex: 1, width: "100%", opacity: under ? SHOWS.under : SHOWS.alone }} />
    ) : null;
  }
  const fit = box.width > 0 ? Math.min(box.width / machine.width, box.height / DRAWN) : 0;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      onLayout={(e) => setBox({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      style={{ flex: 1, alignItems: "flex-end", justifyContent: "flex-end", opacity: under ? SHOWS.under : SHOWS.alone }}
    >
      {fit > 0 ? <Image source={machine.source} style={{ width: machine.width * fit, height: DRAWN * fit }} /> : null}
    </View>
  );
}
