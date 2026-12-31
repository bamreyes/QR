import { selectVisibleRecipients } from "@/lib/vault/vaultSelectors";
import type { BankCode } from "@/types/bank";
import type {
  PersonalQr,
  RecipientQr,
  ResolvedCardPatternId,
  ResolvedCardThemeId,
} from "@/types/qr";
import type { Recipient } from "@/types/recipient";

export interface RecentRecipientPreview {
  id: string;
  displayName: string;
  bankCode: BankCode;
  themeId: ResolvedCardThemeId;
  patternId: ResolvedCardPatternId;
  accountNumber: string | null;
}

export function arePersonalQrsEqual(
  prev: readonly PersonalQr[],
  next: readonly PersonalQr[],
): boolean {
  if (prev.length !== next.length) return false;
  for (let i = 0; i < prev.length; i++) {
    const a = prev[i];
    const b = next[i];
    if (
      a.id !== b.id ||
      a.updatedAt !== b.updatedAt ||
      a.sortOrder !== b.sortOrder ||
      a.themeId !== b.themeId ||
      a.patternId !== b.patternId ||
      a.accountName !== b.accountName ||
      a.accountNumber !== b.accountNumber
    ) {
      return false;
    }
  }
  return true;
}

export function areRecentRecipientsEqual(
  prev: readonly RecentRecipientPreview[],
  next: readonly RecentRecipientPreview[],
): boolean {
  if (prev.length !== next.length) return false;
  for (let i = 0; i < prev.length; i++) {
    const a = prev[i];
    const b = next[i];
    if (
      a.id !== b.id ||
      a.displayName !== b.displayName ||
      a.bankCode !== b.bankCode ||
      a.themeId !== b.themeId ||
      a.patternId !== b.patternId ||
      a.accountNumber !== b.accountNumber
    ) {
      return false;
    }
  }
  return true;
}

export function selectRecentRecipientPreviews(
  recipients: readonly Recipient[],
  allRecipientQrs: readonly RecipientQr[],
  limit = 3,
): RecentRecipientPreview[] {
  const recentRecipients = selectVisibleRecipients(recipients, {
    sortMode: "RECENT",
  }).slice(0, limit);

  if (recentRecipients.length === 0) return [];

  return recentRecipients.map((recipient) => {
    const recipientQrs = allRecipientQrs.filter(
      (qr) => qr.recipientId === recipient.id,
    );
    const primaryQr =
      recipientQrs.find((qr) => qr.isDefault) ?? recipientQrs[0] ?? null;

    return {
      id: recipient.id,
      displayName: recipient.displayName,
      bankCode: primaryQr?.bankCode ?? "UNKNOWN",
      themeId: primaryQr?.themeId ?? "neutral",
      patternId: primaryQr?.patternId ?? "origami",
      accountNumber: primaryQr?.accountNumber ?? null,
    };
  });
}
