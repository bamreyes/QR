export const STAGED_ASSET_STATUSES = ["ACTIVE", "CLEANED", "FAILED"] as const;

export type StagedAssetStatus = (typeof STAGED_ASSET_STATUSES)[number];

export const EXPIRY_STATES = ["normal", "warning", "expired"] as const;

export type ExpiryState = (typeof EXPIRY_STATES)[number];

/** Device-only staging asset record (never synced to remote storage). */
export interface StagedAsset {
  id: string;
  mediaAssetId: string;
  localUri: string;
  expiresAt: number;
  status: StagedAssetStatus;
}
