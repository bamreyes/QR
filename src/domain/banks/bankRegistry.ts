import {
  BANK_CODES,
  BankMetadata,
  type BankCode,
} from "@/domain/contracts/bank";

export const BANK_REGISTRY: Record<BankCode, BankMetadata> = {
  GCASH: {
    code: "GCASH",
    displayName: "GCash",
    brandColor: "#007DFE",
    qrIdentifiers: ["GXCHPHM2XXX"],
  },
  GOTYME: {
    code: "GOTYME",
    displayName: "GoTyme Bank",
    brandColor: "#00C4CC",
    qrIdentifiers: ["GOTYPHM2XXX"],
  },
  MAYA: {
    code: "MAYA",
    displayName: "Maya",
    brandColor: "#00D632",
    qrIdentifiers: ["PAPHPHM1XXX"],
  },
  MARIBANK: {
    code: "MARIBANK",
    displayName: "MariBank",
    brandColor: "#FF5B00",
    qrIdentifiers: ["LAUIPHM2XXX"],
  },
  BPI: {
    code: "BPI",
    displayName: "BPI",
    brandColor: "#B11116",
    qrIdentifiers: ["BOPIPHMMXXX"],
  },
  BDO: {
    code: "BDO",
    displayName: "BDO",
    brandColor: "#0038A8",
    qrIdentifiers: ["BNORPHMMXXX"],
  },
  UNIONBANK: {
    code: "UNIONBANK",
    displayName: "UnionBank",
    brandColor: "#FF7300",
    qrIdentifiers: ["UBPHPHMMXXX"],
  },
  LANDBANK: {
    code: "LANDBANK",
    displayName: "LANDBANK",
    brandColor: "#117A37",
    qrIdentifiers: ["TLBPPHMMXXX"],
  },
  UNKNOWN: {
    code: "UNKNOWN",
    displayName: "Other Bank / Wallet",
    brandColor: "#737373",
    qrIdentifiers: [],
  },
};

const IDENTIFIER_TO_BANK_CODE: ReadonlyMap<string, BankCode> = new Map(
  Object.values(BANK_REGISTRY).flatMap((bank) =>
    bank.qrIdentifiers.map(
      (id) => [id.trim().toUpperCase(), bank.code] as const,
    ),
  ),
);

/**
 * Checks whether a string is a valid `BankCode`.
 *
 * @param value - Candidate bank code.
 * @returns `true` if `value` is in `BANK_CODES`.
 */
export function isBankCode(value: string): value is BankCode {
  return (BANK_CODES as readonly string[]).includes(value);
}

/**
 * Looks up display metadata for a `BankCode`.
 *
 * @param code - Bank code.
 * @returns Matching `BankMetadata`, or `UNKNOWN` fallback.
 */
export function getBankMetadata(code: BankCode): BankMetadata {
  return BANK_REGISTRY[code] ?? BANK_REGISTRY.UNKNOWN;
}

/**
 * Resolves a BIC or wallet QR identifier to its `BankCode`.
 *
 * @param identifier - Raw identifier from EMVCo tags `26`–`28`.
 * @returns Matching `BankCode`, or `"UNKNOWN"`.
 */
export function findBankCodeByIdentifier(
  identifier: string | null | undefined,
): BankCode {
  if (!identifier) return "UNKNOWN";
  return (
    IDENTIFIER_TO_BANK_CODE.get(identifier.trim().toUpperCase()) ?? "UNKNOWN"
  );
}
