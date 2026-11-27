import { format } from "date-fns";
import { describe, expect, it } from "vitest";
import { createScheduleValues, upcomingPeriods } from "./schedule";

const asDates = (values: Parameters<typeof upcomingPeriods>[0], count: number) =>
  upcomingPeriods(values, count).map(({ start, end }) => [
    format(start, "yyyy-MM-dd"),
    format(end, "yyyy-MM-dd"),
  ]);

describe("upcomingPeriods", () => {
  it("runs monthly periods back to back from a mid-month start", () => {
    const values = { ...createScheduleValues("Monthly"), periodStart: "2026-03-15" };

    expect(asDates(values, 3)).toEqual([
      ["2026-03-15", "2026-04-14"],
      ["2026-04-15", "2026-05-14"],
      ["2026-05-15", "2026-06-14"],
    ]);
  });

  it("covers whole calendar months from a start on the 1st", () => {
    const values = { ...createScheduleValues("Monthly"), periodStart: "2026-01-01" };

    expect(asDates(values, 2)).toEqual([
      ["2026-01-01", "2026-01-31"],
      ["2026-02-01", "2026-02-28"],
    ]);
  });

  it("runs bi-weekly periods back to back", () => {
    const values = { ...createScheduleValues("Bi-weekly"), periodStart: "2026-03-01" };

    expect(asDates(values, 2)).toEqual([
      ["2026-03-01", "2026-03-14"],
      ["2026-03-15", "2026-03-28"],
    ]);
  });
});
