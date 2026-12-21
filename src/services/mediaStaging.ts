import { requireOptionalNativeModule } from "expo";
import { File } from "expo-file-system";
import {
  Asset,
  getPermissionsAsync,
  requestPermissionsAsync,
  type PermissionResponse,
} from "expo-media-library";

export type MediaPermissionStatus = "granted" | "denied" | "blocked";

export interface StagedMediaResult {
  mediaAssetId: string;
  localUri: string;
}

type SilentDeleteOutcome =
  | "deleted"
  | "not_found"
  | "needs_confirmation"
  | "failed";

interface SilentMediaDeleteNativeModule {
  deleteOwnedAsset(contentUri: string): Promise<SilentDeleteOutcome>;
}

const silentMediaDelete =
  requireOptionalNativeModule<SilentMediaDeleteNativeModule>(
    "SilentMediaDelete",
  );

function mapPermissionStatus(
  permission: PermissionResponse,
): MediaPermissionStatus {
  if (permission.granted) return "granted";
  if (permission.canAskAgain) return "denied";
  return "blocked";
}

function cleanupTempCacheFile(localFileUri: string): void {
  if (!localFileUri.startsWith("file://")) return;

  try {
    const tempFile = new File(localFileUri);
    if (tempFile.exists) {
      tempFile.delete();
    }
  } catch {
    // Cache cleanup failure should not fail an already-staged gallery asset.
  }
}

/**
 * Checks current photo library permission status without prompting the user.
 *
 * @returns The mapped media permission status.
 */
export async function getMediaPermissionStatus(): Promise<MediaPermissionStatus> {
  const permission = await getPermissionsAsync(false, ["photo"]);
  return mapPermissionStatus(permission);
}

/**
 * Requests photo library permission from the user for staging temporary QR images.
 *
 * @returns The mapped media permission status after the prompt resolves.
 */
export async function requestMediaPermission(): Promise<MediaPermissionStatus> {
  const permission = await requestPermissionsAsync(false, ["photo"]);
  return mapPermissionStatus(permission);
}

/**
 * Ensures photo library permission is granted, requesting it only if not already granted.
 *
 * @returns The resulting media permission status.
 */
export async function ensureMediaPermission(): Promise<MediaPermissionStatus> {
  const current = await getMediaPermissionStatus();
  if (current === "granted") return "granted";

  return requestMediaPermission();
}

/**
 * Saves a local QR image file to the device media library for temporary payment staging.
 * Deletes the temporary source `file://` image from app cache after staging succeeds.
 *
 * @param localFileUri Local file URI of the temporary QR image to stage.
 * @returns The created media asset ID and local URI, or `null` if staging could not complete.
 */
export async function stageQrImage(
  localFileUri: string,
): Promise<StagedMediaResult | null> {
  const trimmedUri = localFileUri.trim();
  if (!trimmedUri) return null;

  const permission = await ensureMediaPermission();
  if (permission !== "granted") return null;

  try {
    const asset = await Asset.create(trimmedUri);
    const localUri = await asset.getUri();
    cleanupTempCacheFile(trimmedUri);

    return { mediaAssetId: asset.id, localUri };
  } catch {
    return null;
  }
}

/**
 * Deletes a temporary staged QR image from the device media library.
 * Uses silent MediaStore deletion on Android for app-owned assets, falling back to Expo's OS prompt when needed.
 *
 * @param mediaAssetId The asset identifier returned by `stageQrImage`.
 * @returns `true` if the asset was removed (or was already absent), `false` otherwise.
 */
export async function deleteStagedAsset(
  mediaAssetId: string,
): Promise<boolean> {
  const trimmedId = mediaAssetId.trim();
  if (!trimmedId) return true;

  const permission = await getMediaPermissionStatus();
  if (permission !== "granted") return false;

  if (silentMediaDelete && trimmedId.startsWith("content://")) {
    const outcome = await silentMediaDelete.deleteOwnedAsset(trimmedId);
    if (outcome === "deleted" || outcome === "not_found") return true;
    if (outcome === "failed") return false;
  }

  try {
    await new Asset(trimmedId).delete();
    return true;
  } catch {
    return false;
  }
}
