import type { BankCode } from "@/types/bank";
import type { SyncMetadata } from "@/types/sync";

export const CARD_THEME_IDS = [
  "crimson",
  "tangerine",
  "marigold",
  "volt",
  "emerald",
  "sky",
  "cobalt",
  "iris",
  "rose",
  "obsidian",
] as const;

export type CardThemeId = (typeof CARD_THEME_IDS)[number];

export const DEFAULT_CARD_THEME_ID: CardThemeId = "volt";

export const CARD_PATTERN_IDS = [
  "signal",
  "corner",
  "moons",
  "ring",
  "prism",
  "petals",
  "arch",
  "astroid",
  "orbit",
  "cross",
] as const;

export type CardPatternId = (typeof CARD_PATTERN_IDS)[number];

export const DEFAULT_CARD_PATTERN_ID: CardPatternId = "ring";

export interface PersonalQr extends SyncMetadata {
  id: string;
  bankCode: BankCode;
  themeId: CardThemeId;
  patternId: CardPatternId;
  accountName: string;
  accountNumber: string | null;
  rawPayload: string;
  sortOrder: number;
}

export interface RecipientQr extends SyncMetadata {
  id: string;
  recipientId: string;
  bankCode: BankCode;
  themeId: CardThemeId;
  patternId: CardPatternId;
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
