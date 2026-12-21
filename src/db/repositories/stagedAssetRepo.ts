import type {
  StagedAsset,
  StagedAssetStatus,
} from "@/types/staging";
import { db } from "@/db/client";
import {
  toStagedAsset,
  toStagedAssetRow,
} from "@/db/mappers";
import { stagedAssets } from "@/db/schema";
import { and, asc, eq, lte, ne } from "drizzle-orm";

/**
 * Inserts a newly staged gallery asset record.
 *
 * @param asset - Device-only staged asset to store.
 * @returns Persisted `StagedAsset`.
 */
export function insertStagedAsset(asset: StagedAsset): StagedAsset {
  const row = db
    .insert(stagedAssets)
    .values(toStagedAssetRow(asset))
    .returning()
    .get();
  return toStagedAsset(row);
}

/**
 * Lists all currently active staged assets ordered by soonest expiry first.
 *
 * @returns Active `StagedAsset[]`.
 */
export function listActiveStagedAssets(): StagedAsset[] {
  const rows = db
    .select()
    .from(stagedAssets)
    .where(eq(stagedAssets.status, "active"))
    .orderBy(asc(stagedAssets.expiresAt))
    .all();
  return rows.map(toStagedAsset);
}

/**
 * Lists active staged assets whose `expiresAt` is at or before `nowMs`.
 *
 * @param nowMs - Current Unix timestamp in ms (defaults to `Date.now()`).
 * @returns Expired active `StagedAsset[]` ready for cleanup.
 */
export function listExpiredStagedAssets(nowMs = Date.now()): StagedAsset[] {
  const rows = db
    .select()
    .from(stagedAssets)
    .where(
      and(
        eq(stagedAssets.status, "active"),
        lte(stagedAssets.expiresAt, nowMs),
      ),
    )
    .orderBy(asc(stagedAssets.expiresAt))
    .all();
  return rows.map(toStagedAsset);
}

/**
 * Updates the status of a staged asset (no-op if already in that status).
 *
 * @param id - Staged asset UUID.
 * @param status - New status (`"active"`, `"cleaned"`, or `"failed"`).
 */
export function updateStagedAssetStatus(
  id: string,
  status: StagedAssetStatus,
): void {
  db.update(stagedAssets)
    .set({ status })
    .where(and(eq(stagedAssets.id, id), ne(stagedAssets.status, status)))
    .run();
}

/**
 * Hard-deletes all staged asset rows marked `"cleaned"` (device-only table never syncs).
 *
 * @returns Number of deleted rows.
 */
export function deleteCleanedStagedAssets(): number {
  const result = db
    .delete(stagedAssets)
    .where(eq(stagedAssets.status, "cleaned"))
    .run();
  return result.changes;
}
