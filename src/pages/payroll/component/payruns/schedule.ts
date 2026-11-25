import { addDays, addMonths, endOfMonth, format, isValid, parseISO, subDays } from "date-fns";
import type {
  CreateScheduleRequest,
  PayrollFrequency,
} from "@/utils/lib/types/payroll.types";
import { monthlyStartOptions, payPeriodStartDayOptions } from "./data";

export type ScheduleFrequency = "Weekly" | "Bi-weekly" | "Monthly";

const API_FREQUENCY: Record<ScheduleFrequency, PayrollFrequency> = {
  Weekly: "weekly",
  "Bi-weekly": "biweekly",
  Monthly: "monthly",
};

/** The form frequency for an API pay frequency the form offers, else undefined. */
export const scheduleFrequencyFor = (frequency: string | null | undefined) =>
  (Object.keys(API_FREQUENCY) as ScheduleFrequency[]).find(
    (key) => API_FREQUENCY[key] === frequency,
  );

const isoDate = (date: Date) => format(date, "yyyy-MM-dd");

export interface ScheduleValues {
  name: string;
  frequency: ScheduleFrequency;
  /** Weekday for weekly / bi-weekly schedules, day of month for monthly ones. */
  periodStartsOn: string;
  /** First pay period start, as an ISO date (yyyy-MM-dd). */
  periodStart: string;
}

export interface SchedulePeriod {
  start: Date;
  end: Date;
  payDate: Date;
}

/** Days between the end of a pay period and its payment date. */
export const PAY_DELAY_DAYS = 2;

/** Days before the first payment date by which the wallet must be funded. */
const FUNDING_LEAD_DAYS = 5;

const PERIOD_LENGTH_DAYS: Record<Exclude<ScheduleFrequency, "Monthly">, number> = {
  Weekly: 7,
  "Bi-weekly": 14,
};

export const defaultPeriodStartsOn = (frequency: ScheduleFrequency) =>
  frequency === "Monthly"
    ? monthlyStartOptions[0].value
    : payPeriodStartDayOptions[0].value;

export const createScheduleValues = (
  frequency: ScheduleFrequency = "Bi-weekly",
): ScheduleValues => ({
  name: frequency === "Monthly" ? "Monthly Schedule" : "Bi-Weekly Schedule",
  frequency,
  periodStartsOn: defaultPeriodStartsOn(frequency),
  periodStart: isoDate(new Date()),
});

export const isScheduleValid = (values: ScheduleValues) =>
  values.name.trim() !== "" && isValid(parseISO(values.periodStart));

const periodEnd = (start: Date, frequency: ScheduleFrequency) =>
  frequency === "Monthly"
    ? endOfMonth(start)
    : addDays(start, PERIOD_LENGTH_DAYS[frequency] - 1);

const nextPeriodStart = (start: Date, frequency: ScheduleFrequency) =>
  frequency === "Monthly"
    ? addMonths(start, 1)
    : addDays(start, PERIOD_LENGTH_DAYS[frequency]);

/** The first `count` pay periods the schedule produces. */
export const upcomingPeriods = (values: ScheduleValues, count: number): SchedulePeriod[] => {
  let start = parseISO(values.periodStart);
  if (!isValid(start)) return [];

  return Array.from({ length: count }, () => {
    const end = periodEnd(start, values.frequency);
    const period = { start, end, payDate: addDays(end, PAY_DELAY_DAYS) };
    start = nextPeriodStart(start, values.frequency);
    return period;
  });
};

export const fundingDeadline = (firstPayDate: Date) =>
  subDays(firstPayDate, FUNDING_LEAD_DAYS);

/** The first payment date, as the API's yyyy-MM-dd. Undefined until the period start is valid. */
export const firstPayDate = (values: ScheduleValues) => {
  const [first] = upcomingPeriods(values, 1);
  return first && isoDate(first.payDate);
};

/**
 * POST /payroll/schedules body. `pay_period_start_day` is left out so the API
 * takes it from the period start date, which is what the preview shows.
 */
export const toCreateScheduleRequest = (
  values: ScheduleValues,
  payDate: string,
  walletAccountId?: string,
): CreateScheduleRequest => ({
  name: values.name.trim(),
  frequency: API_FREQUENCY[values.frequency],
  first_period_start: values.periodStart,
  first_pay_date: payDate,
  wallet_account_id: walletAccountId,
});
