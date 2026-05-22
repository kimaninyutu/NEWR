import { z } from "zod";

// --- STEP 1: Business Details ---
export const businessDetailSchema = z.object({
  businessName: z.string().min(1, "Business name is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  tradingName: z.string().optional(),
  countryOfIncorporation: z
    .string()
    .min(1, "Country of incorporation is required"),
  countryOfOperation: z.string().min(1, "Country of operation is required"),
  businessEmail: z.string().email("Please enter a valid email address"),
  businessPhoneNumber: z.string().min(10, "Please enter a valid phone number"),
  streetAddress: z.string().min(1, "Street address is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  postalCode: z.string().min(1, "Postal code is required"),
});

// --- STEP 2: Business Owner ---
export const businessOwnerSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  ownershipPercentage: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= 0 && num <= 100;
  }, "Percentage must be between 0 and 100"),
  email: z.string().email("Please enter a valid email address"),
  businessPhoneNumber: z.string().min(10, "Please enter a valid phone number"),
  dob: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => {
      const today = new Date();
      const birthDate = new Date(val);
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const isBeforeBirthday =
        monthDiff < 0 ||
        (monthDiff === 0 && today.getDate() < birthDate.getDate());
      return isBeforeBirthday ? age - 1 >= 18 : age >= 18;
    }, "You must be at least 18 years old"),
  nationality: z.string().min(1, "Nationality is required"),
  documentType: z.string().min(1, "Document type is required"),
  idDocument: z.instanceof(File).optional().or(z.null()), // For file uploads
  proofOfAddress: z.instanceof(File).optional().or(z.null()), // For file uploads
});

// --- STEP 3: Business Documents ---
export const businessDocumentsSchema = z.object({
  documentType: z.string().min(1, "Document type is required"),
  documentName: z.string().min(1, "Document name is required"),
  file: z.instanceof(File).optional().or(z.null()),
});

// --- Combined Schema for Final Submission ---
export const kybFullSchema = z.object({
  // Business Details fields are at the root or nested?
  // Based on current registration in BusinessDetailsForm, they are root level
  businessName: z.string().min(1, "Business name is required"),
  registrationNumber: z.string().min(1, "Registration number is required"),
  tradingName: z.string().optional(),
  countryOfIncorporation: z
    .string()
    .min(1, "Country of incorporation is required"),
  countryOfOperation: z.string().min(1, "Country of operation is required"),
  businessEmail: z.string().email("Please enter a valid email address"),
  businessPhoneNumber: z.string().min(10, "Valid phone number is required"),
  streetAddress: z.string().min(1, "Street address is required"),
  state: z.string().min(1, "State is required"),
  city: z.string().min(1, "City is required"),
  postalCode: z.string().min(1, "Postal code is required"),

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
