import { describe, expect, it } from "vitest";
import { statusLabel } from "./use-status-labels";

describe("statusLabel", () => {
  const options = [
    { value: "scheduled", label: "Scheduled" },
    { value: "partially_failed", label: "Partially Failed" },
  ];

  it("names a status as the payroll metadata does", () => {
    expect(statusLabel(options, "scheduled")).toBe("Scheduled");
    expect(statusLabel(options, "partially_failed")).toBe("Partially Failed");
  });

  it("spells out the status itself until the metadata has loaded, or if it lacks it", () => {
    expect(statusLabel([], "partially_failed")).toBe("Partially failed");
    expect(statusLabel(options, "cancelled")).toBe("Cancelled");
  });
});
