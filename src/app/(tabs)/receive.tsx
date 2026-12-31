import { router, type Href } from "expo-router";
import { Plus, Settings } from "lucide-react-native";
import { ScrollView, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { IconButton } from "@/shared/components/IconButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { COLORS } from "@/shared/theme/tokens";

export default function MyQrsScreen() {
  const isDark = useColorScheme() === "dark";

  return (
    <SafeAreaView
      edges={["top"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <ScrollView
        contentContainerClassName="gap-4 px-4 pb-32 pt-2"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          variant="tab"
          title="My QRs"
          rightAction={
            <>
              <IconButton
                variant="surface"
                accessibilityLabel="Add personal QR"
                icon={
                  <Plus
                    size={18}
                    color={isDark ? COLORS.text.inverse : COLORS.text.primary}
                    strokeWidth={2.25}
                  />
                }
                onPress={() =>
                  router.push({
                    pathname: "/scan",
                    params: { target: "receive", origin: "screen" },
                  } as unknown as Href)
                }
              />
              <IconButton
                variant="surface"
                accessibilityLabel="Settings"
                icon={
                  <Settings
                    size={18}
                    color={isDark ? COLORS.text.inverse : COLORS.text.primary}
                    strokeWidth={2}
                  />
                }
                onPress={() => {}}
              />
            </>
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}
