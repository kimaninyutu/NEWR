export interface WalletData {
  id: string;
  currency: string;
  symbol: string;
  ledger_balance: number;
  available_balance: number;
  status: string;
  account_name?: string;
  account_number?: string;
  interac_email?: string;
  bank_name?: string;
  iban?: string;
  bank_code?: string;
  sort_code?: string;
  routing_details?: string;
  bank_address?: string;
  notes?: string[];
  limits?: TransactionLimits;
}

export interface WalletStats {
  total_transactions: number;
  pending: number;
  completed: number;
  failed: number;
  period: string;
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

export interface TransactionLimits {
  // Withdrawal limits
  daily_limit: number;
  daily_used: number;
  daily_remaining: number;
  weekly_limit: number;
  weekly_used: number;
  weekly_remaining: number;
  monthly_limit: number;
  monthly_used: number;
  monthly_remaining: number;
  min_transaction_amount: number;
  max_transaction_amount: number;
  deposit_daily_limit?: number;
  deposit_daily_used?: number;
  deposit_daily_remaining?: number;
  deposit_weekly_limit?: number;
  deposit_weekly_used?: number;
  deposit_weekly_remaining?: number;
  deposit_monthly_limit?: number;
  deposit_monthly_used?: number;
  deposit_monthly_remaining?: number;
}
