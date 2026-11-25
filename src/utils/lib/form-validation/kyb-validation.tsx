import { z } from "zod";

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

const optionalText = z.string().optional().or(z.literal("")).or(z.null());
const WEBSITE_PATTERN = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i;

// Answers global wallet providers need for business verification (provider-neutral).
export const kybComplianceShape = {
  industry_code: z.string().min(1, "Industry is required"),
  website: optionalText.refine(
    (val) => !val || WEBSITE_PATTERN.test(val.trim()),
    "Enter a valid website, e.g. https://example.com",
  ),
  account_purpose_other: optionalText,
  operating_same_as_registered: z.boolean(),
  operating_street: optionalText,
  operating_city: optionalText,
  operating_state: optionalText,
  operating_zip_code: optionalText,
  operating_country: optionalText,
  high_risk_activities: z
    .array(z.string())
    .min(1, 'Select the activities that apply, or "None of the above"'),
  high_risk_activities_explanation: optionalText,
  operates_in_prohibited_countries: z.boolean().nullable(),
  conducts_money_services: z.boolean().nullable(),
  money_services_description: optionalText,
  money_services_through_platform: z.boolean().nullable().optional(),
  has_material_intermediary_ownership: z.boolean().nullable(),
};

type KybComplianceValues = {
  account_purpose?: string;
  account_purpose_other?: string | null;
  operating_same_as_registered?: boolean;
  operating_street?: string | null;
  operating_city?: string | null;
  operating_country?: string | null;
  high_risk_activities?: string[];
  high_risk_activities_explanation?: string | null;
  operates_in_prohibited_countries?: boolean | null;
  conducts_money_services?: boolean | null;
  money_services_description?: string | null;
  money_services_through_platform?: boolean | null;
  has_material_intermediary_ownership?: boolean | null;
};

export const kybComplianceRefine = (data: KybComplianceValues, ctx: z.RefinementCtx) => {
  const issue = (path: string, message: string) =>
    ctx.addIssue({ path: [path], code: z.ZodIssueCode.custom, message });

  if (data.account_purpose === "other" && !data.account_purpose_other?.trim()) {
    issue("account_purpose_other", "Describe the account purpose");
  }
  if (data.operating_same_as_registered === false) {
    if (!data.operating_country) issue("operating_country", "Operating country is required");
    if (!data.operating_street?.trim()) issue("operating_street", "Operating street address is required");
    if (!data.operating_city) issue("operating_city", "Operating city is required");
  }
  const activities = data.high_risk_activities ?? [];
  if (activities.includes("none_of_the_above") && activities.length > 1) {
    issue("high_risk_activities", '"None of the above" cannot be combined with other activities');
  } else if (activities.length > 0 && !activities.includes("none_of_the_above") && !data.high_risk_activities_explanation?.trim()) {
    issue("high_risk_activities_explanation", "Explain the high-risk activities your business conducts");
  }
  if (data.operates_in_prohibited_countries == null) {
    issue("operates_in_prohibited_countries", "Please answer this question");
  }
  if (data.conducts_money_services == null) {
    issue("conducts_money_services", "Please answer this question");
  } else if (data.conducts_money_services) {
    if (!data.money_services_description?.trim()) {
      issue("money_services_description", "Describe the money services your business provides");
    }
    if (data.money_services_through_platform == null) {
      issue("money_services_through_platform", "Please answer this question");
    }
  }
  if (data.has_material_intermediary_ownership == null) {
    issue("has_material_intermediary_ownership", "Please answer this question");
  }
};

// --- Business Details ---
const businessDetailsShape = {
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
  business_description: z
    .string()
    .min(1, "Business description is required")
    .max(1000, "Business description must be at most 1000 characters"),
  source_of_funds: z.string().min(1, "Source of funds is required"),
  source_of_funds_description: z
    .string()
    .trim()
    .min(1, "Describe where your business funds come from")
    .max(1000, "Must be at most 1000 characters"),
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
  ...kybComplianceShape,
};

const businessDetailsRefine = (
  data: z.infer<z.ZodObject<typeof businessDetailsShape>>,
  ctx: z.RefinementCtx,
) => {
  if (data.tin_label && (!data.tin_value || data.tin_value.trim() === "")) {
    ctx.addIssue({
      path: ["tin_value"],
      code: z.ZodIssueCode.custom,
      message: `Please enter your ${data.tin_label}`,
    });
  }
  revenueConsistencyCheck(data, ctx);
  kybComplianceRefine(data, ctx);
};

export const businessDetailSchema = z.object(businessDetailsShape).superRefine(businessDetailsRefine);

// Step-1 fields validated before the business is saved.
export const BUSINESS_DETAIL_FIELDS = Object.keys(businessDetailsShape) as Array<keyof typeof businessDetailsShape>;

// --- Combined Schema for Final Submission ---
export const kybFullSchema = z
  .object({
    ...businessDetailsShape,
    ownership_attested: z.boolean().optional(),
    // Server-derived label for industry_code; display only.
    industry_type: z.string().optional(),

    phone_country_code: z.string().nullish(),
  })
  .superRefine(businessDetailsRefine);

// Types
export type BusinessDetailType = z.infer<typeof businessDetailSchema>;
export type KybFullType = z.infer<typeof kybFullSchema>;
