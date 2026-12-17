import type { SyncMetadata } from "@/domain/contracts/sync";

export const VAULT_ACCOUNT_CATEGORIES = [
  "Friends",
  "Family",
  "Merchants",
  "Bills & Rent",
  "Services",
] as const;

export type VaultAccountCategory = (typeof VAULT_ACCOUNT_CATEGORIES)[number];

export interface VaultAccount extends SyncMetadata {
  id: string;
  displayName: string;
  category: VaultAccountCategory;
  isPinned: boolean;
  pinOrder: number | null;
  lastPaidAmount: number | null;
  lastPaidAt: number | null;
}
