import { describe, expect, it } from "vitest";
import { calendarMarks, calendarMonth } from "./calendar-marks";

describe("calendarMonth", () => {
  it("formats a 0-indexed month as the API's YYYY-MM", () => {
    expect(calendarMonth(2027, 0)).toBe("2027-01");
    expect(calendarMonth(2027, 11)).toBe("2027-12");
  });
});

describe("calendarMarks", () => {
  it("marks period starts and pay days that fall in the month only", () => {
    const periods = [
      { period_start: "2027-01-18", period_end: "2027-01-31", pay_date: "2027-02-02" },
      { period_start: "2027-02-01", period_end: "2027-02-14", pay_date: "2027-02-16" },
      { period_start: "2027-02-15", period_end: "2027-02-28", pay_date: "2027-03-02" },
    ];
    expect(calendarMarks(periods, 2027, 1)).toEqual({
      2: "pay-day",
      1: "cycle-start",
      16: "pay-day",
      15: "cycle-start",
    });
  });

  it("shows a day that is both a period start and a pay day as the pay day", () => {
    const periods = [
      { period_start: "2027-02-01", period_end: "2027-02-28", pay_date: "2027-03-01" },
      { period_start: "2027-03-01", period_end: "2027-03-31", pay_date: "2027-04-01" },
    ];
    expect(calendarMarks(periods, 2027, 2)).toEqual({ 1: "pay-day" });
  });
});
