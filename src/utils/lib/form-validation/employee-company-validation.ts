import { z } from "zod";

// --- Step 1: Employee Details ---
export const employeeDetailsSchema = z.object({
  full_name: z.string().min(1, "Full name is required"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(7, "Phone number is required"),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State/Province is required"),
});

// --- Step 2: Employment Details ---
export const employmentDetailsSchema = z.object({
  job_title: z.string().min(1, "Job title is required"),
  department: z.string().min(1, "Department is required"),
  manager: z.string().optional(),
  job_description_file: z.any().optional(),
  employment_type: z.string().min(1, "Employment type is required"),
  start_date: z.string().min(1, "Start date is required"),
  work_type: z.string().min(1, "Work type is required"),
  employee_id: z.string().optional(),
  working_hours_per_week: z.string().optional(),
  working_days: z.string().optional(),
  daily_start_time: z.string().optional(),
  daily_end_time: z.string().optional(),
});

// --- Step 3: Compensation ---
export const compensationSchema = z.object({
  annual_salary: z.string().min(1, "Annual salary is required"),
  salary_currency: z.string().min(1, "Currency is required"),
  pay_frequency: z.string().min(1, "Pay frequency is required"),
  sign_up_bonus_enabled: z.boolean().optional(),
  sign_up_bonus_amount: z.string().optional(),
  fixed_allowances: z
    .array(z.object({ name: z.string(), amount: z.string() }))
    .optional(),
  additional_allowances: z
    .array(z.object({ name: z.string(), amount: z.string() }))
    .optional(),
  time_off_policy: z.enum(["minimum_legal", "specific"]).optional(),
  sick_leave: z.string().optional(),
  annual_leave: z.string().optional(),
  personal_leave: z.string().optional(),
  termination_notice: z.string().optional(),
  maternity_leave_enabled: z.boolean().optional(),
  maternity_leave: z.string().optional(),
  paternity_leave_enabled: z.boolean().optional(),
  paternity_leave: z.string().optional(),
  parental_leave_enabled: z.boolean().optional(),
  parental_leave: z.string().optional(),
  probation_period: z.string().optional(),
  tools_and_devices: z
    .array(z.object({ name: z.string() }))
    .optional(),
  healthcare: z.array(z.object({ name: z.string() })).optional(),
  pension: z.array(z.object({ name: z.string() })).optional(),
});

// --- Full Schema (union of all steps) ---
export const employeeCompanyFullSchema = employeeDetailsSchema
  .merge(employmentDetailsSchema)
  .merge(compensationSchema);

export type EmployeeCompanyFullType = z.infer<typeof employeeCompanyFullSchema>;

// Map of which fields belong to which step for targeted validation
export const EMPLOYEE_STEP_FIELDS: (keyof EmployeeCompanyFullType)[][] = [
  // Step 0: Employee Details
  ["full_name", "email", "phone", "country", "state"],
  // Step 1: Employment Details
  ["job_title", "department", "employment_type", "start_date", "work_type"],
  // Step 2: Compensation
  ["annual_salary", "salary_currency", "pay_frequency"],
  // Step 3: Review — no extra validation needed
  [],
];

export const EMPLOYMENT_TYPES = [
  { label: "Full Time", value: "full_time" },
  { label: "Part Time", value: "part_time" },
  { label: "Contract", value: "contract" },
  { label: "Intern", value: "intern" },
];

export const WORK_TYPES = [
  { label: "Physical", value: "physical" },
  { label: "Remote", value: "remote" },
  { label: "Hybrid", value: "hybrid" },
];

export const PAY_FREQUENCIES = [
  { label: "Monthly", value: "monthly" },
  { label: "Bi-Weekly", value: "bi_weekly" },
  { label: "Weekly", value: "weekly" },
];

export const LEAVE_DAY_OPTIONS = [
  { label: "0 Days", value: "0" },
  { label: "5 Days", value: "5" },
  { label: "10 Days", value: "10" },
  { label: "14 Days", value: "14" },
  { label: "20 Days", value: "20" },
  { label: "25 Days", value: "25" },
  { label: "30 Days", value: "30" },
  { label: "60 Days", value: "60" },
  { label: "90 Days", value: "90" },
];

export const PROBATION_OPTIONS = [
  { label: "None", value: "none" },
  { label: "30 Days", value: "30" },
  { label: "60 Days", value: "60" },
  { label: "90 Days", value: "90" },
  { label: "180 Days", value: "180" },
];

export const CURRENCIES = [
  { label: "CAD - Canadian Dollar", value: "CAD" },
  { label: "USD - US Dollar", value: "USD" },
  { label: "EUR - Euro", value: "EUR" },
  { label: "GBP - British Pound", value: "GBP" },
  { label: "NGN - Nigerian Naira", value: "NGN" },
];
