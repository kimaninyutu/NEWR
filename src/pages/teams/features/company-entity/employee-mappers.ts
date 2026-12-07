import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  getStateName,
  stripCommas,
  reverseStateLookup,
  formatDecimalForForm,
  toDateInputValue,
} from "@/utils/lib/hiring-form-utils";
import type {
  Hire,
  HireDraftInput,
  CreateEmployeeHireRequest,
  OnboardingDocumentInput,
} from "@/utils/lib/types/hiring.types";
import { initialValues } from "./employee-defaults";

const numberText = (value?: number | null) =>
  value == null ? "" : String(value);
export const toNumber = (value?: string): number | null =>
  value && Number.isFinite(Number(value)) ? Number(value) : null;

export const mapHireToFormValues = (hire: Hire): EmployeeCompanyFullType => {
  const compensation = hire.compensation;
  const allowance = (
    item: NonNullable<Hire["compensation"]>["allowances"][number],
  ) => ({
    name: item.name,
    amount: formatDecimalForForm(item.amount),
    frequency: item.frequency,
    allowance_type: item.type,
    effective_on: toDateInputValue(item.effective_date),
    unassign_on: toDateInputValue(item.end_date),
  });
  return {
    ...initialValues,
    full_name: hire.full_name ?? "",
    email: hire.email ?? "",
    phone: hire.phone ?? "",
    country: hire.country ?? "",
    nationality: hire.nationality ?? "",
    state: reverseStateLookup(hire.country, hire.state_province),
    city: hire.city ?? "",
    job_title: hire.job_title ?? "",
    department: hire.department ?? "",
    department_id: hire.department_id ?? "",
    manager: hire.manager_name ?? "",
    job_description: hire.job_description ?? "",
    employment_type: hire.employment_type ?? "full_time",
    start_date: toDateInputValue(hire.start_date),
    work_type: hire.work_type ?? "physical",
    employee_id: hire.employee_id ?? "",
    working_hours_per_week:
      hire.working_hours_per_week == null
        ? ""
        : String(hire.working_hours_per_week),
    working_days: hire.working_days ?? [],
    daily_start_time: hire.daily_start_time?.slice(0, 5) ?? "",
    daily_end_time: hire.daily_end_time?.slice(0, 5) ?? "",
    annual_salary: formatDecimalForForm(compensation?.amount),
    compensation_type: compensation?.type ?? "salary",
    salary_currency: compensation?.currency ?? "CAD",
    pay_frequency: compensation?.pay_frequency ?? "monthly",
    sign_up_bonus_enabled: compensation?.signup_bonus != null,
    sign_up_bonus_amount: formatDecimalForForm(compensation?.signup_bonus),
    fixed_allowances:
      compensation?.allowances
        ?.filter((item) => item.type === "fixed")
        .map(allowance) ?? [],
    additional_allowances:
      compensation?.allowances
        ?.filter((item) => item.type === "additional")
        .map(allowance) ?? [],
    time_off_policy:
      compensation?.time_off?.policy_type === "minimum_legal"
        ? "minimum_legal"
        : "specific",
    sick_leave: numberText(compensation?.time_off?.sick_leave_days),
    annual_leave: numberText(compensation?.time_off?.annual_leave_days),
    personal_leave: numberText(compensation?.time_off?.personal_leave_days),
    maternity_leave: numberText(compensation?.time_off?.maternity_leave_days),
    paternity_leave: numberText(compensation?.time_off?.paternity_leave_days),
    parental_leave: numberText(compensation?.time_off?.parental_leave_days),
    termination_notice: numberText(compensation?.termination_notice_days),
    probation_period: numberText(compensation?.probation_period_days),
    dental_benefit_code: (compensation?.t4_dental_code == null
      ? ""
      : String(
          compensation.t4_dental_code,
        )) as EmployeeCompanyFullType["dental_benefit_code"],
    deductions:
      compensation?.deductions?.map((item) => ({
        category: item.type,
        type: item.plan ?? "",
        description: item.name,
        provider: item.provider ?? "",
        employee: {
          calculation: "fixed",
          amount: formatDecimalForForm(item.employee_amount ?? "0"),
        },
        company: {
          calculation: "fixed",
          amount: formatDecimalForForm(item.employer_amount ?? "0"),
        },
        effective_date: toDateInputValue(item.effective_date),
        end_date: toDateInputValue(item.end_date),
      })) ?? [],
    documents: (hire.onboarding_documents ?? []).map((doc) => ({
      name: doc.title,
      type: doc.source_type === "link" ? "link" : "file",
      file_name: doc.file_name ?? undefined,
      content_type: doc.content_type ?? undefined,
      file_key: doc.file_key ?? undefined,
      size_bytes: doc.size_bytes ?? undefined,
      link: doc.url ?? undefined,
      action_required: doc.action_required,
    })),
  };
};

export const buildDraftPayload = (
  data: EmployeeCompanyFullType,
  employmentEntity: "business" | "rolla",
  onboardingDocuments: OnboardingDocumentInput[],
): HireDraftInput => ({
  worker_type: "employee",
  employment_entity: employmentEntity,
  full_name: data.full_name || undefined,
  email: data.email || undefined,
  phone: data.phone || undefined,
  country: data.country || undefined,
  nationality: data.nationality || null,
  state_province: getStateName(data.country, data.state),
  city: data.city || null,
  job_title: data.job_title || undefined,
  department: data.department || null,
  department_id: data.department_id || null,
  manager_name: data.manager || null,
  employee_id: data.employee_id || null,
  job_description: data.job_description || null,
  employment_type: data.employment_type || undefined,
  work_type: data.work_type || undefined,
  start_date: data.start_date || undefined,
  working_hours_per_week: toNumber(data.working_hours_per_week),
  working_days: data.working_days,
  daily_start_time: data.daily_start_time || null,
  daily_end_time: data.daily_end_time || null,
  compensation: {
    amount: data.annual_salary ? stripCommas(data.annual_salary) : undefined,
    type: data.compensation_type,
    currency: data.salary_currency || undefined,
    pay_frequency: data.pay_frequency || undefined,
    signup_bonus:
      data.sign_up_bonus_enabled && data.sign_up_bonus_amount
        ? stripCommas(data.sign_up_bonus_amount)
        : null,
    allowances: [
      ...(data.fixed_allowances ?? []).map((item) => ({
        ...item,
        type: "fixed",
      })),
      ...(data.additional_allowances ?? []).map((item) => ({
        ...item,
        type: "additional",
      })),
    ]
      .filter((item) => item.name && item.amount)
      .map((item) => ({
        type: item.type,
        name: item.name,
        amount: stripCommas(item.amount),
        frequency: item.frequency || "monthly",
        effective_date: item.effective_on || null,
        end_date: item.unassign_on || null,
      })),
    deductions: (data.deductions ?? []).map((item) => ({
      type: item.category,
      name: item.description,
      provider: item.provider || null,
      plan: item.type || null,
      employee_amount: stripCommas(item.employee.amount),
      employer_amount: item.company?.amount
        ? stripCommas(item.company.amount)
        : null,
      effective_date: item.effective_date || null,
      end_date: item.end_date || null,
    })),
    t4_dental_code:
      data.country === "CA" && data.dental_benefit_code
        ? Number(data.dental_benefit_code)
        : null,
    time_off:
      data.time_off_policy === "specific"
        ? {
            policy_type: "specific",
            annual_leave_days: toNumber(data.annual_leave),
            sick_leave_days: toNumber(data.sick_leave),
            personal_leave_days: toNumber(data.personal_leave),
            maternity_leave_days: toNumber(data.maternity_leave),
            paternity_leave_days: toNumber(data.paternity_leave),
            parental_leave_days: toNumber(data.parental_leave),
          }
        : data.time_off_policy === "minimum_legal"
          ? { policy_type: "minimum_legal" }
          : null,
    termination_notice_days: toNumber(data.termination_notice),
    probation_period_days: toNumber(data.probation_period),
  },
  onboarding_documents: onboardingDocuments,
});

export const buildPayload = (
  data: EmployeeCompanyFullType,
  employmentEntity: "business" | "rolla",
  onboardingDocuments: OnboardingDocumentInput[],
): CreateEmployeeHireRequest => {
  const draft = buildDraftPayload(data, employmentEntity, onboardingDocuments);
  return {
    ...draft,
    worker_type: "employee",
    employment_entity: employmentEntity,
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    country: data.country,
    job_title: data.job_title,
    employment_type: data.employment_type,
    work_type: data.work_type,
    start_date: data.start_date,
    compensation: {
      ...draft.compensation,
      amount: stripCommas(data.annual_salary),
      currency: data.salary_currency,
      pay_frequency: data.pay_frequency,
      type: data.compensation_type,
    },
  };
};
