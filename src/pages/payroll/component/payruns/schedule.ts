import { addDays, addMonths, isValid, parseISO, subDays } from "date-fns";
import { monthlyStartOptions, payPeriodStartDayOptions } from "./data";

export type ScheduleFrequency = "Weekly" | "Bi-weekly" | "Monthly";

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
  periodStart: "2026-03-01",
});

export const isScheduleValid = (values: ScheduleValues) =>
  values.name.trim() !== "" && isValid(parseISO(values.periodStart));

const nextPeriodStart = (start: Date, frequency: ScheduleFrequency) =>
  frequency === "Monthly"
    ? addMonths(start, 1)
    : addDays(start, PERIOD_LENGTH_DAYS[frequency]);

/** A period ends the day before the next one starts, so periods never leave a gap. */
const periodEnd = (start: Date, frequency: ScheduleFrequency) =>
  subDays(nextPeriodStart(start, frequency), 1);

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
