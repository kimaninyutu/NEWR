import { describe, expect, it } from "vitest";
import { paidMonthCaption, paidTotals, paymentMethodLabel } from "./payments-view";

describe("paidTotals", () => {
  it("keeps the API's order rather than ranking amounts across currencies", () => {
    // ¥600,000 is a bigger number than $5,000, not a bigger payment.
    expect(
      paidTotals([
        { currency: "USD", amount: "5000.0000" },
        { currency: "JPY", amount: "600000.0000" },
      ]),
    ).toEqual([
      { currency: "USD", amount: 5000 },
      { currency: "JPY", amount: 600000 },
    ]);
  });

  it("is empty before anything is paid this month", () => {
    expect(paidTotals([])).toEqual([]);
  });
});

describe("labels", () => {
  it("name the summary month and methods as the tab shows them", () => {
    // A payout counts in the month its run was processed, in UTC.
    expect(paidMonthCaption("2026-11")).toBe("Runs processed in November 2026 (UTC)");
    expect(paymentMethodLabel("ach")).toBe("ACH");
    expect(paymentMethodLabel("interac")).toBe("Interac");
  });
});
