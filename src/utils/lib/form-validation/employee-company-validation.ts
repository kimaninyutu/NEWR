import { z } from "zod";
import type { HireMetadata } from "../types/hiring.types";
import { checkHireOption, checkHiringFile } from "./hiring-metadata-validation";
import { isValidPhoneNumber } from "libphonenumber-js";

// --- Shared validation helpers (mirror business-hires-api.md's
// "Allowed values / validation" column) ---
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isValidDateStr = (v: string) => {
  if (!DATE_RE.test(v)) return false;
  const [year, month, day] = v.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

// Decimal strings: positive, at most 15 integer and 4 fractional digits.
// Inputs are comma-tolerant since the amount fields don't all auto-strip
// thousands separators as the user types.
const decimalPattern = (v: string) =>
  /^\d{1,15}(\.\d{1,4})?$/.test(v.replace(/,/g, "").trim());

export const isPositiveDecimal = (v: string) =>
  decimalPattern(v) && Number(v.replace(/,/g, "")) > 0;

export const isNonNegativeDecimal = (v: string) =>
  decimalPattern(v) && Number(v.replace(/,/g, "")) >= 0;

// PhoneInput always writes "+<countryCode><digits>", so E.164 validity can
// be checked directly without a default-country fallback.
export const isValidPhone = (v: string) => isValidPhoneNumber(v);

const optionalNumberRange = (
  min: number,
  max: number,
  label: string,
  opts?: { exclusiveMin?: boolean; integer?: boolean },
) =>
  z
    .string()
    .optional()
    .refine(
      (v) => {
        if (!v) return true;
        const n = Number(v);
        if (isNaN(n)) return false;
        if (opts?.integer && !Number.isInteger(n)) return false;
        return (opts?.exclusiveMin ? n > min : n >= min) && n <= max;
      },
      `${label} must be ${opts?.exclusiveMin ? "greater than" : "at least"} ${min} and at most ${max}`,
    );

// --- Step 1: Employee Details ---
// state_province and city are optional/nullable per the API — only
// full_name, email, phone and country are required.
export const employeeDetailsSchema = z.object({
  nationality: z.string().optional(),
  full_name: z
    .string()
    .min(1, "Full name is required")
    .max(150, "Full name must be at most 150 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(1, "Phone number is required")
    .refine(isValidPhone, "Enter a valid phone number"),
  country: z.string().min(1, "Country is required"),
  state: z
    .string()
    .max(100, "State/Province must be at most 100 characters")
    .optional(),
  city: z.string().max(100, "City must be at most 100 characters").optional(),
});

// --- Step 2: Employment Details ---
// department is optional/nullable per the API.
export const employmentDetailsSchema = z.object({
  job_title: z
    .string()
    .min(1, "Job title is required")
    .max(150, "Job title must be at most 150 characters"),
  department: z
    .string()
    .max(100, "Department must be at most 100 characters")
    .optional(),
  department_id: z.string().optional(),
  manager: z
    .string()
    .max(150, "Manager must be at most 150 characters")
    .optional(),
  job_description: z
    .string()
    .max(5000, "Job description must be at most 5,000 characters")
    .optional(),
  employment_type: z.string().min(1, "Employment type is required"),
  start_date: z
    .string()
    .min(1, "Start date is required")
    .refine(isValidDateStr, "Enter a valid date"),
  work_type: z.string().min(1, "Work type is required"),
  employee_id: z
    .string()
    .max(100, "Employee ID must be at most 100 characters")
    .optional(),
  working_hours_per_week: optionalNumberRange(
    0,
    168,
    "Working hours per week",
    { exclusiveMin: true },
  ),
  working_days: z.array(z.string()).optional(),
  daily_start_time: z.string().optional(),
  daily_end_time: z.string().optional(),
});

// --- Step 3: Compensation ---
const allowanceSchema = z
  .object({
    name: z
      .string()
      .min(1, "Allowance name is required")
      .max(100, "Allowance name must be at most 100 characters"),
    amount: z
      .string()
      .refine((v) => isPositiveDecimal(v), "Enter a valid positive amount"),
    frequency: z
      .string()
      .max(30, "Frequency must be at most 30 characters")
      .optional(),
    allowance_type: z.string().optional(),
    currency: z.string().optional(),
    effective_on: z
      .string()
      .optional()
      .refine(
        (value) => !value || isValidDateStr(value),
        "Enter a valid effective date",
      ),
    unassign_on: z
      .string()
      .optional()
      .refine(
        (value) => !value || isValidDateStr(value),
        "Enter a valid unassign date",
      ),
  })
  .refine(
    (value) =>
      !value.effective_on ||
      !value.unassign_on ||
      value.unassign_on >= value.effective_on,
    {
      message: "Unassign date must be on or after the effective date",
      path: ["unassign_on"],
    },
  );

const deductionAmountSchema = z
  .object({
    calculation: z.enum(["fixed", "percentage"]),
    amount: z.string().refine(isNonNegativeDecimal, "Enter a valid amount"),
    annual_maximum: z
      .string()
      .optional()
      .refine(
        (value) => !value || isNonNegativeDecimal(value),
        "Enter a valid annual maximum",
      ),
  })
  .refine(
    (value) =>
      value.calculation !== "percentage" || Number(value.amount) <= 100,
    {
      message: "Percentage must be at most 100",
      path: ["amount"],
    },
  );

export const deductionSchema = z
  .object({
    category: z.string().min(1),
    type: z.string(),
    description: z.string().trim().min(1).max(150),
    employee: deductionAmountSchema,
    company: deductionAmountSchema.optional(),
    provider: z.string().optional(),
    effective_date: z
      .string()
      .optional()
      .refine(
        (value) => !value || isValidDateStr(value),
        "Enter a valid effective date",
      ),
    end_date: z
      .string()
      .optional()
      .refine(
        (value) => !value || isValidDateStr(value),
        "Enter a valid end date",
      ),
  })
  .refine(
    (value) =>
      !value.effective_date ||
      !value.end_date ||
      value.end_date >= value.effective_date,
    {
      message: "End date must be on or after the effective date",
      path: ["end_date"],
    },
  );

export const deviceSchema = z.object({
  name: z.string().trim().min(1).max(150),
  serial_number: z.string().trim().min(1).max(150),
});

export type CompensationDeduction = z.infer<typeof deductionSchema>;
export type CompensationDevice = z.infer<typeof deviceSchema>;
export type CompensationAllowance = z.infer<typeof allowanceSchema>;

export const compensationSchema = z.object({
  hourly_rate: z
    .string()
    .optional()
    .refine(
      (value) => !value || isPositiveDecimal(value),
      "Enter a valid positive amount",
    ),
  compensation_type: z.enum(["hourly", "salary"], {
    error: "Select a compensation type",
  }),
  annual_salary: z
    .string()
    .min(1, "Compensation amount is required")
    .refine(isPositiveDecimal, "Enter a valid positive amount"),
  salary_currency: z.string().min(1, "Currency is required"),
  pay_frequency: z.string().min(1, "Pay frequency is required"),
  sign_up_bonus_enabled: z.boolean().optional(),
  sign_up_bonus_amount: z
    .string()
    .optional()
    .refine((v) => !v || isNonNegativeDecimal(v), "Enter a valid amount"),
  fixed_allowances: z.array(allowanceSchema).optional(),
  additional_allowances: z.array(allowanceSchema).optional(),
  time_off_policy: z.enum(["minimum_legal", "specific"]).optional(),
  sick_leave: optionalNumberRange(0, 365, "Sick leave days", {
    integer: true,
  }),
  annual_leave: optionalNumberRange(0, 365, "Annual leave days", {
    integer: true,
  }),
  termination_notice: optionalNumberRange(0, 3650, "Termination notice days", {
    integer: true,
  }),
  probation_period: optionalNumberRange(0, 3650, "Probation period days", {
    integer: true,
  }),
  personal_leave: optionalNumberRange(0, 365, "Personal leave days", {
    integer: true,
  }),
  maternity_paternity_leave: optionalNumberRange(
    0,
    365,
    "Maternity/Paternity leave days",
    { integer: true },
  ),
  maternity_leave: optionalNumberRange(0, 365, "Maternity leave days", {
    integer: true,
  }),
  paternity_leave: optionalNumberRange(0, 365, "Paternity leave days", {
    integer: true,
  }),
  parental_leave: optionalNumberRange(0, 365, "Parental leave days", {
    integer: true,
  }),
  deductions: z.array(deductionSchema).optional(),
  devices: z.array(deviceSchema).optional(),
  dental_benefit_code: z.enum(["", "1", "2", "3", "4", "5"]).optional(),
});

// --- Step 4: Documentation ---
// Mirrors business-hires-api.md's "Employee onboarding document upload" —
// max 5 documents, one presigned upload or link each.
export const MAX_ONBOARDING_DOCUMENTS = 5;

// Files aren't zod-validated (mirrors the contractor compliance step) —
// size/mime constraints are enforced client-side by FileInput instead.
// file_key/content_type are only set when resuming a draft whose document
// was already uploaded — they let the payload builder pass the existing
// reference straight through instead of re-uploading it.
export const employeeDocumentSchema = z.object({
  name: z.string(),
  type: z.enum(["file", "link"]),
  action_required: z.enum(["upload_signed_copy", "acknowledge"]).optional(),
  file: z.any().optional(),
  file_name: z.string().optional(),
  content_type: z.string().optional(),
  file_key: z.string().optional(),
  size_bytes: z.number().optional(),
  link: z
    .string()
    .url("Enter a valid document URL")
    .refine(
      (value) => value.startsWith("https://"),
      "Document URL must use HTTPS",
    )
    .optional(),
});

const documentsSchema = z.object({
  documents: z.array(employeeDocumentSchema).optional(),
  document_editor_open: z.boolean().optional(),
});

// --- Full Schema (union of all steps) ---
// Cross-field checks (allowances combine into a single API array capped at
// 20, and daily_end_time must differ from daily_start_time) can only be
// expressed after every step schema is merged into one object.
export const employeeCompanyFullSchema = employeeDetailsSchema
  .merge(employmentDetailsSchema)
  .merge(compensationSchema)
  .merge(documentsSchema)
  .refine(
    (data) =>
      (data.fixed_allowances?.length ?? 0) +
        (data.additional_allowances?.length ?? 0) <=
      20,
    {
      message: "You can add up to 20 allowances in total",
      path: ["fixed_allowances"],
    },
  )
  .refine((data) => (data.documents?.length ?? 0) <= MAX_ONBOARDING_DOCUMENTS, {
    message: `You can add up to ${MAX_ONBOARDING_DOCUMENTS} documents`,
    path: ["documents"],
  })
  .refine(
    (data) =>
      !data.daily_start_time ||
      !data.daily_end_time ||
      // Earlier than the start is an overnight shift (e.g. 18:00 to 06:00).
      data.daily_end_time !== data.daily_start_time,
    {
      message: "Daily end time can't be the same as the daily start time",
      path: ["daily_end_time"],
    },
  );

export type EmployeeCompanyFullType = z.infer<typeof employeeCompanyFullSchema>;

export const getEmployeeCompanyFullSchema = (metadata: HireMetadata) =>
  employeeCompanyFullSchema.superRefine((data, ctx) => {
    if (data.sign_up_bonus_enabled && !data.sign_up_bonus_amount)
      ctx.addIssue({
        code: "custom",
        path: ["sign_up_bonus_amount"],
        message: "Enter the sign-up bonus amount or turn off the bonus",
      });
    if (data.document_editor_open)
      ctx.addIssue({
        code: "custom",
        path: ["documents"],
        message: "Upload or cancel the document before continuing",
      });
    for (const [options, value, path] of [
      [metadata.supported_countries, data.country, "country"],
      [metadata.currencies, data.salary_currency, "salary_currency"],
      [metadata.pay_frequencies, data.pay_frequency, "pay_frequency"],
      [
        metadata.compensation_types,
        data.compensation_type,
        "compensation_type",
      ],
      [metadata.employment_types, data.employment_type, "employment_type"],
      [metadata.work_types, data.work_type, "work_type"],
      [metadata.time_off_policy_types, data.time_off_policy, "time_off_policy"],
    ] as const)
      checkHireOption(options, value, path, ctx);
    if (data.devices?.length)
      ctx.addIssue({
        code: "custom",
        path: ["devices"],
        message:
          "Device assignment is not available yet. Remove the devices to continue.",
      });
    for (const name of ["fixed_allowances", "additional_allowances"] as const)
      data[name]?.forEach((allowance, index) => {
        const type = name === "fixed_allowances" ? "fixed" : "additional";
        if (
          !metadata.allowance_types.some((option) => option.key === type) ||
          (allowance.allowance_type && allowance.allowance_type !== type)
        )
          ctx.addIssue({
            code: "custom",
            path: [name, index, "allowance_type"],
            message: "Select a supported allowance type",
          });
        if (allowance.currency && allowance.currency !== data.salary_currency)
          ctx.addIssue({
            code: "custom",
            path: [name, index, "currency"],
            message:
              "Allowances must use the pay currency. Remove and re-add this allowance.",
          });
      });
    data.deductions?.forEach((item, index) => {
      if (!metadata.deduction_types.some((type) => type.key === item.category))
        ctx.addIssue({
          code: "custom",
          path: ["deductions", index, "category"],
          message: "Select a supported deduction type",
        });
      if (
        item.employee.calculation !== "fixed" ||
        (item.company && item.company.calculation !== "fixed") ||
        item.employee.annual_maximum ||
        item.company?.annual_maximum
      )
        ctx.addIssue({
          code: "custom",
          path: ["deductions", index],
          message: "Only fixed deduction amounts are available.",
        });
    });
    if ((data.documents?.length ?? 0) > metadata.max_onboarding_documents)
      ctx.addIssue({
        code: "custom",
        path: ["documents"],
        message: `Add at most ${metadata.max_onboarding_documents} documents`,
      });
    data.documents?.forEach((document, index) => {
      if (!document.name.trim())
        ctx.addIssue({
          code: "custom",
          path: ["documents", index, "name"],
          message: "Document name is required",
        });
      if (document.type === "file") {
        if (!document.file && !document.file_key)
          ctx.addIssue({
            code: "custom",
            path: ["documents", index, "file"],
            message: "Choose a document",
          });
        checkHiringFile(
          document.file ?? document,
          metadata,
          ["documents", index, "file"],
          ctx,
        );
      } else if (!document.link)
        ctx.addIssue({
          code: "custom",
          path: ["documents", index, "link"],
          message: "Enter a document URL",
        });
    });
  });

// The option lists below mirror the keys returned by GET /hires/metadata —
// keep them in sync with that endpoint's worker_types/employment_types/etc.
export const EMPLOYMENT_TYPES = [
  { label: "Full Time", value: "full_time" },
  { label: "Part Time", value: "part_time" },
  { label: "Temporary", value: "temporary" },
  { label: "Intern", value: "intern" },
];

export const WORK_TYPES = [
  { label: "Physical", value: "physical" },
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
];

export const PAY_FREQUENCIES = [
  { label: "Weekly", value: "weekly" },
  { label: "Biweekly", value: "biweekly" },
  { label: "Semimonthly", value: "semimonthly" },
  { label: "Monthly", value: "monthly" },
];

export const WEEKDAYS = [
  { label: "Monday", value: "monday" },
  { label: "Tuesday", value: "tuesday" },
  { label: "Wednesday", value: "wednesday" },
  { label: "Thursday", value: "thursday" },
  { label: "Friday", value: "friday" },
  { label: "Saturday", value: "saturday" },
  { label: "Sunday", value: "sunday" },
];

export const ALLOWANCE_FREQUENCIES = [
  { label: "One-time", value: "one_time" },
  { label: "Weekly", value: "weekly" },
  { label: "Biweekly", value: "biweekly" },
  { label: "Monthly", value: "monthly" },
];

export const TIME_OFF_POLICY_TYPES = [
  { label: "Minimum Legal Requirement", value: "minimum_legal" },
  { label: "Specific Time Off", value: "specific" },
];

export const CURRENCIES = [
  { label: "CAD - Canadian Dollar", value: "CAD" },
  { label: "GBP - British Pound", value: "GBP" },
  { label: "NGN - Nigerian Naira", value: "NGN" },
  { label: "USD - US Dollar", value: "USD" },
];
