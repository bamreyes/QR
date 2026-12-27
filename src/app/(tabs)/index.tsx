import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-canvas dark:bg-neutral-950">
      <View className="flex-1 items-center justify-center gap-2 px-6">
        <Text className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Q!?
        </Text>
        <Text className="text-sm text-zinc-500 dark:text-zinc-400">
          Vault screen placeholder
        </Text>
      </View>
    </SafeAreaView>
  );
}
