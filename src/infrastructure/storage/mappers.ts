import { isBankCode } from "@/domain/banks/bankRegistry";
import {
  CARD_THEME_IDS,
  type CardThemeId,
  type PersonalQr,
  type VaultQr,
} from "@/domain/contracts/qr";
import {
  STAGED_ASSET_STATUSES,
  type StagedAsset,
  type StagedAssetStatus,
} from "@/domain/contracts/staging";
import { SYNC_STATUSES, type SyncStatus } from "@/domain/contracts/sync";
import {
  VAULT_ACCOUNT_CATEGORIES,
  type VaultAccount,
  type VaultAccountCategory,
} from "@/domain/contracts/vault";
import type {
  personalQrs,
  stagedAssets,
  vaultAccounts,
  vaultQrs,
} from "@/infrastructure/storage/schema";

export type PersonalQrRow = typeof personalQrs.$inferSelect;
export type NewPersonalQrRow = typeof personalQrs.$inferInsert;

export type VaultAccountRow = typeof vaultAccounts.$inferSelect;
export type NewVaultAccountRow = typeof vaultAccounts.$inferInsert;

export type VaultQrRow = typeof vaultQrs.$inferSelect;
export type NewVaultQrRow = typeof vaultQrs.$inferInsert;

export type StagedAssetRow = typeof stagedAssets.$inferSelect;
export type NewStagedAssetRow = typeof stagedAssets.$inferInsert;

function toSyncStatus(value: string): SyncStatus {
  return (SYNC_STATUSES as readonly string[]).includes(value)
    ? (value as SyncStatus)
    : "DIRTY";
}

function toVaultAccountCategory(value: string): VaultAccountCategory {
  return (VAULT_ACCOUNT_CATEGORIES as readonly string[]).includes(value)
    ? (value as VaultAccountCategory)
    : "Merchants";
}

function toCardThemeId(value: string): CardThemeId {
  return (CARD_THEME_IDS as readonly string[]).includes(value)
    ? (value as CardThemeId)
    : "lime";
}

function toStagedAssetStatus(value: string): StagedAssetStatus {
  return (STAGED_ASSET_STATUSES as readonly string[]).includes(value)
    ? (value as StagedAssetStatus)
    : "FAILED";
}

/**
 * Maps a `personal_qrs` SQLite row to a `PersonalQr` domain object.
 *
 * @param row - Raw Drizzle row from `personal_qrs`.
 * @returns Validated `PersonalQr`.
 */
export function toPersonalQr(row: PersonalQrRow): PersonalQr {
  return {
    id: row.id,
    userId: row.userId ?? null,
    bankCode: isBankCode(row.bankCode) ? row.bankCode : "UNKNOWN",
    accountName: row.accountName,
    accountNumber: row.accountNumber ?? null,
    rawPayload: row.rawPayload,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt ?? null,
    syncStatus: toSyncStatus(row.syncStatus),
  };
}

/**
 * Maps a `PersonalQr` domain object to a `personal_qrs` SQLite insert/update row.
 *
 * @param qr - Domain `PersonalQr`.
 * @returns Drizzle insert row for `personal_qrs`.
 */
export function toPersonalQrRow(qr: PersonalQr): NewPersonalQrRow {
  return {
    id: qr.id,
    userId: qr.userId ?? null,
    bankCode: qr.bankCode,
    accountName: qr.accountName,
    accountNumber: qr.accountNumber ?? null,
    rawPayload: qr.rawPayload,
    sortOrder: qr.sortOrder,
    createdAt: qr.createdAt,
    updatedAt: qr.updatedAt,
    deletedAt: qr.deletedAt ?? null,
    syncStatus: qr.syncStatus,
  };
}

/**
 * Maps a `vault_accounts` SQLite row to a `VaultAccount` domain object.
 *
 * @param row - Raw Drizzle row from `vault_accounts`.
 * @returns Validated `VaultAccount`.
 */
export function toVaultAccount(row: VaultAccountRow): VaultAccount {
  return {
    id: row.id,
    userId: row.userId ?? null,
    displayName: row.displayName,
    category: toVaultAccountCategory(row.category),
    isPinned: Boolean(row.isPinned),
    pinOrder: row.pinOrder ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt ?? null,
    syncStatus: toSyncStatus(row.syncStatus),
  };
}

/**
 * Maps a `VaultAccount` domain object to a `vault_accounts` SQLite insert/update row.
 *
 * @param account - Domain `VaultAccount`.
 * @returns Drizzle insert row for `vault_accounts`.
 */
export function toVaultAccountRow(account: VaultAccount): NewVaultAccountRow {
  return {
    id: account.id,
    userId: account.userId ?? null,
    displayName: account.displayName,
    category: account.category,
    isPinned: Boolean(account.isPinned),
    pinOrder: account.pinOrder ?? null,
    createdAt: account.createdAt,
    updatedAt: account.updatedAt,
    deletedAt: account.deletedAt ?? null,
    syncStatus: account.syncStatus,
  };
}

/**
 * Maps a `vault_qrs` SQLite row to a `VaultQr` domain object.
 *
 * @param row - Raw Drizzle row from `vault_qrs`.
 * @returns Validated `VaultQr`.
 */
export function toVaultQr(row: VaultQrRow): VaultQr {
  return {
    id: row.id,
    userId: row.userId ?? null,
    vaultAccountId: row.vaultAccountId,
    bankCode: isBankCode(row.bankCode) ? row.bankCode : "UNKNOWN",
    themeId: toCardThemeId(row.themeId),
    isVerifiedQrph: Boolean(row.isVerifiedQrph),
    label: row.label ?? null,
    accountName: row.accountName ?? null,
    accountNumber: row.accountNumber ?? null,
    rawPayload: row.rawPayload,
    isDefault: Boolean(row.isDefault),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt ?? null,
    syncStatus: toSyncStatus(row.syncStatus),
  };
}

/**
 * Maps a `VaultQr` domain object to a `vault_qrs` SQLite insert/update row.
 *
 * @param qr - Domain `VaultQr`.
 * @returns Drizzle insert row for `vault_qrs`.
 */
export function toVaultQrRow(qr: VaultQr): NewVaultQrRow {
  return {
    id: qr.id,
    userId: qr.userId ?? null,
    vaultAccountId: qr.vaultAccountId,
    bankCode: qr.bankCode,
    themeId: qr.themeId,
    isVerifiedQrph: Boolean(qr.isVerifiedQrph),
    label: qr.label ?? null,
    accountName: qr.accountName ?? null,
    accountNumber: qr.accountNumber ?? null,
    rawPayload: qr.rawPayload,
    isDefault: Boolean(qr.isDefault),
    createdAt: qr.createdAt,
    updatedAt: qr.updatedAt,
    deletedAt: qr.deletedAt ?? null,
    syncStatus: qr.syncStatus,
  };
}

/**
 * Maps a `staged_assets` SQLite row to a `StagedAsset` domain object.
 *
 * @param row - Raw Drizzle row from `staged_assets`.
 * @returns Validated `StagedAsset`.
 */
export function toStagedAsset(row: StagedAssetRow): StagedAsset {
  return {
    id: row.id,
    mediaAssetId: row.mediaAssetId,
    localUri: row.localUri,
    expiresAt: row.expiresAt,
    status: toStagedAssetStatus(row.status),
  };
}

/**
 * Maps a `StagedAsset` domain object to a `staged_assets` SQLite insert/update row.
 *
 * @param asset - Domain `StagedAsset`.
 * @returns Drizzle insert row for `staged_assets`.
 */
export function toStagedAssetRow(asset: StagedAsset): NewStagedAssetRow {
  return {
    id: asset.id,
    mediaAssetId: asset.mediaAssetId,
    localUri: asset.localUri,
    expiresAt: asset.expiresAt,
    status: asset.status,
  };
}
