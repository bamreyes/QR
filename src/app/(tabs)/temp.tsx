import { router, type Href } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TempScreen() {
  return (
    <SafeAreaView edges={["top"]} className="flex-1 bg-canvas dark:bg-neutral-950">
      <ScrollView
        contentContainerClassName="flex-grow gap-4 px-6 py-6"
        keyboardShouldPersistTaps="handled"
      >
        <View className="gap-1">
          <Text className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            Temp Playground
          </Text>
          <Text className="text-sm text-zinc-500 dark:text-zinc-400">
            Temporary screen for previewing components and routes.
          </Text>
        </View>

        <View className="gap-3 pt-2">
          <Pressable
            onPress={() => router.push("/not-found-preview" as Href)}
            className="items-center rounded-xl bg-zinc-900 px-4 py-3 dark:bg-zinc-100"
          >
            <Text className="text-sm font-semibold text-white dark:text-zinc-900">
              Preview +not-found Screen
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
