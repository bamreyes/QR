import { Asset } from "expo-media-library";
import { isAvailableAsync, shareAsync } from "expo-sharing";
import type { ComponentRef, RefObject } from "react";
import type { View } from "react-native";
import { captureRef } from "react-native-view-shot";

import { ensureMediaPermission } from "@/services/mediaStaging";

export type ShareQrOutcome = "shared" | "unavailable" | "failed";
export type SaveQrOutcome = "saved" | "permission_denied" | "failed";

/**
 * Captures a mounted React Native view ref to a temporary PNG file.
 * Returns the local file URI, or null if capture fails.
 */
export async function captureQrCardToPng(
  viewRef: RefObject<ComponentRef<typeof View> | null>,
): Promise<string | null> {
  if (!viewRef.current) return null;

  try {
    const uri = await captureRef(viewRef, {
      format: "png",
      quality: 1,
      result: "tmpfile",
    });
    return uri.trim().length > 0 ? uri : null;
  } catch {
    return null;
  }
}

/**
 * Opens the native OS share sheet for a local PNG file.
 */
export async function shareQrPngFile(
  fileUri: string,
  dialogTitle = "Share QR",
): Promise<ShareQrOutcome> {
  try {
    const available = await isAvailableAsync();
    if (!available) return "unavailable";

    await shareAsync(fileUri, {
      mimeType: "image/png",
      dialogTitle,
      UTI: "public.png",
    });
    return "shared";
  } catch {
    return "failed";
  }
}

/**
 * Saves a local PNG file to the device photo library.
 */
export async function saveQrPngToGallery(
  fileUri: string,
): Promise<SaveQrOutcome> {
  const permission = await ensureMediaPermission();
  if (permission !== "granted") {
    return "permission_denied";
  }

  try {
    await Asset.create(fileUri);
    return "saved";
  } catch {
    return "failed";
  }
}
