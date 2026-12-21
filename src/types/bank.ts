export const BANK_CODES = [
  "GCASH",
  "GOTYME",
  "MAYA",
  "MARIBANK",
  "BPI",
  "BDO",
  "UNIONBANK",
  "LANDBANK",
  "UNKNOWN",
] as const;

export type BankCode = (typeof BANK_CODES)[number];

export interface BankMetadata {
  code: BankCode;
  displayName: string;
  brandColor: string;
  /** BIC / wallet identifiers matched in EMVCo tags 26–28. */
  qrIdentifiers: string[];
  androidPackageName?: string;
  iosUrlScheme?: string;
}
