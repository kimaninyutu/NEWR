export interface TransactionWallet {
  account_id: string;
  currency: string;
  account_number: string | null;
  bank_name: string | null;
}

export type TransactionType =
  | "deposit"
  | "withdrawal"
  | "swap_debit"
  | "swap_credit"
  | (string & {});

export type TransactionStatus = "pending" | "completed" | "failed";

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

export interface TransactionPagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface TransactionListResponse {
  status: "success" | "error";
  message: string;
  data: {
    results: Transaction[];
    pagination: TransactionPagination;
  };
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

export interface TransactionMetadataResponse {
  status: "success" | "error";
  message: string;
  data: TransactionMetadata;
}

export interface GenerateReceiptResponse {
  status: "success" | "error";
  message: string;
  data: { url: string };
}
