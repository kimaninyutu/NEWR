import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeSchedule, makeTotals } from "@/test/factories/payroll";
import type { PayrollReportMonth } from "@/utils/lib/types/payroll.types";
import {
  cutOffCountdown,
  mainCurrency,
  monthKey,
  monthTotals,
  runStatusLabel,
  soonestRun,
} from "./overview-view";

const month = (
  key: string,
  currency: string,
  totals: Partial<PayrollReportMonth> = {},
): PayrollReportMonth => ({
  ...makeTotals(),
  month: key,
  currency,
  runs: 1,
  ...totals,
});

describe("monthKey", () => {
  it("names the month as the reports summary does", () => {
    expect(monthKey(new Date(2027, 1, 20))).toBe("2027-02");
  });
});

describe("monthTotals", () => {
  const months = [
    month("2027-01", "CAD", { total_cost: "9000.0000" }),
    month("2027-02", "CAD", {
      runs: 2,
      benefits: "80.0000",
      tax: "1200.0000",
      deductions: "50.0000",
      net: "8870.0000",
      total_cost: "10360.0000",
    }),
    month("2027-02", "USD", {
      benefits: "0.0000",
      tax: "150.0000",
      deductions: "50.0000",
      net: "1000.0000",
      total_cost: "1200.0000",
    }),
  ];

  it("adds up one month per currency, deductions being benefits, tax and deductions", () => {
    expect(monthTotals(months, "2027-02")).toEqual([
      { currency: "CAD", runs: 2, deductions: 1330, net: 8870, totalCost: 10360 },
      { currency: "USD", runs: 1, deductions: 200, net: 1000, totalCost: 1200 },
    ]);
  });

  it("is empty for a month without runs", () => {
    expect(monthTotals(months, "2027-03")).toEqual([]);
  });

  it("skips currencies with nothing paid that month", () => {
    const quiet = [month("2027-02", "GBP", { ...makeTotals({ total_cost: "0.0000" }), runs: 0 })];
    expect(monthTotals(quiet, "2027-02")).toEqual([]);
  });
});

describe("mainCurrency", () => {
  const total = (currency: string, totalCost: number) => ({
    currency,
    runs: 1,
    deductions: 0,
    net: 0,
    totalCost,
  });
  const fundedIn = (currency: string, schedule_id = `sched_${currency}`) =>
    makeSchedule({
      schedule_id,
      wallet: { account_id: `wallet_${currency}`, currency, balance: "0", status: "active" },
    });

  it("is the currency of the wallet that funds the most schedules, whatever the amounts", () => {
    // Amounts in different currencies are not comparable: ¥600,000 is not more than $5,000.
    const totals = [total("JPY", 600000), total("CAD", 5000)];
    const schedules = [fundedIn("CAD", "a"), fundedIn("CAD", "b"), fundedIn("JPY")];

    expect(mainCurrency(totals, schedules)).toBe("CAD");
  });

  it("skips a funding currency that paid nothing this month", () => {
    const schedules = [fundedIn("GBP", "a"), fundedIn("GBP", "b"), fundedIn("CAD")];

    expect(mainCurrency([total("CAD", 5000)], schedules)).toBe("CAD");
  });

  it("falls back to the most cost only when no schedule's wallet paid this month", () => {
    const totals = [total("USD", 1200), total("CAD", 10360)];

    expect(mainCurrency(totals, [fundedIn("GBP")])).toBe("CAD");
  });

  it("is null without any totals", () => {
    expect(mainCurrency([], [fundedIn("CAD")])).toBeNull();
  });
});

describe("soonestRun", () => {
  it("is the schedule whose next run is paid first", () => {
    const monthly = makeSchedule();
    const weekly = makeSchedule({
      schedule_id: "sched_02",
      next_run: { ...makeSchedule().next_run!, run_id: "run_09", pay_date: "2027-02-26" },
    });
    const incomplete = makeSchedule({ schedule_id: "sched_03", next_run: null });

    expect(soonestRun([monthly, incomplete, weekly])?.schedule_id).toBe("sched_02");
  });

  it("is null when no schedule has a run", () => {
    expect(soonestRun([makeSchedule({ next_run: null })])).toBeNull();
  });
});

describe("cutOffCountdown", () => {
  // West of UTC, where the local day ends hours after the API's.
  beforeEach(() => {
    vi.stubEnv("TZ", "America/Toronto");
  });

  it("counts down to the end of the cut-off day in UTC, as the API compares it", () => {
    expect(cutOffCountdown("2027-02-24", new Date("2027-02-20T12:00:00Z"))).toEqual({
      days: 4,
      hours: 12,
      minutes: 0,
    });
    expect(cutOffCountdown("2027-02-24", new Date("2027-02-24T23:30:00Z"))).toEqual({
      days: 0,
      hours: 0,
      minutes: 30,
    });
  });

  it("is null once the cut-off day is over in UTC, even if it is still that day locally", () => {
    // 8pm on Feb 24 in Toronto.
    expect(cutOffCountdown("2027-02-24", new Date("2027-02-25T01:00:00Z"))).toBeNull();
  });
});

describe("runStatusLabel", () => {
  it("names each run status as the tables show it", () => {
    expect(runStatusLabel("scheduled")).toBe("Pending");
    expect(runStatusLabel("partially_failed")).toBe("Partially failed");
    expect(runStatusLabel("completed")).toBe("Completed");
    expect(runStatusLabel("cancelled")).toBe("Cancelled");
  });
});
