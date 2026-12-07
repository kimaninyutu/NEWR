import { describe, expect, it } from "vitest";
import {
  getContractorFullSchema,
  type ContractorFullType,
} from "@/utils/lib/form-validation/contractor-validation";
import { initialValues } from "./contractor-defaults";
import { buildDraftPayload } from "./contractor-mappers";

const baseForm = (
  overrides: Partial<ContractorFullType> = {},
): ContractorFullType => ({
  ...initialValues,
  full_name: "Ada Lovelace",
  email: "ada@example.com",
  phone: "+14165551234",
  country: "CA",
  job_title: "Engineer",
  start_date: "2026-12-01",
  end_date: "2027-12-01",
  agreement_type: "standard",
  payment_contract_type: "fixed" as const,
  pay_rate: "100",
  pay_rate_currency: "CAD",
  pay_frequency: "monthly" as const,
  ...overrides,
});

describe("contractor custom working days", () => {
  it("requires at least one day when Custom is selected", () => {
    const result = getContractorFullSchema("individual").safeParse(
      baseForm({ working_days: "custom", scheduled_working_days: [] }),
    );

    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.error.issues).toContainEqual(
        expect.objectContaining({
          path: ["scheduled_working_days"],
          message: "Select at least one working day",
        }),
      );
  });

  it("accepts custom days and maps them to the hire payload", () => {
    const form = baseForm({
      working_days: "custom",
      scheduled_working_days: ["monday", "thursday"],
    });
    expect(getContractorFullSchema("individual").safeParse(form).success).toBe(
      true,
    );

    expect(
      buildDraftPayload(form, [], "individual").working_days,
    ).toEqual(["monday", "thursday"]);
  });

  it("ignores stale custom days when a preset is selected", () => {
    const payload = buildDraftPayload(
      baseForm({
        working_days: "weekdays",
        scheduled_working_days: ["saturday"],
      }),
      [],
      "individual",
    );

    expect(payload.working_days).toEqual([
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
    ]);
  });
});
