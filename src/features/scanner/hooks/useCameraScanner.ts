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
  isInvalidQrVisible: boolean;
  error: string | null;
}

export interface CameraScannerDerived {
  permissionState: CameraPermissionState;
}

export interface CameraScannerActions {
  requestCameraPermission: () => Promise<void>;
  openAppSettings: () => void;
  toggleTorch: () => void;
  disableTorch: () => void;
  processScannedData: (rawData: string) => QrParseResult | null;
  resetScanLock: () => void;
  dismissInvalidQr: () => void;
  pickFromGallery: () => Promise<QrParseResult | null>;
  clearError: () => void;
}

export interface UseCameraScannerResult {
  state: CameraScannerState;
  derived: CameraScannerDerived;
  actions: CameraScannerActions;
}

/**
 * Reusable live camera QR scanner hook with synchronous single-scan locking,
 * torch control, permission state mapping, and gallery image import fallback.
 *
 * @returns `{ state, derived, actions }` for the scanner screen.
 */
export function useCameraScanner(): UseCameraScannerResult {
  const [permission, requestPermission] = useCameraPermissions();
  const [isTorchEnabled, setIsTorchEnabled] = useState(false);
  const [isImportingGallery, setIsImportingGallery] = useState(false);
  const [isInvalidQrVisible, setIsInvalidQrVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scanLockRef = useRef(false);
  const isImportingRef = useRef(false);

  useEffect(() => {
    return () => {
      scanLockRef.current = false;
    };
  }, []);

  const permissionState: CameraPermissionState = !permission
    ? "loading"
    : permission.granted
      ? "granted"
      : permission.canAskAgain
        ? "denied"
        : "blocked";

  const requestCameraPermission = useCallback(async () => {
    await requestPermission();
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
    scanLockRef.current = false;
  }, []);

  const dismissInvalidQr = useCallback(() => {
    setIsInvalidQrVisible(false);
    setError(null);
    scanLockRef.current = false;
  }, []);

  const processScannedData = useCallback(
    (rawData: string): QrParseResult | null => {
      if (scanLockRef.current) return null;
      scanLockRef.current = true;

      const parsed = parseQrPh(rawData);
      if (!parsed || !parsed.hasValidCrc) {
        setError("Not a valid QRPh payment code");
        setIsInvalidQrVisible(true);
        return null;
      }

      setError(null);
      setIsInvalidQrVisible(false);
      return parsed;
    },
    [],
  );

  const pickFromGallery =
    useCallback(async (): Promise<QrParseResult | null> => {
      if (isImportingRef.current) return null;
      isImportingRef.current = true;
      scanLockRef.current = true;
      setIsImportingGallery(true);
      setIsInvalidQrVisible(false);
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
          setIsInvalidQrVisible(true);
          return null;
        }

        const parsed = parseQrPh(raw);
        if (!parsed || !parsed.hasValidCrc) {
          setError("Not a valid QRPh payment code");
          setIsInvalidQrVisible(true);
          return null;
        }

        return parsed;
      } finally {
        isImportingRef.current = false;
        setIsImportingGallery(false);
      }
    }, []);

  return useMemo<UseCameraScannerResult>(
    () => ({
      state: {
        isTorchEnabled,
        isImportingGallery,
        isInvalidQrVisible,
        error,
      },
      derived: {
        permissionState,
      },
      actions: {
        requestCameraPermission,
        openAppSettings,
        toggleTorch,
        disableTorch,
        processScannedData,
        resetScanLock,
        dismissInvalidQr,
        pickFromGallery,
        clearError,
      },
    }),
    [
      isTorchEnabled,
      isImportingGallery,
      isInvalidQrVisible,
      error,
      permissionState,
      requestCameraPermission,
      openAppSettings,
      toggleTorch,
      disableTorch,
      processScannedData,
      resetScanLock,
      dismissInvalidQr,
      pickFromGallery,
      clearError,
    ],
  );
}
