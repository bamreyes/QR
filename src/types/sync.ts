export const SYNC_STATUSES = ["dirty", "synced"] as const;

export type SyncStatus = (typeof SYNC_STATUSES)[number];

export interface SyncMetadata {
  userId: string | null;
  createdAt: number;
  updatedAt: number;
  deletedAt: number | null;
  syncStatus: SyncStatus;
}
