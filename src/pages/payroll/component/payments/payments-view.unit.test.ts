import { describe, expect, it } from "vitest";
import { paidTotals, paymentMethodLabel, paymentStatusLabel, summaryMonth } from "./payments-view";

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
  it("name the summary month, statuses and methods as the tab shows them", () => {
    expect(summaryMonth("2026-11")).toBe("November 2026");
    expect(paymentStatusLabel("failed")).toBe("Failed");
    expect(paymentMethodLabel("ach")).toBe("ACH");
    expect(paymentMethodLabel("interac")).toBe("Interac");
  });
});
