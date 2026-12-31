import { useCallback, useRef, useState, type ComponentRef } from "react";
import type { View } from "react-native";

import {
  captureQrCardToPng,
  saveQrPngToGallery,
  shareQrPngFile,
} from "@/services/qrShare";

export interface QrShareActionResult {
  ok: boolean;
  message?: string;
}

function waitForOffscreenPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

/**
 * Captures the shareable QR card to a PNG on demand and either saves it to the
 * gallery or opens the native share sheet.
 */
export function useQrShare() {
  const shareCardRef = useRef<ComponentRef<typeof View> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const isBusyRef = useRef(false);

  const isCaptureMounted = isSaving || isSharing;

  const saveQrCard = useCallback(async (): Promise<QrShareActionResult> => {
    if (isBusyRef.current) return { ok: false };
    isBusyRef.current = true;
    setIsSaving(true);

    try {
      await waitForOffscreenPaint();
      const fileUri = await captureQrCardToPng(shareCardRef);
      if (!fileUri) {
        return {
          ok: false,
          message: "Could not render QR image. Rebuild dev client if needed.",
        };
      }

      const outcome = await saveQrPngToGallery(fileUri);
      if (outcome === "saved") {
        return { ok: true, message: "Saved QR to gallery" };
      }
      if (outcome === "permission_denied") {
        return {
          ok: false,
          message: "Photo library permission is required to save.",
        };
      }
      return { ok: false, message: "Could not save QR to gallery." };
    } finally {
      isBusyRef.current = false;
      setIsSaving(false);
    }
  }, []);

  const shareQrCard = useCallback(
    async (dialogTitle = "Share QR"): Promise<QrShareActionResult> => {
      if (isBusyRef.current) return { ok: false };
      isBusyRef.current = true;
      setIsSharing(true);

      try {
        await waitForOffscreenPaint();
        const fileUri = await captureQrCardToPng(shareCardRef);
        if (!fileUri) {
          return {
            ok: false,
            message: "Could not render QR image. Rebuild dev client if needed.",
          };
        }

        const outcome = await shareQrPngFile(fileUri, dialogTitle);
        if (outcome === "shared") {
          return { ok: true };
        }
        if (outcome === "unavailable") {
          return {
            ok: false,
            message: "Native sharing is not available on this device.",
          };
        }
        return { ok: false, message: "Could not open share sheet." };
      } finally {
        isBusyRef.current = false;
        setIsSharing(false);
      }
    },
    [],
  );

  return {
    shareCardRef,
    isCaptureMounted,
    isSaving,
    isSharing,
    saveQrCard,
    shareQrCard,
  };
}
