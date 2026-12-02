import { describe, expect, it } from "vitest";
import { parseAmountInput } from "./amount-input";

describe("parseAmountInput", () => {
  it("keeps the digits and decimal point of a typed amount", () => {
    expect(parseAmountInput("200")).toBe("200");
    expect(parseAmountInput("1250.50")).toBe("1250.50");
  });

  it("accepts a leading $, thousands separators and surrounding spaces", () => {
    expect(parseAmountInput("$1,250.50")).toBe("1250.50");
    expect(parseAmountInput(" $300 ")).toBe("300");
    expect(parseAmountInput("1,000,000")).toBe("1000000");
  });

  it("refuses an amount that is not more than zero, as the API does", () => {
    expect(parseAmountInput("0")).toBeNull();
    expect(parseAmountInput("$0.00")).toBeNull();
  });

  it("refuses input that is not a number", () => {
    expect(parseAmountInput("")).toBeNull();
    expect(parseAmountInput("abc")).toBeNull();
    expect(parseAmountInput("1.2.3")).toBeNull();
  });

  it("refuses input it would otherwise have to change, rather than guessing", () => {
    // The adjustment's kind gives the sign; a typed minus is a mistake, not 200.
    expect(parseAmountInput("-200")).toBeNull();
    // Not 13.
    expect(parseAmountInput("1e3")).toBeNull();
    // European separators: not 1.25050.
    expect(parseAmountInput("1.250,50")).toBeNull();
    // Misplaced separators.
    expect(parseAmountInput("12,50")).toBeNull();
    expect(parseAmountInput("CA$ 300")).toBeNull();
  });
});
