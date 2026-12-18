import type { BankCode } from "@/domain/contracts/bank";
import type { SyncMetadata } from "@/domain/contracts/sync";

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

export interface PersonalQr extends SyncMetadata {
  id: string;
  bankCode: BankCode;
  accountName: string;
  accountNumber: string | null;
  rawPayload: string;
  sortOrder: number;
}

export interface VaultQr extends SyncMetadata {
  id: string;
  vaultAccountId: string;
  bankCode: BankCode;
  themeId: CardThemeId;
  isVerifiedQrph: boolean;
  label: string | null;
  accountNumber: string | null;
  accountName: string | null;
  rawPayload: string;
  isDefault: boolean;
}

export interface QrParseResult {
  rawPayload: string;
  bankCode: BankCode;
  isVerifiedQrph: boolean;
  recipientName: string | null;
  accountNumber: string | null;
  hasValidCrc: boolean;
}
