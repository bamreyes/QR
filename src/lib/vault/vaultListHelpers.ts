import type { RecipientQr } from "@/types/qr";
import type { Recipient } from "@/types/recipient";

export interface RecipientListItem {
  recipient: Recipient;
  defaultQr: RecipientQr | null;
  qrCount: number;
}

export function groupQrsByRecipientId(
  qrs: readonly RecipientQr[],
): Record<string, RecipientQr[]> {
  const buckets: Record<string, RecipientQr[]> = {};

  for (const qr of qrs) {
    if (qr.deletedAt !== null) continue;
    const list = buckets[qr.recipientId];
    if (list) {
      list.push(qr);
    } else {
      buckets[qr.recipientId] = [qr];
    }
  }

  for (const list of Object.values(buckets)) {
    list.sort((a, b) => {
      if (a.isDefault !== b.isDefault) {
        return a.isDefault ? -1 : 1;
      }
      return a.createdAt - b.createdAt;
    });
  }

  return buckets;
}

export function selectPinnedRecipients(
  recipients: readonly Recipient[],
): Recipient[] {
  return recipients
    .filter((r) => r.deletedAt === null && r.isPinned)
    .sort((a, b) => {
      const orderA = a.pinOrder ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.pinOrder ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      return a.displayName.localeCompare(b.displayName, undefined, {
        sensitivity: "base",
      });
    });
}

export function enrichRecipientListItems(
  recipients: readonly Recipient[],
  qrsByRecipientId: Readonly<Record<string, readonly RecipientQr[]>>,
): RecipientListItem[] {
  return recipients.map((recipient) => {
    const qrs = qrsByRecipientId[recipient.id] ?? [];
    const defaultQr = qrs.find((qr) => qr.isDefault) ?? qrs[0] ?? null;

    return {
      recipient,
      defaultQr,
      qrCount: qrs.length,
    };
  });
}

export function getNextPinOrder(recipients: readonly Recipient[]): number {
  return Math.max(-1, ...recipients.map((r) => r.pinOrder ?? -1)) + 1;
}

