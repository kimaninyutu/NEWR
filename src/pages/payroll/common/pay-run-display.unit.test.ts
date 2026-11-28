import { describe, expect, it } from "vitest";
import { runCycle, shortDate } from "./pay-run-display";

describe("shortDate and runCycle", () => {
  it("show dates day first with a two-digit year", () => {
    expect(shortDate("2027-02-28")).toBe("28/02/27");
    expect(runCycle({ period_start: "2027-02-01", period_end: "2027-02-28" })).toBe(
      "01/02/27 - 28/02/27",
    );
  });
});
