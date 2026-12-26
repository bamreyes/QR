import { Stack, router, type Href } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { NotFoundMark } from "@/shared/components/NotFoundMark";
import { COLORS } from "@/shared/theme/tokens";

export default function NotFoundScreen() {
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/(tabs)" as Href);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView className="flex-1 bg-canvas dark:bg-neutral-950">
        <View className="flex-1 items-center justify-center px-6">
          <NotFoundMark />

          <View className="mt-8 items-center">
            <AppText variant="monoOverline" className="text-text-tertiary">
              404 NOT FOUND
            </AppText>
            <AppText
              variant="h1"
              className="mt-2 text-center text-text-primary dark:text-text-inverse"
            >
              Looks like a dead end
            </AppText>
            <AppText
              variant="bodyLarge"
              className="mt-2 max-w-[300px] text-center text-text-secondary dark:text-neutral-400"
            >
              We couldn&apos;t find what you&apos;re looking for. Please head
              back and try again.
            </AppText>
          </View>
        </View>

        <View className="px-6 pb-4">
          <Button
            label="Go Back"
            variant="volt"
            onPress={handleGoBack}
            leftIcon={
              <ChevronLeft
                size={20}
                color={COLORS.text.onVolt}
                strokeWidth={2.5}
              />
            }
          />
        </View>
      </SafeAreaView>
    </>
  );
}
