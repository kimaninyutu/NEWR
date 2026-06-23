import { z } from "zod";
import { fileSchema } from "./fileSize-validation";

// --- Step 1: Business Info ---
export const businessInfoSchema = z.object({
  company_name: z.string().min(1, "Company name is required"),
  business_email: z.string().email("Please enter a valid email address"),
  billing_address: z.string().min(3, "Billing address is required"),
  business_country: z.string().min(1, "Country is required"),
  business_state: z.string().min(1, "State/Region is required"),
  business_city: z.string().min(1, "City is required"),
  business_zip_code: z.string().min(3, "Postal code is required"),
  company_logo: fileSchema,
});

// --- Step 2: Client Info ---
export const clientInfoSchema = z.object({
  // Selected existing client id (optional — filled when picking from dropdown)
  selected_client_id: z.string().optional(),
  // New / manual client fields
  client_name: z.string().min(1, "Client name is required"),
  client_email: z.string().email("Please enter a valid email address"),
  client_currency: z.string().min(1, "Currency is required"),
  client_address: z.string().min(1, "Billing address is required"),
  client_country: z.string().min(1, "Country is required"),
  client_state: z.string().min(1, "State/Region is required"),
  client_city: z.string().min(1, "City is required"),
  client_zip_code: z.string().min(1, "ZIP code is required"),
  save_client: z.boolean().optional(),
});

// --- Step 3: Invoice Details ---
export const invoiceDetailsSchema = z.object({
  invoice_number: z.string().min(1, "Invoice number is required"),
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
  payment_receiving_methods: z.record(z.string(), z.array(z.string())).optional(),
  deposit_wallet: z.string().optional(),
});

// --- Step 4: Service Details ---
export const lineItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, "Description is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unit_price: z.number().min(0, "Unit price must be non-negative"),
  total: z.number(),
});

export const serviceDetailsSchema = z.object({
  items: z
    .array(lineItemSchema)
    .min(1, "At least one line item is required"),
  notes: z.string().optional(),
  tax: z.number().min(0).max(100).optional(),
  discount: z.number().min(0).max(100).optional(),
  subtotal: z.number().optional(),
  total: z.number().optional(),
  payment_method: z.string().optional(),
  client_pays_fee: z.boolean().optional(),
});

// --- Combined Full Schema ---
export const invoiceFullSchema = businessInfoSchema
  .merge(clientInfoSchema)
  .merge(invoiceDetailsSchema)
  .merge(serviceDetailsSchema);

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
  ],
  1: [
    "client_name",
    "client_email",
    "client_currency",
    "client_address",
    "client_country",
    "client_state",
    "client_city",
    "client_zip_code",
  ],
  2: ["invoice_number", "invoice_title", "currency", "due_date"],
  3: ["items"],
  4: [], // Review step — no fields to trigger
};
