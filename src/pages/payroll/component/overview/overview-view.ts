import { differenceInMinutes, format, parseISO } from "date-fns";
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
 * The month led by the business's main currency, at zero when it paid nothing,
 * with the other currencies that paid listed after it. Amounts in different
 * currencies are not comparable, so they are never added together.
 */
export const inMainCurrency = (totals: MonthTotal[], currency: string) => ({
  main: totals.find((total) => total.currency === currency) ?? {
    currency,
    runs: 0,
    deductions: 0,
    net: 0,
    totalCost: 0,
  },
  others: totals.filter((total) => total.currency !== currency),
});

/** The schedule whose next run is paid first. */
export const soonestRun = (schedules: PayrollSchedule[]) =>
  schedules
    .filter((schedule) => schedule.next_run)
    .reduce<PayrollSchedule | null>(
      (soonest, schedule) =>
        !soonest || schedule.next_run!.pay_date < soonest.next_run!.pay_date ? schedule : soonest,
      null,
    );

/** Time left until the API's cut-off moment, or null once it has passed. */
export const cutOffCountdown = (cutOffAt: string, now: Date) => {
  const minutes = differenceInMinutes(parseISO(cutOffAt), now);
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
