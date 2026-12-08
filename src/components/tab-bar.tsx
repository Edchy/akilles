import { useGlobalSearchParams, usePathname, useRouter } from "expo-router";
import { View } from "react-native";

import { TabButton } from "@/components/bottom-bar";
import type { IconName } from "@/components/icon";
import { useSession } from "@/store/session";

type Tab = { href: string; label: string; icon: IconName };

const TABS: Tab[] = [
  { href: "/", label: "Next up", icon: "today" },
  { href: "/plan", label: "Plan", icon: "plan" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

/** Default bar contents: the three tabs, whenever a screen has nothing else. */
export function TabButtons() {
  const router = useRouter();
  const pathname = usePathname();
  const { view } = useGlobalSearchParams<{ view?: string }>();
  // With a workout under way the first tab is that workout, not what is next.
  const { state } = useSession();
  const going = !!state.active;

  return (
    // One tab list, so a screen reader says "tab, 1 of 3".
    <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: "row" }}>
      {TABS.map((tab) => (
        <TabButton
          key={tab.href}
          icon={tab.icon}
          label={tab.href === "/" && going ? "Workout" : tab.label}
          // The workout's own screens — its Done among them — belong to Today;
          // Progress and Settings belong to Profile.
          active={
            pathname === tab.href ||
            (tab.href === "/" && pathname === "/workout") ||
            (tab.href === "/profile" && ["/settings", "/history", "/about"].includes(pathname))
          }
          onPress={() => {
            if (pathname !== tab.href) {
              router.replace(tab.href as never);
            } else if (tab.href === "/plan" && view === "exercises") {
              router.setParams({ view: "modules" });
            }
          }}
        />
      ))}
    </View>
  );
}
