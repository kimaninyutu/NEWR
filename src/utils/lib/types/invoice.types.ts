import type { BusinessInteracEmailStatus } from "./wallet.types";

export interface InvoiceClient {
  client_id: string;
  company_name: string;
  contact_name?: string | null;
  email: string;
  currency?: string | null;
  billing_address?: string | null;
  country?: string | null;
  city?: string | null;
  state?: string | null;
  zip_code?: string | null;
  created_at: string;
  updated_at: string;
}

export interface  CreateClientPayload {
  company_name: string;
  email: string;
  contact_name?: string;
  currency?: string;
  billing_address?: string;
  country?: string;
  city?: string;
  state?: string;
  zip_code?: string;
}

export type UpdateClientPayload = Partial<CreateClientPayload>;

export interface Money {
  minor: string;
  amount: string;
  currency: string;
}

export interface PaymentOptionResponse {
  wallets: Array<{
    account_id: string;
    currency: string;
    account_name: string;
    account_number: string;
    bank_name: string;
    methods: string[];
    interac_email?: string | null;
    interac_email_status?: BusinessInteracEmailStatus | null;
  }>;
}

export interface LineItemPayload {
  description: string;
  quantity: string;
  unit_amount: string;
}

export interface PaymentOptionPayload {
  account_id: string;
  method: string;
}

export interface CreateInvoicePayload {
  currency: string;
  client_id?: string;
  client?: {
    company_name: string;
    email: string;
  };
  invoice_number?: string;
  title?: string;
  due_date?: string;
  notes?: string;
  template?: string;
  logo_url?: string;
  tax_rate_bps?: number;
  discount_rate_bps?: number;
  line_items?: LineItemPayload[];
  payment_options?: PaymentOptionPayload[];
  auto_convert_on_payment?: boolean;
  auto_convert_target_account_id?: string;
  billing_company_name?: string;
  billing_email?: string;
  billing_address?: string;
  billing_country?: string;
  billing_state?: string;
  billing_city?: string;
  billing_zip_code?: string;
}

export type UpdateInvoicePayload = Partial<CreateInvoicePayload>;

export interface LogoUploadUrlResponse {
  status: string;
  data: {
    upload_url: string;
    public_url: string;
  };
}

export interface BillingInfo {
  company_name: string | null;
  email: string | null;
  address: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  zip_code: string | null;
}

export interface LineItem {
  line_item_id: string;
  description: string;
  quantity: string;
  unit_amount: Money;
  tax_rate_bps?: number;
  subtotal: Money;
  discount: Money;
  tax: Money;
  total: Money;
  sort_order: number;
}

export interface Payment {
  payment_id: string;
  method: 'bank_transfer' | 'card' | 'interac';
  status: 'pending' | 'pending_confirmation' | 'settled' | 'rejected';
  invoice_amount: Money;
  settlement_amount: Money;
  exchange_rate: string;
  rate_display: string;
  quote_expires_at: string | null;
  quote_expired_at_submission: boolean;
  payment_reference: string;
  auto_convert_status: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_note: string | null;
  settled_at: string | null;
  created_at?: string | null;
  receipt_url?: string | null;
  receipt_filename?: string | null;
  interac_details?: { email: string } | null;
}

export interface Invoice {
  invoice_id: string;
  business_id: string;
  client_id: string;
  invoice_number: string | null;
  status: 'draft' | 'sent' | 'paid' | 'void';
  display_status: 'draft' | 'sent' | 'paid' | 'void' | 'overdue';
  currency: string;
  title: string | null;
  due_date: string | null;
  reminder_preset: string | null;
  notes: string | null;
  template: string | null;
  logo_url: string | null;
  tax_rate_bps: number;
  discount_rate_bps: number;
  subtotal: Money;
  discount: Money;
  tax: Money;
  total: Money;
  auto_convert_on_payment: boolean;
  auto_convert_target_account_id: string | null;
  billing_info: BillingInfo;
  payment_link: string | null;
  pdf_key: string | null;
  pdf_generated_at: string | null;
  issued_at?: string | null;
  sent_at: string | null;
  paid_at: string | null;
  voided_at: string | null;
  void_reason: string | null;
  client: InvoiceClient;
  line_items: LineItem[];
  payment_options: PaymentOptionPayload[];
  payments: Payment[];
  created_at: string;
  updated_at: string;
}

export interface InvoiceStats {
  total_revenue: Record<string, Money>;
  outstanding: Record<string, Money>;
  overdue_count: number;
  paid_invoice_count: number;
}

export interface InvoiceListResponse {
  status: "success" | "error";
  message?: string;
  data: {
    invoices: Invoice[];
    stats: InvoiceStats;
    pagination: {
      page: number;
      limit: number;
      total: number;
    };
  };
}
