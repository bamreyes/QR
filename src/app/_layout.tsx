import "@/global.css";

import {
  FamiljenGrotesk_400Regular,
  FamiljenGrotesk_500Medium,
  FamiljenGrotesk_600SemiBold,
  FamiljenGrotesk_700Bold,
} from "@expo-google-fonts/familjen-grotesk";
import {
  GeistMono_400Regular,
  GeistMono_500Medium,
  GeistMono_600SemiBold,
  GeistMono_700Bold,
} from "@expo-google-fonts/geist-mono";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import { hideAsync, preventAutoHideAsync } from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useRef } from "react";
import { Pressable, View, useColorScheme } from "react-native";

import { ReceiveProvider } from "@/features/receive/hooks/useReceive";
import { useAppBootstrap } from "@/features/staging/hooks/useAppBootstrap";
import { AppText } from "@/shared/components/AppText";
import { SplashOverlay } from "@/shared/components/SplashOverlay";
import { COLORS } from "@/shared/theme/tokens";

void preventAutoHideAsync();

const LightNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.surface.canvas,
    card: COLORS.surface.card,
    text: COLORS.text.primary,
    border: COLORS.surface.border,
    primary: COLORS.surface.ink,
  },
};

const DarkNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: COLORS.neutral[950],
    card: COLORS.neutral[900],
    text: COLORS.text.inverse,
    border: COLORS.neutral[800],
    primary: COLORS.primary[500],
  },
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const { state, actions } = useAppBootstrap();
  const [fontsLoaded, fontError] = useFonts({
    FamiljenGrotesk_400Regular,
    FamiljenGrotesk_500Medium,
    FamiljenGrotesk_600SemiBold,
    FamiljenGrotesk_700Bold,
    GeistMono_400Regular,
    GeistMono_500Medium,
    GeistMono_600SemiBold,
    GeistMono_700Bold,
  });

  const isFontsSettled = fontsLoaded || fontError !== null;
  const isAppReady = state.isReady && isFontsSettled;
  const hasHiddenNativeSplash = useRef(false);

  const handleSplashLayout = useCallback(() => {
    if (hasHiddenNativeSplash.current) return;
    hasHiddenNativeSplash.current = true;
    void hideAsync();
  }, []);

  return (
    <ThemeProvider
      value={
        colorScheme === "dark" ? DarkNavigationTheme : LightNavigationTheme
      }
    >
      <StatusBar style="auto" />
      {isAppReady ? (
        <ReceiveProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="receive/form"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="receive/amount"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="receive/fullscreen"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="scan"
              options={{
                headerShown: false,
                presentation: "transparentModal",
                animation: "none",
                gestureEnabled: false,
                contentStyle: { backgroundColor: "transparent" },
              }}
            />
            <Stack.Screen
              name="vault/recipient-form"
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="vault/qr-form"
              options={{ headerShown: false }}
            />
          </Stack>
        </ReceiveProvider>
      ) : state.error && isFontsSettled ? (
        <View className="flex-1 items-center justify-center gap-3 bg-canvas px-6 dark:bg-neutral-950">
          <AppText
            variant="h2"
            className="text-text-primary dark:text-text-inverse"
          >
            Startup Error
          </AppText>
          <AppText
            variant="bodyMedium"
            className="text-center text-text-secondary dark:text-neutral-400"
          >
            {state.error}
          </AppText>
          <Pressable
            onPress={actions.retry}
            className="mt-2 rounded-xl bg-ink px-5 py-2.5 dark:bg-volt"
          >
            <AppText
              variant="labelMedium"
              className="text-text-inverse dark:text-text-on-volt"
            >
              Retry
            </AppText>
          </Pressable>
        </View>
      ) : null}
      <SplashOverlay
        isAppReady={isAppReady || state.error !== null}
        onLayoutReady={handleSplashLayout}
      />
    </ThemeProvider>
  );
}
