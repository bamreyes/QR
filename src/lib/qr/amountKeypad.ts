const MAX_AMOUNT = 999999.99;
const MAX_WHOLE_DIGITS = 6;

export interface LiveAmountDisplayParts {
  whole: string;
  typedFraction: string;
  ghostFraction: string;
  isEmpty: boolean;
}

/**
 * Sanitizes free-form numeric text from a native decimal keyboard or clipboard paste
 * into a clean decimal string (up to 6 whole digits and 2 fractional digits).
 *
 * @param raw - Raw string from `TextInput` `onChangeText`.
 * @returns Sanitized numeric string (e.g. `""`, `"1500"`, `"125.50"`).
 */
export function sanitizeAmountInput(raw: string): string {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (cleaned.length === 0) return "";

  const firstDotIndex = cleaned.indexOf(".");

  if (firstDotIndex === -1) {
    const trimmedLeadingZeros = cleaned.replace(/^0+(?=\d)/, "");
    return trimmedLeadingZeros.slice(0, MAX_WHOLE_DIGITS);
  }

  const wholeRaw = cleaned.slice(0, firstDotIndex);
  const fracRaw = cleaned.slice(firstDotIndex + 1).replace(/\./g, "");

  const normalizedWhole =
    wholeRaw.length === 0
      ? "0"
      : (wholeRaw.replace(/^0+(?=\d)/, "") || "0").slice(0, MAX_WHOLE_DIGITS);

  return `${normalizedWhole}.${fracRaw.slice(0, 2)}`;
}

/**
 * Adds a quick-preset amount (e.g. `50`, `100`, `500`, `1000`) to the current raw input,
 * clamped to `999999.99`.
 *
 * @param current - Current raw numeric string.
 * @param delta - Positive peso amount to add.
 * @returns Updated raw numeric string without trailing `.00` when whole.
 */
export function addAmountPreset(current: string, delta: number): string {
  const parsed = Number.parseFloat(current.replace(/[^0-9.]/g, ""));
  const base = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  const next = Math.min(MAX_AMOUNT, Math.round((base + delta) * 100) / 100);

  if (next <= 0) return "";
  return Number.isInteger(next)
    ? String(next)
    : next.toFixed(2).replace(/0$/, "");
}

/**
 * Splits a raw amount string into comma-grouped whole pesos, typed fractional digits,
 * and muted ghost decimal digits for live centered display.
 *
 * @param raw - Raw numeric string.
 * @returns Structured parts distinguishing typed vs. placeholder decimal digits.
 */
export function formatAmountLiveParts(raw: string): LiveAmountDisplayParts {
  const sanitized = sanitizeAmountInput(raw);

  if (sanitized.length === 0) {
    return {
      whole: "0",
      typedFraction: "",
      ghostFraction: ".00",
      isEmpty: true,
    };
  }

  const dotIndex = sanitized.indexOf(".");
  const wholeRaw = dotIndex === -1 ? sanitized : sanitized.slice(0, dotIndex);
  const whole = wholeRaw.replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  if (dotIndex === -1) {
    return {
      whole,
      typedFraction: "",
      ghostFraction: ".00",
      isEmpty: false,
    };
  }

  const fracRaw = sanitized.slice(dotIndex + 1);
  return {
    whole,
    typedFraction: `.${fracRaw}`,
    ghostFraction: "0".repeat(Math.max(0, 2 - fracRaw.length)),
    isEmpty: false,
  };
}

/**
 * Formats a numeric peso amount with thousands separators and two decimal places (e.g. `1,500.00`).
 *
 * @param amount - Positive finite amount.
 * @returns Formatted peso figure without the currency symbol.
 */
export function formatPesoValue(amount: number): string {
  const rounded = Math.round(amount * 100) / 100;
  const [whole, frac = "00"] = rounded.toFixed(2).split(".");
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}.${frac}`;
}
