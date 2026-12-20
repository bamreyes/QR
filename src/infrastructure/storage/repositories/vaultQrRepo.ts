import type { CardThemeId, VaultQr } from "@/domain/contracts/qr";

import { db } from "@/infrastructure/storage/client";

import { toVaultQr, toVaultQrRow } from "@/infrastructure/storage/mappers";
import { vaultQrs } from "@/infrastructure/storage/schema";

import { and, asc, desc, eq, isNull, ne } from "drizzle-orm";

/**
 * Lists active vault QRs for a single account, ordered default-first then oldest-first.
 *
 * @param vaultAccountId - Parent vault account UUID.
 * @returns Active `VaultQr[]` for the account.
 */
export function listVaultQrsByAccount(vaultAccountId: string): VaultQr[] {
  const rows = db
    .select()
    .from(vaultQrs)
    .where(
      and(
        eq(vaultQrs.vaultAccountId, vaultAccountId),
        isNull(vaultQrs.deletedAt),
      ),
    )
    .orderBy(desc(vaultQrs.isDefault), asc(vaultQrs.createdAt))
    .all();
  return rows.map(toVaultQr);
}

/**
 * Lists all active (non-deleted) vault QRs across all accounts.
 *
 * @returns Active `VaultQr[]`.
 */
export function listAllVaultQrs(): VaultQr[] {
  const rows = db
    .select()
    .from(vaultQrs)
    .where(isNull(vaultQrs.deletedAt))
    .all();
  return rows.map(toVaultQr);
}

/**
 * Finds an active vault QR matching an exact normalized raw payload.
 *
 * @param rawPayload - Normalized EMVCo QR payload string.
 * @returns Matching `VaultQr`, or `null` if none exists.
 */
export function findVaultQrByRawPayload(rawPayload: string): VaultQr | null {
  const row = db
    .select()
    .from(vaultQrs)
    .where(and(isNull(vaultQrs.deletedAt), eq(vaultQrs.rawPayload, rawPayload)))
    .get();
  return row ? toVaultQr(row) : null;
}

/**
 * Inserts or updates a vault QR, stamping `updatedAt` and `"DIRTY"`.
 *
 * @param qr - Vault QR domain object to persist.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 * @returns Persisted `VaultQr`.
 */
export function upsertVaultQr(qr: VaultQr, now = Date.now()): VaultQr {
  const next: VaultQr = {
    ...qr,
    updatedAt: now,
    syncStatus: "DIRTY",
  };

  const row = db
    .insert(vaultQrs)
    .values(toVaultQrRow(next))
    .onConflictDoUpdate({
      target: vaultQrs.id,
      set: {
        userId: next.userId,
        vaultAccountId: next.vaultAccountId,
        bankCode: next.bankCode,
        themeId: next.themeId,
        isVerifiedQrph: next.isVerifiedQrph,
        label: next.label,
        accountName: next.accountName,
        accountNumber: next.accountNumber,
        rawPayload: next.rawPayload,
        isDefault: next.isDefault,
        updatedAt: next.updatedAt,
        syncStatus: next.syncStatus,
      },
    })
    .returning()
    .get();

  return toVaultQr(row);
}

/**
 * Sets one active QR as the default for its account, clearing any previous default atomically.
 *
 * @param vaultAccountId - Parent vault account UUID.
 * @param qrId - Target vault QR UUID to mark as default.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function setDefaultVaultQr(
  vaultAccountId: string,
  qrId: string,
  now = Date.now(),
): void {
  db.transaction((tx) => {
    const row = tx
      .select({ id: vaultQrs.id, isDefault: vaultQrs.isDefault })
      .from(vaultQrs)
      .where(
        and(
          eq(vaultQrs.vaultAccountId, vaultAccountId),
          eq(vaultQrs.id, qrId),
          isNull(vaultQrs.deletedAt),
        ),
      )
      .get();
    if (!row || row.isDefault) return;
    tx.update(vaultQrs)
      .set({
        isDefault: false,
        syncStatus: "DIRTY",
        updatedAt: now,
      })
      .where(
        and(
          eq(vaultQrs.vaultAccountId, vaultAccountId),
          eq(vaultQrs.isDefault, true),
          isNull(vaultQrs.deletedAt),
        ),
      )
      .run();
    tx.update(vaultQrs)
      .set({
        isDefault: true,
        syncStatus: "DIRTY",
        updatedAt: now,
      })
      .where(
        and(
          eq(vaultQrs.vaultAccountId, vaultAccountId),
          eq(vaultQrs.id, qrId),
          eq(vaultQrs.isDefault, false),
          isNull(vaultQrs.deletedAt),
        ),
      )
      .run();
  });
}

/**
 * Updates the card color theme of an active vault QR (no-op if unchanged).
 *
 * @param id - Vault QR UUID.
 * @param themeId - New card theme ID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function updateVaultQrTheme(
  id: string,
  themeId: CardThemeId,
  now = Date.now(),
): void {
  db.update(vaultQrs)
    .set({ themeId, updatedAt: now, syncStatus: "DIRTY" })
    .where(
      and(
        eq(vaultQrs.id, id),
        ne(vaultQrs.themeId, themeId),
        isNull(vaultQrs.deletedAt),
      ),
    )
    .run();
}

/**
 * Soft-deletes an active vault QR and promotes the oldest remaining sibling if it was the default.
 *
 * @param id - Vault QR UUID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function softDeleteVaultQr(id: string, now = Date.now()): void {
  db.transaction((tx) => {
    const target = tx
      .select({
        vaultAccountId: vaultQrs.vaultAccountId,
        isDefault: vaultQrs.isDefault,
      })
      .from(vaultQrs)
      .where(and(eq(vaultQrs.id, id), isNull(vaultQrs.deletedAt)))
      .get();

    if (!target) return;

    tx.update(vaultQrs)
      .set({
        deletedAt: now,
        updatedAt: now,
        isDefault: false,
        syncStatus: "DIRTY",
      })
      .where(and(eq(vaultQrs.id, id), isNull(vaultQrs.deletedAt)))
      .run();

    if (!target.isDefault) return;

    const nextDefault = tx
      .select({ id: vaultQrs.id })
      .from(vaultQrs)
      .where(
        and(
          eq(vaultQrs.vaultAccountId, target.vaultAccountId),
          isNull(vaultQrs.deletedAt),
        ),
      )
      .orderBy(asc(vaultQrs.createdAt))
      .limit(1)
      .get();

    if (!nextDefault) return;

    tx.update(vaultQrs)
      .set({
        isDefault: true,
        updatedAt: now,
        syncStatus: "DIRTY",
      })
      .where(and(eq(vaultQrs.id, nextDefault.id), isNull(vaultQrs.deletedAt)))
      .run();
  });
}
