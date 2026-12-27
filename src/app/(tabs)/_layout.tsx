import { Tabs, router, type Href } from "expo-router";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BottomNavBar,
  type BottomNavTab,
} from "@/shared/components/BottomNavBar";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={({ state }) => {
        const currentRoute = state.routes[state.index]?.name;
        const activeTab: BottomNavTab =
          currentRoute === "temp" ? "myQrs" : "vault";

        const handleSelectTab = (tab: BottomNavTab) => {
          const targetRoute = tab === "myQrs" ? "temp" : "index";
          if (currentRoute !== targetRoute) {
            router.navigate(
              (tab === "myQrs" ? "/(tabs)/temp" : "/(tabs)") as Href,
            );
          }
        };

        return (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: Math.max(insets.bottom, 12),
            }}
          >
            <BottomNavBar
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              onPressScan={() => router.push("/scan" as Href)}
            />
          </View>
        );
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Vault" }} />
      <Tabs.Screen name="temp" options={{ title: "My QRs" }} />
    </Tabs>
  );
}
