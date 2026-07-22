import type { TransactionLimits } from "./wallet.types";

export interface Beneficiary {
  beneficiary_id: string;
  currency: string;
  transfer_method: string;
  full_name?: string | null;
  account_name?: string | null;
  email?: string | null;
  account_number?: string | null;
  bank_id?: string | null;
  bank_name?: string | null;
  to_currency?: string | null;
}

export interface Bank {
  bank_id: string;
  name: string;
  code?: string | null;
}

export interface PayoutBreakdown {
  fee_amount: string;
  total_fees?: string;
  total_debit?: string;
  amount: string;
  amount_to?: string;
  recipient_gets?: string;
  rate_display?: string | null;
  insufficient_funds: boolean;
  limit_exceeded: boolean;
  limits?: TransactionLimits;
}

export interface PayoutData {
  confirm_token: string;
  two_fa_method: "email" | "authenticator";
  pre_transaction_id?: string;
  recipient_gets?: string;
  amount: string;
  currency: string;
}

export interface ConfirmResult {
  transaction_id?: string;
  status: string;
}

export interface SwapBreakdown {
  from_currency: string;
  to_currency: string;
  from_amount: string;
  amount?: string;
  amount_received?: string;
  recipient_gets?: string;
  total_fees?: string;
  fee_amount?: string;
  rate_display?: string | null;
  insufficient_funds: boolean;
  limit_exceeded: boolean;
  limits?: TransactionLimits;
}

export interface SwapData {
  confirm_token?: string;
  two_fa_method?: "email" | "authenticator";
  from_currency: string;
  to_currency: string;
  amount: string;
}
