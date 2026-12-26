import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useEffect, useState } from "react";
import { appearances, applyAppearance, type Appearance } from "@/constants/theme";

const KEY = "klay.appearance";
export const AppearanceContext = createContext<{
  current: Appearance;
  select: (next: Appearance) => void;
  failed: boolean;
}>({ current: "original", select: () => {}, failed: false });

/** A device preference independent of training, backups and test profiles. */
export function useDeviceAppearance() {
  const [current, setCurrent] = useState<Appearance | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    AsyncStorage.getItem(KEY).catch(() => null).then(value => {
      if (!live) return;
      const next = appearances.find(name => name === value) ?? "original";
      applyAppearance(next);
      setCurrent(next);
    });
    return () => { live = false; };
  }, []);

  function select(next: Appearance) {
    applyAppearance(next);
    setCurrent(next);
    setFailed(false);
    AsyncStorage.setItem(KEY, next).catch(() => setFailed(true));
  }
  return { current: current ?? "original", ready: current !== null, select, failed };
}
