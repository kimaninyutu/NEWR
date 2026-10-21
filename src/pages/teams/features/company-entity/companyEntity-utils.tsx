import { hiringService } from "@/api/services/hiring.service";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import {
  reverseStateLookup,
  formatDecimalForForm,
  toDateInputValue,
} from "@/utils/lib/hiring-form-utils";
import type {
  CreateEmployeeHireRequest,
  Hire,
  HireDraftInput,
  OnboardingDocumentInput,
} from "@/utils/lib/types/hiring.types";
import { State } from "country-state-city";

export const initialValues: EmployeeCompanyFullType = {
  full_name: "",
  email: "",
  phone: "",
  country: "",
  state: "",
  city: "",

  job_title: "",
  department: "",
  manager: "",
  job_description: "",
  employment_type: "full_time",
  start_date: "",
  work_type: "physical",
  employee_id: "",
  working_hours_per_week: "",
  working_days: [],
  daily_start_time: "",
  daily_end_time: "",

  annual_salary: "",
  salary_currency: "CAD",
  pay_frequency: "monthly",
  sign_up_bonus_enabled: false,
  sign_up_bonus_amount: "",
  fixed_allowances: [],
  additional_allowances: [],
  deductions: [],
  devices: [],
  dental_benefit_code: "",
  personal_leave: "",
  maternity_paternity_leave: "",
  parental_leave: "",
  time_off_policy: "specific",
  sick_leave: "",
  annual_leave: "",
  termination_notice: "",
  probation_period: "",

  documents: [],
};

// Reverses buildPayload/buildDraftPayload — used to pre-fill the wizard
// when resuming a saved draft.
export const mapHireToFormValues = (hire: Hire): EmployeeCompanyFullType => {
  const fixedAllowances =
    hire.compensation?.allowances?.filter((a) => a.type === "fixed") ?? [];
  const additionalAllowances =
    hire.compensation?.allowances?.filter((a) => a.type !== "fixed") ?? [];

  return {
    full_name: hire.full_name ?? "",
    email: hire.email ?? "",
    phone: hire.phone ?? "",
    country: hire.country ?? "",
    state: reverseStateLookup(hire.country, hire.state_province),
    city: hire.city ?? "",

    job_title: hire.job_title ?? "",
    department: hire.department ?? "",
    manager: hire.manager_name ?? "",
    job_description: hire.job_description ?? "",
    employment_type: hire.employment_type || "full_time",
    start_date: toDateInputValue(hire.start_date),
    work_type: hire.work_type || "physical",
    employee_id: hire.employee_id ?? "",
    working_hours_per_week: hire.working_hours_per_week
      ? String(hire.working_hours_per_week)
      : "",
    working_days: hire.working_days ?? [],
    daily_start_time: hire.daily_start_time ?? "",
    daily_end_time: hire.daily_end_time ?? "",

    annual_salary: formatDecimalForForm(hire.compensation?.amount),
    compensation_type: "salary",
    salary_currency: hire.compensation?.currency || "CAD",
    pay_frequency: hire.compensation?.pay_frequency || "monthly",
    sign_up_bonus_enabled: !!hire.compensation?.signup_bonus,
    sign_up_bonus_amount: formatDecimalForForm(hire.compensation?.signup_bonus),
    fixed_allowances: fixedAllowances.map((a) => ({
      name: a.name,
      amount: formatDecimalForForm(a.amount),
      frequency: a.frequency,
    })),
    additional_allowances: additionalAllowances.map((a) => ({
      name: a.name,
      amount: formatDecimalForForm(a.amount),
      frequency: a.frequency,
    })),
    time_off_policy:
      hire.compensation?.time_off?.policy_type === "minimum_legal"
        ? "minimum_legal"
        : "specific",
    sick_leave: hire.compensation?.time_off?.sick_leave_days
      ? String(hire.compensation.time_off.sick_leave_days)
      : "",
    annual_leave: hire.compensation?.time_off?.annual_leave_days
      ? String(hire.compensation.time_off.annual_leave_days)
      : "",
    termination_notice: hire.compensation?.termination_notice_days
      ? String(hire.compensation.termination_notice_days)
      : "",
    probation_period: hire.compensation?.probation_period_days
      ? String(hire.compensation.probation_period_days)
      : "",

    documents: (hire.onboarding_documents ?? []).map((doc) => ({
      name: doc.title,
      type: doc.source_type === "link" ? "link" : "file",
      file_name: doc.file_name ?? undefined,
      content_type: doc.content_type ?? undefined,
      file_key: doc.file_key ?? undefined,
      size_bytes: doc.size_bytes ?? undefined,
      link: doc.url ?? undefined,
    })),
  };
};

// null (not undefined) so a cleared numeric field is sent as an explicit
// clear on a PATCH update rather than dropped from the JSON body, which
// would leave the server's prior value untouched.
export const toNumber = (value?: string): number | null => {
  if (!value) return null;
  const num = Number(value);
  return isNaN(num) ? null : num;
};

// Monetary fields are comma-tolerant in the UI/validation but the API
// expects a plain decimal string, so thousands separators must be stripped.
export const stripCommas = (value: string) => value.replace(/,/g, "");

// Uploads any file-backed documents (each to its own presigned URL) and
// maps the rest straight through — mirrors the contractor page's inline
// upload-then-collect pattern in ./contractor-page.tsx's onSubmit.
export const buildOnboardingDocuments = async (
  data: EmployeeCompanyFullType,
  businessId: string,
): Promise<OnboardingDocumentInput[]> => {
  const documents: OnboardingDocumentInput[] = [];
  for (const doc of data.documents ?? []) {
    if (doc.type === "file" && doc.file instanceof File) {
      documents.push(
        await hiringService.uploadOnboardingDocument(
          doc.file,
          doc.name,
          businessId,
        ),
      );
    } else if (doc.type === "file" && doc.file_key) {
      // Already uploaded on a previous save of this draft — pass the
      // existing reference through instead of re-uploading it.
      documents.push({
        title: doc.name,
        source_type: "upload",
        file_key: doc.file_key,
        file_name: doc.file_name,
        content_type: doc.content_type,
        size_bytes: doc.size_bytes,
      });
    } else if (doc.type === "link" && doc.link) {
      documents.push({
        title: doc.name,
        source_type: "link",
        url: doc.link,
      });
    }
  }
  return documents;
};

export const buildPayload = (
  data: EmployeeCompanyFullType,
  employmentEntity: "business" | "rolla",
  onboardingDocuments: OnboardingDocumentInput[],
): CreateEmployeeHireRequest => {
  const stateName = data.state
    ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
      data.state)
    : null;

  const allowances = [
    ...(data.fixed_allowances ?? []).map((a) => ({
      type: "fixed",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
    ...(data.additional_allowances ?? []).map((a) => ({
      type: "additional",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
  ].filter((a) => a.name && a.amount);

  return {
    worker_type: "employee",
    employment_entity: employmentEntity,
    full_name: data.full_name,
    email: data.email,
    phone: data.phone,
    country: data.country,
    state_province: stateName,
    city: data.city || null,
    job_title: data.job_title,
    department: data.department || null,
    manager_name: data.manager || null,
    employee_id: data.employee_id || null,
    job_description: data.job_description || null,
    employment_type: data.employment_type,
    work_type: data.work_type,
    start_date: data.start_date,
    working_hours_per_week: toNumber(data.working_hours_per_week),
    working_days: data.working_days,
    daily_start_time: data.daily_start_time || null,
    daily_end_time: data.daily_end_time || null,
    compensation: {
      amount: stripCommas(data.annual_salary),
      currency: data.salary_currency,
      pay_frequency: data.pay_frequency,
      signup_bonus: data.sign_up_bonus_enabled
        ? data.sign_up_bonus_amount
          ? stripCommas(data.sign_up_bonus_amount)
          : null
        : null,
      allowances,
      time_off:
        data.time_off_policy === "specific"
          ? {
              policy_type: "specific",
              annual_leave_days: toNumber(data.annual_leave),
              sick_leave_days: toNumber(data.sick_leave),
            }
          : data.time_off_policy === "minimum_legal"
            ? { policy_type: "minimum_legal" }
            : null,
      termination_notice_days: toNumber(data.termination_notice),
      probation_period_days: toNumber(data.probation_period),
    },
    onboarding_documents: onboardingDocuments,
  };
};

export const buildDraftPayload = (
  data: EmployeeCompanyFullType,
  employmentEntity: "business" | "rolla",
  onboardingDocuments: OnboardingDocumentInput[],
): HireDraftInput => {
  const stateName = data.state
    ? (State.getStateByCodeAndCountry(data.state, data.country)?.name ??
      data.state)
    : null;

  const allowances = [
    ...(data.fixed_allowances ?? []).map((a) => ({
      type: "fixed",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
    ...(data.additional_allowances ?? []).map((a) => ({
      type: "additional",
      name: a.name,
      amount: stripCommas(a.amount),
      frequency: a.frequency || "monthly",
    })),
  ].filter((a) => a.name && a.amount);

  const hasCompensation = !!data.annual_salary || !!data.salary_currency;

  return {
    worker_type: "employee",
    employment_entity: employmentEntity,
    full_name: data.full_name || undefined,
    email: data.email || undefined,
    phone: data.phone || undefined,
    country: data.country || undefined,
    state_province: stateName,
    city: data.city || null,
    job_title: data.job_title || undefined,
    department: data.department || null,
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
    // amount/currency/pay_frequency are required once compensation is sent
    // at all, so they still omit-if-blank rather than null — there's no
    // documented way to "clear" a required field, only to leave it unset.
    compensation: hasCompensation
      ? {
          amount: data.annual_salary
            ? stripCommas(data.annual_salary)
            : undefined,
          currency: data.salary_currency || undefined,
          pay_frequency: data.pay_frequency || undefined,
          signup_bonus: data.sign_up_bonus_enabled
            ? data.sign_up_bonus_amount
              ? stripCommas(data.sign_up_bonus_amount)
              : null
            : null,
          allowances,
          time_off:
            data.time_off_policy === "specific"
              ? {
                  policy_type: "specific",
                  annual_leave_days: toNumber(data.annual_leave),
                  sick_leave_days: toNumber(data.sick_leave),
                }
              : data.time_off_policy === "minimum_legal"
                ? { policy_type: "minimum_legal" }
                : null,
          termination_notice_days: toNumber(data.termination_notice),
          probation_period_days: toNumber(data.probation_period),
        }
      : undefined,
    onboarding_documents: onboardingDocuments,
  };
};
