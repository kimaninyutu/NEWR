import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { createElement } from "react";
import "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { FormProvider, useForm } from "react-hook-form";

// Compile the existing TSX directly, without introducing another test dependency.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.includes("/node_modules/")) return nextResolve(specifier, context);
    if (specifier.startsWith("@/") || specifier.startsWith(".")) {
      const url = specifier.startsWith("@/")
        ? new URL(`../src/${specifier.slice(2)}`, import.meta.url)
        : new URL(specifier, context.parentURL);
      for (const extension of ["", ".ts", ".tsx"]) {
        if (existsSync(fileURLToPath(url) + extension)) return nextResolve(url.href + extension, context);
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.endsWith(".tsx") || url.endsWith(".ts")) {
      return { format: "module", shortCircuit: true, source: ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
        compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
      }).outputText };
    }
    return nextLoad(url, context);
  },
});

const { default: ContractDetails } = await import("../src/pages/teams/features/contractor/components/contract-details-step.tsx");
const { default: Payment } = await import("../src/pages/teams/features/contractor/components/payment-step.tsx");
const { default: Review } = await import("../src/pages/teams/features/contractor/components/review-step.tsx");
const { default: Compliance } = await import("../src/pages/teams/features/contractor/components/compliance-step.tsx");
const values = {
  full_name: "Maya Chen", email: "maya@example.com", phone: "+14155552671", country: "CA", state: "AB",
  job_title: "Designer", department: "Design", manager_name: "Jordan Lee", job_description: "Design the onboarding flow",
  engagement_type: "fixed_term", start_date: "2026-10-01", end_date: "2026-10-31", working_hours_per_week: "40",
  working_days: "weekdays", daily_start_time: "09:00", daily_end_time: "17:00",
  rate_type: "hourly", pay_rate: "25", pay_rate_currency: "CAD", pay_frequency: "monthly", first_payment_amount_type: "calculated",
  devices: [], additional_documents: [], contract_agreement_file: null,
};
function render(Component, overrides = {}, props = {}) {
  function Preview() {
    const methods = useForm({ defaultValues: { ...values, ...overrides } });
    return createElement(FormProvider, methods, createElement(Component, props));
  }
  return renderToStaticMarkup(createElement(Preview));
}

test("engagement selection renders only the relevant contract fields", () => {
  const fixed = render(ContractDetails);
  assert.match(fixed, /End Date/);
  assert.doesNotMatch(fixed, /Project Name or Deliverable/);
  const ongoing = render(ContractDetails, { engagement_type: "ongoing" });
  assert.doesNotMatch(ongoing, /End Date|Project Name or Deliverable/);
  const project = render(ContractDetails, { engagement_type: "project_based" });
  assert.match(project, /Project Name or Deliverable/);
  assert.match(project, /Expected Completion Date/);
  assert.doesNotMatch(project, />End Date</);
});
test("payment modes display calculated, full, and editable custom amounts", () => {
  assert.match(render(Payment), /CAD 4,400/);
  assert.match(render(Payment, { first_payment_amount_type: "full" }), /full amount will be paid/);
  assert.match(render(Payment, { first_payment_amount_type: "custom" }), /aria-label="Custom first payment amount"/);
});
test("review displays current contract, schedule, devices and computed amount", () => {
  const html = render(Review, { devices: [{ name: "MacBook Pro" }] }, { contractorType: "individual" });
  for (const value of ["Jordan Lee", "40 hours per week", "09:00 AM", "MacBook Pro", "CAD 4,400"]) assert.ok(html.includes(value));
  assert.match(html, /State\/Province/);
  assert.doesNotMatch(render(Review, {}, { contractorType: "business" }), /State\/Province/);
});
test("compliance displays the agreement and additional document sections", () => {
  const html = render(Compliance);
  assert.match(html, /Contract Agreement/);
  assert.match(html, /Additional Documents/);
  assert.doesNotMatch(html, /Require the contractor/);
});
