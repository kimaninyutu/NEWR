import { z } from "zod";
import type { HireMetadata } from "../types/hiring.types";
import { checkHireOption, checkHiringFile } from "./hiring-metadata-validation";
import {
  CURRENCIES,
  isValidDateStr,
  isPositiveDecimal,
  isNonNegativeDecimal,
  isValidPhone,
} from "@/utils/lib/form-validation/employee-company-validation";

export type ContractorType = "individual" | "business";

export const parseNoticePeriod = (value: string) => {
  if (!value.trim()) return null;
  const match = /^(\d+)\s*(?:days?)?$/i.exec(value.trim());
  const days = match ? Number(match[1]) : NaN;
  return Number.isInteger(days) && days >= 0 && days <= 3650 ? days : undefined;
};

export const ENGAGEMENT_TYPES = [
  { label: "Fixed Term", value: "fixed_term" },
  { label: "Ongoing engagement", value: "ongoing" },
  { label: "Project Based", value: "project_based" },
];

export const WORKING_DAY_OPTIONS = [
  { label: "Monday–Friday", value: "weekdays" },
  { label: "Monday–Saturday", value: "six_days" },
  { label: "Every day", value: "every_day" },
  { label: "Custom", value: "custom" },
];

const optionalDate = z
  .string()
  .optional()
  .refine((value) => !value || isValidDateStr(value), "Enter a valid date");
const optionalTime = z
  .string()
  .optional()
  .refine(
    (value) => !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value),
    "Enter a valid time",
  );

const uploadError = (value: unknown): string | undefined => {
  if (!value) return;
  const file =
    typeof File !== "undefined" && value instanceof File ? value : null;
  const existing = isExistingContractorFile(value) ? value : null;
  if (!file && !existing) return "Please select a valid file";
  const size = file?.size ?? existing?.size_bytes ?? 0;
  const type = file?.type ?? existing?.content_type ?? "";
  if (!ACCEPTED_DOCUMENT_MIME_TYPES.includes(type))
    return "Upload a JPG, PNG or PDF file";
  if (size <= 0 || size > MAX_DOCUMENT_SIZE_BYTES)
    return "File must be between 1 byte and 5MB";
};

const optionalUpload = z
  .any()
  .superRefine((value, ctx) => {
    const error = uploadError(value);
    if (error) ctx.addIssue({ code: "custom", message: error });
  })
  .optional();

export const contractorDocumentSchema = z
  .object({
    name: z.string().trim().min(1, "Document name is required").max(150),
    type: z.enum(["file", "link"]),
    file: z.any().optional(),
    link: z.string().optional(),
    action_required: z.enum(["upload_signed_copy", "acknowledge"]),
    business_document: z.boolean().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "link") {
      try {
        if (new URL(data.link || "").protocol !== "https:") throw new Error();
      } catch {
        ctx.addIssue({
          code: "custom",
          path: ["link"],
          message: "Enter a valid HTTPS document link",
        });
      }
    } else if (!data.file) {
      ctx.addIssue({
        code: "custom",
        path: ["file"],
        message: "Please select a file",
      });
    } else {
      const error = uploadError(data.file);
      if (error)
        ctx.addIssue({ code: "custom", path: ["file"], message: error });
    }
  });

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
  nationality: z.string().optional(),
  business_name: z.string().trim().max(150).optional(),
  state: z
    .string()
    .max(100, "State/Province must be at most 100 characters")
    .optional(),
  city: z.string().max(100, "City must be at most 100 characters").optional(),
});

// --- Step 2: Contract Details ---
// Engagement and scheduling fields also drive the frontend review and preview.
export const contractorContractDetailsSchema = z.object({
  job_title: z
    .string()
    .min(1, "Job title is required")
    .max(150, "Job title must be at most 150 characters"),
  job_description: z
    .string()
    .max(5000, "Job description must be at most 5,000 characters")
    .optional(),
  department: z
    .string()
    .max(100, "Department must be at most 100 characters")
    .optional(),
  manager_name: z
    .string()
    .max(150, "Manager must be at most 150 characters")
    .optional(),
  engagement_type: z
    .enum(["fixed_term", "ongoing", "project_based"])
    .optional(),
  project_name: z
    .string()
    .max(150, "Project name must be at most 150 characters")
    .optional(),
  expected_completion_date: optionalDate,
  notice_period: z
    .string()
    .max(100, "Notice period must be at most 100 characters")
    .optional()
    .refine(
      (value) => !value || parseNoticePeriod(value) !== undefined,
      "Enter a notice period from 0 to 3650 days",
    ),
  working_hours_per_week: z
    .string()
    .optional()
    .refine(
      (value) =>
        !value ||
        (Number.isFinite(Number(value)) &&
          Number(value) > 0 &&
          Number(value) <= 168),
      "Working hours must be greater than 0 and at most 168",
    ),
  working_days: z.enum(["weekdays", "six_days", "every_day", "custom"]).optional(),
  scheduled_working_days: z.array(z.string()).optional(),
  daily_start_time: optionalTime,
  daily_end_time: optionalTime,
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
  payment_contract_type: z.enum(["fixed", "pay_as_you_go"]).optional(),
  invoice_cycle: z.string().optional(),
  client_can_submit_work: z.boolean().optional(),
  contractor_can_submit_work: z.boolean().optional(),
  rate_type: z.enum(["hourly", "daily", "weekly", "monthly", "fixed"], {
    error: "Please select a contract type",
  }),
  pay_rate: z
    .string()
    .min(1, "Pay rate is required")
    .refine(isPositiveDecimal, "Enter a valid positive amount"),
  pay_rate_currency: z.string().min(1, "Currency is required"),
  pay_frequency: z.enum(["weekly", "biweekly", "semimonthly", "monthly"], {
    error: "Please select a pay frequency",
  }),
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
  custom_payment_amount: z.string().optional(),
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
  coverage: z.enum(["full", "limited"]).optional(),
  agreement_signature: z
    .object({
      full_name: z.string(),
      position: z.string(),
      signature: z.string(),
      mode: z.enum(["draw", "type"]),
    })
    .optional(),
  agreement_type: z.enum(["standard", "upload"]).optional(),
  contract_name: z
    .string()
    .max(150, "Contract name must be at most 150 characters")
    .optional(),
  special_clause: z
    .string()
    .max(5000, "Special clause must be at most 5,000 characters")
    .optional(),
  contract_agreement_file: optionalUpload,
  require_compliance_document: z.boolean().optional(),
  compliance_document_file: optionalUpload,
  additional_documents_file: optionalUpload,
  document_editor_open: z.boolean().optional(),
  device_editor_open: z.boolean().optional(),
  additional_documents: z
    .array(contractorDocumentSchema)
    .max(5, "Add at most 5 additional documents")
    .optional(),
  devices: z
    .array(
      z.object({
        name: z.string().trim().min(1, "Device name is required").max(150),
        serial_number: z.string().max(150).optional(),
      }),
    )
    .optional(),
});

// --- Full Schema (union of all steps) ---
// `custom_payment_amount` is required by the API when
// `first_payment_amount_type` is "custom" (compensation.payment_terms.first_payment_amount).
// `end_date` must be on/after `start_date` when both are set.
export const getContractorFullSchema = (
  contractorType: ContractorType,
  metadata?: HireMetadata,
) =>
  contractorPersonalDetailsSchema
    .merge(contractorContractDetailsSchema)
    .merge(contractorPaymentSchema)
    .merge(contractorComplianceSchema)
    .superRefine((data, ctx) => {
      if (metadata) {
        checkHireOption(
          metadata.contractor_countries,
          data.country,
          "country",
          ctx,
        );
        checkHireOption(
          metadata.currencies,
          data.pay_rate_currency,
          "pay_rate_currency",
          ctx,
        );
        checkHireOption(
          metadata.pay_frequencies,
          data.pay_frequency,
          "pay_frequency",
          ctx,
        );
        checkHireOption(
          metadata.engagement_types,
          data.engagement_type,
          "engagement_type",
          ctx,
        );
        checkHireOption(
          metadata.invoice_cycles,
          data.invoice_cycle,
          "invoice_cycle",
          ctx,
        );
        if (data.payment_contract_type)
          checkHireOption(
            metadata.contract_types,
            data.payment_contract_type === "fixed"
              ? "fixed_rate"
              : data.payment_contract_type,
            "payment_contract_type",
            ctx,
          );
        if (data.agreement_type)
          checkHireOption(
            metadata.agreement_types,
            data.agreement_type === "standard"
              ? "rolla_standard"
              : data.agreement_type,
            "agreement_type",
            ctx,
          );
        if (data.payment_contract_type === "fixed")
          checkHireOption(
            metadata.first_payment_types,
            data.first_payment_amount_type,
            "first_payment_amount_type",
            ctx,
          );
        if (data.coverage)
          checkHireOption(
            metadata.coverage_options,
            data.coverage === "full" ? "full_coverage" : "limited_coverage",
            "coverage",
            ctx,
          );
        const due = Number(data.payment_due);
        if (
          data.payment_due &&
          (!Number.isInteger(due) ||
            due < 0 ||
            due > metadata.max_payment_due_days)
        )
          ctx.addIssue({
            code: "custom",
            path: ["payment_due"],
            message: `Enter payment terms from 0 to ${metadata.max_payment_due_days} days`,
          });
        if (
          (data.additional_documents?.length ?? 0) >
          metadata.max_onboarding_documents
        )
          ctx.addIssue({
            code: "custom",
            path: ["additional_documents"],
            message: `Add at most ${metadata.max_onboarding_documents} documents`,
          });
        for (const name of [
          "contract_agreement_file",
          "compliance_document_file",
          "additional_documents_file",
        ] as const)
          checkHiringFile(data[name], metadata, [name], ctx);
        data.additional_documents?.forEach((document, index) => {
          if (document.type === "file")
            checkHiringFile(
              document.file,
              metadata,
              ["additional_documents", index, "file"],
              ctx,
            );
        });
      }
      if (
        data.payment_contract_type === "pay_as_you_go" &&
        !data.client_can_submit_work &&
        !data.contractor_can_submit_work
      )
        ctx.addIssue({
          code: "custom",
          path: ["client_can_submit_work"],
          message: "Choose at least one work submitter",
        });
      if (data.devices?.length)
        ctx.addIssue({
          code: "custom",
          path: ["devices"],
          message:
            "Device assignment is not available yet. Remove the devices to continue.",
        });
      if (data.working_days === "custom" && !data.scheduled_working_days?.length)
        ctx.addIssue({
          code: "custom",
          path: ["scheduled_working_days"],
          message: "Select at least one working day",
        });
      if (contractorType === "business" && !data.business_name?.trim())
        ctx.addIssue({
          code: "custom",
          path: ["business_name"],
          message: "Business name is required",
        });
      if (!data.payment_contract_type)
        ctx.addIssue({
          code: "custom",
          path: ["payment_contract_type"],
          message: "Select a contract type",
        });
      if (!data.agreement_type)
        ctx.addIssue({
          code: "custom",
          path: ["agreement_type"],
          message: "Select an agreement type",
        });
      if (data.agreement_type === "upload" && !data.contract_agreement_file)
        ctx.addIssue({
          code: "custom",
          path: ["contract_agreement_file"],
          message: "Upload your contract agreement",
        });
      if (data.document_editor_open)
        ctx.addIssue({
          code: "custom",
          path: ["additional_documents"],
          message: "Upload or cancel the document before continuing",
        });
      if (data.device_editor_open)
        ctx.addIssue({
          code: "custom",
          path: ["devices"],
          message: "Add or cancel the device before continuing",
        });
      if (
        data.first_payment_amount_type === "custom" &&
        data.custom_payment_amount &&
        !isNonNegativeDecimal(data.custom_payment_amount)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["custom_payment_amount"],
          message: "Enter a valid amount",
        });
      }
      const engagement = data.engagement_type || "fixed_term";
      if (engagement === "fixed_term" && !data.end_date) {
        ctx.addIssue({
          code: "custom",
          path: ["end_date"],
          message: "End date is required for a fixed-term engagement",
        });
      }
      if (engagement === "project_based") {
        if (!data.project_name?.trim())
          ctx.addIssue({
            code: "custom",
            path: ["project_name"],
            message: "Project name or deliverable is required",
          });
        if (!data.expected_completion_date)
          ctx.addIssue({
            code: "custom",
            path: ["expected_completion_date"],
            message: "Expected completion date is required",
          });
        else if (data.expected_completion_date < data.start_date)
          ctx.addIssue({
            code: "custom",
            path: ["expected_completion_date"],
            message: "Completion date must be on or after the start date",
          });
      }
      if (
        data.daily_start_time &&
        data.daily_end_time &&
        data.daily_end_time === data.daily_start_time
      ) {
        // An end time earlier than the start is an overnight shift
        // (e.g. 18:00 to 06:00), so only an identical pair is invalid.
        ctx.addIssue({
          code: "custom",
          path: ["daily_end_time"],
          message: "End time can't be the same as the start time",
        });
      }
    })
    .refine(
      (data) =>
        data.payment_contract_type === "pay_as_you_go" ||
        data.first_payment_amount_type !== "custom" ||
        !!data.custom_payment_amount,
      {
        message: "Custom payment amount is required",
        path: ["custom_payment_amount"],
      },
    )
    .refine(
      (data) =>
        data.engagement_type === "ongoing" ||
        data.engagement_type === "project_based" ||
        !data.start_date ||
        !data.end_date ||
        data.end_date >= data.start_date,
      {
        message: "End date must be on or after the start date",
        path: ["end_date"],
      },
    );

export const contractorFullSchema = getContractorFullSchema("individual");

export type ContractorFullType = z.infer<typeof contractorFullSchema>;

// Mirrors GET /hires/metadata's contractor_rate_types.
export const RATE_TYPES = [
  { label: "Hourly", value: "hourly" },
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Fixed Rate", value: "fixed" },
];

export const PAYMENT_DUE_OPTIONS = [
  { label: "Same Day", value: "0" },
  { label: "Net 7", value: "7" },
  { label: "Net 15", value: "15" },
  { label: "Net 30", value: "30" },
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
