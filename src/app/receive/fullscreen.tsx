import { router, type Href } from "expo-router";
import { Download, Share, Sun, X } from "lucide-react-native";
import { useCallback, useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  View,
  useColorScheme,
  useWindowDimensions,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { ShareableQrCard } from "@/features/receive/components/ShareableQrCard";
import { useQrShare } from "@/features/receive/hooks/useQrShare";
import { useReceiveContext } from "@/features/receive/hooks/useReceive";
import { maskAccountNumber } from "@/lib/qr/formatQrDisplay";
import { AmountBanner } from "@/shared/components/AmountBanner";
import { AppText } from "@/shared/components/AppText";
import { Button } from "@/shared/components/Button";
import { CardBanner } from "@/shared/components/CardBanner";
import { IconButton } from "@/shared/components/IconButton";
import { QrCard } from "@/shared/components/QrCard";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Toast, type ToastVariant } from "@/shared/components/Toast";
import { getCardTheme } from "@/shared/theme/cardThemes";
import { MOTION } from "@/shared/theme/motion";
import { COLORS } from "@/shared/theme/tokens";

interface ToastState {
  visible: boolean;
  message: string;
  variant: ToastVariant;
}

export default function FullscreenQrScreen() {
  const isDark = useColorScheme() === "dark";
  const { width } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const amountPressProgress = useSharedValue(0);
  const { derived, actions } = useReceiveContext();
  const {
    shareCardRef,
    isCaptureMounted,
    isSaving,
    isSharing,
    saveQrCard,
    shareQrCard,
  } = useQrShare();

  const [toast, setToast] = useState<ToastState>({
    visible: false,
    message: "",
    variant: "info",
  });

  const { enableBrightnessBoost, disableBrightnessBoost } = actions;

  useEffect(() => {
    void enableBrightnessBoost();
    return () => {
      void disableBrightnessBoost();
    };
  }, [disableBrightnessBoost, enableBrightnessBoost]);

  const showToast = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      setToast({ visible: true, message, variant });
    },
    [],
  );

  const hideToast = useCallback(() => {
    setToast((prev) => (prev.visible ? { ...prev, visible: false } : prev));
  }, []);

  const handleSave = useCallback(async () => {
    const result = await saveQrCard();
    if (result.message) {
      showToast(result.message, result.ok ? "success" : "error");
    }
  }, [saveQrCard, showToast]);

  const handleShare = useCallback(async () => {
    const title = derived.selectedQr
      ? `Share ${derived.selectedQr.accountName} QR`
      : "Share QR";
    const result = await shareQrCard(title);
    if (!result.ok && result.message) {
      showToast(result.message, "error");
    }
  }, [derived.selectedQr, shareQrCard, showToast]);

  const handleAmountPressIn = useCallback(() => {
    amountPressProgress.set(withTiming(1, MOTION.pressInTiming));
  }, [amountPressProgress]);

  const handleAmountPressOut = useCallback(() => {
    amountPressProgress.set(
      reducedMotion
        ? withTiming(0, MOTION.pressInTiming)
        : withSpring(0, MOTION.pressOutSpring),
    );
  }, [amountPressProgress, reducedMotion]);

  const amountAnimatedStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {
        opacity: interpolate(amountPressProgress.value, [0, 1], [1, 0.9]),
      };
    }
    return {
      transform: [
        { scale: interpolate(amountPressProgress.value, [0, 1], [1, 0.975]) },
        { translateY: interpolate(amountPressProgress.value, [0, 1], [0, 1.5]) },
      ],
    };
  });

  const qr = derived.selectedQr;
  const activePayload = derived.activePayload;

  if (!qr || !activePayload) {
    return (
      <SafeAreaView
        edges={["top", "bottom"]}
        className="flex-1 items-center justify-center gap-4 bg-canvas px-6 dark:bg-neutral-950"
      >
        <AppText
          variant="h2"
          className="text-center text-text-primary dark:text-text-inverse"
        >
          No QR selected
        </AppText>
        <AppText
          variant="bodyMedium"
          className="text-center text-text-secondary dark:text-neutral-400"
        >
          Select a personal QR from My QRs first to view it fullscreen.
        </AppText>
        <View className="w-full pt-2">
          <Button
            label="Go Back"
            variant="volt"
            fullWidth
            onPress={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const theme = getCardTheme(qr.themeId);
  const bankName = derived.selectedBank?.displayName ?? "QRPh";
  const maskedAccount = maskAccountNumber(qr.accountNumber);
  const qrSize = Math.min(268, Math.max(210, width - 96));

  return (
    <SafeAreaView
      edges={["top", "bottom"]}
      className="flex-1 bg-canvas dark:bg-neutral-950"
    >
      <View className="flex-1 justify-between px-4 pb-5 pt-1">
        <View className="pb-1.5">
          <ScreenHeader
            title="Fullscreen QR"
            leftAction={
              <IconButton
                variant="surface"
                accessibilityLabel="Close fullscreen QR"
                icon={
                  <X
                    size={18}
                    color={isDark ? COLORS.text.inverse : COLORS.text.primary}
                    strokeWidth={2.25}
                  />
                }
                onPress={() => router.back()}
              />
            }
            rightAction={
              <View className="flex-row items-center gap-1 rounded-xl bg-surface-muted px-2.5 py-1 dark:bg-neutral-800">
                <Sun
                  size={11}
                  color={isDark ? COLORS.primary[500] : COLORS.text.primary}
                  strokeWidth={2.25}
                />
                <AppText
                  variant="monoOverline"
                  className="text-text-primary dark:text-text-inverse"
                >
                  MAX
                </AppText>
              </View>
            }
          />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerClassName="gap-2.5 pb-4 pt-1"
        >

          <CardBanner
            themeId={qr.themeId}
            patternId={qr.patternId}
            size="banner"
          >
            <View className="gap-0.5">
              <AppText
                variant="h4"
                numberOfLines={1}
                style={{ color: theme.text }}
              >
                {qr.accountName}
              </AppText>
              <AppText
                variant="monoSmall"
                numberOfLines={1}
                style={{ color: theme.subtext }}
              >
                {maskedAccount ? `${bankName} · ${maskedAccount}` : bankName}
              </AppText>
            </View>
          </CardBanner>

          <QrCard
            payload={activePayload}
            themeId={qr.themeId}
            qrSize={qrSize}
          />

          {derived.parsedAmount !== null ? (
            <Pressable
              onPress={() => router.push("/receive/amount" as Href)}
              onPressIn={handleAmountPressIn}
              onPressOut={handleAmountPressOut}
              accessibilityRole="button"
              accessibilityLabel="Update amount"
            >
              <Animated.View style={amountAnimatedStyle}>
                <AmountBanner amount={derived.parsedAmount} />
              </Animated.View>
            </Pressable>
          ) : null}
        </ScrollView>

        <View className="flex-row items-center gap-2.5 pt-2">
          <View className="flex-1">
            <Button
              label="Save"
              variant="white"
              fullWidth
              loading={isSaving}
              disabled={isSharing}
              leftIcon={
                <Download
                  size={17}
                  color={COLORS.text.primary}
                  strokeWidth={2.2}
                />
              }
              onPress={() => {
                void handleSave();
              }}
            />
          </View>

          <View className="flex-1">
            <Button
              label="Share QR"
              variant="volt"
              fullWidth
              loading={isSharing}
              disabled={isSaving}
              leftIcon={
                <Share
                  size={17}
                  color={COLORS.text.onVolt}
                  strokeWidth={2.2}
                />
              }
              onPress={() => {
                void handleShare();
              }}
            />
          </View>
        </View>
      </View>

      {isCaptureMounted ? (
        <ShareableQrCard
          captureRef={shareCardRef}
          qr={qr}
          payload={activePayload}
          amount={derived.parsedAmount}
        />
      ) : null}

      <Toast
        visible={toast.visible}
        message={toast.message}
        variant={toast.variant}
        onHide={hideToast}
      />
    </SafeAreaView>
  );
}
