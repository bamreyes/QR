import { Tabs, router, useFocusEffect, type Href } from "expo-router";
import { useCallback, useRef } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  BottomNavBar,
  SCAN_ORB_METRICS,
  type BottomNavTab,
} from "@/shared/components/BottomNavBar";

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const isOpeningScanRef = useRef(false);

  useFocusEffect(
    useCallback(() => {
      isOpeningScanRef.current = false;
    }, []),
  );

  const handlePressScan = useCallback((activeTab: BottomNavTab) => {
    if (isOpeningScanRef.current) return;
    isOpeningScanRef.current = true;

    router.push({
      pathname: "/scan",
      params: { origin: "orb", fromTab: activeTab },
    } as unknown as Href);
  }, []);

  return (
    <View className="flex-1">
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={({ state }) => {
          const currentRoute = state.routes[state.index]?.name;
          const activeTab: BottomNavTab =
            currentRoute === "vault" ? "vault" : "myQrs";

          const handleSelectTab = (tab: BottomNavTab) => {
            const targetRoute = tab === "vault" ? "vault" : "receive";
            if (currentRoute !== targetRoute) {
              router.navigate(
                (tab === "vault" ? "/(tabs)/vault" : "/(tabs)/receive") as Href,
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
                bottom: Math.max(
                  insets.bottom,
                  SCAN_ORB_METRICS.minBottomInset,
                ),
              }}
            >
              <BottomNavBar
                activeTab={activeTab}
                onSelectTab={handleSelectTab}
                onPressScan={() => handlePressScan(activeTab)}
              />
            </View>
          );
        }}
      >
        <Tabs.Screen name="receive" options={{ title: "My QRs" }} />
        <Tabs.Screen name="index" options={{ title: "Home" }} />
        <Tabs.Screen name="temp" options={{ title: "Temp" }} />
        <Tabs.Screen name="vault" options={{ title: "Vault" }} />
      </Tabs>
    </View>
  );
}
