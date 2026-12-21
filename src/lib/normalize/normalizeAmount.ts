const AMOUNT_PATTERN = /^\d+(?:\.\d{1,3})?$/;

/**
 * Parses and normalizes a user-entered PHP amount string.
 * Strips `₱`, commas, and whitespace, rejects inputs with more than 3 decimal places,
 * validates a positive finite number, and rounds to at most 2 decimal places.
 *
 * @param input - Raw amount string (e.g. `"₱1,250.5"`, `" 500 "`).
 * @returns Normalized positive number, or `null` if invalid or non-positive.
 */
export function normalizeAmount(input: string): number | null {
  const cleaned = input.replace(/[₱,\s]/g, "");
  if (!AMOUNT_PATTERN.test(cleaned)) return null;

  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return null;

  const rounded = Math.round((parsed + Number.EPSILON) * 100) / 100;
  return rounded > 0 ? rounded : null;
}
