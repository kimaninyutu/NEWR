import assert from "node:assert/strict";
import { test } from "node:test";
import { registerHooks } from "node:module";

// Run with Node 24: node --test tests/contractor-validation.test.mjs
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      return nextResolve(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { getContractorFullSchema, contractorDocumentSchema } = await import("../src/utils/lib/form-validation/contractor-validation.ts");
const { getPaymentSummary } = await import("../src/pages/teams/features/contractor/components/payment-summary.ts");
const individual = getContractorFullSchema("individual");
const business = getContractorFullSchema("business");
const valid = {
  full_name: "Test Contractor", email: "test@example.com", phone: "+14155552671", country: "NG",
  job_title: "Designer", start_date: "2026-10-01", end_date: "2026-10-31", engagement_type: "fixed_term",
  rate_type: "hourly", pay_rate: "25", pay_rate_currency: "CAD", pay_frequency: "monthly",
  working_hours_per_week: "40", working_days: "weekdays", daily_start_time: "09:00", daily_end_time: "17:00",
  first_payment_amount_type: "calculated",
};
const issues = (data) => {
  const result = individual.safeParse(data);
  assert.equal(result.success, false);
  return result.error.issues.map((issue) => issue.path.join("."));
};

test("business does not require hidden address fields; individual requires country", () => {
  assert.equal(business.safeParse({ ...valid, country: "" }).success, true);
  assert.ok(issues({ ...valid, country: "" }).includes("country"));
});
test("fixed-term engagement requires a valid end date after the start", () => {
  assert.equal(individual.safeParse(valid).success, true);
  for (const end_date of ["", "2026-09-30", "2026-02-30"]) assert.ok(issues({ ...valid, end_date }).includes("end_date"));
});
test("ongoing engagement has no required end date", () => {
  assert.equal(individual.safeParse({ ...valid, engagement_type: "ongoing", end_date: "" }).success, true);
});
test("project engagement requires a deliverable and valid completion date", () => {
  const project = { ...valid, engagement_type: "project_based", end_date: "" };
  assert.ok(issues(project).includes("project_name"));
  assert.ok(issues(project).includes("expected_completion_date"));
  assert.ok(issues({ ...project, project_name: "Website", expected_completion_date: "2026-09-30" }).includes("expected_completion_date"));
  assert.equal(individual.safeParse({ ...project, project_name: "Website", expected_completion_date: "2026-10-31" }).success, true);
});
test("schedule rejects invalid hours and reversed daily times", () => {
  for (const working_hours_per_week of ["0", "169", "abc"]) assert.ok(issues({ ...valid, working_hours_per_week }).includes("working_hours_per_week"));
  assert.ok(issues({ ...valid, daily_end_time: "08:00" }).includes("daily_end_time"));
});
test("custom payment amount is required only for custom payments", () => {
  assert.ok(issues({ ...valid, first_payment_amount_type: "custom", custom_payment_amount: "" }).includes("custom_payment_amount"));
  assert.equal(individual.safeParse({ ...valid, first_payment_amount_type: "custom", custom_payment_amount: "1,200" }).success, true);
});
test("documents require a name, valid HTTPS link or accepted file", () => {
  const document = { name: "Agreement", type: "link", link: "https://example.com/agreement", action_required: "acknowledge" };
  assert.equal(contractorDocumentSchema.safeParse(document).success, true);
  for (const link of ["http://example.com", "javascript:alert(1)", "bad"]) assert.equal(contractorDocumentSchema.safeParse({ ...document, link }).success, false);
  assert.equal(contractorDocumentSchema.safeParse({ ...document, name: " " }).success, false);
  assert.equal(contractorDocumentSchema.safeParse({ ...document, type: "file", file: new File(["agreement"], "agreement.pdf", { type: "application/pdf" }) }).success, true);
  assert.equal(contractorDocumentSchema.safeParse({ ...document, type: "file", file: new File(["bad"], "bad.exe", { type: "application/octet-stream" }) }).success, false);
  assert.equal(contractorDocumentSchema.safeParse({ ...document, type: "file", file: new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.pdf", { type: "application/pdf" }) }).success, false);
});
test("unfinished document and device editors prevent leaving their steps", () => {
  assert.ok(issues({ ...valid, document_editor_open: true }).includes("additional_documents"));
  assert.ok(issues({ ...valid, device_editor_open: true }).includes("devices"));
});
test("hourly preview uses actual working days and hours", () => {
  const summary = getPaymentSummary(valid);
  assert.equal(summary.workingDays, 22);
  assert.equal(summary.amount, 22 * 8 * 25);
  assert.equal(summary.requiresHours, false);
  assert.equal(getPaymentSummary({ ...valid, working_hours_per_week: "" }).requiresHours, true);
});
test("preview respects engagement end, start date, and working days", () => {
  const weekly = { ...valid, start_date: "2026-10-05", end_date: "2026-10-07", pay_frequency: "weekly", rate_type: "daily", pay_rate: "100" };
  assert.equal(getPaymentSummary(weekly).amount, 300);
  assert.equal(getPaymentSummary({ ...weekly, end_date: "2026-10-11", working_days: "every_day" }).amount, 700);
});
test("full and custom amounts match the selected payment mode", () => {
  assert.equal(getPaymentSummary({ ...valid, first_payment_amount_type: "full" }).amount, 25);
  assert.equal(getPaymentSummary({ ...valid, first_payment_amount_type: "custom", custom_payment_amount: "1,200.50" }).amount, 1200.5);
  assert.equal(getPaymentSummary({ ...valid, start_date: "", end_date: "" }).cycle, null);
});
