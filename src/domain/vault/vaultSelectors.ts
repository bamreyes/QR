import type {
  VaultAccount,
  VaultAccountCategory,
} from "@/domain/contracts/vault";

export type VaultCategoryFilter = VaultAccountCategory | "ALL";
export type VaultSortMode = "ALPHABETICAL" | "RECENT";

export interface VaultFilterOptions {
  category?: VaultCategoryFilter;
  searchQuery?: string;
  sortMode?: VaultSortMode;
}

/**
 * Filters vault accounts by category (returns a shallow copy when `"ALL"`).
 *
 * @param accounts - Source list of vault accounts.
 * @param category - Category filter or `"ALL"`.
 * @returns Filtered `VaultAccount[]`.
 */
export function filterByCategory(
  accounts: readonly VaultAccount[],
  category: VaultCategoryFilter,
): VaultAccount[] {
  if (category === "ALL") return [...accounts];
  return accounts.filter((account) => account.category === category);
}

/**
 * Filters vault accounts by a case-insensitive substring match on `displayName`.
 *
 * @param accounts - Source list of vault accounts.
 * @param query - Raw search query string.
 * @returns Matching `VaultAccount[]` (shallow copy if query is blank).
 */
export function filterBySearch(
  accounts: readonly VaultAccount[],
  query: string,
): VaultAccount[] {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (normalizedQuery.length === 0) return [...accounts];

  return accounts.filter((account) =>
    account.displayName.toLocaleLowerCase().includes(normalizedQuery),
  );
}

/**
 * Sorts vault accounts either alphabetically (`displayName`) or by most recently
 * paid (`lastPaidAt` descending, with alphabetical tie-breaking).
 *
 * @param accounts - Source list of vault accounts.
 * @param sortMode - `"ALPHABETICAL"` or `"RECENT"`.
 * @returns Newly sorted `VaultAccount[]` without mutating the input.
 */
export function sortVaultAccounts(
  accounts: readonly VaultAccount[],
  sortMode: VaultSortMode,
): VaultAccount[] {
  if (sortMode === "ALPHABETICAL") {
    return [...accounts].sort((a, b) =>
      a.displayName.localeCompare(b.displayName, undefined, {
        sensitivity: "base",
      }),
    );
  }

  return [...accounts].sort((a, b) => {
    const recencyDiff = (b.lastPaidAt ?? 0) - (a.lastPaidAt ?? 0);
    if (recencyDiff !== 0) return recencyDiff;

    return a.displayName.localeCompare(b.displayName, undefined, {
      sensitivity: "base",
    });
  });
}

/**
 * Selects active (non-deleted) vault accounts after applying category, search,
 * and sort options in sequence.
 *
 * @param accounts - Source list of vault accounts.
 * @param options - Optional category, search query, and sort mode.
 * @returns Visible, sorted `VaultAccount[]`.
 */
export function selectVisibleAccounts(
  accounts: readonly VaultAccount[],
  options?: VaultFilterOptions,
): VaultAccount[] {
  const activeAccounts = accounts.filter(
    (account) => account.deletedAt === null,
  );
  const categoryFiltered = filterByCategory(
    activeAccounts,
    options?.category ?? "ALL",
  );
  const searchFiltered = filterBySearch(
    categoryFiltered,
    options?.searchQuery ?? "",
  );

  return sortVaultAccounts(searchFiltered, options?.sortMode ?? "ALPHABETICAL");
}
