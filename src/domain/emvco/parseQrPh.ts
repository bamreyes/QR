import type { QrParseResult } from "@/domain/contracts/qr";
import { hasValidCrc } from "@/domain/emvco/crc16";
import { extractBankInfo } from "@/domain/emvco/extractBankInfo";
import { findTlvValue, parseTlv } from "@/domain/emvco/parseTlv";
import { normalizeRawQr } from "@/domain/normalize/normalizeRawQr";

const EMVCO_FORMAT_INDICATOR = "01";

/**
 * Parses a raw EMVCo / QR PH payload into structured bank, recipient, and CRC metadata.
 *
 * @param raw - Raw QR string scanned or decoded from an image.
 * @returns Parsed `QrParseResult`, or `null` if the string is not a valid EMVCo TLV payload.
 */
export function parseQrPh(raw: string): QrParseResult | null {
  const trimmed = normalizeRawQr(raw);
  if (trimmed.length === 0) return null;

  const nodes = parseTlv(trimmed);
  if (nodes.length === 0) return null;

  if (findTlvValue(nodes, "00") !== EMVCO_FORMAT_INDICATOR) return null;

  const isValidCrc = hasValidCrc(trimmed);
  const recipientName = findTlvValue(nodes, "59")?.trim() || null;
  const bankInfo = extractBankInfo(nodes);

  return {
    rawPayload: trimmed,
    bankCode: bankInfo.bankCode,
    isVerifiedQrph: bankInfo.isVerifiedQrph,
    recipientName,
    accountNumber: bankInfo.accountNumber,
    hasValidCrc: isValidCrc,
  };
}
