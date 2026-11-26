import { addDays, differenceInMinutes, format, parseISO, subMonths } from "date-fns";
import type {
  PayrollReportMonth,
  PayrollRunStatus,
  PayrollSchedule,
} from "@/utils/lib/types/payroll.types";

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

export const previousMonthKey = (date: Date) => monthKey(subMonths(date, 1));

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

/** The currency most of the month's payroll cost is in. */
export const mainCurrency = (totals: MonthTotal[]) =>
  totals.reduce<MonthTotal | null>(
    (main, total) => (!main || total.totalCost > main.totalCost ? total : main),
    null,
  )?.currency ?? null;

/** "+15.1% vs last month"; null when last month had nothing to compare with. */
export const changeLabel = (current: number, previous: number | undefined) => {
  if (!previous) return null;
  const change = ((current - previous) / previous) * 100;
  return `${change >= 0 ? "+" : ""}${change.toFixed(1)}% vs last month`;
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

/**
 * Time left until the cut-off day ends (local midnight after it), or null once
 * it has. The API gives the cut-off as a date only.
 */
export const cutOffCountdown = (cutOffDate: string, now: Date) => {
  const minutes = differenceInMinutes(addDays(parseISO(cutOffDate), 1), now);
  if (minutes <= 0) return null;
  return {
    days: Math.floor(minutes / (24 * 60)),
    hours: Math.floor((minutes % (24 * 60)) / 60),
    minutes: minutes % 60,
  };
};

const STATUS_LABELS: Record<PayrollRunStatus, string> = {
  scheduled: "Pending",
  processing: "Processing",
  processed: "Processed",
  partially_failed: "Partially failed",
  completed: "Completed",
  skipped: "Skipped",
  cancelled: "Cancelled",
};

export const runStatusLabel = (status: PayrollRunStatus) => STATUS_LABELS[status];
