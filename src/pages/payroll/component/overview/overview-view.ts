import { addDays, differenceInMinutes, format } from "date-fns";
import type { PayrollReportMonth, PayrollSchedule } from "@/utils/lib/types/payroll.types";
import { fundingCurrencies } from "../../common/funding-currencies";

/** One currency's payroll in one month, as the summary cards add it up. */
export interface MonthTotal {
  currency: string;
  runs: number;
  /** Taken from employees' pay: benefits, tax and deductions. */
  deductions: number;
  net: number;
  totalCost: number;
}

/** The reports summary's month key: "2027-02". */
export const monthKey = (date: Date) => format(date, "yyyy-MM");

export const monthTotals = (months: PayrollReportMonth[], key: string): MonthTotal[] =>
  months
    .filter((month) => month.month === key && month.runs > 0)
    .map((month) => ({
      currency: month.currency,
      runs: month.runs,
      deductions: Number(month.benefits) + Number(month.tax) + Number(month.deductions),
      net: Number(month.net),
      totalCost: Number(month.total_cost),
    }));

/**
 * The currency to show the month in: the business's main wallet (the one
 * funding the most schedules) among those that paid this month. Amounts in
 * different currencies are not comparable, so cost decides only when no
 * schedule's wallet paid anything.
 */
export const mainCurrency = (totals: MonthTotal[], schedules: PayrollSchedule[]) => {
  const paid = new Set(totals.map(({ currency }) => currency));
  const funding = fundingCurrencies(schedules).find((currency) => paid.has(currency));
  if (funding) return funding;
  return (
    totals.reduce<MonthTotal | null>(
      (main, total) => (!main || total.totalCost > main.totalCost ? total : main),
      null,
    )?.currency ?? null
  );
};

/** The schedule whose next run is paid first. */
export const soonestRun = (schedules: PayrollSchedule[]) =>
  schedules
    .filter((schedule) => schedule.next_run)
    .reduce<PayrollSchedule | null>(
      (soonest, schedule) =>
        !soonest || schedule.next_run!.pay_date < soonest.next_run!.pay_date ? schedule : soonest,
      null,
    );

/** Midnight UTC at the end of a yyyy-MM-dd day. */
const endOfUtcDay = (date: string) => addDays(new Date(`${date}T00:00:00Z`), 1);

/**
 * Time left until the cut-off day ends, or null once it has. The API gives
 * the cut-off as a date only and compares it with today's UTC date, so the
 * day ends at midnight UTC wherever the business is.
 */
export const cutOffCountdown = (cutOffDate: string, now: Date) => {
  const minutes = differenceInMinutes(endOfUtcDay(cutOffDate), now);
  if (minutes <= 0) return null;
  return {
    days: Math.floor(minutes / (24 * 60)),
    hours: Math.floor((minutes % (24 * 60)) / 60),
    minutes: minutes % 60,
  };
};
