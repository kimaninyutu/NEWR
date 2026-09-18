import { z } from "zod";
import {
  CURRENCIES,
  isValidDateStr,
  isPositiveDecimal,
  isNonNegativeDecimal,
  isValidPhone,
} from "@/utils/lib/form-validation/employee-company-validation";

// --- Step 1: Personal Details ---
// state_province and city are optional/nullable per the API — only
// full_name, email, phone and country are required.
export const contractorPersonalDetailsSchema = z.object({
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

// --- Step 2: Contract Details ---
// Only job_title, job_description, start_date and end_date are accepted by
// POST /hires for a contractor — everything else on this step lives only on
// the employee payload.
export const contractorContractDetailsSchema = z.object({
  job_title: z
    .string()
    .min(1, "Job title is required")
    .max(150, "Job title must be at most 150 characters"),
  job_description: z
    .string()
    .max(5000, "Job description must be at most 5,000 characters")
    .optional(),
  start_date: z
    .string()
    .min(1, "Start date is required")
    .refine(isValidDateStr, "Enter a valid date"),
  end_date: z
    .string()
    .optional()
    .refine((v) => !v || isValidDateStr(v), "Enter a valid date"),
});

// --- Step 3: Payment ---
// payment_due and first_payment_date are optional/nullable per the API.
export const contractorPaymentSchema = z.object({
  rate_type: z.string().min(1, "Rate type is required"),
  pay_rate: z
    .string()
    .min(1, "Pay rate is required")
    .refine(isPositiveDecimal, "Enter a valid positive amount"),
  pay_rate_currency: z.string().min(1, "Currency is required"),
  pay_frequency: z.string().min(1, "Pay frequency is required"),
  payment_due: z
    .string()
    .max(100, "Payment due must be at most 100 characters")
    .optional(),
  first_payment_date: z
    .string()
    .optional()
    .refine((v) => !v || isValidDateStr(v), "Enter a valid date"),
  first_payment_amount_type: z
    .enum(["calculated", "full", "custom"])
    .optional(),
  custom_payment_amount: z
    .string()
    .optional()
    .refine((v) => !v || isNonNegativeDecimal(v), "Enter a valid amount"),
});

// --- Step 4: Compliance ---
// A field holds a fresh File pending upload, an ExistingContractorFile
// reference when resuming a draft whose document is already uploaded
// (there's no File object for it — it's carried by file_key instead), or
// null/undefined when empty.
export interface ExistingContractorFile {
  isExisting: true;
  file_key: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
}

export const isExistingContractorFile = (
  value: unknown,
): value is ExistingContractorFile =>
  !!value &&
  typeof value === "object" &&
  (value as { isExisting?: unknown }).isExisting === true;

export const contractorComplianceSchema = z.object({
  contract_agreement_file: z.any().optional(),
  require_compliance_document: z.boolean().optional(),
  compliance_document_file: z.any().optional(),
  additional_documents_file: z.any().optional(),
});

// --- Full Schema (union of all steps) ---
// `custom_payment_amount` is required by the API when
// `first_payment_amount_type` is "custom" (compensation.payment_terms.first_payment_amount).
// `end_date` must be on/after `start_date` when both are set.
export const contractorFullSchema = contractorPersonalDetailsSchema
  .merge(contractorContractDetailsSchema)
  .merge(contractorPaymentSchema)
  .merge(contractorComplianceSchema)
  .refine(
    (data) =>
      data.first_payment_amount_type !== "custom" ||
      !!data.custom_payment_amount,
    {
      message: "Custom payment amount is required",
      path: ["custom_payment_amount"],
    },
  )
  .refine(
    (data) =>
      !data.start_date || !data.end_date || data.end_date >= data.start_date,
    {
      message: "End date must be on or after the start date",
      path: ["end_date"],
    },
  );

export type ContractorFullType = z.infer<typeof contractorFullSchema>;

export const CONTRACTOR_STEP_FIELDS: (keyof ContractorFullType)[][] = [
  ["full_name", "email", "phone", "country", "state", "city"],
  ["job_title", "job_description", "start_date", "end_date"],
  [
    "rate_type",
    "pay_rate",
    "pay_rate_currency",
    "pay_frequency",
    "payment_due",
    "first_payment_date",
    "custom_payment_amount",
  ],
  [],
  [],
];

// Mirrors GET /hires/metadata's contractor_rate_types.
export const RATE_TYPES = [
  { label: "Hourly", value: "hourly" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Fixed", value: "fixed" },
];

export const PAYMENT_DUE_OPTIONS = [
  { label: "Same Day", value: "Same Day" },
  { label: "Net 7", value: "Net 7" },
  { label: "Net 15", value: "Net 15" },
  { label: "Net 30", value: "Net 30" },
];

// Mirrors GET /hires/metadata's document_categories.
export const DOCUMENT_CATEGORIES = {
  CONTRACT_AGREEMENT: "contract_agreement",
  COMPLIANCE: "compliance",
  ADDITIONAL: "additional",
} as const;

// Mirrors GET /hires/metadata's uploads (accepted_mime_types/max_size_bytes).
export const ACCEPTED_DOCUMENT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];
export const MAX_DOCUMENT_SIZE_BYTES = 5 * 1024 * 1024;

export { CURRENCIES };
export { PAY_FREQUENCIES } from "@/utils/lib/form-validation/employee-company-validation";
