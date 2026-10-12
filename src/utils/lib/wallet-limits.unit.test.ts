import { describe, expect, it } from "vitest";
import { getAmountLimitError } from "./wallet-limits";
import type { TransactionLimits } from "./types/wallet.types";

describe("wallet amount limits", () => {
  const limits = {
    min_transaction_amount: "10",
    max_transaction_amount: "100",
    daily_limit: "100",
    weekly_limit: "200",
    monthly_limit: "500",
    daily_used: "20",
    weekly_used: "0",
    monthly_used: "0",
    daily_remaining: "80",
    weekly_remaining: "200",
    monthly_remaining: "500",
  } satisfies TransactionLimits;

  it("allows amounts at the minimum and daily remaining boundaries", () => {
    expect(getAmountLimitError(10, limits, "USD")).toBeNull();
    expect(getAmountLimitError(80, limits, "USD")).toBeNull();
  });

  it("rejects an amount exceeding the daily remaining limit", () => {
    expect(getAmountLimitError(81, limits, "USD")).toBe(
      "This exceeds your daily remaining limit of 80 USD",
    );
  });

  it("uses the swap action in minimum-limit feedback", () => {
    expect(getAmountLimitError(9, limits, "USD", "swap")).toBe(
      "Minimum swap amount is 10 USD",
    );
  });
});
