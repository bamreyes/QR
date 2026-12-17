/**
 * Strips leading and trailing whitespace/newlines from a raw QR payload
 * without altering internal spaces inside TLV values.
 *
 * @param raw - Raw QR string from scanner or clipboard.
 * @returns Trimmed QR payload string.
 */
export function normalizeRawQr(raw: string): string {
  return raw.trim();
}
