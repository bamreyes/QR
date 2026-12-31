import { router, type Href } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, useWindowDimensions } from "react-native";
import {
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import {
  SCAN_ORB_METRICS,
  type BottomNavTab,
} from "@/shared/components/BottomNavBar";
import { MOTION } from "@/shared/theme/motion";

export type ScanCloseMode = "back" | "myQr";

export const IRIS_BASE_SIZE = 320;
const CHROME_ENTER_DELAY_MS = 150;
const IRIS_EXIT_DELAY_MS = 75;
const STATUS_BAR_ENTER_DELAY_MS = 190;
const STATUS_BAR_EXIT_DELAY_MS = 120;
const CAMERA_UNMOUNT_DELAY_MS = 65;
const CAMERA_READY_FALLBACK_MS = 450;

export interface UseScannerTransitionParams {
  preferOrbIris: boolean;
  fromTab?: BottomNavTab;
  isCameraPermitted: boolean;
  isFocused: boolean;
  onBeforeClose: () => void;
}

export function useScannerTransition({
  preferOrbIris,
  fromTab,
  isCameraPermitted,
  isFocused,
  onBeforeClose,
}: UseScannerTransitionParams) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const useOrbIris = !reducedMotion && preferOrbIris;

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

  const isCameraActive = isCameraMounted && isCameraPermitted && isFocused;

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
    (mode: ScanCloseMode) => {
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
    (mode: ScanCloseMode = "back") => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;

      clearTimers();
      onBeforeClose();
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
      fadeOverrideOpacity,
      fromTab,
      irisProgress,
      onBeforeClose,
      shutterOpacity,
      useOrbIris,
    ],
  );

  const isClosing = useCallback(() => isClosingRef.current, []);

  const beginImmediateNavigation = useCallback(() => {
    if (isClosingRef.current) return false;
    isClosingRef.current = true;
    clearTimers();
    onBeforeClose();
    return true;
  }, [clearTimers, onBeforeClose]);

  // Intercept Android hardware back button & edge-swipe back gesture so the exit animation always runs
  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        handleClose("back");
        return true;
      },
    );
    return () => subscription.remove();
  }, [handleClose]);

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

  return {
    state: {
      useOrbIris,
      isCameraMounted,
      isCameraActive,
      useLightStatusBar,
    },
    geometry: {
      width,
      orbCenterBottom,
      irisAnchorPosition,
    },
    animatedStyles: {
      rootFadeStyle,
      irisDiscStyle,
      orbMarkStyle,
      voltApertureRingStyle,
      fallbackBackdropStyle,
      topBarStyle,
      viewportStyle,
      bottomDockStyle,
      shutterStyle,
    },
    actions: {
      revealCamera,
      handleClose,
      isClosing,
      beginImmediateNavigation,
    },
  };
}
