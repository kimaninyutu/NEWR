import { z } from "zod";

// --- STEP 1: Business Details ---
export const businessDetailSchema = z.object({
  business_name: z.string().min(1, "Business name is required"),
  business_type: z.string().min(1, "Business type is required"),
  registration_number: z.string().min(1, "Registration number is required"),
  trading_name: z.string().optional().or(z.literal("")),
  incorporation_country: z
    .string()
    .min(1, "Country of incorporation is required"),
  incorporation_date: z.string().min(1, "Incorporation date is required"),
  industry_type: z.string().min(1, "Industry type is required"),
  business_description: z
    .string()
    .min(1, "Business description is required")
    .max(1000, "Business description must be at most 1000 characters"),
  source_of_funds: z.string().min(1, "Source of funds is required"),
  estimated_annual_revenue: z
    .string()
    .min(1, "Estimated annual revenue is required"),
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
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  zip_code: z.string().min(3, "Postal code is required"),
});

// --- STEP 2: Business Owner ---
export const businessOwnerSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  ownership_percentage: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= 0 && num <= 100;
  }, "Percentage must be between 0 and 100"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().optional().or(z.null()).or(z.literal("")),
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

      if (isNaN(birthDate.getTime())) return false;

      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (
          monthDiff < 0 ||
          (monthDiff === 0 && today.getDate() < birthDate.getDate())
      ) {
        age--;
      }
      return age >= 18;
    }, "You must be at least 18 years old"),
  nationality: z.string().min(1, "Nationality is required"),
  id_document_type: z.string().min(1, "Document type is required"),
  id_document_number: z.string().optional().or(z.null()).or(z.literal("")),
  id_expiry_date: z
    .string()
    .optional()
    .or(z.null())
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
  idDocument: z.instanceof(File).optional().or(z.null()),
  idDocumentBack: z.instanceof(File).optional().or(z.null()),
  proofOfAddress: z.instanceof(File).optional().or(z.null()),
  owner_id: z.string().optional(),
  id_document_front_file_id: z.string().optional().or(z.null()),
  id_document_back_file_id: z.string().optional().or(z.null()),
  proof_of_address_file_id: z.string().optional().or(z.null()),
  is_beneficial_owner: z.boolean().optional(),
  is_signer: z.boolean().optional(),
  has_control: z.boolean().optional(),
});

// --- STEP 3: Business Documents ---
export const businessDocumentsSchema = z.object({
  documentType: z.string().min(1, "Document type is required"),
  documentName: z.string().min(1, "Document name is required"),
  file: z.instanceof(File).optional().or(z.null()),
  document_id: z.string().optional(),
});

// --- Combined Schema for Final Submission ---
export const kybFullSchema = z.object({
  business_name: z.string().min(1, "Business name is required"),
  business_type: z.string().min(1, "Business type is required"),
  registration_number: z.string().min(1, "Registration number is required"),
  trading_name: z.string().optional().or(z.literal("")),
  incorporation_country: z
    .string()
    .min(1, "Country of incorporation is required"),
  incorporation_date: z.string().min(1, "Incorporation date is required"),
  industry_type: z.string().min(1, "Industry type is required"),
  business_description: z
    .string()
    .min(1, "Business description is required")
    .max(1000, "Business description must be at most 1000 characters"),
  source_of_funds: z.string().min(1, "Source of funds is required"),
  estimated_annual_revenue: z
    .string()
    .min(1, "Estimated annual revenue is required"),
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
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  zip_code: z.string().min(3, "Postal code is required"),

  // Nested arrays for multi-step
  owners: z.array(businessOwnerSchema).min(1, "At least one owner is required"),
  documents: z
    .array(businessDocumentsSchema)
    .min(1, "At least one document is required"),

  // Final Review
});

// Types
export type BusinessDetailType = z.infer<typeof businessDetailSchema>;
export type BusinessOwnerType = z.infer<typeof businessOwnerSchema>;
export type BusinessDocumentsType = z.infer<typeof businessDocumentsSchema>;
export type KybFullType = z.infer<typeof kybFullSchema>;
