import { isBankCode } from "@/lib/banks/bankRegistry";
import {
  CARD_PATTERN_IDS,
  CARD_THEME_IDS,
  DEFAULT_CARD_PATTERN_ID,
  DEFAULT_CARD_THEME_ID,
  type CardPatternId,
  type CardThemeId,
  type PersonalQr,
  type RecipientQr,
} from "@/types/qr";
import {
  STAGED_ASSET_STATUSES,
  type StagedAsset,
  type StagedAssetStatus,
} from "@/types/staging";
import { SYNC_STATUSES, type SyncStatus } from "@/types/sync";
import {
  RECIPIENT_CATEGORIES,
  type Recipient,
  type RecipientCategory,
} from "@/types/recipient";
import type {
  personalQrs,
  recipientQrs,
  recipients,
  stagedAssets,
} from "@/db/schema";

export type PersonalQrRow = typeof personalQrs.$inferSelect;
export type NewPersonalQrRow = typeof personalQrs.$inferInsert;

export type RecipientRow = typeof recipients.$inferSelect;
export type NewRecipientRow = typeof recipients.$inferInsert;

export type RecipientQrRow = typeof recipientQrs.$inferSelect;
export type NewRecipientQrRow = typeof recipientQrs.$inferInsert;

export type StagedAssetRow = typeof stagedAssets.$inferSelect;
export type NewStagedAssetRow = typeof stagedAssets.$inferInsert;

function toSyncStatus(value: string): SyncStatus {
  return (SYNC_STATUSES as readonly string[]).includes(value)
    ? (value as SyncStatus)
    : "dirty";
}

function toRecipientCategory(value: string): RecipientCategory {
  return (RECIPIENT_CATEGORIES as readonly string[]).includes(value)
    ? (value as RecipientCategory)
    : "Merchants";
}

function toCardThemeId(value: string): CardThemeId {
  return (CARD_THEME_IDS as readonly string[]).includes(value)
    ? (value as CardThemeId)
    : DEFAULT_CARD_THEME_ID;
}

function toCardPatternId(value: string): CardPatternId {
  return (CARD_PATTERN_IDS as readonly string[]).includes(value)
    ? (value as CardPatternId)
    : DEFAULT_CARD_PATTERN_ID;
}

function toStagedAssetStatus(value: string): StagedAssetStatus {
  return (STAGED_ASSET_STATUSES as readonly string[]).includes(value)
    ? (value as StagedAssetStatus)
    : "failed";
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
    themeId: toCardThemeId(row.themeId),
    patternId: toCardPatternId(row.patternId),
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
    themeId: qr.themeId,
    patternId: qr.patternId,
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
 * Maps a `recipients` SQLite row to a `Recipient` domain object.
 *
 * @param row - Raw Drizzle row from `recipients`.
 * @returns Validated `Recipient`.
 */
export function toRecipient(row: RecipientRow): Recipient {
  return {
    id: row.id,
    userId: row.userId ?? null,
    displayName: row.displayName,
    category: toRecipientCategory(row.category),
    isPinned: Boolean(row.isPinned),
    pinOrder: row.pinOrder ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt ?? null,
    syncStatus: toSyncStatus(row.syncStatus),
  };
}

/**
 * Maps a `Recipient` domain object to a `recipients` SQLite insert/update row.
 *
 * @param recipient - Domain `Recipient`.
 * @returns Drizzle insert row for `recipients`.
 */
export function toRecipientRow(recipient: Recipient): NewRecipientRow {
  return {
    id: recipient.id,
    userId: recipient.userId ?? null,
    displayName: recipient.displayName,
    category: recipient.category,
    isPinned: Boolean(recipient.isPinned),
    pinOrder: recipient.pinOrder ?? null,
    createdAt: recipient.createdAt,
    updatedAt: recipient.updatedAt,
    deletedAt: recipient.deletedAt ?? null,
    syncStatus: recipient.syncStatus,
  };
}

/**
 * Maps a `recipient_qrs` SQLite row to a `RecipientQr` domain object.
 *
 * @param row - Raw Drizzle row from `recipient_qrs`.
 * @returns Validated `RecipientQr`.
 */
export function toRecipientQr(row: RecipientQrRow): RecipientQr {
  return {
    id: row.id,
    userId: row.userId ?? null,
    recipientId: row.recipientId,
    bankCode: isBankCode(row.bankCode) ? row.bankCode : "UNKNOWN",
    themeId: toCardThemeId(row.themeId),
    patternId: toCardPatternId(row.patternId),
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
 * Maps a `RecipientQr` domain object to a `recipient_qrs` SQLite insert/update row.
 *
 * @param qr - Domain `RecipientQr`.
 * @returns Drizzle insert row for `recipient_qrs`.
 */
export function toRecipientQrRow(qr: RecipientQr): NewRecipientQrRow {
  return {
    id: qr.id,
    userId: qr.userId ?? null,
    recipientId: qr.recipientId,
    bankCode: qr.bankCode,
    themeId: qr.themeId,
    patternId: qr.patternId,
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
