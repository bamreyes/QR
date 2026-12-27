import type {
  Recipient,
  RecipientCategory,
} from "@/types/recipient";

export type VaultCategoryFilter = RecipientCategory | "ALL";
export type VaultSortMode = "ALPHABETICAL" | "RECENT";

export interface VaultFilterOptions {
  category?: VaultCategoryFilter;
  searchQuery?: string;
  sortMode?: VaultSortMode;
}

/**
 * Filters recipients by category (returns a shallow copy when `"ALL"`).
 *
 * @param recipients - Source list of recipients.
 * @param category - Category filter or `"ALL"`.
 * @returns Filtered `Recipient[]`.
 */
export function filterByCategory(
  recipients: readonly Recipient[],
  category: VaultCategoryFilter,
): Recipient[] {
  if (category === "ALL") return [...recipients];
  return recipients.filter((recipient) => recipient.category === category);
}

/**
 * Filters recipients by a case-insensitive substring match on `displayName`.
 *
 * @param recipients - Source list of recipients.
 * @param query - Raw search query string.
 * @returns Matching `Recipient[]` (shallow copy if query is blank).
 */
export function filterBySearch(
  recipients: readonly Recipient[],
  query: string,
): Recipient[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (normalizedQuery.length === 0) return [...recipients];

  return recipients.filter((recipient) =>
    recipient.displayName.toLocaleLowerCase().includes(normalizedQuery),
  );
}

/**
 * Sorts recipients either alphabetically (`displayName`) or by most recently
 * updated (`updatedAt` descending, with alphabetical tie-breaking).
 *
 * @param recipients - Source list of recipients.
 * @param sortMode - `"ALPHABETICAL"` or `"RECENT"`.
 * @returns Newly sorted `Recipient[]` without mutating the input.
 */
export function sortRecipients(
  recipients: readonly Recipient[],
  sortMode: VaultSortMode,
): Recipient[] {
  if (sortMode === "ALPHABETICAL") {
    return [...recipients].sort((a, b) =>
      a.displayName.localeCompare(b.displayName, undefined, {
        sensitivity: "base",
      }),
    );
  }

  return [...recipients].sort((a, b) => {
    const recencyDiff = b.updatedAt - a.updatedAt;
    if (recencyDiff !== 0) return recencyDiff;

    return a.displayName.localeCompare(b.displayName, undefined, {
      sensitivity: "base",
    });
  });
}

/**
 * Selects active (non-deleted) recipients after applying category, search,
 * and sort options in sequence.
 *
 * @param recipients - Source list of recipients.
 * @param options - Optional category, search query, and sort mode.
 * @returns Visible, sorted `Recipient[]`.
 */
export function selectVisibleRecipients(
  recipients: readonly Recipient[],
  options?: VaultFilterOptions,
): Recipient[] {
  const activeRecipients = recipients.filter(
    (recipient) => recipient.deletedAt === null,
  );
  const categoryFiltered = filterByCategory(
    activeRecipients,
    options?.category ?? "ALL",
  );
  const searchFiltered = filterBySearch(
    categoryFiltered,
    options?.searchQuery ?? "",
  );

  return sortRecipients(searchFiltered, options?.sortMode ?? "ALPHABETICAL");
}
