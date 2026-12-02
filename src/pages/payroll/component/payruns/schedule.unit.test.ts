import { format } from "date-fns";
import { describe, expect, it } from "vitest";
import {
  createScheduleValues,
  scheduleProblem,
  toCreateScheduleRequest,
  upcomingPeriods,
  withScheduleChange,
  type ScheduleValues,
} from "./schedule";

const ymd = (date: Date) => format(date, "yyyy-MM-dd");

const asDates = (values: ScheduleValues, count: number) =>
  upcomingPeriods(values, count).map(({ start, end }) => [ymd(start), ymd(end)]);

const payDates = (values: ScheduleValues, count: number) =>
  upcomingPeriods(values, count).map(({ payDate }) => ymd(payDate));

/** A schedule starting on `periodStart`, with the pay date the form would default to. */
const schedule = (frequency: ScheduleValues["frequency"], periodStart: string) =>
  withScheduleChange(createScheduleValues(frequency), { periodStart });

describe("upcomingPeriods", () => {
  it("runs monthly periods back to back from a mid-month start", () => {
    expect(asDates(schedule("monthly", "2026-03-15"), 3)).toEqual([
      ["2026-03-15", "2026-04-14"],
      ["2026-04-15", "2026-05-14"],
      ["2026-05-15", "2026-06-14"],
    ]);
  });

  it("covers whole calendar months from a start on the 1st", () => {
    expect(asDates(schedule("monthly", "2026-01-01"), 2)).toEqual([
      ["2026-01-01", "2026-01-31"],
      ["2026-02-01", "2026-02-28"],
    ]);
  });

  it("keeps monthly periods on the first period's day after a short month, as the API does", () => {
    // Not Jan 31 -> Feb 28 -> Mar 28: each month is counted from the first start.
    expect(asDates(schedule("monthly", "2026-01-31"), 3)).toEqual([
      ["2026-01-31", "2026-02-27"],
      ["2026-02-28", "2026-03-30"],
      ["2026-03-31", "2026-04-29"],
    ]);
  });

  it("runs bi-weekly periods back to back", () => {
    expect(asDates(schedule("biweekly", "2026-03-01"), 2)).toEqual([
      ["2026-03-01", "2026-03-14"],
      ["2026-03-15", "2026-03-28"],
    ]);
  });

  it("splits semimonthly periods at the 15th and the month's end", () => {
    expect(asDates(schedule("semimonthly", "2026-01-16"), 3)).toEqual([
      ["2026-01-16", "2026-01-31"],
      ["2026-02-01", "2026-02-15"],
      ["2026-02-16", "2026-02-28"],
    ]);
  });

  it("pays later periods the same number of days after their end as the first", () => {
    const values = { ...schedule("semimonthly", "2026-01-16"), payDate: "2026-02-03" };

    expect(payDates(values, 3)).toEqual(["2026-02-03", "2026-02-18", "2026-03-03"]);
  });
});

describe("the default pay date", () => {
  it("is the day after the first period ends when that is a weekday", () => {
    // Period ends Thu 2026-12-31.
    expect(schedule("monthly", "2026-12-01").payDate).toBe("2027-01-01");
  });

  it("moves past a weekend to the Monday", () => {
    // Period ends Sat 2026-03-14.
    expect(schedule("biweekly", "2026-03-01").payDate).toBe("2026-03-16");
  });

  it("follows a change of frequency", () => {
    const monthly = schedule("monthly", "2026-03-01");
    const weekly = withScheduleChange(monthly, { frequency: "weekly" });

    // Period ends Sat 2026-03-07.
    expect(weekly.payDate).toBe("2026-03-09");
  });

  it("is kept when only the name changes", () => {
    const values = { ...schedule("monthly", "2026-03-01"), payDate: "2026-04-03" };

    expect(withScheduleChange(values, { name: "Staff" }).payDate).toBe("2026-04-03");
  });
});

describe("scheduleProblem", () => {
  it("accepts a schedule the API takes", () => {
    expect(scheduleProblem(schedule("semimonthly", "2026-01-01"))).toBeNull();
  });

  it("starts semimonthly periods only on the 1st or the 16th", () => {
    expect(scheduleProblem(schedule("semimonthly", "2026-01-10"))?.message).toMatch(/1st or the 16th/);
  });

  it("refuses a pay date on a weekend", () => {
    const values = { ...schedule("monthly", "2026-03-01"), payDate: "2026-04-04" };

    expect(scheduleProblem(values)?.message).toMatch(/weekday/);
  });

  it("refuses a pay date before the period starts", () => {
    const values = { ...schedule("monthly", "2026-03-02"), payDate: "2026-02-27" };

    expect(scheduleProblem(values)?.message).toMatch(/on or after/);
  });

  it("asks for a name, a period start and a pay date", () => {
    expect(scheduleProblem({ ...schedule("monthly", "2026-03-02"), name: " " })?.message).toMatch(/name/);
    expect(scheduleProblem(schedule("monthly", ""))?.message).toMatch(/period start/);
    expect(scheduleProblem({ ...schedule("monthly", "2026-03-02"), payDate: "" })?.message).toMatch(
      /pay date/,
    );
  });
});

describe("toCreateScheduleRequest", () => {
  it("sends the pay date the business picked", () => {
    const values = { ...schedule("semimonthly", "2026-01-16"), payDate: "2026-02-03" };

    expect(toCreateScheduleRequest(values, "acct_01")).toEqual({
      name: values.name,
      frequency: "semimonthly",
      first_period_start: "2026-01-16",
      first_pay_date: "2026-02-03",
      wallet_account_id: "acct_01",
    });
  });
});
