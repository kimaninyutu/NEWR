import { describe, expect, it } from "vitest";
import { paidTotals, paymentMethodLabel, paymentStatusLabel, summaryMonth } from "./payments-view";

describe("paidTotals", () => {
  it("leads with the currency most was paid in", () => {
    expect(
      paidTotals([
        { currency: "USD", amount: "500.0000" },
        { currency: "CAD", amount: "9120.0000" },
      ]),
    ).toEqual({
      main: { currency: "CAD", amount: 9120 },
      others: [{ currency: "USD", amount: 500 }],
    });
  });

  it("is null before anything is paid this month", () => {
    expect(paidTotals([])).toBeNull();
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
