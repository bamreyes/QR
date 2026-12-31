import { CameraView, type BarcodeScanningResult } from "expo-camera";
import { Image } from "expo-image";
import {
  router,
  useFocusEffect,
  useLocalSearchParams,
  type Href,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image as ImageIcon, QrCode, Zap } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BackHandler,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import Animated, {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import { CameraPermissionView } from "@/features/scanner/components/CameraPermissionView";
import { InvalidQrSheet } from "@/features/scanner/components/InvalidQrSheet";
import { ScannerViewfinder } from "@/features/scanner/components/ScannerViewfinder";
import { useCameraScanner } from "@/features/scanner/hooks/useCameraScanner";
import {
  SCAN_ORB_METRICS,
  type BottomNavTab,
} from "@/shared/components/BottomNavBar";
import { Button } from "@/shared/components/Button";
import { IconButton } from "@/shared/components/IconButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Toast } from "@/shared/components/Toast";
import { MOTION } from "@/shared/theme/motion";
import { COLORS } from "@/shared/theme/tokens";
import type { QrParseResult } from "@/types/qr";

type ScanTarget = "receive" | "vault" | "recipient";
type ScanOrigin = "orb" | "screen";
type CloseMode = "back" | "myQr";

const logoMarkDark = require("@/assets/images/logo_mark_dark.webp");

const IRIS_BASE_SIZE = 320;
const ORB_MARK_SIZE = 42;
const CHROME_ENTER_DELAY_MS = 150;
const IRIS_EXIT_DELAY_MS = 75;
const STATUS_BAR_ENTER_DELAY_MS = 190;
const STATUS_BAR_EXIT_DELAY_MS = 120;
const CAMERA_UNMOUNT_DELAY_MS = 65;
const CAMERA_READY_FALLBACK_MS = 450;

export default function ScanQrScreen() {
  const { target, recipientId, origin, fromTab } = useLocalSearchParams<{
    target?: ScanTarget;
    recipientId?: string;
    origin?: ScanOrigin;
    fromTab?: BottomNavTab;
  }>();

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const useOrbIris = !reducedMotion && (origin === "orb" || !target);

  const { state, derived, actions } = useCameraScanner();
  const { disableTorch, dismissInvalidQr } = actions;

  const [isFocused, setIsFocused] = useState(true);
  const [isCameraMounted, setIsCameraMounted] = useState(false);
  const [useLightStatusBar, setUseLightStatusBar] = useState(!useOrbIris);

  const isClosingRef = useRef(false);
  const hasRevealedCameraRef = useRef(false);
  const statusBarTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cameraUnmountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const cameraReadyFallbackTimerRef = useRef<ReturnType<
    typeof setTimeout
  > | null>(null);

  const irisProgress = useSharedValue(0);
  const chromeProgress = useSharedValue(0);
  const shutterOpacity = useSharedValue(1);
  const fadeOverrideOpacity = useSharedValue(1);

  const orbCenterBottom =
    Math.max(insets.bottom, SCAN_ORB_METRICS.minBottomInset) +
    SCAN_ORB_METRICS.offsetFromBarBottom +
    SCAN_ORB_METRICS.size / 2;
  const maxRadius =
    Math.hypot(width / 2, height + insets.top + insets.bottom) + 32;
  const minScale = SCAN_ORB_METRICS.size / IRIS_BASE_SIZE;
  const maxScale = (maxRadius * 2) / IRIS_BASE_SIZE;

  const clearTimers = useCallback(() => {
    if (statusBarTimerRef.current) {
      clearTimeout(statusBarTimerRef.current);
      statusBarTimerRef.current = null;
    }
    if (cameraUnmountTimerRef.current) {
      clearTimeout(cameraUnmountTimerRef.current);
      cameraUnmountTimerRef.current = null;
    }
    if (cameraReadyFallbackTimerRef.current) {
      clearTimeout(cameraReadyFallbackTimerRef.current);
      cameraReadyFallbackTimerRef.current = null;
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => {
        setIsFocused(false);
        disableTorch();
      };
    }, [disableTorch]),
  );

  const mountCameraAfterEnter = useCallback(() => {
    if (isClosingRef.current) return;
    setIsCameraMounted(true);
  }, []);

  // Run enter transition on mount
  useEffect(() => {
    cancelAnimation(irisProgress);
    cancelAnimation(chromeProgress);
    cancelAnimation(fadeOverrideOpacity);
    fadeOverrideOpacity.set(1);

    if (useOrbIris) {
      statusBarTimerRef.current = setTimeout(() => {
        if (!isClosingRef.current) {
          setUseLightStatusBar(true);
        }
      }, STATUS_BAR_ENTER_DELAY_MS);

      irisProgress.set(
        withTiming(1, MOTION.scannerIrisEnter, (finished) => {
          if (finished) {
            scheduleOnRN(mountCameraAfterEnter);
          }
        }),
      );
      chromeProgress.set(
        withDelay(CHROME_ENTER_DELAY_MS, withTiming(1, MOTION.scannerChromeIn)),
      );
    } else {
      irisProgress.set(
        withTiming(1, MOTION.scannerFadeIn, (finished) => {
          if (finished) {
            scheduleOnRN(mountCameraAfterEnter);
          }
        }),
      );
      chromeProgress.set(withTiming(1, MOTION.scannerFadeIn));
    }

    return () => {
      clearTimers();
      cancelAnimation(irisProgress);
      cancelAnimation(chromeProgress);
      cancelAnimation(shutterOpacity);
      cancelAnimation(fadeOverrideOpacity);
    };
  }, [
    chromeProgress,
    clearTimers,
    fadeOverrideOpacity,
    irisProgress,
    mountCameraAfterEnter,
    shutterOpacity,
    useOrbIris,
  ]);

  const revealCamera = useCallback(() => {
    if (isClosingRef.current || hasRevealedCameraRef.current) return;
    hasRevealedCameraRef.current = true;
    if (cameraReadyFallbackTimerRef.current) {
      clearTimeout(cameraReadyFallbackTimerRef.current);
      cameraReadyFallbackTimerRef.current = null;
    }
    shutterOpacity.set(withTiming(0, MOTION.cameraShutterOpen));
  }, [shutterOpacity]);

  const isCameraActive =
    isCameraMounted && derived.permissionState === "granted" && isFocused;

  useEffect(() => {
    if (!isCameraActive) {
      hasRevealedCameraRef.current = false;
      shutterOpacity.set(1);
      return;
    }

    cameraReadyFallbackTimerRef.current = setTimeout(() => {
      revealCamera();
    }, CAMERA_READY_FALLBACK_MS);

    return () => {
      if (cameraReadyFallbackTimerRef.current) {
        clearTimeout(cameraReadyFallbackTimerRef.current);
        cameraReadyFallbackTimerRef.current = null;
      }
    };
  }, [isCameraActive, revealCamera, shutterOpacity]);

  const completeClose = useCallback(
    (mode: CloseMode) => {
      if (mode === "myQr" && fromTab !== "myQrs") {
        router.dismissTo("/(tabs)/receive" as Href);
        return;
      }
      if (router.canGoBack()) {
        router.back();
        return;
      }
      router.replace("/(tabs)/receive" as Href);
    },
    [fromTab],
  );

  const handleClose = useCallback(
    (mode: CloseMode = "back") => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;

      clearTimers();
      disableTorch();
      cancelAnimation(irisProgress);
      cancelAnimation(chromeProgress);
      cancelAnimation(shutterOpacity);
      cancelAnimation(fadeOverrideOpacity);

      // Cover the camera preview with the dark shutter before unmounting to prevent Android surface flicker
      shutterOpacity.set(withTiming(1, MOTION.cameraShutterClose));
      cameraUnmountTimerRef.current = setTimeout(() => {
        setIsCameraMounted(false);
      }, CAMERA_UNMOUNT_DELAY_MS);

      const shouldCollapseIntoOrb =
        useOrbIris && !(mode === "myQr" && fromTab !== "myQrs");

      if (shouldCollapseIntoOrb) {
        statusBarTimerRef.current = setTimeout(() => {
          setUseLightStatusBar(false);
        }, STATUS_BAR_EXIT_DELAY_MS);

        chromeProgress.set(withTiming(0, MOTION.scannerChromeOut));
        irisProgress.set(
          withDelay(
            IRIS_EXIT_DELAY_MS,
            withTiming(0, MOTION.scannerIrisExit, (finished) => {
              if (finished) {
                scheduleOnRN(completeClose, mode);
              }
            }),
          ),
        );
        return;
      }

      setUseLightStatusBar(false);
      chromeProgress.set(withTiming(0, MOTION.scannerChromeOut));
      fadeOverrideOpacity.set(
        withTiming(0, MOTION.scannerFadeOut, (finished) => {
          if (finished) {
            scheduleOnRN(completeClose, mode);
          }
        }),
      );
    },
    [
      chromeProgress,
      clearTimers,
      completeClose,
      disableTorch,
      fadeOverrideOpacity,
      fromTab,
      irisProgress,
      shutterOpacity,
      useOrbIris,
    ],
  );

  // Intercept Android hardware back button & edge-swipe back gesture so the exit animation always runs
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (state.isInvalidQrVisible) {
          dismissInvalidQr();
          return true;
        }
        handleClose("back");
        return true;
      },
    );
    return () => subscription.remove();
  }, [dismissInvalidQr, handleClose, state.isInvalidQrVisible]);

  const handleValidScan = useCallback(
    (parsed: QrParseResult) => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      clearTimers();
      disableTorch();

      if (target === "receive") {
        router.replace({
          pathname: "/receive/form",
          params: {
            mode: "add",
            rawPayload: parsed.rawPayload,
            bankCode: parsed.bankCode,
            accountName: parsed.recipientName ?? "",
            accountNumber: parsed.accountNumber ?? "",
          },
        } as unknown as Href);
        return;
      }

      if (target === "recipient" && recipientId) {
        router.replace({
          pathname: "/vault/[recipientId]",
          params: {
            recipientId,
            scannedRawPayload: parsed.rawPayload,
          },
        } as unknown as Href);
        return;
      }

      router.replace({
        pathname: "/(tabs)",
        params: { scannedRawPayload: parsed.rawPayload },
      } as Href);
    },
    [clearTimers, disableTorch, recipientId, target],
  );

  const handleBarcodeScanned = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (isClosingRef.current) return;
      const parsed = actions.processScannedData(data);
      if (parsed) {
        handleValidScan(parsed);
      }
    },
    [actions, handleValidScan],
  );

  const handleGalleryPick = useCallback(async () => {
    if (isClosingRef.current) return;
    const parsed = await actions.pickFromGallery();
    if (parsed) {
      handleValidScan(parsed);
    }
  }, [actions, handleValidScan]);

  const rootFadeStyle = useAnimatedStyle(() => ({
    opacity: fadeOverrideOpacity.value,
  }));

  const irisDiscStyle = useAnimatedStyle(() => ({
    opacity: interpolate(irisProgress.value, [0, 0.035, 1], [0, 1, 1]),
    transform: [
      {
        scale: interpolate(irisProgress.value, [0, 1], [minScale, maxScale]),
      },
    ],
  }));

  const orbMarkStyle = useAnimatedStyle(() => ({
    opacity: interpolate(irisProgress.value, [0, 0.03, 0.18, 1], [1, 1, 0, 0]),
    transform: [
      {
        scale: interpolate(irisProgress.value, [0, 0.18, 1], [1, 0.78, 0.78]),
      },
    ],
  }));

  const voltApertureRingStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      irisProgress.value,
      [0, 0.06, 0.22, 0.62, 1],
      [0, 0.72, 0.55, 0, 0],
    ),
    transform: [
      {
        scale: interpolate(irisProgress.value, [0, 1], [minScale, maxScale]),
      },
    ],
  }));

  const fallbackBackdropStyle = useAnimatedStyle(() => ({
    opacity: irisProgress.value,
  }));

  const topBarStyle = useAnimatedStyle(() => ({
    opacity: chromeProgress.value,
    transform: [
      {
        translateY: reducedMotion
          ? 0
          : interpolate(chromeProgress.value, [0, 1], [-10, 0]),
      },
    ],
  }));

  const viewportStyle = useAnimatedStyle(() => ({
    opacity: chromeProgress.value,
    transform: [
      {
        scale: reducedMotion
          ? 1
          : interpolate(chromeProgress.value, [0, 1], [0.94, 1]),
      },
    ],
  }));

  const bottomDockStyle = useAnimatedStyle(() => ({
    opacity: chromeProgress.value,
    transform: [
      {
        translateY: reducedMotion
          ? 0
          : interpolate(chromeProgress.value, [0, 1], [16, 0]),
      },
    ],
  }));

  const shutterStyle = useAnimatedStyle(() => ({
    opacity: shutterOpacity.value,
  }));

  const irisAnchorPosition = {
    position: "absolute" as const,
    left: (width - IRIS_BASE_SIZE) / 2,
    bottom: orbCenterBottom - IRIS_BASE_SIZE / 2,
    width: IRIS_BASE_SIZE,
    height: IRIS_BASE_SIZE,
    borderRadius: IRIS_BASE_SIZE / 2,
  };

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, rootFadeStyle]}
      className="overflow-hidden"
    >
      <StatusBar style={useLightStatusBar ? "light" : "auto"} animated />

      {/* Background layer: circular Obsidian iris with Volt aperture rim (or clean fade fallback) */}
      {useOrbIris ? (
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Animated.View
            style={[
              irisAnchorPosition,
              { backgroundColor: COLORS.surface.ink },
              irisDiscStyle,
            ]}
          />
          <Animated.View
            style={[
              irisAnchorPosition,
              {
                borderWidth: 1.5,
                borderColor: COLORS.primary[500],
              },
              voltApertureRingStyle,
            ]}
          />
          <Animated.View
            style={[
              {
                position: "absolute",
                left: (width - SCAN_ORB_METRICS.size) / 2,
                bottom: orbCenterBottom - SCAN_ORB_METRICS.size / 2,
                width: SCAN_ORB_METRICS.size,
                height: SCAN_ORB_METRICS.size,
                alignItems: "center",
                justifyContent: "center",
              },
              orbMarkStyle,
            ]}
          >
            <Image
              source={logoMarkDark}
              contentFit="contain"
              style={{ width: ORB_MARK_SIZE, height: ORB_MARK_SIZE }}
            />
          </Animated.View>
        </View>
      ) : (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: COLORS.surface.ink },
            fallbackBackdropStyle,
          ]}
        />
      )}

      <SafeAreaView edges={["top", "bottom"]} className="flex-1">
        <View className="flex-1 gap-3 px-4 pb-3 pt-1">
          {/* Top bar */}
          <Animated.View style={topBarStyle}>
            <ScreenHeader
              title="Scan QR"
              tone="dark"
              onBack={() => handleClose("back")}
              rightAction={
                <IconButton
                  variant="dark"
                  accessibilityLabel={
                    state.isTorchEnabled
                      ? "Turn off flashlight"
                      : "Turn on flashlight"
                  }
                  style={
                    state.isTorchEnabled
                      ? { backgroundColor: "rgba(210, 255, 0, 0.18)" }
                      : undefined
                  }
                  icon={
                    <Zap
                      size={18}
                      color={COLORS.primary[500]}
                      fill={
                        state.isTorchEnabled
                          ? COLORS.primary[500]
                          : "transparent"
                      }
                      strokeWidth={2}
                    />
                  }
                  onPress={actions.toggleTorch}
                />
              }
            />
          </Animated.View>

          {/* Rounded camera viewport */}
          <Animated.View
            style={viewportStyle}
            className="flex-1 overflow-hidden rounded-[32px] bg-ink"
          >
            {isCameraActive ? (
              <>
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  enableTorch={state.isTorchEnabled}
                  barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
                  onCameraReady={revealCamera}
                  onBarcodeScanned={handleBarcodeScanned}
                />
                <Animated.View
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: COLORS.surface.ink },
                    shutterStyle,
                  ]}
                />
                <ScannerViewfinder />
              </>
            ) : derived.permissionState === "denied" ||
              derived.permissionState === "blocked" ? (
              <CameraPermissionView
                status={derived.permissionState}
                onRequestPermission={() =>
                  void actions.requestCameraPermission()
                }
                onOpenSettings={actions.openAppSettings}
              />
            ) : (
              <ScannerViewfinder />
            )}
          </Animated.View>

          {/* Bottom high-contrast action dock */}
          <Animated.View
            style={bottomDockStyle}
            className="w-full flex-row gap-2.5 pt-0.5"
          >
            <View className="flex-[1.75]">
              <Button
                label="Upload from Gallery"
                variant="white"
                fullWidth
                loading={state.isImportingGallery}
                leftIcon={
                  <ImageIcon
                    size={16}
                    color={COLORS.text.primary}
                    strokeWidth={2.2}
                  />
                }
                onPress={() => void handleGalleryPick()}
              />
            </View>
            <View className="flex-1">
              <Button
                label="My QR"
                variant="volt"
                fullWidth
                leftIcon={
                  <QrCode
                    size={16}
                    color={COLORS.text.onVolt}
                    strokeWidth={2.2}
                  />
                }
                onPress={() => handleClose("myQr")}
              />
            </View>
          </Animated.View>
        </View>

        <InvalidQrSheet
          visible={state.isInvalidQrVisible}
          onScanAgain={actions.dismissInvalidQr}
          onUploadFromGallery={() => void handleGalleryPick()}
        />

        <Toast
          visible={Boolean(state.error)}
          message={state.error ?? ""}
          variant="error"
          onHide={actions.clearError}
        />
      </SafeAreaView>
    </Animated.View>
  );
}
