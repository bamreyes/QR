import type { CardPatternId, CardThemeId, PersonalQr } from "@/types/qr";
import { db } from "@/db/client";
import {
  toPersonalQr,
  toPersonalQrRow,
} from "@/db/mappers";
import { personalQrs } from "@/db/schema";
import { and, asc, desc, eq, isNull, ne } from "drizzle-orm";

/**
 * Lists all active personal receive QRs ordered by `sortOrder` ascending, then newest-first.
 *
 * @returns Active `PersonalQr[]`.
 */
export function listPersonalQrs(): PersonalQr[] {
  const rows = db
    .select()
    .from(personalQrs)
    .where(isNull(personalQrs.deletedAt))
    .orderBy(asc(personalQrs.sortOrder), desc(personalQrs.createdAt))
    .all();
  return rows.map(toPersonalQr);
}

/**
 * Fetches a single active personal QR by ID.
 *
 * @param id - Personal QR UUID.
 * @returns Matching `PersonalQr`, or `null` if not found or soft-deleted.
 */
export function getPersonalQrById(id: string): PersonalQr | null {
  const row = db
    .select()
    .from(personalQrs)
    .where(and(eq(personalQrs.id, id), isNull(personalQrs.deletedAt)))
    .get();
  return row ? toPersonalQr(row) : null;
}

/**
 * Inserts or updates a personal QR, stamping `updatedAt` and `"dirty"`.
 *
 * @param qr - Personal QR domain object to persist.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 * @returns Persisted `PersonalQr`.
 */
export function upsertPersonalQr(qr: PersonalQr, now = Date.now()): PersonalQr {
  const next: PersonalQr = {
    ...qr,
    updatedAt: now,
    syncStatus: "dirty",
  };

  const row = db
    .insert(personalQrs)
    .values(toPersonalQrRow(next))
    .onConflictDoUpdate({
      target: personalQrs.id,
      set: {
        userId: next.userId,
        bankCode: next.bankCode,
        themeId: next.themeId,
        patternId: next.patternId,
        accountName: next.accountName,
        accountNumber: next.accountNumber,
        rawPayload: next.rawPayload,
        sortOrder: next.sortOrder,
        updatedAt: next.updatedAt,
        syncStatus: next.syncStatus,
      },
    })
    .returning()
    .get();

  return toPersonalQr(row);
}

/**
 * Reassigns `sortOrder` (`0..n-1`) for the given active personal QR IDs in one transaction.
 *
 * @param orderedIds - Personal QR UUIDs in their new display order.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function reorderPersonalQrs(
  orderedIds: readonly string[],
  now = Date.now(),
): void {
  if (orderedIds.length === 0) return;

  db.transaction((tx) => {
    orderedIds.forEach((id, sortOrder) => {
      tx.update(personalQrs)
        .set({ sortOrder, updatedAt: now, syncStatus: "dirty" })
        .where(
          and(
            eq(personalQrs.id, id),
            ne(personalQrs.sortOrder, sortOrder),
            isNull(personalQrs.deletedAt),
          ),
        )
        .run();
    });
  });
}

/**
 * Updates the card color theme of an active personal QR (no-op if unchanged).
 *
 * @param id - Personal QR UUID.
 * @param themeId - New card theme ID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function updatePersonalQrTheme(
  id: string,
  themeId: CardThemeId,
  now = Date.now(),
): void {
  db.update(personalQrs)
    .set({ themeId, updatedAt: now, syncStatus: "dirty" })
    .where(
      and(
        eq(personalQrs.id, id),
        ne(personalQrs.themeId, themeId),
        isNull(personalQrs.deletedAt),
      ),
    )
    .run();
}

/**
 * Updates the Bauhaus card pattern of an active personal QR (no-op if unchanged).
 *
 * @param id - Personal QR UUID.
 * @param patternId - New card pattern ID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function updatePersonalQrPattern(
  id: string,
  patternId: CardPatternId,
  now = Date.now(),
): void {
  db.update(personalQrs)
    .set({ patternId, updatedAt: now, syncStatus: "dirty" })
    .where(
      and(
        eq(personalQrs.id, id),
        ne(personalQrs.patternId, patternId),
        isNull(personalQrs.deletedAt),
      ),
    )
    .run();
}

/**
 * Soft-deletes an active personal QR.
 *
 * @param id - Personal QR UUID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function softDeletePersonalQr(id: string, now = Date.now()): void {
  db.update(personalQrs)
    .set({
      deletedAt: now,
      updatedAt: now,
      syncStatus: "dirty",
    })
    .where(and(eq(personalQrs.id, id), isNull(personalQrs.deletedAt)))
    .run();
}
