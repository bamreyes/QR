import { findBankCodeByIdentifier } from "@/domain/banks/bankRegistry";
import { type BankCode } from "@/domain/contracts/bank";
import {
  type TlvNode,
  findTlvValue,
  parseNestedTlv,
} from "@/domain/emvco/parseTlv";

const MERCHANT_ACCOUNT_TAGS = ["26", "27", "28"] as const;
const QRPH_GUIDS = new Set(["com.p2pqrpay", "ph.ppmi.p2m"]);

export interface BankInfo {
  bankCode: BankCode;
  isVerifiedQrph: boolean;
  guid: string | null;
  accountNumber: string | null;
}

const UNKNOWN_BANK_INFO: BankInfo = {
  bankCode: "UNKNOWN",
  isVerifiedQrph: false,
  guid: null,
  accountNumber: null,
};

/**
 * Extracts bank identity and account number from EMVCo tags `26`–`28`,
 * preferring verified QR PH (`com.p2pqrpay` / `ph.ppmi.p2m`) over non-QR-PH tags.
 *
 * @param nodes - Top-level parsed TLV nodes.
 * @returns Resolved `BankInfo`, or an `UNKNOWN` default.
 */
export function extractBankInfo(nodes: TlvNode[]): BankInfo {
  let fallback: BankInfo | null = null;

  for (const tag of MERCHANT_ACCOUNT_TAGS) {
    const subNodes = parseNestedTlv(nodes, tag);
    if (subNodes.length === 0) continue;

    const guid = findTlvValue(subNodes, "00");
    const bankIdentifier = findTlvValue(subNodes, "01");
    // P2P QR PH uses sub-tag `04` for account number; some P2M payloads use `03`.
    const accountNumber =
      findTlvValue(subNodes, "04") ?? findTlvValue(subNodes, "03");
    const bankCode = findBankCodeByIdentifier(bankIdentifier);
    const isVerifiedQrph =
      guid !== null && QRPH_GUIDS.has(guid.trim().toLowerCase());

    const candidate: BankInfo = {
      bankCode,
      isVerifiedQrph,
      guid,
      accountNumber,
    };

    if (isVerifiedQrph) return candidate;
    if (!fallback) fallback = candidate;
  }

  return fallback ?? UNKNOWN_BANK_INFO;
}
