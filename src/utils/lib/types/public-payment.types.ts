import type { Invoice, Payment } from "./invoice.types";

export interface PaymentOption {
  payment_option_id: string;
  method: string;
  invoice_currency: string;
  settlement_currency: string;
  account_id: string;
  bank_details?: {
    account_name: string;
    account_number: string;
    bank_name: string;
    sort_code?: string;
    routing_details?: string;
  } | null;
  interac_details?: {
    account_id: string;
    currency: string;
    email: string;
  } | null;
}

export interface PublicInvoiceData {
  invoice: Invoice;
  payment_options: PaymentOption[];
}

export interface PublicInvoiceResponse {
  status: "success" | "error";
  data: PublicInvoiceData;
}

export interface PaymentIntentResponse {
  status: "success" | "error";
  data: Payment;
}

export interface PaymentConfirmationResponse {
  status: "success" | "error";
  data: Payment;
}

export interface CardIntentResponse {
  status: "success" | "error";
  data: {
    payment_id: string;
    status: string;
    checkout_url: string;
    invoice_amount: {
      minor: string;
      amount: string;
      currency: string;
    };
    settlement_amount: {
      minor: string;
      amount: string;
      currency: string;
    };
    exchange_rate: string;
    rate_display: string;
    quote_expires_at: string;
  };
}

export interface PresignedReceiptResponse {
  status: "success" | "error";
  data: {
    url: string;
    file_key: string;
  };
}
