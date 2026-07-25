//  Capabilities
export interface CapabilityLookup {
  endpoint: string;
  by: string;
  requires?: string[];
  populates: string[];
}

export interface CapabilityField {
  name: string;
  type: string;
  required: boolean;
  label: string;
  readonly?: boolean;
  max_length?: number;
  options?: string[];
  pair?: {
    name: string;
    label: string;
    currency: string;
  };
}

export interface WalletCapability {
  enabled: boolean;
  label: string;
  payout_type: "external" | "internal";
  transfer_method: string;
  show_breakdown: boolean;
  lookup?: CapabilityLookup;
  fields: CapabilityField[];
}

export interface WalletCapabilities {
  external_transfer?: WalletCapability;
  wallet_transfer?: WalletCapability;
  other_wallet_transfer?: WalletCapability;
  [key: string]: WalletCapability | undefined;
}

//  Limits

export interface TransactionLimits {
  min_transaction_amount: string;
  max_transaction_amount: string;
  daily_limit: string;
  weekly_limit: string;
  monthly_limit: string;
  daily_used: string;
  weekly_used: string;
  monthly_used: string;
  daily_remaining: string;
  weekly_remaining: string;
  monthly_remaining: string;
  deposit_daily_limit?: string;
  deposit_weekly_limit?: string;
  deposit_monthly_limit?: string;
  deposit_daily_used?: string;
  deposit_weekly_used?: string;
  deposit_monthly_used?: string;
  deposit_daily_remaining?: string;
  deposit_weekly_remaining?: string;
  deposit_monthly_remaining?: string;
}

//  Wallet

export type BusinessInteracEmailStatus =
  | "pending_verification"
  | "processing"
  | "approved"
  | "rejected";

export interface WalletData {
  account_id: string;
  currency: string;
  balance: string;
  ledger_balance: string;
  status: "pending" | "active" | "inactive" | "suspended";
  account_number?: string | null;
  interac_email?: string | null;
  interac_email_status?: BusinessInteracEmailStatus | null;
  interac_email_rejection_reason?: string | null;
  iban?: string | null;
  account_name?: string | null;
  bank_name?: string | null;
  bank_code?: string | null;
  sort_code?: string | null;
  routing_details?: string | null;
  bank_address?: string | null;
  provider?: string | null;
  capabilities?: WalletCapabilities;
  notes?: string[];
  limits?: TransactionLimits;
}

//  Stats & Transactions

export interface WalletStats {
  total_transactions: number;
  pending: number;
  completed: number;
  failed: number;
  period: string;
  period_label?: string;
  period_options: { label: string; value: string }[];
}

export type TransactionStatus = "completed" | "pending" | "failed";

export interface Transaction {
  transaction_id: string;
  created_at: string;
  type: "credit" | "debit" | "swap" | "transfer";
  amount: number;
  currency: string;
  status: TransactionStatus;
  description?: string;
  reference?: string;
}
