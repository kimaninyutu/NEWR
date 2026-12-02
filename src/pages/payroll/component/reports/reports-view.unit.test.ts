import { describe, expect, it } from "vitest";
import { makeSchedule, makeTotals } from "@/test/factories/payroll";
import type { PayrollReportsSummary } from "@/utils/lib/types/payroll.types";
import {
  compactMoney,
  departmentShares,
  hasAmounts,
  reportCurrencies,
  taxSeries,
  trendSeries,
} from "./reports-view";

const zero = makeTotals({
  gross: "0.0000",
  benefits: "0.0000",
  tax: "0.0000",
  deductions: "0.0000",
  employer_contribution: "0.0000",
  net: "0.0000",
  total_cost: "0.0000",
});

const summary: PayrollReportsSummary = {
  year: 2027,
  currencies: ["CAD", "USD"],
  months: [
    { ...zero, month: "2027-01", currency: "CAD", runs: 1, gross: "10400.0000", tax: "1200.0000", net: "9120.0000", total_cost: "10560.0000" },
    { ...zero, month: "2027-02", currency: "CAD", runs: 0 },
    { ...zero, month: "2027-01", currency: "USD", runs: 1, gross: "1500.0000", tax: "300.0000", net: "1200.0000", total_cost: "1600.0000" },
  ],
  departments: [
    { ...zero, currency: "CAD", department: "Engineering", employee_count: 2, total_cost: "15000.0000" },
    { ...zero, currency: "CAD", department: "Design", employee_count: 1, total_cost: "5000.0000" },
    { ...zero, currency: "USD", department: null, employee_count: 1, total_cost: "1600.0000" },
  ],
  totals: [
    { ...zero, currency: "USD", runs: 1, employee_count: 1, total_cost: "1600.0000" },
    { ...zero, currency: "CAD", runs: 1, employee_count: 3, total_cost: "20000.0000" },
  ],
};

describe("reportCurrencies", () => {
  const fundedIn = (currency: string, schedule_id = `sched_${currency}`) =>
    makeSchedule({
      schedule_id,
      wallet: { account_id: `wallet_${currency}`, currency, balance: "0", status: "active" },
    });

  it("puts the main wallet's currency first, whatever the amounts", () => {
    // Amounts in different currencies are not comparable: $1,600 is not less than CA$20,000.
    const schedules = [fundedIn("USD", "a"), fundedIn("USD", "b"), fundedIn("CAD")];

    expect(reportCurrencies(summary, schedules)).toEqual(["USD", "CAD"]);
  });

  it("orders currencies no schedule's wallet decides by cost", () => {
    expect(reportCurrencies(summary, [])).toEqual(["CAD", "USD"]);
    expect(reportCurrencies(summary, [fundedIn("GBP")])).toEqual(["CAD", "USD"]);
  });

  it("skips currencies nothing was paid in", () => {
    expect(
      reportCurrencies(
        { ...summary, totals: [{ ...summary.totals[0], total_cost: "0.0000" }] },
        [fundedIn("USD")],
      ),
    ).toEqual([]);
  });
});

describe("trendSeries", () => {
  it("gives each month of the year the currency's total cost and net pay", () => {
    const series = trendSeries(summary.months, "CAD");
    expect(series).toHaveLength(12);
    expect(series[0]).toEqual({ month: "Jan", totalCost: 10560, net: 9120 });
    expect(series[1]).toEqual({ month: "Feb", totalCost: 0, net: 0 });
    expect(series[11]).toEqual({ month: "Dec", totalCost: 0, net: 0 });
  });
});

describe("taxSeries", () => {
  it("gives each month the currency's gross, tax, deductions and net", () => {
    expect(taxSeries(summary.months, "USD")[0]).toEqual({
      month: "Jan",
      gross: 1500,
      tax: 300,
      deductions: 0,
      net: 1200,
    });
  });

  it("counts benefits with deductions, so gross less tax and deductions is net", () => {
    const month = {
      ...zero,
      month: "2027-03",
      currency: "CAD",
      runs: 1,
      gross: "10400.0000",
      benefits: "80.0000",
      tax: "1200.0000",
      deductions: "50.0000",
      net: "9070.0000",
    };
    const [, , march] = taxSeries([month], "CAD");

    expect(march).toMatchObject({ gross: 10400, tax: 1200, deductions: 130, net: 9070 });
    expect(march.gross - march.tax - march.deductions).toBe(march.net);
  });
});

describe("departmentShares", () => {
  it("shares the currency's cost out by department, largest first", () => {
    expect(departmentShares(summary.departments, "CAD")).toEqual([
      { name: "Engineering", cost: 15000, share: 75 },
      { name: "Design", cost: 5000, share: 25 },
    ]);
  });

  it("names people with no department", () => {
    expect(departmentShares(summary.departments, "USD")).toEqual([
      { name: "No department", cost: 1600, share: 100 },
    ]);
  });
});

describe("compactMoney", () => {
  it("shortens axis amounts in the currency", () => {
    expect(compactMoney(10560, "CAD")).toBe("$10.6K");
    expect(compactMoney(2_500_000, "USD")).toBe("$2.5M");
    expect(compactMoney(0, "USD")).toBe("$0");
  });
});

describe("hasAmounts", () => {
  it("tells a series with any amount from an empty year", () => {
    expect(hasAmounts(trendSeries(summary.months, "CAD"))).toBe(true);
    expect(hasAmounts(trendSeries([], "CAD"))).toBe(false);
  });
});
