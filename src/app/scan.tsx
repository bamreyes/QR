import { CameraView, type BarcodeScanningResult } from "expo-camera";
import {
  router,
  useFocusEffect,
  useLocalSearchParams,
  type Href,
} from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image as ImageIcon, QrCode, Zap } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import Animated from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

import { ScannerIrisBackdrop } from "@/features/scanner/components/ScannerIrisBackdrop";
import { ScannerViewfinder } from "@/features/scanner/components/ScannerViewfinder";
import { useCameraScanner } from "@/features/scanner/hooks/useCameraScanner";
import { useScannerTransition } from "@/features/scanner/hooks/useScannerTransition";
import type { BottomNavTab } from "@/shared/components/BottomNavBar";
import { Button } from "@/shared/components/Button";
import { IconButton } from "@/shared/components/IconButton";
import { ScreenHeader } from "@/shared/components/ScreenHeader";
import { Toast } from "@/shared/components/Toast";
import { COLORS } from "@/shared/theme/tokens";
import type { QrParseResult } from "@/types/qr";

type ScanTarget =
  | "receive"
  | "vault"
  | "recipient"
  | "recipient-qr"
  | "recipient-draft";
type ScanOrigin = "orb" | "screen";

export default function ScanQrScreen() {
  const { target, recipientId, recipientName, origin, fromTab } =
    useLocalSearchParams<{
      target?: ScanTarget;
      recipientId?: string;
      recipientName?: string;
      origin?: ScanOrigin;
      fromTab?: BottomNavTab;
    }>();

  const { state, derived, actions } = useCameraScanner();
  const { disableTorch, openAppSettings, requestCameraPermission } = actions;

  const [isFocused, setIsFocused] = useState(true);
  const hasHandledPermissionRef = useRef(false);

  const transition = useScannerTransition({
    preferOrbIris: origin === "orb" || !target,
    fromTab,
    isCameraPermitted: derived.permissionState === "granted",
    isFocused,
    onBeforeClose: disableTorch,
  });

  const {
    handleClose,
    isClosing,
    beginImmediateNavigation,
    revealCamera,
  } = transition.actions;

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => {
        setIsFocused(false);
        disableTorch();
      };
    }, [disableTorch]),
  );

  const showBlockedPermissionAlert = useCallback(() => {
    Alert.alert(
      "Camera Access Needed",
      "Camera permission is disabled. Open Settings to allow camera access for scanning QR codes.",
      [
        {
          text: "Cancel",
          style: "cancel",
          onPress: () => handleClose("back"),
        },
        {
          text: "Open Settings",
          onPress: () => {
            openAppSettings();
            handleClose("back");
          },
        },
      ],
      {
        cancelable: true,
        onDismiss: () => handleClose("back"),
      },
    );
  }, [handleClose, openAppSettings]);

  // Trigger the native camera permission prompt on entry; show Settings alert if permanently denied
  useEffect(() => {
    if (
      !transition.state.isCameraMounted ||
      isClosing() ||
      hasHandledPermissionRef.current ||
      derived.permissionState === "loading" ||
      derived.permissionState === "granted"
    ) {
      return;
    }

    hasHandledPermissionRef.current = true;

    if (derived.permissionState === "blocked") {
      showBlockedPermissionAlert();
      return;
    }

    void requestCameraPermission().then((nextState) => {
      if (isClosing() || nextState === "granted") return;

      if (nextState === "blocked") {
        showBlockedPermissionAlert();
        return;
      }

      handleClose("back");
    });
  }, [
    derived.permissionState,
    handleClose,
    isClosing,
    requestCameraPermission,
    showBlockedPermissionAlert,
    transition.state.isCameraMounted,
  ]);

  const handleValidScan = useCallback(
    (parsed: QrParseResult) => {
      if (!beginImmediateNavigation()) return;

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

      if (target === "recipient-draft") {
        router.replace({
          pathname: "/vault/qr-form",
          params: {
            mode: "add",
            draft: "true",
            recipientName: recipientName ?? "",
            rawPayload: parsed.rawPayload,
            bankCode: parsed.bankCode,
            accountName: parsed.recipientName ?? "",
            accountNumber: parsed.accountNumber ?? "",
            isVerifiedQrph: String(parsed.isVerifiedQrph),
          },
        } as unknown as Href);
        return;
      }

      if (target === "recipient-qr" && recipientId) {
        router.replace({
          pathname: "/vault/qr-form",
          params: {
            mode: "add",
            recipientId,
            rawPayload: parsed.rawPayload,
            bankCode: parsed.bankCode,
            accountName: parsed.recipientName ?? "",
            accountNumber: parsed.accountNumber ?? "",
            isVerifiedQrph: String(parsed.isVerifiedQrph),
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
    [beginImmediateNavigation, recipientId, recipientName, target],
  );

  const handleBarcodeScanned = useCallback(
    ({ data }: BarcodeScanningResult) => {
      if (isClosing()) return;
      const parsed = actions.processScannedData(data);
      if (parsed) {
        handleValidScan(parsed);
      }
    },
    [actions, handleValidScan, isClosing],
  );

  const handleGalleryPick = useCallback(async () => {
    if (isClosing()) return;
    const parsed = await actions.pickFromGallery();
    if (parsed) {
      handleValidScan(parsed);
    }
  }, [actions, handleValidScan, isClosing]);

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, transition.animatedStyles.rootFadeStyle]}
      className="overflow-hidden"
    >
      <StatusBar
        style={transition.state.useLightStatusBar ? "light" : "auto"}
        animated
      />

      <ScannerIrisBackdrop
        useOrbIris={transition.state.useOrbIris}
        width={transition.geometry.width}
        orbCenterBottom={transition.geometry.orbCenterBottom}
        irisAnchorPosition={transition.geometry.irisAnchorPosition}
        irisDiscStyle={transition.animatedStyles.irisDiscStyle}
        voltApertureRingStyle={transition.animatedStyles.voltApertureRingStyle}
        orbMarkStyle={transition.animatedStyles.orbMarkStyle}
        fallbackBackdropStyle={transition.animatedStyles.fallbackBackdropStyle}
      />

      <SafeAreaView edges={["top", "bottom"]} className="flex-1">
        <View className="flex-1 gap-3 px-4 pb-3 pt-1">
          {/* Top bar */}
          <Animated.View style={transition.animatedStyles.topBarStyle}>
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
            style={transition.animatedStyles.viewportStyle}
            className="flex-1 overflow-hidden rounded-[20px] bg-ink"
          >
            {transition.state.isCameraActive ? (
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
                    transition.animatedStyles.shutterStyle,
                  ]}
                />
                <ScannerViewfinder />
              </>
            ) : (
              <ScannerViewfinder />
            )}
          </Animated.View>

          {/* Bottom high-contrast action dock */}
          <Animated.View
            style={transition.animatedStyles.bottomDockStyle}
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
