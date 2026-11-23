import { AxiosError, AxiosHeaders, type AxiosResponse } from "axios";
import { describe, expect, it } from "vitest";
import { makeHire, makeHireMetadata } from "@/test/factories/hire";
import type {
  CreateContractorHireRequest,
  CreateEmployeeHireRequest,
  Hire,
  HireCompensation,
} from "@/utils/lib/types/hiring.types";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import { getEmployeeCompanyFullSchema } from "@/utils/lib/form-validation/employee-company-validation";
import type { ContractorFullType } from "@/utils/lib/form-validation/contractor-validation";
import { getContractorFullSchema } from "@/utils/lib/form-validation/contractor-validation";
import * as employee from "./features/company-entity/employee-mappers";
import * as contractor from "./features/contractor/contractor-mappers";
import { initialValues as employeeDefaults } from "./features/company-entity/employee-defaults";
import { initialValues as contractorDefaults } from "./features/contractor/contractor-defaults";
import {
  applyHireFormErrors,
  contractorErrorField,
  employeeErrorField,
} from "./common/hire-form-errors";
import {
  getInvitationDialog,
  getInvitationOutcome,
} from "./features/contractor/import-invitations";
import {
  getContractorRatePeriod,
  getHireRateLabel,
} from "./common/hire-display";

// The hiring form rules, from building a request to restoring it from the
// saved hire. The option lists are narrowed so a value can be shown to be
// outside them (GBP, NG for an employee, XK for anyone).
const options = (values: string[]) =>
  values.map((key) => ({ key, label: key }));
const metadata = makeHireMetadata({
  supported_countries: options(["CA", "US"]),
  contractor_countries: options(["CA", "US", "NG"]),
  currencies: options(["CAD", "USD"]),
  pay_frequencies: options(["monthly", "weekly"]),
  compensation_types: options(["salary", "hourly"]),
  employment_types: options(["full_time"]),
  work_types: options(["physical"]),
  time_off_policy_types: options(["specific", "minimum_legal"]),
  engagement_types: options(["fixed_term", "ongoing", "project_based"]),
  contract_types: options(["fixed_rate", "pay_as_you_go"]),
  agreement_types: options(["rolla_standard", "upload"]),
  first_payment_types: options(["calculated", "full", "custom"]),
  coverage_options: options(["full_coverage", "limited_coverage"]),
  invoice_cycles: options(["last_day_of_month", "weekly"]),
  deduction_types: options(["health_insurance", "pension"]),
  allowance_types: options(["fixed", "additional"]),
  max_payment_due_days: 60,
  max_onboarding_documents: 5,
  uploads: {
    accepted_mime_types: ["application/pdf"],
    max_size_bytes: 5242880,
  },
});
const personal = {
  full_name: "Maya Chen",
  email: "maya@example.com",
  phone: "+14035550147",
  country: "CA",
  state: "AB",
  job_title: "Designer",
  start_date: "2026-11-01",
};
const employeeForm = (
  values: Partial<EmployeeCompanyFullType>,
): EmployeeCompanyFullType => ({ ...employeeDefaults, ...personal, ...values });
const contractorForm = (
  values: Partial<ContractorFullType>,
): ContractorFullType => ({ ...contractorDefaults, ...personal, ...values });

// A request's compensation as the saved hire carries it. Fields the request
// has no say in (an employee's contract type, say) are left empty.
const savedCompensation = (
  sent: Partial<HireCompensation>,
): HireCompensation => ({
  ...makeHire().compensation!,
  type: null,
  contract_type: null,
  payment_terms: null,
  ...sent,
});
// The hire the API returns for a request: its fields saved, with no
// documents attached.
function savedHire(
  { compensation, ...fields }:
    | CreateEmployeeHireRequest
    | CreateContractorHireRequest,
  overrides: Partial<Hire> = {},
) {
  return makeHire({
    ...fields,
    compensation: savedCompensation(compensation),
    documents: [],
    onboarding_documents: [],
    ...overrides,
  });
}

const hasIssue = (
  result: { error?: { issues: { path: PropertyKey[] }[] } },
  field: string,
) => result.error?.issues.some((issue) => issue.path[0] === field) ?? false;

describe("employee requests", () => {
  it("keep pay type, precision, deductions, leave, dental and allowance dates", () => {
    const data = employeeForm({
      compensation_type: "hourly",
      annual_salary: "1,200.1234",
      sick_leave: "0",
      annual_leave: "20",
      personal_leave: "5",
      maternity_leave: "90",
      paternity_leave: "30",
      parental_leave: "30",
      termination_notice: "0",
      probation_period: "0",
      dental_benefit_code: "3",
      additional_allowances: [
        {
          name: "Travel",
          amount: "200.1250",
          effective_on: "2026-12-01",
          unassign_on: "2026-12-31",
        },
      ],
      deductions: [
        {
          category: "health_insurance",
          type: "Family",
          description: "Health plan",
          provider: "Alliance",
          employee: { calculation: "fixed", amount: "80" },
          company: { calculation: "fixed", amount: "160" },
        },
      ],
    });
    const payload = employee.buildPayload(data, "rolla", []);
    expect(payload.employment_entity).toBe("rolla");
    expect(payload.compensation.type).toBe("hourly");
    expect(payload.compensation.amount).toBe("1200.1234");
    expect(payload.compensation.time_off?.sick_leave_days).toBe(0);
    expect(payload.compensation.time_off?.paternity_leave_days).toBe(30);
    expect(payload.compensation.t4_dental_code).toBe(3);
    expect(payload.compensation.allowances?.[0].effective_date).toBe(
      "2026-12-01",
    );
    expect(payload.compensation.allowances?.[0].end_date).toBe("2026-12-31");
    expect(payload.compensation.deductions?.[0]).toEqual({
      type: "health_insurance",
      name: "Health plan",
      provider: "Alliance",
      plan: "Family",
      employee_amount: "80",
      employer_amount: "160",
      effective_date: null,
      end_date: null,
    });

    const restored = employee.mapHireToFormValues(
      savedHire(payload, { working_days: ["monday"], state_province: "AB" }),
    );
    expect(restored.state).toBe("AB");
    expect(restored.compensation_type).toBe("hourly");
    expect(restored.sick_leave).toBe("0");
    expect(restored.termination_notice).toBe("0");
    expect(restored.probation_period).toBe("0");
    expect(restored.additional_allowances?.[0].unassign_on).toBe("2026-12-31");
    expect(restored.deductions?.[0].employee?.amount).toBe("80");
  });

  it("send allowances in the documented fields and restore their fixed or additional type", () => {
    const data = employeeForm({
      annual_salary: "120000",
      pay_frequency: "weekly",
      fixed_allowances: [
        {
          name: "Transport",
          amount: "200",
          frequency: "weekly",
          allowance_type: "fixed",
          currency: "CAD",
        },
      ],
      additional_allowances: [
        {
          name: "Bonus",
          amount: "50.1250",
          frequency: "weekly",
          allowance_type: "additional",
          currency: "CAD",
          effective_on: "2026-11-01",
          unassign_on: "2026-12-01",
        },
      ],
    });
    const payload = employee.buildPayload(data, "business", []);
    expect(payload.compensation.allowances).toEqual([
      {
        type: "fixed",
        name: "Transport",
        amount: "200",
        frequency: "weekly",
        effective_date: null,
        end_date: null,
      },
      {
        type: "additional",
        name: "Bonus",
        amount: "50.1250",
        frequency: "weekly",
        effective_date: "2026-11-01",
        end_date: "2026-12-01",
      },
    ]);
    const restored = employee.mapHireToFormValues(savedHire(payload));
    expect(restored.fixed_allowances?.[0].allowance_type).toBe("fixed");
    expect(restored.additional_allowances?.[0].allowance_type).toBe(
      "additional",
    );

    const schema = getEmployeeCompanyFullSchema(metadata);
    expect(schema.safeParse(data).success).toBe(true);
    const transport = data.fixed_allowances![0];
    for (const invalid of [
      { ...transport, allowance_type: "Commission" },
      { ...transport, amount: "" },
    ])
      expect(
        schema.safeParse({ ...data, fixed_allowances: [invalid] }).success,
      ).toBe(false);
    expect(
      getEmployeeCompanyFullSchema({
        ...metadata,
        allowance_types: options(["additional"]),
      }).safeParse(data).success,
    ).toBe(false);
  });

  it("require an enabled bonus amount and keep four-decimal hourly pay and bonus", () => {
    const data = employeeForm({
      compensation_type: "hourly",
      annual_salary: "45.1234",
      sign_up_bonus_enabled: true,
      sign_up_bonus_amount: "",
    });
    const schema = getEmployeeCompanyFullSchema(metadata);
    expect(hasIssue(schema.safeParse(data), "sign_up_bonus_amount")).toBe(true);

    const valid = { ...data, sign_up_bonus_amount: "250.1234" };
    expect(schema.safeParse(valid).success).toBe(true);
    const { compensation } = employee.buildPayload(valid, "business", []);
    expect(compensation.type).toBe("hourly");
    expect(compensation.amount).toBe("45.1234");
    expect(compensation.signup_bonus).toBe("250.1234");
    expect(
      employee.buildPayload(
        { ...valid, sign_up_bonus_enabled: false },
        "business",
        [],
      ).compensation.signup_bonus,
    ).toBeNull();
  });

  it("reject unsupported pay types and decimal deduction conversions", () => {
    const data = employeeForm({
      annual_salary: "120000",
      deductions: [
        {
          category: "pension",
          type: "",
          description: "Pension",
          employee: { calculation: "percentage", amount: "5" },
        },
      ],
    });
    const schema = getEmployeeCompanyFullSchema(metadata);
    expect(schema.safeParse({ ...data, deductions: [] }).success).toBe(true);
    expect(schema.safeParse(data).success).toBe(false);
    expect(
      schema.safeParse({
        ...data,
        deductions: [],
        compensation_type: "commissions_only",
      }).success,
    ).toBe(false);
  });

  it("accept saved document references without uploading their files again", () => {
    const data = employeeForm({
      annual_salary: "120000",
      documents: [
        {
          name: "NDA",
          type: "file",
          file_key: "business-hires/business/onboarding-documents/nda.pdf",
          file_name: "nda.pdf",
          content_type: "application/pdf",
          size_bytes: 204800,
          action_required: "upload_signed_copy",
        },
      ],
    });
    expect(getEmployeeCompanyFullSchema(metadata).safeParse(data).success).toBe(
      true,
    );
  });
});

describe("contractor requests", () => {
  it("restore a business contractor's engagement, agreement and pay-as-you-go terms", () => {
    const data = contractorForm({
      business_name: "Northstar Design",
      nationality: "CA",
      engagement_type: "project_based",
      project_name: "Website",
      expected_completion_date: "2027-01-31",
      notice_period: "0 Days",
      payment_contract_type: "pay_as_you_go",
      pay_rate: "2,500.1234",
      invoice_cycle: "weekly",
      payment_due: "60",
      agreement_type: "standard",
      contract_name: "Design services",
      special_clause: "Deliver source files",
      coverage: "limited",
      client_can_submit_work: false,
      contractor_can_submit_work: true,
    });
    const payload = contractor.buildPayload(data, [], "business");
    expect(payload.business_name).toBe("Northstar Design");
    expect(payload.engagement_type).toBe("project_based");
    expect(payload.compensation.termination_notice_days).toBe(0);
    expect(payload.agreement_type).toBe("rolla_standard");
    expect(payload.coverage_option).toBe("limited_coverage");
    expect(payload.compensation.contract_type).toBe("pay_as_you_go");
    expect(payload.compensation.amount).toBe("2500.1234");
    expect(payload.compensation.payment_terms?.payment_due_days).toBe(60);
    expect(payload.compensation.payment_terms?.first_payment_type).toBeNull();
    expect(payload.compensation.payment_terms?.work_submitters).toEqual([
      "contractor",
    ]);
    expect("rate_type" in payload.compensation).toBe(false);

    const restored = contractor.mapHireToFormValues(
      savedHire(payload, {
        contractor: {
          type: "business",
          business_name: payload.business_name ?? null,
        },
        engagement: {
          type: payload.engagement_type,
          project_name: payload.project_name ?? null,
          expected_completion_date: payload.expected_completion_date ?? null,
          notice_days: payload.compensation.termination_notice_days ?? null,
        },
        agreement: {
          type: payload.agreement_type,
          contract_name: payload.contract_name ?? null,
          special_clause: payload.special_clause ?? null,
          document: null,
          pdf_available: false,
        },
        working_days: ["tuesday", "thursday"],
      }),
    );
    expect(restored.business_name).toBe("Northstar Design");
    expect(restored.engagement_type).toBe("project_based");
    expect(restored.project_name).toBe("Website");
    expect(restored.payment_contract_type).toBe("pay_as_you_go");
    expect(restored.invoice_cycle).toBe("weekly");
    expect(restored.payment_due).toBe("60");
    expect(restored.client_can_submit_work).toBe(false);
    expect(restored.special_clause).toBe("Deliver source files");
    expect(
      contractor.buildDraftPayload(restored, [], "business").working_days,
    ).toEqual(["tuesday", "thursday"]);
  });

  it("restore and save no working days for a draft saved without any", () => {
    const restored = contractor.mapHireToFormValues(
      makeHire({
        worker_type: "contractor",
        working_days: [],
        documents: [],
        onboarding_documents: [],
      }),
    );
    expect(restored.working_days).toBeUndefined();
    expect(restored.scheduled_working_days).toBeUndefined();
    expect(
      contractor.buildDraftPayload(restored, [], "individual").working_days,
    ).toBeUndefined();
  });

  it("need no project fields when ongoing, and a country and name for a business", () => {
    const data = contractorForm({
      business_name: "Design Studio",
      engagement_type: "ongoing",
      pay_rate: "1000",
      payment_contract_type: "fixed",
      agreement_type: "standard",
    });
    const schema = getContractorFullSchema("business", metadata);
    expect(schema.safeParse(data).success).toBe(true);
    const missing = schema.safeParse({ ...data, business_name: "", country: "" });
    expect(hasIssue(missing, "business_name")).toBe(true);
    expect(hasIssue(missing, "country")).toBe(true);
  });

  it("refuse options and payment terms the metadata does not allow, without blocking a draft", () => {
    const result = getContractorFullSchema("individual", metadata).safeParse(
      contractorForm({
        engagement_type: "ongoing",
        pay_rate: "1000",
        payment_contract_type: "fixed",
        agreement_type: "standard",
        payment_due: "61",
        pay_rate_currency: "GBP",
      }),
    );
    expect(hasIssue(result, "payment_due")).toBe(true);
    expect(hasIssue(result, "pay_rate_currency")).toBe(true);

    const draft = contractor.buildDraftPayload(
      contractorDefaults,
      [],
      "individual",
    );
    expect(draft.full_name).toBeUndefined();
    expect(draft.compensation?.amount).toBeUndefined();
    expect(draft.compensation?.contract_type).toBeUndefined();
  });
});

describe("work countries", () => {
  it("allow contractors in any contractor country and employees only in a supported one", () => {
    const contractorSchema = getContractorFullSchema("individual", metadata);
    const contractorData = contractorForm({
      engagement_type: "ongoing",
      pay_rate: "1000",
      payment_contract_type: "fixed",
      agreement_type: "standard",
    });
    expect(
      hasIssue(contractorSchema.safeParse({ ...contractorData, country: "NG" }), "country"),
    ).toBe(false);
    expect(
      hasIssue(contractorSchema.safeParse({ ...contractorData, country: "XK" }), "country"),
    ).toBe(true);

    const employeeSchema = getEmployeeCompanyFullSchema(metadata);
    const employeeData = employeeForm({ annual_salary: "120000" });
    expect(
      hasIssue(employeeSchema.safeParse({ ...employeeData, country: "US" }), "country"),
    ).toBe(false);
    expect(
      hasIssue(employeeSchema.safeParse({ ...employeeData, country: "NG" }), "country"),
    ).toBe(true);
  });
});

describe("import invitations", () => {
  it("count everyone invited once across retries", () => {
    const first = getInvitationOutcome({
      sent: 8,
      skipped_draft: 1,
      skipped_invited: 0,
      failed: ["hire_09", "hire_10"],
    });
    expect(first.invited).toBe(8);
    expect(getInvitationDialog(first)).toBe("uploaded");
    const retry = getInvitationOutcome({
      sent: 2,
      skipped_draft: 1,
      skipped_invited: 8,
      failed: [],
    });
    expect(retry.invited).toBe(10);
    expect(getInvitationDialog(retry)).toBe("invited");
    const lostResponse = getInvitationOutcome({
      sent: 0,
      skipped_draft: 0,
      skipped_invited: 8,
      failed: [],
    });
    expect(lostResponse.invited).toBe(8);
    expect(getInvitationDialog(lostResponse)).toBe("invited");
  });

  it("fall back to hire statuses when invitations are null", () => {
    expect(
      getInvitationOutcome(null, [
        makeHire({ status: "submitted" }),
        makeHire({ status: "draft" }),
      ]),
    ).toEqual({ invited: 0, needsFinishing: 1, failed: [] });
    const repeatCommit = getInvitationOutcome(null, [
      makeHire({ status: "invited" }),
      makeHire({ status: "onboarding" }),
    ]);
    expect(repeatCommit.invited).toBe(2);
    expect(getInvitationDialog(repeatCommit)).toBe("invited");
    expect(getInvitationDialog(getInvitationOutcome(null))).toBeUndefined();
  });
});

describe("pay rate labels", () => {
  it("are per hour for pay-as-you-go and follow the pay frequency for fixed rates", () => {
    expect(getContractorRatePeriod("pay_as_you_go", "biweekly")).toBe("hour");
    expect(getContractorRatePeriod("fixed_rate", "biweekly")).toBe("two weeks");
    expect(getContractorRatePeriod("fixed_rate", "monthly")).toBe("month");
    expect(getContractorRatePeriod("fixed_rate", null)).toBe("pay period");
    expect(
      getHireRateLabel("contractor", { contract_type: "pay_as_you_go" }),
    ).toBe("Pay Rate per hour");
    expect(
      getHireRateLabel("employee", { type: "salary", pay_frequency: "monthly" }),
    ).toBe("Annual Salary");
    expect(getHireRateLabel("employee", { type: "hourly" })).toBe("Hourly Rate");
  });
});

describe("API field errors", () => {
  it("map back to renamed form fields and the right allowance row", () => {
    expect(employeeErrorField("compensation.allowances.2.amount", 2)).toBe(
      "additional_allowances.0.amount",
    );
    expect(
      employeeErrorField("compensation.deductions.0.employee_amount", 0),
    ).toBe("deductions.0.employee.amount");
    expect(
      contractorErrorField("compensation.payment_terms.payment_due_days"),
    ).toBe("payment_due");

    const response = {
      status: 422,
      statusText: "Unprocessable Entity",
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: {
        data: {
          errors: {
            "compensation.amount": "Invalid amount",
            unknown_field: "Unsupported field",
          },
        },
      },
    } as AxiosResponse;
    const placed: string[] = [];
    applyHireFormErrors(
      new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, null, response),
      (field) => placed.push(field),
      contractorErrorField,
    );
    expect(placed).toEqual(["pay_rate", "root.server"]);
  });
});
