import { z } from "zod";
import {
  EMPLOYMENT_TYPES,
  WORK_TYPES,
  PAY_FREQUENCIES,
  CURRENCIES,
} from "@/utils/lib/form-validation/employee-company-validation";

// --- Step 1: Personal Details ---
export const contractorPersonalDetailsSchema = z.object({
  full_name: z.string().min(1, "Full name is required"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(7, "Phone number is required"),
  country: z.string().min(1, "Country is required"),
  state: z.string().min(1, "State/Province is required"),
});

// --- Step 2: Contract Details ---
export const contractorContractDetailsSchema = z.object({
  job_title: z.string().min(1, "Job title is required"),
  department: z.string().min(1, "Department is required"),
  manager: z.string().optional(),
  job_description_file: z.any().optional(),
  employment_type: z.string().min(1, "Employment type is required"),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().optional(),
  work_type: z.string().min(1, "Work type is required"),
  employee_id: z.string().optional(),
  working_hours_per_week: z.string().optional(),
  working_days: z.string().optional(),
  daily_start_time: z.string().optional(),
  daily_end_time: z.string().optional(),
});

// --- Step 3: Payment ---
export const contractorPaymentSchema = z.object({
  contract_type: z.string().min(1, "Contract type is required"),
  pay_rate: z.string().min(1, "Pay rate is required"),
  pay_rate_currency: z.string().min(1, "Currency is required"),
  pay_frequency: z.string().min(1, "Pay frequency is required"),
  payment_due: z.string().min(1, "Payment due is required"),
  first_payment_date: z.string().min(1, "First payment date is required"),
  first_payment_amount_type: z
    .enum(["calculated", "full", "custom"])
    .optional(),
  custom_payment_amount: z.string().optional(),
  tools_and_devices: z.array(z.object({ name: z.string() })).optional(),
});

// --- Step 4: Compliance ---
export const contractorComplianceSchema = z.object({
  contract_agreement_file: z.any().optional(),
  require_compliance_document: z.boolean().optional(),
  additional_documents_file: z.any().optional(),
});

// --- Full Schema (union of all steps) ---
export const contractorFullSchema = contractorPersonalDetailsSchema
  .merge(contractorContractDetailsSchema)
  .merge(contractorPaymentSchema)
  .merge(contractorComplianceSchema);

export type ContractorFullType = z.infer<typeof contractorFullSchema>;

export const CONTRACTOR_STEP_FIELDS: (keyof ContractorFullType)[][] = [
  ["full_name", "email", "phone", "country", "state"],
  ["job_title", "department", "employment_type", "start_date", "work_type"],
  [
    "contract_type",
    "pay_rate",
    "pay_rate_currency",
    "pay_frequency",
    "payment_due",
    "first_payment_date",
  ],
  [],
  [],
];

export const CONTRACT_TYPES = [
  { label: "Hourly", value: "hourly" },
  { label: "Fixed Rate", value: "fixed" },
];

export const PAYMENT_DUE_OPTIONS = [
  { label: "Same Day", value: "same_day" },
  { label: "Net 7", value: "net_7" },
  { label: "Net 15", value: "net_15" },
  { label: "Net 30", value: "net_30" },
];

export { EMPLOYMENT_TYPES, WORK_TYPES, PAY_FREQUENCIES, CURRENCIES };
