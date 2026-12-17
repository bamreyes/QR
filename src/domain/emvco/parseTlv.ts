const TWO_DIGITS_REGEX = /^\d{2}$/;

export interface TlvNode {
  tag: string;
  length: number;
  value: string;
}

/**
 * Parses an EMVCo TLV string (top-level or nested) into a list of nodes.
 *
 * @param raw - Raw EMVCo TLV string (`TTLLValue...`).
 * @returns Parsed `TlvNode[]`, or `[]` if empty or malformed.
 */
export function parseTlv(raw: string): TlvNode[] {
  const trimmed = raw.trim();
  const nodes: TlvNode[] = [];
  let offset = 0;

  while (offset < trimmed.length) {
    if (offset + 4 > trimmed.length) return [];

    const tag = trimmed.slice(offset, offset + 2);
    if (!TWO_DIGITS_REGEX.test(tag)) return [];

    const lengthStr = trimmed.slice(offset + 2, offset + 4);
    if (!TWO_DIGITS_REGEX.test(lengthStr)) return [];

    const length = Number(lengthStr);
    // Drop if a bank/wallet ever emits a `00`-length placeholder sub-tag.
    if (length === 0) return [];

    const valueEnd = offset + 4 + length;
    if (valueEnd > trimmed.length) return [];

    const value = trimmed.slice(offset + 4, valueEnd);
    nodes.push({ tag, length, value });

    offset = valueEnd;
  }

  return nodes;
}

/**
 * Finds the first TLV node matching `tag`.
 *
 * @param nodes - Parsed TLV nodes.
 * @param tag - 2-digit EMVCo tag (e.g. `"59"`, `"00"`, `"04"`).
 * @returns Tag value string, or `null` if not found.
 */
export function findTlvValue(nodes: TlvNode[], tag: string): string | null {
  return nodes.find((node) => node.tag === tag)?.value ?? null;
}

/**
 * Parses nested sub-tags inside a composite tag (e.g. tags `26`–`28` or `62`).
 *
 * @param nodes - Top-level parsed TLV nodes.
 * @param parentTag - 2-digit parent tag identifier.
 * @returns Child `TlvNode[]`, or `[]` if missing or malformed.
 */
export function parseNestedTlv(nodes: TlvNode[], parentTag: string): TlvNode[] {
  const parentValue = findTlvValue(nodes, parentTag);
  if (parentValue === null) return [];

  return parseTlv(parentValue);
}

/**
 * Serializes TLV nodes back into a raw EMVCo `TTLLValue` payload string.
 *
 * @param nodes - Ordered TLV nodes to encode.
 * @returns Concatenated EMVCo TLV string.
 */
export function serializeTlv(nodes: TlvNode[]): string {
  return nodes
    .map(
      (node) =>
        `${node.tag}${String(node.value.length).padStart(2, "0")}${node.value}`,
    )
    .join("");
}
