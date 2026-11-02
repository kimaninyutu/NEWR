import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { existsSync } from "node:fs";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/"))
      return nextResolve(
        new URL(`../../${specifier.slice(2)}.ts`, import.meta.url).href,
        context,
      );
    if (
      specifier.startsWith(".") &&
      context.parentURL &&
      !/\.[cm]?[jt]sx?$/.test(specifier)
    ) {
      const url = new URL(`${specifier}.ts`, context.parentURL);
      if (existsSync(url)) return nextResolve(url.href, context);
    }
    return nextResolve(specifier, context);
  },
});

const employee = await import("./features/company-entity/employee-mappers.ts");
const contractor = await import("./features/contractor/contractor-mappers.ts");
const { initialValues: employeeDefaults } =
  await import("./features/company-entity/employee-defaults.ts");
const { initialValues: contractorDefaults } =
  await import("./features/contractor/contractor-defaults.ts");
const { getEmployeeCompanyFullSchema } =
  await import("../../utils/lib/form-validation/employee-company-validation.ts");
const { getContractorFullSchema } =
  await import("../../utils/lib/form-validation/contractor-validation.ts");
const { employeeErrorField, contractorErrorField, applyHireFormErrors } =
  await import("./common/hire-form-errors.ts");
const { getInvitationOutcome, getInvitationDialog } =
  await import("./features/contractor/import-invitations.ts");
const { getContractorRatePeriod, getHireRateLabel } =
  await import("./common/hire-display.ts");
const options = (values) => values.map((key) => ({ key, label: key }));
const metadata = {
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
};
const personal = {
  full_name: "Maya Chen",
  email: "maya@example.com",
  phone: "+14035550147",
  country: "CA",
  state: "AB",
  job_title: "Designer",
  start_date: "2026-11-01",
};

test("employee requests retain pay type, precision, deductions, leave, dental, and allowance dates", () => {
  const data = {
    ...employeeDefaults,
    ...personal,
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
  };
  const payload = employee.buildPayload(data, "rolla", []);
  assert.equal(payload.employment_entity, "rolla");
  assert.equal(payload.compensation.type, "hourly");
  assert.equal(payload.compensation.amount, "1200.1234");
  assert.equal(payload.compensation.time_off.sick_leave_days, 0);
  assert.equal(payload.compensation.time_off.paternity_leave_days, 30);
  assert.equal(payload.compensation.t4_dental_code, 3);
  assert.equal(payload.compensation.allowances[0].effective_date, "2026-12-01");
  assert.equal(payload.compensation.allowances[0].end_date, "2026-12-31");
  assert.deepEqual(payload.compensation.deductions[0], {
    type: "health_insurance",
    name: "Health plan",
    provider: "Alliance",
    plan: "Family",
    employee_amount: "80",
    employer_amount: "160",
    effective_date: null,
    end_date: null,
  });
  const restored = employee.mapHireToFormValues({
    ...payload,
    compensation: payload.compensation,
    onboarding_documents: [],
    working_days: ["monday"],
    state_province: "AB",
  });
  assert.equal(restored.state, "AB");
  assert.equal(restored.compensation_type, "hourly");
  assert.equal(restored.sick_leave, "0");
  assert.equal(restored.termination_notice, "0");
  assert.equal(restored.probation_period, "0");
  assert.equal(restored.additional_allowances[0].unassign_on, "2026-12-31");
  assert.equal(restored.deductions[0].employee.amount, "80");
});

test("allowance payloads use the documented fields and retain fixed/additional types on restore", () => {
  const data = {
    ...employeeDefaults,
    ...personal,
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
  };
  const payload = employee.buildPayload(data, "business", []);
  assert.deepEqual(payload.compensation.allowances, [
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
  const restored = employee.mapHireToFormValues(payload);
  assert.equal(restored.fixed_allowances[0].allowance_type, "fixed");
  assert.equal(restored.additional_allowances[0].allowance_type, "additional");
  const schema = getEmployeeCompanyFullSchema(metadata);
  assert.equal(schema.safeParse(data).success, true);
  for (const invalid of [
    { ...data.fixed_allowances[0], allowance_type: "Commission" },
    { ...data.fixed_allowances[0], amount: "" },
  ]) {
    assert.equal(
      schema.safeParse({ ...data, fixed_allowances: [invalid] }).success,
      false,
    );
  }
  assert.equal(
    getEmployeeCompanyFullSchema({
      ...metadata,
      allowance_types: options(["additional"]),
    }).safeParse(data).success,
    false,
  );
});

test("compensation requires an enabled bonus amount and preserves four-decimal hourly pay and bonus", () => {
  const data = {
    ...employeeDefaults,
    ...personal,
    compensation_type: "hourly",
    annual_salary: "45.1234",
    sign_up_bonus_enabled: true,
    sign_up_bonus_amount: "",
  };
  const schema = getEmployeeCompanyFullSchema(metadata);
  const missing = schema.safeParse(data);
  assert.equal(missing.success, false);
  assert.ok(
    missing.error.issues.some(
      (issue) => issue.path[0] === "sign_up_bonus_amount",
    ),
  );
  const valid = { ...data, sign_up_bonus_amount: "250.1234" };
  assert.equal(schema.safeParse(valid).success, true);
  const { compensation } = employee.buildPayload(valid, "business", []);
  assert.equal(compensation.type, "hourly");
  assert.equal(compensation.amount, "45.1234");
  assert.equal(compensation.signup_bonus, "250.1234");
  assert.equal(
    employee.buildPayload(
      { ...valid, sign_up_bonus_enabled: false },
      "business",
      [],
    ).compensation.signup_bonus,
    null,
  );
});

test("business contractor draft restores its engagement, agreement and pay-as-you-go terms", () => {
  const data = {
    ...contractorDefaults,
    ...personal,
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
  };
  const payload = contractor.buildPayload(data, [], "business");
  assert.equal(payload.business_name, "Northstar Design");
  assert.equal(payload.engagement_type, "project_based");
  assert.equal(payload.compensation.termination_notice_days, 0);
  assert.equal(payload.agreement_type, "rolla_standard");
  assert.equal(payload.coverage_option, "limited_coverage");
  assert.equal(payload.compensation.contract_type, "pay_as_you_go");
  assert.equal(payload.compensation.amount, "2500.1234");
  assert.equal(payload.compensation.payment_terms.payment_due_days, 60);
  assert.equal(payload.compensation.payment_terms.first_payment_type, null);
  assert.deepEqual(payload.compensation.payment_terms.work_submitters, [
    "contractor",
  ]);
  assert.equal("rate_type" in payload.compensation, false);
  const restored = contractor.mapHireToFormValues({
    ...payload,
    contractor: { type: "business", business_name: payload.business_name },
    engagement: {
      type: payload.engagement_type,
      project_name: payload.project_name,
      expected_completion_date: payload.expected_completion_date,
      notice_days: payload.compensation.termination_notice_days,
    },
    agreement: {
      type: payload.agreement_type,
      contract_name: payload.contract_name,
      special_clause: payload.special_clause,
    },
    compensation: payload.compensation,
    working_days: ["tuesday", "thursday"],
    documents: [],
    onboarding_documents: [],
  });
  assert.equal(restored.business_name, "Northstar Design");
  assert.equal(restored.engagement_type, "project_based");
  assert.equal(restored.project_name, "Website");
  assert.equal(restored.payment_contract_type, "pay_as_you_go");
  assert.equal(restored.invoice_cycle, "weekly");
  assert.equal(restored.payment_due, "60");
  assert.equal(restored.client_can_submit_work, false);
  assert.equal(restored.special_clause, "Deliver source files");
  assert.deepEqual(
    contractor.buildDraftPayload(restored, [], "business").working_days,
    ["tuesday", "thursday"],
  );
});

test("a contractor draft saved without working days restores and saves none", () => {
  const restored = contractor.mapHireToFormValues({
    worker_type: "contractor",
    working_days: [],
    documents: [],
    onboarding_documents: [],
  });
  assert.equal(restored.working_days, undefined);
  assert.equal(restored.scheduled_working_days, undefined);
  assert.equal(
    contractor.buildDraftPayload(restored, [], "individual").working_days,
    undefined,
  );
});

test("a retried import invite counts everyone invited once", () => {
  const first = getInvitationOutcome({
    sent: 8,
    skipped_draft: 1,
    skipped_invited: 0,
    failed: ["hire_09", "hire_10"],
  });
  assert.equal(first.invited, 8);
  assert.equal(getInvitationDialog(first), "uploaded");
  const retry = getInvitationOutcome({
    sent: 2,
    skipped_draft: 1,
    skipped_invited: 8,
    failed: [],
  });
  assert.equal(retry.invited, 10);
  assert.equal(getInvitationDialog(retry), "invited");
  const lostResponse = getInvitationOutcome({
    sent: 0,
    skipped_draft: 0,
    skipped_invited: 8,
    failed: [],
  });
  assert.equal(lostResponse.invited, 8);
  assert.equal(getInvitationDialog(lostResponse), "invited");
});

test("null invitations fall back to hire statuses", () => {
  const sendLater = getInvitationOutcome(null, [
    { status: "submitted" },
    { status: "draft" },
  ]);
  assert.deepEqual(sendLater, { invited: 0, needsFinishing: 1, failed: [] });
  const repeatCommit = getInvitationOutcome(null, [
    { status: "invited" },
    { status: "onboarding" },
  ]);
  assert.equal(repeatCommit.invited, 2);
  assert.equal(getInvitationDialog(repeatCommit), "invited");
  assert.equal(getInvitationDialog(getInvitationOutcome(null)), undefined);
});

test("pay-as-you-go rates are per hour and fixed rates follow pay frequency", () => {
  assert.equal(getContractorRatePeriod("pay_as_you_go", "biweekly"), "hour");
  assert.equal(getContractorRatePeriod("fixed_rate", "biweekly"), "two weeks");
  assert.equal(getContractorRatePeriod("fixed_rate", "monthly"), "month");
  assert.equal(getContractorRatePeriod("fixed_rate", null), "pay period");
  assert.equal(
    getHireRateLabel("contractor", { contract_type: "pay_as_you_go" }),
    "Pay Rate per hour",
  );
  assert.equal(
    getHireRateLabel("employee", { type: "salary", pay_frequency: "monthly" }),
    "Annual Salary",
  );
  assert.equal(getHireRateLabel("employee", { type: "hourly" }), "Hourly Rate");
});

test("ongoing contractors do not require project fields and business contractors require country/name", () => {
  const data = {
    ...contractorDefaults,
    ...personal,
    business_name: "Design Studio",
    engagement_type: "ongoing",
    pay_rate: "1000",
    payment_contract_type: "fixed",
    agreement_type: "standard",
  };
  assert.equal(
    getContractorFullSchema("business", metadata).safeParse(data).success,
    true,
  );
  const result = getContractorFullSchema("business", metadata).safeParse({
    ...data,
    business_name: "",
    country: "",
  });
  assert.equal(result.success, false);
  assert.ok(
    result.error.issues.some((issue) => issue.path[0] === "business_name"),
  );
  assert.ok(result.error.issues.some((issue) => issue.path[0] === "country"));
});

test("metadata restricts unsupported options and payment terms without blocking draft creation", () => {
  const data = {
    ...contractorDefaults,
    ...personal,
    engagement_type: "ongoing",
    pay_rate: "1000",
    payment_contract_type: "fixed",
    agreement_type: "standard",
    payment_due: "61",
    pay_rate_currency: "GBP",
  };
  const result = getContractorFullSchema("individual", metadata).safeParse(
    data,
  );
  assert.equal(result.success, false);
  assert.ok(
    result.error.issues.some((issue) => issue.path[0] === "payment_due"),
  );
  assert.ok(
    result.error.issues.some((issue) => issue.path[0] === "pay_rate_currency"),
  );
  const draft = contractor.buildDraftPayload(
    contractorDefaults,
    [],
    "individual",
  );
  assert.equal(draft.full_name, undefined);
  assert.equal(draft.compensation.amount, undefined);
  assert.equal(draft.compensation.contract_type, undefined);
});

test("contractors can be in any contractor country, employees only in a supported one", () => {
  const countryIssue = (result) =>
    result.error?.issues.some((issue) => issue.path[0] === "country") ?? false;
  const contractorData = {
    ...contractorDefaults,
    ...personal,
    engagement_type: "ongoing",
    pay_rate: "1000",
    payment_contract_type: "fixed",
    agreement_type: "standard",
  };
  const contractorSchema = getContractorFullSchema("individual", metadata);
  assert.equal(
    countryIssue(
      contractorSchema.safeParse({ ...contractorData, country: "NG" }),
    ),
    false,
  );
  assert.equal(
    countryIssue(
      contractorSchema.safeParse({ ...contractorData, country: "XK" }),
    ),
    true,
  );
  const employeeData = {
    ...employeeDefaults,
    ...personal,
    annual_salary: "120000",
  };
  const employeeSchema = getEmployeeCompanyFullSchema(metadata);
  assert.equal(
    countryIssue(employeeSchema.safeParse({ ...employeeData, country: "US" })),
    false,
  );
  assert.equal(
    countryIssue(employeeSchema.safeParse({ ...employeeData, country: "NG" })),
    true,
  );
});

test("employee schema rejects unsupported pay types and decimal deduction conversions", () => {
  const data = {
    ...employeeDefaults,
    ...personal,
    annual_salary: "120000",
    deductions: [
      {
        category: "pension",
        type: "",
        description: "Pension",
        employee: { calculation: "percentage", amount: "5" },
      },
    ],
  };
  assert.equal(
    getEmployeeCompanyFullSchema(metadata).safeParse({
      ...data,
      deductions: [],
    }).success,
    true,
  );
  assert.equal(
    getEmployeeCompanyFullSchema(metadata).safeParse(data).success,
    false,
  );
  assert.equal(
    getEmployeeCompanyFullSchema(metadata).safeParse({
      ...data,
      deductions: [],
      compensation_type: "commissions_only",
    }).success,
    false,
  );
});

test("saved employee document references validate without re-uploading their files", () => {
  const data = {
    ...employeeDefaults,
    ...personal,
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
  };
  assert.equal(
    getEmployeeCompanyFullSchema(metadata).safeParse(data).success,
    true,
  );
});

test("API field errors map back to renamed fields and the correct allowance row", () => {
  assert.equal(
    employeeErrorField("compensation.allowances.2.amount", 2),
    "additional_allowances.0.amount",
  );
  assert.equal(
    employeeErrorField("compensation.deductions.0.employee_amount", 0),
    "deductions.0.employee.amount",
  );
  assert.equal(
    contractorErrorField("compensation.payment_terms.payment_due_days"),
    "payment_due",
  );
  const errors = [];
  applyHireFormErrors(
    {
      isAxiosError: true,
      response: {
        data: {
          data: {
            errors: {
              "compensation.amount": "Invalid amount",
              unknown_field: "Unsupported field",
            },
          },
        },
      },
    },
    (...args) => errors.push(args),
    contractorErrorField,
  );
  assert.equal(errors[0][0], "pay_rate");
  assert.equal(errors[1][0], "root.server");
});
