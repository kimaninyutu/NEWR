import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { getServerValidationErrors } from "@/utils/lib/error-utils";

export function hireFieldError(value: unknown): string {
  if (!value || typeof value !== "object") return "";
  if ("message" in value && typeof value.message === "string")
    return value.message;
  return [
    ...new Set(
      Object.entries(value)
        .filter(([key]) => key !== "ref")
        .map(([, error]) => hireFieldError(error))
        .filter(Boolean),
    ),
  ].join(". ");
}

export function applyHireFormErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  mapField: (field: string) => string | undefined,
) {
  const fields: string[] = [];
  for (const [field, message] of Object.entries(
    getServerValidationErrors(error),
  )) {
    const path = mapField(field);
    if (path) {
      setError(path as Path<T>, { type: "server", message });
      fields.push(path);
    } else
      setError("root.server", {
        type: "server",
        message,
      });
  }
  return fields;
}

const common: Record<string, string> = {
  full_name: "full_name",
  email: "email",
  phone: "phone",
  country: "country",
  nationality: "nationality",
  state_province: "state",
  city: "city",
  job_title: "job_title",
  department: "department",
  job_description: "job_description",
  start_date: "start_date",
  end_date: "end_date",
  working_hours_per_week: "working_hours_per_week",
  working_days: "working_days",
  daily_start_time: "daily_start_time",
  daily_end_time: "daily_end_time",
};
export const contractorErrorField = (field: string) => {
  const paths: Record<string, string> = {
    ...common,
    business_name: "business_name",
    manager_name: "manager_name",
    engagement_type: "engagement_type",
    project_name: "project_name",
    expected_completion_date: "expected_completion_date",
    notice_days: "notice_period",
    agreement_type: "agreement_type",
    contract_name: "contract_name",
    special_clause: "special_clause",
    coverage_option: "coverage",
    "compensation.amount": "pay_rate",
    "compensation.currency": "pay_rate_currency",
    "compensation.pay_frequency": "pay_frequency",
    "compensation.contract_type": "payment_contract_type",
    "compensation.termination_notice_days": "notice_period",
    "compensation.payment_terms.invoice_cycle": "invoice_cycle",
    "compensation.payment_terms.payment_due_days": "payment_due",
    "compensation.payment_terms.first_payment_date": "first_payment_date",
    "compensation.payment_terms.first_payment_type":
      "first_payment_amount_type",
    "compensation.payment_terms.first_payment_amount": "custom_payment_amount",
    "compensation.payment_terms.work_submitters": "client_can_submit_work",
  };
  if (field.startsWith("onboarding_documents"))
    return field
      .replace("onboarding_documents", "additional_documents")
      .replace(/\.title$/, ".name")
      .replace(/\.url$/, ".link");
  if (field.startsWith("documents")) return "contract_agreement_file";
  return paths[field];
};
export const employeeErrorField = (
  field: string,
  fixedAllowanceCount: number,
) => {
  const paths: Record<string, string> = {
    ...common,
    manager_name: "manager",
    employment_type: "employment_type",
    work_type: "work_type",
    employee_id: "employee_id",
    "compensation.type": "compensation_type",
    "compensation.amount": "annual_salary",
    "compensation.currency": "salary_currency",
    "compensation.pay_frequency": "pay_frequency",
    "compensation.signup_bonus": "sign_up_bonus_amount",
    "compensation.t4_dental_code": "dental_benefit_code",
    "compensation.termination_notice_days": "termination_notice",
    "compensation.probation_period_days": "probation_period",
    "compensation.time_off.policy_type": "time_off_policy",
    "compensation.time_off.annual_leave_days": "annual_leave",
    "compensation.time_off.sick_leave_days": "sick_leave",
    "compensation.time_off.personal_leave_days": "personal_leave",
    "compensation.time_off.maternity_leave_days": "maternity_leave",
    "compensation.time_off.paternity_leave_days": "paternity_leave",
    "compensation.time_off.parental_leave_days": "parental_leave",
  };
  const allowance = /^compensation\.allowances\.(\d+)(.*)$/.exec(field);
  if (allowance) {
    const index = Number(allowance[1]);
    return `${index < fixedAllowanceCount ? "fixed_allowances" : "additional_allowances"}.${index < fixedAllowanceCount ? index : index - fixedAllowanceCount}${allowance[2].replace("effective_date", "effective_on").replace("end_date", "unassign_on")}`;
  }
  if (field.startsWith("compensation.deductions"))
    return field
      .replace("compensation.", "")
      .replace(/\.type$/, ".category")
      .replace(/\.name$/, ".description")
      .replace(/\.plan$/, ".type")
      .replace(/\.employee_amount$/, ".employee.amount")
      .replace(/\.employer_amount$/, ".company.amount");
  if (field.startsWith("onboarding_documents"))
    return field
      .replace("onboarding_documents", "documents")
      .replace(/\.title$/, ".name")
      .replace(/\.url$/, ".link");
  return paths[field];
};
