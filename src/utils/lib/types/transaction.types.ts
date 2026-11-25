export type TransactionCurrency = "CAD" | "USD" | "NGN" | "EUR" | "GBP";

export type TransactionStatus = "pending" | "completed" | "failed";

export type TransactionFilterType = "deposit" | "withdrawal" | "swap";

export type TransactionType =
  | TransactionFilterType
  | "swap_debit"
  | "swap_credit"
  | (string & {});

export interface TransactionWallet {
  account_id: string;
  currency: string;
  account_number: string | null;
  bank_name: string | null;
}

export interface Transaction {
  transaction_id: string;
  type: TransactionType;
  amount: string;
  total_fees: string;
  net_amount: string;
  currency: string;
  status: TransactionStatus;
  description: string | null;
  swap_id: string | null;
  payout_type: string | null;
  payout_method: string | null;
  recipient: string | null;
  wallet: TransactionWallet;
  created_at: string;
}

export interface TransactionListQuery {
  page?: number;
  limit?: number;
  status?: TransactionStatus;
  type?: TransactionFilterType;
  currency?: TransactionCurrency;
  start_date?: string;
  end_date?: string;
}

export interface TransactionPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface TransactionListData {
  results: Transaction[];
  pagination: TransactionPagination;
}

export interface TransactionStatsQuery {
  currency?: TransactionCurrency;
}

export interface TransactionStatsTotals {
  total_transactions: number;
  pending: number;
  completed: number;
  failed: number;
  deposits: number;
  withdrawals: number;
  swaps: number;
  total_deposited: string;
  total_withdrawn: string;
  total_swapped: string;
  total_fees_collected: string;
}

export interface TransactionMonthlyStats extends TransactionStatsTotals {
  month: string;
  currency: string;
}

export interface TransactionStatsData {
  total: TransactionStatsTotals;
  by_currency: TransactionMonthlyStats[];
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface TransactionMetadata {
  currencies: FilterOption[];
  statuses: FilterOption[];
  types: FilterOption[];
}

export interface TransactionResponse<T> {
  status: "success" | "error";
  message: string;
  data: T;
  errors?: Record<string, string>;
}

export type TransactionListResponse = TransactionResponse<TransactionListData>;

export type TransactionMetadataResponse =
  TransactionResponse<TransactionMetadata>;
