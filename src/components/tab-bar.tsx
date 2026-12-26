import { usePathname, useRouter } from "expo-router";
import { View } from "react-native";

import type { IconName } from "@/components/icon";
import { TabButton } from "@/components/bottom-bar";

type Tab = { href: string; label: string; icon: IconName };

const TABS: Tab[] = [
  { href: "/", label: "Today", icon: "today" },
  { href: "/plan", label: "Plan", icon: "cards" },
  { href: "/profile", label: "You", icon: "profile" },
];

/** Default bar contents: the three tabs, whenever a screen has nothing else. */
export function TabButtons() {
  const router = useRouter();
  const pathname = usePathname();
  // The tabs never rename, and carry nothing else: a workout under way is
  // Today's, and Today opens onto it.

  return (
    // One tab list, so a screen reader says "tab, 1 of 3".
    <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: "row" }}>
      {TABS.map((tab) => (
        <TabButton
          key={tab.href}
          icon={tab.icon}
          label={tab.label}
          // The workout's own screens — its Done among them — belong to Today;
          // Progress and Settings belong to Profile.
          active={
            pathname === tab.href ||
            (tab.href === "/" && pathname === "/workout") ||
            (tab.href === "/profile" && ["/settings", "/history", "/about", "/exercises"].includes(pathname))
          }
          onPress={() => {
            if (pathname !== tab.href) router.replace(tab.href as never);
          }}
        />
      ))}
    </View>
  );
}
