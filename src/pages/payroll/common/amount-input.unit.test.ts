import { describe, expect, it } from "vitest";
import { parseAmountInput } from "./amount-input";

describe("parseAmountInput", () => {
  it("keeps the digits and decimal point of a typed amount", () => {
    expect(parseAmountInput("200")).toBe("200");
    expect(parseAmountInput("1250.50")).toBe("1250.50");
  });

  it("drops currency symbols, separators, spaces and a sign", () => {
    expect(parseAmountInput("$1,250.50")).toBe("1250.50");
    expect(parseAmountInput(" CA$ 300 ")).toBe("300");
    // The line's kind says which way it counts; the amount is always positive.
    expect(parseAmountInput("-50")).toBe("50");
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
});
