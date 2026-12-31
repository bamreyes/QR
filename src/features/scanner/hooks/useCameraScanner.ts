import { useCameraPermissions } from "expo-camera";
import { launchImageLibraryAsync } from "expo-image-picker";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Linking } from "react-native";

import { parseQrPh } from "@/lib/emvco/parseQrPh";
import { decodeQrFromUri } from "@/services/qrDecoder";
import type { QrParseResult } from "@/types/qr";

export type CameraPermissionState =
  | "loading"
  | "granted"
  | "denied"
  | "blocked";

export interface CameraScannerState {
  isTorchEnabled: boolean;
  isImportingGallery: boolean;
  error: string | null;
}

export interface CameraScannerDerived {
  permissionState: CameraPermissionState;
}

export interface CameraScannerActions {
  requestCameraPermission: () => Promise<CameraPermissionState>;
  openAppSettings: () => void;
  toggleTorch: () => void;
  disableTorch: () => void;
  processScannedData: (rawData: string) => QrParseResult | null;
  resetScanLock: () => void;
  pickFromGallery: () => Promise<QrParseResult | null>;
  clearError: () => void;
}

export interface UseCameraScannerResult {
  state: CameraScannerState;
  derived: CameraScannerDerived;
  actions: CameraScannerActions;
}

const INVALID_SCAN_COOLDOWN_MS = 1600;

/**
 * Reusable live camera QR scanner hook with synchronous single-scan locking,
 * torch control, permission state mapping, and gallery image import fallback.
 */
export function useCameraScanner(): UseCameraScannerResult {
  const [permission, requestPermission] = useCameraPermissions();
  const [isTorchEnabled, setIsTorchEnabled] = useState(false);
  const [isImportingGallery, setIsImportingGallery] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scanLockRef = useRef(false);
  const isImportingRef = useRef(false);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCooldownTimer = useCallback(() => {
    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearCooldownTimer();
      scanLockRef.current = false;
    };
  }, [clearCooldownTimer]);

  const permissionState: CameraPermissionState = !permission
    ? "loading"
    : permission.granted
      ? "granted"
      : permission.canAskAgain
        ? "denied"
        : "blocked";

  const requestCameraPermission =
    useCallback(async (): Promise<CameraPermissionState> => {
      const result = await requestPermission();
      if (result.granted) return "granted";
      return result.canAskAgain ? "denied" : "blocked";
    }, [requestPermission]);

  const openAppSettings = useCallback(() => {
    void Linking.openSettings();
  }, []);

  const toggleTorch = useCallback(() => {
    setIsTorchEnabled((prev) => !prev);
  }, []);

  const disableTorch = useCallback(() => {
    setIsTorchEnabled(false);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const resetScanLock = useCallback(() => {
    clearCooldownTimer();
    scanLockRef.current = false;
  }, [clearCooldownTimer]);

  const processScannedData = useCallback(
    (rawData: string): QrParseResult | null => {
      if (scanLockRef.current) return null;
      scanLockRef.current = true;

      const parsed = parseQrPh(rawData);
      if (!parsed || !parsed.hasValidCrc) {
        setError("Not a valid QRPh payment code");
        clearCooldownTimer();
        cooldownTimerRef.current = setTimeout(() => {
          cooldownTimerRef.current = null;
          scanLockRef.current = false;
        }, INVALID_SCAN_COOLDOWN_MS);
        return null;
      }

      clearCooldownTimer();
      setError(null);
      return parsed;
    },
    [clearCooldownTimer],
  );

  const pickFromGallery =
    useCallback(async (): Promise<QrParseResult | null> => {
      if (isImportingRef.current) return null;
      isImportingRef.current = true;
      scanLockRef.current = true;
      clearCooldownTimer();
      setIsImportingGallery(true);
      setError(null);

      try {
        const result = await launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 1,
        });

        if (result.canceled || !result.assets?.[0]) {
          scanLockRef.current = false;
          return null;
        }

        const raw = await decodeQrFromUri(result.assets[0].uri);
        if (!raw) {
          setError("No QR code found in that image.");
          scanLockRef.current = false;
          return null;
        }

        const parsed = parseQrPh(raw);
        if (!parsed || !parsed.hasValidCrc) {
          setError("Not a valid QRPh payment code");
          scanLockRef.current = false;
          return null;
        }

        return parsed;
      } finally {
        isImportingRef.current = false;
        setIsImportingGallery(false);
      }
    }, [clearCooldownTimer]);

  const actions = useMemo<CameraScannerActions>(
    () => ({
      requestCameraPermission,
      openAppSettings,
      toggleTorch,
      disableTorch,
      processScannedData,
      resetScanLock,
      pickFromGallery,
      clearError,
    }),
    [
      requestCameraPermission,
      openAppSettings,
      toggleTorch,
      disableTorch,
      processScannedData,
      resetScanLock,
      pickFromGallery,
      clearError,
    ],
  );

  return useMemo<UseCameraScannerResult>(
    () => ({
      state: {
        isTorchEnabled,
        isImportingGallery,
        error,
      },
      derived: {
        permissionState,
      },
      actions,
    }),
    [isTorchEnabled, isImportingGallery, error, permissionState, actions],
  );
}
