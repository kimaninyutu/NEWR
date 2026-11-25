import type { PayrollCalendarPeriod } from "@/utils/lib/types/payroll.types";
import type { PayRunCalendarMark } from "../data";

/** "2027-02" for a year and 0-indexed month, as the calendar endpoint takes it. */
export const calendarMonth = (year: number, month: number) =>
  `${year}-${String(month + 1).padStart(2, "0")}`;

/**
 * Day-of-month marks for one month: each period's start is a Pay Cycle Start
 * and its pay date a Pay Day. A day that is both shows as Pay Day.
 */
export const calendarMarks = (
  periods: PayrollCalendarPeriod[],
  year: number,
  month: number,
): Record<number, PayRunCalendarMark> => {
  const prefix = `${calendarMonth(year, month)}-`;
  const marks: Record<number, PayRunCalendarMark> = {};
  const mark = (date: string, kind: PayRunCalendarMark) => {
    if (date.startsWith(prefix)) marks[Number(date.slice(prefix.length))] = kind;
  };
  periods.forEach(({ period_start }) => mark(period_start, "cycle-start"));
  periods.forEach(({ pay_date }) => mark(pay_date, "pay-day"));
  return marks;
};
