import { z } from "zod";
import { logoFileSchema } from "./fileSize-validation";

// --- Step 1: Business Info ---
export const businessInfoSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  business_email: z.string().email("Please enter a valid email address"),
  billing_address: z.string().min(3, "Billing address is required"),
  business_country: z.string().min(1, "Country is required"),
  business_state: z.string().min(1, "State/Region is required"),
  business_city: z.string().min(1, "City is required"),
  business_zip_code: z.string().min(3, "Postal code is required"),
  // Nullable at the type level (see initialValues); presence is enforced
  // in invoiceFullSchema's superRefine below, alongside the other required checks.
  company_logo: logoFileSchema,
});

// --- Step 2: Client Info ---
const clientInfoBaseSchema = z.object({
  selected_client_id: z.string().optional(),
  client_name: z.string().optional(),
  client_email: z.string().optional(),
  client_currency: z.string().optional(),
  client_address: z.string().optional(),
  client_country: z.string().optional(),
  client_state: z.string().optional(),
  client_city: z.string().optional(),
  client_zip_code: z.string().optional(),
  save_client: z.boolean().optional(),
});

export const clientInfoSchema = clientInfoBaseSchema.superRefine((data, ctx) => {
  if (!data.selected_client_id) {
    if (!data.client_name || data.client_name.trim() === "") {
      ctx.addIssue({
        code: "custom",
        path: ["client_name"],
        message: "Client name is required",
      });
    }
    if (!data.client_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.client_email)) {
      ctx.addIssue({
        code: "custom",
        path: ["client_email"],
        message: "Valid email is required",
      });
    }
  }
});

// --- Step 3: Invoice Details ---
export const invoiceDetailsSchema = z.object({
  // Optional — when blank the server assigns a sequential number on send
  invoice_number: z
    .string()
    .max(50, "Invoice number must be at most 50 characters")
    .regex(
      /^[A-Za-z0-9./_-]*$/,
      "Only letters, numbers and . - _ / are allowed",
    )
    .optional(),
  invoice_title: z.string().min(1, "Invoice title is required"),
  currency: z.string().min(1, "Currency is required"),
  issue_date: z.string().optional(),
  due_date: z
    .string()
    .min(1, "Due date is required")
    .refine((val) => {
      if (!val) return false;
      const date = new Date(val);
      return !isNaN(date.getTime()) && date > new Date();
    }, "Due date must be in the future"),
  reminder: z.string().optional(),
  // Payment Receiving Options
  payment_receiving_currencies: z.array(z.string()).optional(),
  payment_receiving_methods: z
    .record(z.string(), z.array(z.string()))
    .optional(),
  deposit_wallet: z.string().optional(),
});

// --- Step 4: Service Details ---
export const lineItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required"),
  quantity: z.number().gt(0, "Quantity must be greater than 0"),
  unit_price: z.number().min(0, "Unit price must be non-negative"),
  total: z.number(),
});

export const serviceDetailsSchema = z.object({
  items: z.array(lineItemSchema).min(1, "At least one line item is required"),
  notes: z.string().max(5000, "Notes must be at most 5000 characters").optional(),
  tax: z.number().min(0).max(100).optional(),
  discount: z.number().min(0).max(100).optional(),
  subtotal: z.number().optional(),
  total: z.number().optional(),
  payment_method: z.string().optional(),
  client_pays_fee: z.boolean().optional(),
});

// --- Combined Full Schema ---
export const invoiceFullSchema = businessInfoSchema
  .merge(clientInfoBaseSchema)
  .merge(invoiceDetailsSchema)
  .merge(serviceDetailsSchema)
  .superRefine((data, ctx) => {
    if (!data.company_logo) {
      ctx.addIssue({
        code: "custom",
        path: ["company_logo"],
        message: "Logo is required",
      });
    }
    if (!data.selected_client_id) {
      if (!data.client_name || data.client_name.trim() === "") {
        ctx.addIssue({
          code: "custom",
          path: ["client_name"],
          message: "Client name is required",
        });
      }
      if (!data.client_email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.client_email)) {
        ctx.addIssue({
          code: "custom",
          path: ["client_email"],
          message: "Valid email is required",
        });
      }
    }
  });

// --- Types ---
export type BusinessInfoType = z.infer<typeof businessInfoSchema>;
export type ClientInfoType = z.infer<typeof clientInfoSchema>;
export type InvoiceDetailsType = z.infer<typeof invoiceDetailsSchema>;
export type LineItemType = z.infer<typeof lineItemSchema>;
export type ServiceDetailsType = z.infer<typeof serviceDetailsSchema>;
export type InvoiceFullType = z.infer<typeof invoiceFullSchema>;

// --- Step field maps (used for per-step trigger) ---
export const INVOICE_STEP_FIELDS: Record<number, (keyof InvoiceFullType)[]> = {
  0: [
    "company_name",
    "business_email",
    "billing_address",
    "business_country",
    "business_state",
    "business_city",
    "business_zip_code",
    "company_logo",
  ],
  1: ["selected_client_id", "client_name", "client_email"],
  2: ["invoice_number", "invoice_title", "currency", "due_date"],
  3: ["items"],
  4: [], // Review step — no fields to trigger
};

// Validation for adding client

export const addClientSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  email: z.string().email("Please enter a valid email address"),
  billing_address: z
    .string()
    .min(3, "Billing address must be at least 3 characters")
    .optional()
    .or(z.literal("")),
  country: z.string().optional(),
  state: z.string().optional(),
  city: z.string().optional(),
  zip_code: z
    .string()
    .min(3, "Postal code must be at least 3 characters")
    .optional()
    .or(z.literal("")),
  contact_name: z.string().optional(),
  currency: z.string().optional(),
});

export type AddClientSchema = z.infer<typeof addClientSchema>;
