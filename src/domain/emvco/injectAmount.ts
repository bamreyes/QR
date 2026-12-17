import { computeCrc16Ccitt } from "@/domain/emvco/crc16";
import { type TlvNode, parseTlv } from "@/domain/emvco/parseTlv";

const CRC_TAG_PREFIX = "6304";
const MAX_AMOUNT_LENGTH = 13;

function serializeTlv(nodes: TlvNode[]): string {
  return nodes
    .map(
      (node) =>
        `${node.tag}${String(node.value.length).padStart(2, "0")}${node.value}`,
    )
    .join("");
}

/**
 * Injects or replaces EMVCo Transaction Amount (tag `54`), sets Point of Initiation
 * Method (tag `01`) to dynamic (`"12"`), and recomputes the CRC-16 checksum (tag `63`).
 *
 * @param rawQr - Raw static or dynamic EMVCo QR payload.
 * @param amount - Positive PHP transaction amount to embed (formatted to 2 decimal places).
 * @returns Updated EMVCo QR payload with valid CRC, or `rawQr` unchanged if inputs are invalid.
 */
export function injectAmount(rawQr: string, amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return rawQr;

  const amountStr = amount.toFixed(2);
  if (amountStr.length > MAX_AMOUNT_LENGTH) return rawQr;

  const nodes = parseTlv(rawQr);
  if (nodes.length === 0) return rawQr;

  let hasInitiationMethod = false;
  const updated: TlvNode[] = [];

  for (const node of nodes) {
    if (node.tag === "54" || node.tag === "63") continue;

    if (node.tag === "01") {
      hasInitiationMethod = true;
      updated.push({ tag: "01", length: 2, value: "12" });
    } else {
      updated.push({ ...node });
    }
  }

  if (!hasInitiationMethod) {
    const formatIdx = updated.findIndex((n) => n.tag === "00");
    updated.splice(formatIdx + 1, 0, { tag: "01", length: 2, value: "12" });
  }

  const amountNode: TlvNode = {
    tag: "54",
    length: amountStr.length,
    value: amountStr,
  };

  const insertIdx = updated.findIndex((n) => Number(n.tag) > 54);
  if (insertIdx === -1) {
    updated.push(amountNode);
  } else {
    updated.splice(insertIdx, 0, amountNode);
  }

  const payloadWithoutChecksum = `${serializeTlv(updated)}${CRC_TAG_PREFIX}`;
  const crc = computeCrc16Ccitt(payloadWithoutChecksum);

  return `${payloadWithoutChecksum}${crc}`;
}
