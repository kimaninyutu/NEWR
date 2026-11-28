import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  format,
  isValid,
  isWeekend,
  parseISO,
  startOfMonth,
  subDays,
} from "date-fns";
import type { CreateScheduleRequest, PayrollFrequency } from "@/utils/lib/types/payroll.types";
import { frequencyLabel } from "./schedule-view";

const PAYROLL_FREQUENCIES: readonly string[] = [
  "weekly",
  "biweekly",
  "semimonthly",
  "monthly",
] satisfies PayrollFrequency[];

export const isPayrollFrequency = (value: string | null | undefined): value is PayrollFrequency =>
  value != null && PAYROLL_FREQUENCIES.includes(value);

const isoDate = (date: Date) => format(date, "yyyy-MM-dd");

export interface ScheduleValues {
  name: string;
  frequency: PayrollFrequency;
  /** First pay period start, as an ISO date (yyyy-MM-dd). */
  periodStart: string;
  /** First payment date, as an ISO date; the business picks it. */
  payDate: string;
}

export interface SchedulePeriod {
  start: Date;
  end: Date;
  payDate: Date;
}

/** Semimonthly periods start on these days of the month. */
const SEMIMONTHLY_DAYS = [1, 16];

/**
 * The start of the schedule's `index`th period. Every period is counted from
 * the first one, as the API derives them: weekly +7, biweekly +14,
 * semimonthly halves, monthly the same day (clamped to the month's length).
 */
const periodStartAt = (first: Date, frequency: PayrollFrequency, index: number) => {
  switch (frequency) {
    case "weekly":
      return addDays(first, 7 * index);
    case "biweekly":
      return addDays(first, 14 * index);
    case "monthly":
      return addMonths(first, index);
    case "semimonthly": {
      const half = (first.getDate() === SEMIMONTHLY_DAYS[1] ? 1 : 0) + index;
      const month = addMonths(startOfMonth(first), Math.floor(half / 2));
      return addDays(month, SEMIMONTHLY_DAYS[half % 2] - 1);
    }
  }
};

/** A period ends the day before the next one starts, so periods never leave a gap. */
const periodEndAt = (first: Date, frequency: PayrollFrequency, index: number) =>
  subDays(periodStartAt(first, frequency, index + 1), 1);

const parseDate = (value: string) => {
  const date = parseISO(value);
  return isValid(date) ? date : null;
};

/** The first weekday after the first period ends: the pay date the form suggests. */
const suggestedPayDate = (frequency: PayrollFrequency, periodStart: string) => {
  const start = parseDate(periodStart);
  if (!start) return "";
  let payDate = addDays(periodEndAt(start, frequency, 0), 1);
  while (isWeekend(payDate)) payDate = addDays(payDate, 1);
  return isoDate(payDate);
};

/** The first day semimonthly periods can start on, on or after `today`. */
const nextSemimonthlyStart = (today: Date) => {
  const day = today.getDate();
  if (SEMIMONTHLY_DAYS.includes(day)) return today;
  const month = startOfMonth(today);
  return day < SEMIMONTHLY_DAYS[1]
    ? addDays(month, SEMIMONTHLY_DAYS[1] - 1)
    : addMonths(month, 1);
};

export const createScheduleValues = (
  frequency: PayrollFrequency = "biweekly",
  today = new Date(),
): ScheduleValues => {
  const periodStart = isoDate(frequency === "semimonthly" ? nextSemimonthlyStart(today) : today);
  return {
    name: `${frequencyLabel(frequency)} Schedule`,
    frequency,
    periodStart,
    payDate: suggestedPayDate(frequency, periodStart),
  };
};

/**
 * The values after a change. A new frequency or period start moves the pay
 * date back to the suggested one, since the old date was picked for another
 * period.
 */
export const withScheduleChange = (
  values: ScheduleValues,
  change: Partial<ScheduleValues>,
): ScheduleValues => {
  const next = { ...values, ...change };
  const periodChanged = "frequency" in change || "periodStart" in change;
  return periodChanged && !("payDate" in change)
    ? { ...next, payDate: suggestedPayDate(next.frequency, next.periodStart) }
    : next;
};

export interface ScheduleProblem {
  field: keyof ScheduleValues;
  message: string;
}

const problemWith = (field: keyof ScheduleValues, message: string): ScheduleProblem => ({
  field,
  message,
});

/** Why the API would refuse the schedule, and which field to fix; null when it can be saved. */
export const scheduleProblem = (values: ScheduleValues): ScheduleProblem | null => {
  if (!values.name.trim()) return problemWith("name", "Enter a schedule name.");
  const start = parseDate(values.periodStart);
  if (!start) return problemWith("periodStart", "Pick the pay period start.");
  if (values.frequency === "semimonthly" && !SEMIMONTHLY_DAYS.includes(start.getDate()))
    return problemWith(
      "periodStart",
      "Semimonthly pay periods start on the 1st or the 16th of the month.",
    );
  const payDate = parseDate(values.payDate);
  if (!payDate) return problemWith("payDate", "Pick the pay date.");
  if (isWeekend(payDate)) return problemWith("payDate", "Pick a pay date on a weekday.");
  if (payDate < start)
    return problemWith("payDate", "The pay date must be on or after the pay period start.");
  return null;
};

export const isScheduleValid = (values: ScheduleValues) => scheduleProblem(values) === null;

/**
 * The first `count` pay periods the schedule produces. Each is paid the same
 * number of days after its end as the first, as the API pays them.
 */
export const upcomingPeriods = (values: ScheduleValues, count: number): SchedulePeriod[] => {
  const first = parseDate(values.periodStart);
  const firstPayDate = parseDate(values.payDate);
  if (!first || !firstPayDate) return [];
  const payDelay = differenceInCalendarDays(firstPayDate, periodEndAt(first, values.frequency, 0));

  return Array.from({ length: count }, (_, index) => {
    const end = periodEndAt(first, values.frequency, index);
    return {
      start: periodStartAt(first, values.frequency, index),
      end,
      payDate: addDays(end, payDelay),
    };
  });
};

/**
 * POST /payroll/schedules body. `pay_period_start_day` is left out so the API
 * takes it from the period start date, which is what the preview shows.
 */
export const toCreateScheduleRequest = (
  values: ScheduleValues,
  walletAccountId?: string,
): CreateScheduleRequest => ({
  name: values.name.trim(),
  frequency: values.frequency,
  first_period_start: values.periodStart,
  first_pay_date: values.payDate,
  wallet_account_id: walletAccountId,
});
