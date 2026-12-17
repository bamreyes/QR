import type { BankCode } from "@/domain/contracts/bank";
import type { SyncMetadata } from "@/domain/contracts/sync";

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
  isVerifiedQrph: boolean;
  label: string | null;
  accountNumber: string | null;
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
