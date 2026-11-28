import type {
  PayrollReportDepartment,
  PayrollReportMonth,
  PayrollReportsSummary,
  PayrollSchedule,
} from "@/utils/lib/types/payroll.types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Wallet currencies by how many schedules they fund, most first. */
const fundingCurrencies = (schedules: PayrollSchedule[]) => {
  const counts = new Map<string, number>();
  for (const { wallet } of schedules)
    if (wallet) counts.set(wallet.currency, (counts.get(wallet.currency) ?? 0) + 1);
  return [...counts].sort(([, a], [, b]) => b - a).map(([currency]) => currency);
};

/**
 * The year's currencies that paid anything, the business's main wallet (the
 * one funding the most schedules) first. Amounts in different currencies are
 * not comparable, so cost orders only the currencies no wallet ranks.
 */
export const reportCurrencies = (summary: PayrollReportsSummary, schedules: PayrollSchedule[]) => {
  const rank = fundingCurrencies(schedules);
  const order = (currency: string) => {
    const index = rank.indexOf(currency);
    return index === -1 ? rank.length : index;
  };
  return summary.totals
    .filter((total) => Number(total.total_cost) > 0)
    .sort(
      (a, b) =>
        order(a.currency) - order(b.currency) || Number(b.total_cost) - Number(a.total_cost),
    )
    .map((total) => total.currency);
};

/** Each month of the year in one currency, January first; months without a row are 0. */
const byMonth = <T>(
  months: PayrollReportMonth[],
  currency: string,
  pick: (month: PayrollReportMonth | undefined) => T,
) =>
  MONTHS.map((label, index) => {
    const key = `-${String(index + 1).padStart(2, "0")}`;
    const row = months.find((month) => month.currency === currency && month.month.endsWith(key));
    return { month: label, ...pick(row) };
  });

const amount = (value: string | undefined) => Number(value ?? 0);

/** The trend chart: what the business spent and what employees received. */
export const trendSeries = (months: PayrollReportMonth[], currency: string) =>
  byMonth(months, currency, (row) => ({
    totalCost: amount(row?.total_cost),
    net: amount(row?.net),
  }));

/**
 * The tax and deductions chart: pay before anything is taken, the tax, the
 * employee's benefits and deductions, and what is left (net = gross - tax -
 * deductions).
 */
export const taxSeries = (months: PayrollReportMonth[], currency: string) =>
  byMonth(months, currency, (row) => ({
    gross: amount(row?.gross),
    tax: amount(row?.tax),
    deductions: amount(row?.benefits) + amount(row?.deductions),
    net: amount(row?.net),
  }));

/** Each department's share of the currency's cost, largest first, in percent to one decimal. */
export const departmentShares = (departments: PayrollReportDepartment[], currency: string) => {
  const rows = departments
    .filter((row) => row.currency === currency && Number(row.total_cost) > 0)
    .map((row) => ({ name: row.department ?? "No department", cost: Number(row.total_cost) }))
    .sort((a, b) => b.cost - a.cost);
  const total = rows.reduce((sum, row) => sum + row.cost, 0);
  return rows.map((row) => ({ ...row, share: Math.round((row.cost / total) * 1000) / 10 }));
};

/** Whether a chart series has any amount to plot, or is an empty year. */
export const hasAmounts = (series: { month: string }[]) =>
  series.some((point) =>
    Object.values(point).some((value) => typeof value === "number" && value > 0),
  );

/** "$10.6K": short amounts for the chart axes. */
export const compactMoney = (value: number, currency: string) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
