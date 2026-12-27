import type { CardPatternId, CardThemeId, RecipientQr } from "@/types/qr";

import { db } from "@/db/client";

import { toRecipientQr, toRecipientQrRow } from "@/db/mappers";
import { recipientQrs } from "@/db/schema";

import { and, asc, desc, eq, isNull, ne } from "drizzle-orm";

/**
 * Lists active recipient QRs for a single recipient, ordered default-first then oldest-first.
 *
 * @param recipientId - Parent recipient UUID.
 * @returns Active `RecipientQr[]` for the recipient.
 */
export function listRecipientQrsByRecipient(
  recipientId: string,
): RecipientQr[] {
  const rows = db
    .select()
    .from(recipientQrs)
    .where(
      and(
        eq(recipientQrs.recipientId, recipientId),
        isNull(recipientQrs.deletedAt),
      ),
    )
    .orderBy(desc(recipientQrs.isDefault), asc(recipientQrs.createdAt))
    .all();
  return rows.map(toRecipientQr);
}

/**
 * Lists all active (non-deleted) recipient QRs across all recipients.
 *
 * @returns Active `RecipientQr[]`.
 */
export function listAllRecipientQrs(): RecipientQr[] {
  const rows = db
    .select()
    .from(recipientQrs)
    .where(isNull(recipientQrs.deletedAt))
    .all();
  return rows.map(toRecipientQr);
}

/**
 * Finds an active recipient QR matching an exact normalized raw payload.
 *
 * @param rawPayload - Normalized EMVCo QR payload string.
 * @returns Matching `RecipientQr`, or `null` if none exists.
 */
export function findRecipientQrByRawPayload(
  rawPayload: string,
): RecipientQr | null {
  const row = db
    .select()
    .from(recipientQrs)
    .where(
      and(
        isNull(recipientQrs.deletedAt),
        eq(recipientQrs.rawPayload, rawPayload),
      ),
    )
    .get();
  return row ? toRecipientQr(row) : null;
}

/**
 * Inserts or updates a recipient QR, stamping `updatedAt` and `"dirty"`.
 *
 * @param qr - Recipient QR domain object to persist.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 * @returns Persisted `RecipientQr`.
 */
export function upsertRecipientQr(
  qr: RecipientQr,
  now = Date.now(),
): RecipientQr {
  const next: RecipientQr = {
    ...qr,
    updatedAt: now,
    syncStatus: "dirty",
  };

  const row = db
    .insert(recipientQrs)
    .values(toRecipientQrRow(next))
    .onConflictDoUpdate({
      target: recipientQrs.id,
      set: {
        userId: next.userId,
        recipientId: next.recipientId,
        bankCode: next.bankCode,
        themeId: next.themeId,
        patternId: next.patternId,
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

  return toRecipientQr(row);
}

/**
 * Sets one active QR as the default for its recipient, clearing any previous default atomically.
 *
 * @param recipientId - Parent recipient UUID.
 * @param qrId - Target recipient QR UUID to mark as default.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function setDefaultRecipientQr(
  recipientId: string,
  qrId: string,
  now = Date.now(),
): void {
  db.transaction((tx) => {
    const row = tx
      .select({ id: recipientQrs.id, isDefault: recipientQrs.isDefault })
      .from(recipientQrs)
      .where(
        and(
          eq(recipientQrs.recipientId, recipientId),
          eq(recipientQrs.id, qrId),
          isNull(recipientQrs.deletedAt),
        ),
      )
      .get();
    if (!row || row.isDefault) return;
    tx.update(recipientQrs)
      .set({
        isDefault: false,
        syncStatus: "dirty",
        updatedAt: now,
      })
      .where(
        and(
          eq(recipientQrs.recipientId, recipientId),
          eq(recipientQrs.isDefault, true),
          isNull(recipientQrs.deletedAt),
        ),
      )
      .run();
    tx.update(recipientQrs)
      .set({
        isDefault: true,
        syncStatus: "dirty",
        updatedAt: now,
      })
      .where(
        and(
          eq(recipientQrs.recipientId, recipientId),
          eq(recipientQrs.id, qrId),
          eq(recipientQrs.isDefault, false),
          isNull(recipientQrs.deletedAt),
        ),
      )
      .run();
  });
}

/**
 * Updates the card color theme of an active recipient QR (no-op if unchanged).
 *
 * @param id - Recipient QR UUID.
 * @param themeId - New card theme ID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function updateRecipientQrTheme(
  id: string,
  themeId: CardThemeId,
  now = Date.now(),
): void {
  db.update(recipientQrs)
    .set({ themeId, updatedAt: now, syncStatus: "dirty" })
    .where(
      and(
        eq(recipientQrs.id, id),
        ne(recipientQrs.themeId, themeId),
        isNull(recipientQrs.deletedAt),
      ),
    )
    .run();
}

/**
 * Updates the Bauhaus card pattern of an active recipient QR (no-op if unchanged).
 *
 * @param id - Recipient QR UUID.
 * @param patternId - New card pattern ID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function updateRecipientQrPattern(
  id: string,
  patternId: CardPatternId,
  now = Date.now(),
): void {
  db.update(recipientQrs)
    .set({ patternId, updatedAt: now, syncStatus: "dirty" })
    .where(
      and(
        eq(recipientQrs.id, id),
        ne(recipientQrs.patternId, patternId),
        isNull(recipientQrs.deletedAt),
      ),
    )
    .run();
}

/**
 * Soft-deletes an active recipient QR and promotes the oldest remaining sibling if it was the default.
 *
 * @param id - Recipient QR UUID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function softDeleteRecipientQr(id: string, now = Date.now()): void {
  db.transaction((tx) => {
    const target = tx
      .select({
        recipientId: recipientQrs.recipientId,
        isDefault: recipientQrs.isDefault,
      })
      .from(recipientQrs)
      .where(and(eq(recipientQrs.id, id), isNull(recipientQrs.deletedAt)))
      .get();

    if (!target) return;

    tx.update(recipientQrs)
      .set({
        deletedAt: now,
        updatedAt: now,
        isDefault: false,
        syncStatus: "dirty",
      })
      .where(and(eq(recipientQrs.id, id), isNull(recipientQrs.deletedAt)))
      .run();

    if (!target.isDefault) return;

    const nextDefault = tx
      .select({ id: recipientQrs.id })
      .from(recipientQrs)
      .where(
        and(
          eq(recipientQrs.recipientId, target.recipientId),
          isNull(recipientQrs.deletedAt),
        ),
      )
      .orderBy(asc(recipientQrs.createdAt))
      .limit(1)
      .get();

    if (!nextDefault) return;

    tx.update(recipientQrs)
      .set({
        isDefault: true,
        updatedAt: now,
        syncStatus: "dirty",
      })
      .where(
        and(
          eq(recipientQrs.id, nextDefault.id),
          isNull(recipientQrs.deletedAt),
        ),
      )
      .run();
  });
}
