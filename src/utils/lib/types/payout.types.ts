import type { TransactionLimits } from "./wallet.types";

export type Beneficiary =
  | {
      beneficiary_id: string;
      type: "internal";
      currency: string;
      name: string;
      created_at: string;
      recipient: { name: string; email: string; rolla_tag?: string | null };
    }
  | {
      beneficiary_id: string;
      type: "bank_transfer";
      currency: string;
      name: string;
      created_at: string;
      bank_id: string;
      bank_name: string;
      account_number: string;
      account_name: string;
      bridge_external_account_id?: string | null;
      payment_rail?: string | null;
    }
  | {
      beneficiary_id: string;
      type: "interac";
      currency: string;
      name: string;
      created_at: string;
      email: string;
      first_name: string;
      last_name: string;
    };

export interface Bank {
  id: number;
  name: string;
  code: string | null;
  national_bank_code: string | null;
  country_id: number;
  country: {
    name: string;
    code: string;
    short_name: string;
    alt_short_name: string;
  };
}

export interface PayoutBreakdown {
  currency: string;
  payout_type: "internal" | "external";
  payment_rail?: string | null;
  amount: number;
  fee_amount: number;
  total_debit: number;
  recipient_gets: number;
  insufficient_funds: boolean;
  limit_exceeded: boolean;
  limits: TransactionLimits | null;
  to_currency?: string;
  exchange_rate?: string;
  rate_display?: string | null;
}

export interface PayoutData {
  confirm_token: string;
  two_fa_method: "email" | "authenticator";
  expires_at: string;
  amount: number;
  currency: string;
  payout_type: "internal" | "external";
  fee_amount: number;
  total_debit: number;
  recipient_gets: number;
  account_name?: string;
  to_currency?: string;
  exchange_rate?: string;
  rate_display?: string | null;
}

export interface ConfirmResult {
  transaction_id?: string;
  status: string;
}

export interface SwapBreakdown {
  from_currency: string;
  to_currency: string;
  from_amount: number;
  rate: number;
  rate_display: string;
  is_inverse: boolean;
  total_fees: number;
  amount_received: number;
  insufficient_funds: boolean;
}

export interface SwapData {
  confirm_token: string;
  two_fa_method: "email" | "authenticator";
  expires_at: string;
  from_currency: string;
  to_currency: string;
  from_amount: number;
  rate: number;
  is_inverse: boolean;
  fee: number;
  amount_received: number;
}
