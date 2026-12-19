import type { VaultAccount } from "@/domain/contracts/vault";
import { db } from "@/infrastructure/storage/client";
import {
  toVaultAccount,
  toVaultAccountRow,
} from "@/infrastructure/storage/mappers";
import { vaultAccounts, vaultQrs } from "@/infrastructure/storage/schema";
import { and, eq, isNull } from "drizzle-orm";

/**
 * Lists all active (non-deleted) vault accounts.
 *
 * @returns Active `VaultAccount[]`.
 */
export function listVaultAccounts(): VaultAccount[] {
  const rows = db
    .select()
    .from(vaultAccounts)
    .where(isNull(vaultAccounts.deletedAt))
    .all();
  return rows.map(toVaultAccount);
}

/**
 * Fetches a single active vault account by ID.
 *
 * @param id - Vault account UUID.
 * @returns Matching `VaultAccount`, or `null` if not found or soft-deleted.
 */
export function getVaultAccountById(id: string): VaultAccount | null {
  const row = db
    .select()
    .from(vaultAccounts)
    .where(and(eq(vaultAccounts.id, id), isNull(vaultAccounts.deletedAt)))
    .get();
  return row ? toVaultAccount(row) : null;
}

/**
 * Inserts a new vault account or updates an existing one, stamping `updatedAt` and `"DIRTY"`.
 *
 * @param account - Vault account domain object to persist.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 * @returns Persisted `VaultAccount`.
 */
export function upsertVaultAccount(
  account: VaultAccount,
  now = Date.now(),
): VaultAccount {
  const next: VaultAccount = {
    ...account,
    updatedAt: now,
    syncStatus: "DIRTY",
  };

  const row = db
    .insert(vaultAccounts)
    .values(toVaultAccountRow(next))
    .onConflictDoUpdate({
      target: vaultAccounts.id,
      set: {
        userId: next.userId,
        displayName: next.displayName,
        category: next.category,
        isPinned: next.isPinned,
        pinOrder: next.pinOrder,
        updatedAt: next.updatedAt,
        syncStatus: next.syncStatus,
      },
    })
    .returning()
    .get();
  return toVaultAccount(row);
}

/**
 * Updates an active vault account's pin state and order (clears `pinOrder` when unpinned).
 *
 * @param id - Vault account UUID.
 * @param isPinned - Whether the account should be pinned.
 * @param pinOrder - Pin position when pinned, or `null`.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function setVaultAccountPin(
  id: string,
  isPinned: boolean,
  pinOrder: number | null,
  now = Date.now(),
): void {
  db.update(vaultAccounts)
    .set({
      isPinned,
      pinOrder: isPinned ? pinOrder : null,
      updatedAt: now,
      syncStatus: "DIRTY",
    })
    .where(and(eq(vaultAccounts.id, id), isNull(vaultAccounts.deletedAt)))
    .run();
}

/**
 * Soft-deletes an active vault account and all of its child vault QRs in one transaction.
 *
 * @param id - Vault account UUID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function softDeleteVaultAccount(id: string, now = Date.now()): void {
  db.transaction((tx) => {
    tx.update(vaultAccounts)
      .set({
        deletedAt: now,
        updatedAt: now,
        syncStatus: "DIRTY",
        isPinned: false,
        pinOrder: null,
      })
      .where(and(eq(vaultAccounts.id, id), isNull(vaultAccounts.deletedAt)))
      .run();

    tx.update(vaultQrs)
      .set({
        deletedAt: now,
        updatedAt: now,
        syncStatus: "DIRTY",
      })
      .where(and(eq(vaultQrs.vaultAccountId, id), isNull(vaultQrs.deletedAt)))
      .run();
  });
}
