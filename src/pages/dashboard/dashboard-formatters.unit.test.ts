import { describe, expect, it } from "vitest";
import { formatDaysUntil } from "./dashboard-formatters";

describe("formatDaysUntil", () => {
  const today = new Date(2027, 1, 23);

  it("counts calendar days to the pay date", () => {
    expect(formatDaysUntil("2027-02-28", today)).toBe("5 Days");
    expect(formatDaysUntil("2027-02-24", today)).toBe("1 Day");
  });

  it("says Today on the pay date and Overdue after it", () => {
    expect(formatDaysUntil("2027-02-23", today)).toBe("Today");
    expect(formatDaysUntil("2027-02-20", today)).toBe("Overdue");
  });
});
