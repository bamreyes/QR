import type { SyncMetadata } from "@/domain/contracts/sync";

export const VAULT_ACCOUNT_CATEGORIES = [
  "Friends",
  "Family",
  "Merchants",
  "Bills & Rent",
  "Services",
] as const;

export type VaultAccountCategory = (typeof VAULT_ACCOUNT_CATEGORIES)[number];

export const CARD_THEME_IDS = [
  "lime",
  "white",
  "coral",
  "orange",
  "yellow",
  "green",
  "mint",
  "blue",
  "lavender",
  "pink",
] as const;

export type CardThemeId = (typeof CARD_THEME_IDS)[number];

export interface VaultAccount extends SyncMetadata {
  id: string;
  displayName: string;
  category: VaultAccountCategory;
  themeId: CardThemeId;
  isPinned: boolean;
  pinOrder: number | null;
  lastPaidAmount: number | null;
  lastPaidAt: number | null;
}
