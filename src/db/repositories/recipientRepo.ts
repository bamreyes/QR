import type { Recipient } from "@/types/recipient";
import { db } from "@/db/client";
import { toRecipient, toRecipientRow } from "@/db/mappers";
import { recipientQrs, recipients } from "@/db/schema";
import { and, eq, isNull } from "drizzle-orm";

/**
 * Lists all active (non-deleted) recipients.
 *
 * @returns Active `Recipient[]`.
 */
export function listRecipients(): Recipient[] {
  const rows = db
    .select()
    .from(recipients)
    .where(isNull(recipients.deletedAt))
    .all();
  return rows.map(toRecipient);
}

/**
 * Fetches a single active recipient by ID.
 *
 * @param id - Recipient UUID.
 * @returns Matching `Recipient`, or `null` if not found or soft-deleted.
 */
export function getRecipientById(id: string): Recipient | null {
  const row = db
    .select()
    .from(recipients)
    .where(and(eq(recipients.id, id), isNull(recipients.deletedAt)))
    .get();
  return row ? toRecipient(row) : null;
}

/**
 * Inserts a new recipient or updates an existing one, stamping `updatedAt` and `"dirty"`.
 *
 * @param recipient - Recipient domain object to persist.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 * @returns Persisted `Recipient`.
 */
export function upsertRecipient(
  recipient: Recipient,
  now = Date.now(),
): Recipient {
  const next: Recipient = {
    ...recipient,
    updatedAt: now,
    syncStatus: "dirty",
  };

  const row = db
    .insert(recipients)
    .values(toRecipientRow(next))
    .onConflictDoUpdate({
      target: recipients.id,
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
  return toRecipient(row);
}

/**
 * Updates an active recipient's pin state and order (clears `pinOrder` when unpinned).
 *
 * @param id - Recipient UUID.
 * @param isPinned - Whether the recipient should be pinned.
 * @param pinOrder - Pin position when pinned, or `null`.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function setRecipientPin(
  id: string,
  isPinned: boolean,
  pinOrder: number | null,
  now = Date.now(),
): void {
  db.update(recipients)
    .set({
      isPinned,
      pinOrder: isPinned ? pinOrder : null,
      updatedAt: now,
      syncStatus: "dirty",
    })
    .where(and(eq(recipients.id, id), isNull(recipients.deletedAt)))
    .run();
}

/**
 * Soft-deletes an active recipient and all of its child recipient QRs in one transaction.
 *
 * @param id - Recipient UUID.
 * @param now - Optional Unix timestamp in ms (defaults to `Date.now()`).
 */
export function softDeleteRecipient(id: string, now = Date.now()): void {
  db.transaction((tx) => {
    tx.update(recipients)
      .set({
        deletedAt: now,
        updatedAt: now,
        syncStatus: "dirty",
        isPinned: false,
        pinOrder: null,
      })
      .where(and(eq(recipients.id, id), isNull(recipients.deletedAt)))
      .run();

    tx.update(recipientQrs)
      .set({
        deletedAt: now,
        updatedAt: now,
        syncStatus: "dirty",
      })
      .where(
        and(eq(recipientQrs.recipientId, id), isNull(recipientQrs.deletedAt)),
      )
      .run();
  });
}
