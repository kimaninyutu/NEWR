import { describe, expect, it } from "vitest";
import { calendarCells } from "./calendar-cells";

describe("calendarCells", () => {
  it("puts the 1st under its real weekday, with the previous month's days before it", () => {
    // March 1, 2026 is a Sunday: six days of February fill Monday to Saturday.
    const cells = calendarCells(2026, 2);

    expect(cells.slice(0, 7)).toEqual([
      { day: 23, inMonth: false },
      { day: 24, inMonth: false },
      { day: 25, inMonth: false },
      { day: 26, inMonth: false },
      { day: 27, inMonth: false },
      { day: 28, inMonth: false },
      { day: 1, inMonth: true },
    ]);
  });

  it("starts on the 1st when the month begins on a Monday", () => {
    // June 1, 2026 is a Monday.
    expect(calendarCells(2026, 5)[0]).toEqual({ day: 1, inMonth: true });
  });

  it("fills whole weeks, spilling into the next month", () => {
    const cells = calendarCells(2026, 2);

    expect(cells).toHaveLength(42);
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(31);
    expect(cells.at(-1)).toEqual({ day: 5, inMonth: false });
  });
});
