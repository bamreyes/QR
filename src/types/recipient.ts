import type { SyncMetadata } from "@/types/sync";

export const RECIPIENT_CATEGORIES = [
  "Friends",
  "Family",
  "Merchants",
  "Bills & Rent",
  "Services",
] as const;

export type RecipientCategory = (typeof RECIPIENT_CATEGORIES)[number];

export interface Recipient extends SyncMetadata {
  id: string;
  displayName: string;
  category: RecipientCategory;
  isPinned: boolean;
  pinOrder: number | null;
}
