/**
 * Formats a raw account or Philippine mobile number into spaced digit groups for
 * readable input and display (`0917 123 4567` for 11-digit PH mobile numbers,
 * or 4-digit groups like `0184 9920 1921` for bank account numbers).
 *
 * @param raw - Raw or partially formatted account number string.
 * @returns Grouped digit string (empty string if no digits).
 */
export function formatAccountNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 20);
  if (digits.length === 0) return "";

  if (digits.length === 11 && digits.startsWith("09")) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }

  return digits.replace(/(.{4})(?=.)/g, "$1 ");
}

/**
 * Masks an account or mobile number for safe on-screen display while keeping
 * recognizable leading and trailing digits.
 *
 * @param accountNumber - Raw account or mobile number, or `null`.
 * @returns Masked display string, or `null` when empty.
 */
export function maskAccountNumber(accountNumber: string | null): string | null {
  if (accountNumber === null) return null;

  const digits = accountNumber.replace(/[\s-]/g, "");
  if (digits.length === 0) return null;

  if (digits.length <= 4) return digits;

  if (digits.length === 11) {
    return `${digits.slice(0, 4)} ••• ${digits.slice(-4)}`;
  }

  if (digits.length >= 12) {
    return `${digits.slice(0, 4)} ••• •${digits.slice(-3)}`;
  }

  const trailingCount = digits.length === 5 ? 2 : 3;
  return `${digits.slice(0, 2)} ••• ${digits.slice(-trailingCount)}`;
}

/**
 * Formats a zero-based QR card index and total count into a zero-padded `{01/05}` label.
 *
 * @param index - Zero-based active card index (clamped to `>= 0`).
 * @param total - Total number of cards (clamped to `>= 1`).
 * @returns Formatted index badge string (e.g. `"{01/05}"`).
 */
export function formatQrIndex(index: number, total: number): string {
  const safeTotal = Math.max(1, Math.floor(total));
  const safePosition = Math.min(safeTotal, Math.max(0, Math.floor(index)) + 1);
  return `{${String(safePosition).padStart(2, "0")}/${String(safeTotal).padStart(2, "0")}}`;
}

/**
 * Formats a zero-based slot index into a two-digit switcher rail label (e.g. `"01"`, `"10"`).
 *
 * @param index - Zero-based slot index (clamped to `>= 0`).
 * @returns Zero-padded 2-digit slot number string.
 */
export function formatSlotNumber(index: number): string {
  const safeIndex = Math.max(0, Math.floor(index));
  return String(safeIndex + 1).padStart(2, "0");
}

/**
 * Returns a new array with `targetId` moved to the front without mutating the input array.
 * If `targetId` is not present, returns a shallow copy of `ids`.
 *
 * @param ids - Current ordered list of IDs.
 * @param targetId - ID to promote to index `0`.
 * @returns New reordered array of IDs.
 */
export function moveIdToFront(ids: readonly string[], targetId: string): string[] {
  if (!ids.includes(targetId)) {
    return [...ids];
  }

  return [targetId, ...ids.filter((id) => id !== targetId)];
}
