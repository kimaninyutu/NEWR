import { z } from "zod";
import { fileSchema } from "./fileSize-validation";

// Helper used in both schemas to validate revenue consistency
const revenueConsistencyCheck = (
  data: { estimated_annual_revenue?: string; expected_monthly_payments?: number | string },
  ctx: z.RefinementCtx
) => {
  if (data.estimated_annual_revenue && data.expected_monthly_payments !== undefined) {
    const parts = String(data.estimated_annual_revenue).split("_");
    const lastPart = parts[parts.length - 1]?.toLowerCase();
    const annualMax =
      lastPart === "plus" || lastPart === "above" || lastPart === "more"
        ? Infinity
        : parseInt(parts[parts.length - 1], 10);
    const monthly =
      typeof data.expected_monthly_payments === "string"
        ? parseInt(data.expected_monthly_payments, 10)
        : data.expected_monthly_payments;
    if (!isNaN(monthly) && isFinite(annualMax) && monthly * 12 > annualMax) {
      ctx.addIssue({
        path: ["expected_monthly_payments"],
        code: z.ZodIssueCode.custom,
        message: "Monthly payments are inconsistent with your selected annual revenue range",
      });
    }
  }
};

// --- Business Details ---
export const businessDetailSchema = z
  .object({
    business_name: z.string().min(1, "Business name is required"),
    business_type: z.string().min(1, "Business type is required"),
    registration_number: z.string().min(1, "Registration number is required"),
    trading_name: z.string().optional().or(z.literal("")),
    incorporation_country: z.string().min(1, "Country of incorporation is required"),
    incorporation_date: z
      .string()
      .min(1, "Incorporation date is required")
      .refine((val) => {
        if (!val) return false;
        const date = new Date(val);
        return !isNaN(date.getTime()) && date < new Date();
      }, "Incorporation date must be in the past"),
    industry_type: z
      .string()
      .trim()
      .min(1, "Industry type is required")
      .max(100, "Industry type must be at most 100 characters"),
    business_description: z
      .string()
      .min(1, "Business description is required")
      .max(1000, "Business description must be at most 1000 characters"),
    source_of_funds: z.string().min(1, "Source of funds is required"),
    estimated_annual_revenue: z.string().min(1, "Estimated annual revenue is required"),
    expected_monthly_payments: z
      .union([z.number(), z.string()])
      .refine((val) => {
        const num = typeof val === "number" ? val : parseInt(val, 10);
        return !isNaN(num) && num >= 0;
      }, "Must be a non-negative integer"),
    account_purpose: z.string().min(1, "Account purpose is required"),
    email: z.string().email("Please enter a valid email address"),
    phone: z.string().min(10, "Please enter a valid phone number"),
    street: z.string().min(1, "Street address is required"),
    state: z.string().min(1, "State/Region is required"),
    city: z.string().min(1, "City is required"),
    zip_code: z.string().min(3, "Postal code is required"),
    tin_label: z.string().optional(),
    tin_value: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tin_label && (!data.tin_value || data.tin_value.trim() === "")) {
      ctx.addIssue({
        path: ["tin_value"],
        code: z.ZodIssueCode.custom,
        message: `Please enter your ${data.tin_label}`,
      });
    }
    revenueConsistencyCheck(data, ctx);
  });

// Document types that also require the back of the ID (used by both the
// schema below and the conditional back-upload UI in business-owners-form).
export const BACK_ID_REQUIRED_DOCUMENT_TYPES = [
  "drivers_license",
  "resident_permit",
  "id_card",
];

// --- Business Owners ---
const businessOwnerBaseSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  ownership_percentage: z
    .string()
    .min(1, "Ownership percentage is required")
    .refine((val) => {
      const num = parseFloat(val);
      return !isNaN(num) && num > 0 && num <= 100;
    }, "Must be a valid percentage (1-100)"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional(),
  phone_country_code: z.string().nullish(),
  dob: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => {
      if (!val) return false;
      let dateParts = [val];
      if (val.includes("-")) {
        dateParts = val.split("-");
      } else if (val.includes("/")) {
        dateParts = val.split("/");
      }

      let birthDate = new Date(val);
      if (isNaN(birthDate.getTime()) && dateParts.length === 3) {
        const day = parseInt(dateParts[0], 10);
        const month = parseInt(dateParts[1], 10) - 1;
        const year = parseInt(dateParts[2], 10);
        birthDate = new Date(year, month, day);
      }

      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age >= 18;
    }, "Owner must be at least 18 years old"),
  nationality: z.string().min(1, "Nationality is required"),
  id_document_type: z.string().min(1, "Document type is required"),
  id_document_number: z.string().optional().or(z.literal("")),
  id_expiry_date: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine((val) => {
      if (!val) return true;
      const expiry = new Date(val);
      return !isNaN(expiry.getTime()) && expiry > new Date();
    }, "Document expiry date must be in the future"),
  street: z.string().optional().or(z.null()).or(z.literal("")),
  city: z.string().optional().or(z.null()).or(z.literal("")),
  state: z.string().optional().or(z.null()).or(z.literal("")),
  zip_code: z.string().optional().or(z.null()).or(z.literal("")),
  country: z.string().optional().or(z.null()).or(z.literal("")),
  idDocument: fileSchema,
  idDocumentBack: fileSchema,
  owner_id: z.string().optional(),
  id_document_front_file_id: z.string().optional().or(z.null()),
  id_document_back_file_id: z.string().optional().or(z.null()),
  id_document_front_url: z.string().optional().or(z.null()),
  id_document_back_url: z.string().optional().or(z.null()),
  is_beneficial_owner: z.boolean().optional(),
  is_signer: z.boolean().optional(),
  has_control: z.boolean().optional(),
});

export const businessOwnerSchema = businessOwnerBaseSchema.superRefine(
  (data, ctx) => {
    // A document is only required the first time — once id_document_*_file_id
    // is set (already uploaded to the backend), editing the owner shouldn't
    // force a re-upload, since the stored File object can't be rehydrated.
    if (!data.idDocument && !data.id_document_front_file_id) {
      ctx.addIssue({
        path: ["idDocument"],
        code: z.ZodIssueCode.custom,
        message: "Front ID document is required",
      });
    }
    if (
      BACK_ID_REQUIRED_DOCUMENT_TYPES.includes(data.id_document_type) &&
      !data.idDocumentBack &&
      !data.id_document_back_file_id
    ) {
      ctx.addIssue({
        path: ["idDocumentBack"],
        code: z.ZodIssueCode.custom,
        message: "Back ID document is required",
      });
    }
  },
);

// --- Business Documents ---
export const businessDocumentsSchema = z.object({
  documentType: z.string().min(1, "Document type is required"),
  documentName: z.string().min(1, "Document name is required"),
  file: fileSchema,
  document_id: z.string().optional(),
});

// --- Combined Schema for Final Submission ---
export const kybFullSchema = z
  .object({
    business_name: z.string().min(1, "Business name is required"),
    business_type: z.string().min(1, "Business type is required"),
    registration_number: z.string().min(1, "Registration number is required"),
    trading_name: z.string().optional().or(z.literal("")),
    incorporation_country: z.string().min(1, "Country of incorporation is required"),
    incorporation_date: z
      .string()
      .min(1, "Incorporation date is required")
      .refine((val) => {
        if (!val) return false;
        const date = new Date(val);
        return !isNaN(date.getTime()) && date < new Date();
      }, "Incorporation date must be in the past"),
    industry_type: z
      .string()
      .trim()
      .min(1, "Industry type is required")
      .max(100, "Industry type must be at most 100 characters"),
    business_description: z
      .string()
      .min(1, "Business description is required")
      .max(1000, "Business description must be at most 1000 characters"),
    source_of_funds: z.string().min(1, "Source of funds is required"),
    estimated_annual_revenue: z.string().min(1, "Estimated annual revenue is required"),
    expected_monthly_payments: z
      .union([z.number(), z.string()])
      .refine((val) => {
        const num = typeof val === "number" ? val : parseInt(val, 10);
        return !isNaN(num) && num >= 0;
      }, "Must be a non-negative integer"),
    account_purpose: z.string().min(1, "Account purpose is required"),
    email: z.string().email("Please enter a valid email address"),
    phone: z.string().min(10, "Please enter a valid phone number"),
    street: z.string().min(1, "Street address is required"),
    state: z.string().min(1, "State/Region is required"),
    city: z.string().min(1, "City is required"),
    zip_code: z.string().min(3, "Postal code is required"),
    tin_label: z.string().optional(),
    tin_value: z.string().optional(),

    phone_country_code: z.string().nullish(),

    // Nested arrays for multi-step
    owners: z.array(businessOwnerSchema).min(1, "At least one owner is required"),
    documents: z.array(businessDocumentsSchema).min(1, "At least one document is required"),
  })
  .superRefine((data, ctx) => {
    if (data.tin_label && (!data.tin_value || data.tin_value.trim() === "")) {
      ctx.addIssue({
        path: ["tin_value"],
        code: z.ZodIssueCode.custom,
        message: `Please enter your ${data.tin_label}`,
      });
    }
    revenueConsistencyCheck(data, ctx);
  });

// Types
export type BusinessDetailType = z.infer<typeof businessDetailSchema>;
export type BusinessOwnerType = z.infer<typeof businessOwnerSchema>;
export type BusinessDocumentsType = z.infer<typeof businessDocumentsSchema>;
export type KybFullType = z.infer<typeof kybFullSchema>;
