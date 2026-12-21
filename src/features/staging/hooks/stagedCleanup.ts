import {
  deleteCleanedStagedAssets,
  listExpiredStagedAssets,
  updateStagedAssetStatus,
} from "@/db/repositories/stagedAssetRepo";
import {
  deleteStagedAsset,
  getMediaPermissionStatus,
} from "@/services/mediaStaging";
import type { StagedAsset } from "@/types/staging";

const inFlightIds = new Set<string>();

/**
 * Deletes a single staged gallery image and updates its local SQLite status.
 * Guards against concurrent duplicate deletions via a module-level lock.
 *
 * @param asset - The staged asset record to clean up.
 * @returns `true` if the asset was deleted and marked cleaned, `false` otherwise.
 */
export async function cleanupStagedAsset(asset: StagedAsset): Promise<boolean> {
  if (inFlightIds.has(asset.id)) return false;

  inFlightIds.add(asset.id);
  try {
    const isDeleted = await deleteStagedAsset(asset.mediaAssetId);
    updateStagedAssetStatus(asset.id, isDeleted ? "cleaned" : "failed");

    if (isDeleted) {
      deleteCleanedStagedAssets();
    }

    return isDeleted;
  } catch {
    return false;
  } finally {
    inFlightIds.delete(asset.id);
  }
}

/**
 * Sweeps all expired active staged gallery assets and prunes cleaned rows from SQLite.
 * Checks media permission silently without prompting the user.
 *
 * @param nowMs - Current Unix timestamp in ms (defaults to `Date.now()`).
 * @returns Number of expired staged assets successfully cleaned.
 */
export async function sweepExpiredStagedAssets(
  nowMs = Date.now(),
): Promise<number> {
  deleteCleanedStagedAssets();

  const expired = listExpiredStagedAssets(nowMs);
  if (expired.length === 0) return 0;

  const permission = await getMediaPermissionStatus();
  if (permission !== "granted") return 0;

  let cleanedCount = 0;
  for (const asset of expired) {
    const cleaned = await cleanupStagedAsset(asset);
    if (cleaned) {
      cleanedCount += 1;
    }
  }

  return cleanedCount;
}
