import type {
  PayrollReportDepartment,
  PayrollReportMonth,
  PayrollReportsSummary,
} from "@/utils/lib/types/payroll.types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The year's currencies that paid anything, the one with the most cost first. */
export const reportCurrencies = (summary: PayrollReportsSummary) =>
  summary.totals
    .filter((total) => Number(total.total_cost) > 0)
    .sort((a, b) => Number(b.total_cost) - Number(a.total_cost))
    .map((total) => total.currency);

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

/** The tax chart: pay before and after tax. */
export const taxSeries = (months: PayrollReportMonth[], currency: string) =>
  byMonth(months, currency, (row) => ({
    gross: amount(row?.gross),
    tax: amount(row?.tax),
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
