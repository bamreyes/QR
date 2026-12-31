import { describe, expect, it } from "vitest";

import {
  formatAccountNumber,
  formatQrIndex,
  formatSlotNumber,
  maskAccountNumber,
  moveIdToFront,
} from "@/lib/qr/formatQrDisplay";

describe("formatAccountNumber", () => {
  it("formats 11-digit PH mobile numbers as 4-3-4", () => {
    expect(formatAccountNumber("09171234567")).toBe("0917 123 4567");
  });

  it("formats bank account numbers in 4-digit groups", () => {
    expect(formatAccountNumber("018499201921")).toBe("0184 9920 1921");
  });

  it("returns empty string for non-digit input", () => {
    expect(formatAccountNumber("abc")).toBe("");
  });
});

describe("maskAccountNumber", () => {
  it("returns null for null or empty input", () => {
    expect(maskAccountNumber(null)).toBeNull();
    expect(maskAccountNumber("   ")).toBeNull();
  });

  it("returns short numbers unchanged", () => {
    expect(maskAccountNumber("1234")).toBe("1234");
  });

  it("masks 11-digit PH mobile numbers", () => {
    expect(maskAccountNumber("0917-123-4821")).toBe("0917 ••• 4821");
  });

  it("masks 12+ digit bank account numbers", () => {
    expect(maskAccountNumber("0184 9920 1921")).toBe("0184 ••• •921");
  });

  it("masks medium-length numbers", () => {
    expect(maskAccountNumber("12345")).toBe("12 ••• 45");
    expect(maskAccountNumber("12345678")).toBe("12 ••• 678");
  });
});

describe("formatQrIndex", () => {
  it("formats zero-padded index and total", () => {
    expect(formatQrIndex(0, 5)).toBe("{01/05}");
    expect(formatQrIndex(2, 12)).toBe("{03/12}");
  });

  it("clamps out-of-range values", () => {
    expect(formatQrIndex(-1, 0)).toBe("{01/01}");
    expect(formatQrIndex(9, 3)).toBe("{03/03}");
  });
});

describe("formatSlotNumber", () => {
  it("formats two-digit zero-padded slot numbers", () => {
    expect(formatSlotNumber(0)).toBe("01");
    expect(formatSlotNumber(9)).toBe("10");
  });
});

describe("moveIdToFront", () => {
  it("moves target ID to index 0 without mutating the input array", () => {
    const input = ["a", "b", "c"];
    expect(moveIdToFront(input, "c")).toEqual(["c", "a", "b"]);
    expect(input).toEqual(["a", "b", "c"]);
  });

  it("returns a shallow copy when target ID is not present", () => {
    const input = ["a", "b"];
    const result = moveIdToFront(input, "z");
    expect(result).toEqual(["a", "b"]);
    expect(result).not.toBe(input);
  });
});
