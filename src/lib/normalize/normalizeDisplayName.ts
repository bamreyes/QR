/**
 * Trims leading/trailing whitespace and collapses internal whitespace runs
 * into a single space for `VaultAccount.displayName`.
 *
 * @param input - Raw display name string.
 * @returns Cleaned display name, or `""` if empty/whitespace-only.
 */
export function normalizeDisplayName(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}
