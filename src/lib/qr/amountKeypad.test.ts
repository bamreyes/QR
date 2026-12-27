import { describe, expect, it } from "vitest";

import {
  addAmountPreset,
  formatAmountLiveParts,
  formatPesoValue,
  sanitizeAmountInput,
} from "@/lib/qr/amountKeypad";

describe("amountKeypad", () => {
  it("sanitizes native keyboard and pasted currency inputs", () => {
    expect(sanitizeAmountInput("")).toBe("");
    expect(sanitizeAmountInput("00150")).toBe("150");
    expect(sanitizeAmountInput("0")).toBe("0");
    expect(sanitizeAmountInput(".5")).toBe("0.5");
    expect(sanitizeAmountInput("12.5.9")).toBe("12.59");
    expect(sanitizeAmountInput("12.509")).toBe("12.50");
    expect(sanitizeAmountInput("1234567")).toBe("123456");
    expect(sanitizeAmountInput("₱ 1,500.50")).toBe("1500.50");
  });

  it("adds preset increments cleanly and clamps at max", () => {
    expect(addAmountPreset("", 500)).toBe("500");
    expect(addAmountPreset("500", 1000)).toBe("1500");
    expect(addAmountPreset("12.5", 100)).toBe("112.5");
    expect(addAmountPreset("999500", 1000)).toBe("999999.99");
  });

  it("splits live display parts with comma grouping and ghost decimals", () => {
    expect(formatAmountLiveParts("")).toEqual({
      whole: "0",
      typedFraction: "",
      ghostFraction: ".00",
      isEmpty: true,
    });
    expect(formatAmountLiveParts("1500")).toEqual({
      whole: "1,500",
      typedFraction: "",
      ghostFraction: ".00",
      isEmpty: false,
    });
    expect(formatAmountLiveParts("1500.")).toEqual({
      whole: "1,500",
      typedFraction: ".",
      ghostFraction: "00",
      isEmpty: false,
    });
    expect(formatAmountLiveParts("1500.5")).toEqual({
      whole: "1,500",
      typedFraction: ".5",
      ghostFraction: "0",
      isEmpty: false,
    });
    expect(formatAmountLiveParts("1500.75")).toEqual({
      whole: "1,500",
      typedFraction: ".75",
      ghostFraction: "",
      isEmpty: false,
    });
  });

  it("formats peso numbers with two decimal places", () => {
    expect(formatPesoValue(1500)).toBe("1,500.00");
    expect(formatPesoValue(125.5)).toBe("125.50");
  });
});
