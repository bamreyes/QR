import { normalizeRawQr } from "@/domain/normalize/normalizeRawQr";

const CRC_POLYNOMIAL = 0x1021;
const CRC_INIT = 0xffff;
export const CRC_TAG_PREFIX = "6304";

/**
 * Encodes a string into UTF-8 bytes without `Buffer` or `TextEncoder`.
 *
 * @param input - String to encode.
 * @returns Array of UTF-8 byte values (`0`–`255`).
 */
function toUtf8Bytes(input: string): number[] {
  const bytes: number[] = [];

  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);

    if (code < 0x80) {
      bytes.push(code);
    } else if (code < 0x800) {
      bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
    } else if (code >= 0xd800 && code <= 0xdbff && i + 1 < input.length) {
      // Combine UTF-16 surrogate pair into a 4-byte UTF-8 sequence.
      const next = input.charCodeAt(++i);
      const codePoint = ((code - 0xd800) << 10) + (next - 0xdc00) + 0x10000;
      bytes.push(
        0xf0 | (codePoint >> 18),
        0x80 | ((codePoint >> 12) & 0x3f),
        0x80 | ((codePoint >> 6) & 0x3f),
        0x80 | (codePoint & 0x3f),
      );
    } else {
      bytes.push(
        0xe0 | (code >> 12),
        0x80 | ((code >> 6) & 0x3f),
        0x80 | (code & 0x3f),
      );
    }
  }

  return bytes;
}

/**
 * Computes the CRC-16/CCITT-FALSE checksum for an EMVCo QR payload.
 *
 * @param payload - Raw EMVCo payload up to and including the `6304` CRC header.
 * @returns 4-character uppercase hexadecimal checksum.
 */
export function computeCrc16Ccitt(payload: string): string {
  const bytes = toUtf8Bytes(payload);
  let crc = CRC_INIT;

  for (const byte of bytes) {
    crc ^= byte << 8;

    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ CRC_POLYNOMIAL) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Verifies the trailing EMVCo CRC-16/CCITT-FALSE checksum (`6304XXXX`).
 *
 * @param rawQr - Full raw QR string.
 * @returns `true` if the `6304` header and 4-char hex checksum are valid.
 */
export function hasValidCrc(rawQr: string): boolean {
  const trimmed = normalizeRawQr(rawQr);

  if (trimmed.length < 8) return false;

  const crc = trimmed.slice(-8);

  if (crc.slice(0, 4) !== CRC_TAG_PREFIX) return false;

  const payloadWithoutChecksum = trimmed.slice(0, -4);
  const expectedChecksum = crc.slice(4).toUpperCase();

  return computeCrc16Ccitt(payloadWithoutChecksum) === expectedChecksum;
}
